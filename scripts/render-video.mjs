import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { execFileSync, spawn } from 'node:child_process';
import React from 'react';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { RenderFrame } from '../src/RenderFrame';
import { FPS, HEIGHT, SCENES, TOTAL_FRAMES, WIDTH } from '../src/theme';

const ROOT_DIR = '/Users/dingjiayuan/Movies/Gemini-Transformer';
const FFMPEG_BIN = path.join(ROOT_DIR, 'node_modules/@remotion/compositor-darwin-arm64/ffmpeg');
const FFPROBE_BIN = path.join(ROOT_DIR, 'node_modules/@remotion/compositor-darwin-arm64/ffprobe');

const FONT_SANS_BUF = fs.readFileSync('/System/Library/Fonts/Supplemental/Arial Unicode.ttf');
const FONT_MONO_BUF = fs.readFileSync('/System/Library/Fonts/SFNSMono.ttf');

const FONTS = [
  { name: 'ArialUnicode', data: FONT_SANS_BUF, weight: 400, style: 'normal' },
  { name: 'ArialUnicode', data: FONT_SANS_BUF, weight: 700, style: 'normal' },
  { name: 'ArialUnicode', data: FONT_SANS_BUF, weight: 800, style: 'normal' },
  { name: 'SFMono', data: FONT_MONO_BUF, weight: 400, style: 'normal' },
  { name: 'SFMono', data: FONT_MONO_BUF, weight: 700, style: 'normal' },
  { name: 'SFMono', data: FONT_MONO_BUF, weight: 800, style: 'normal' },
];

async function renderSingleFrame(frame) {
  const svg = await satori(React.createElement(RenderFrame, { frame }), {
    width: WIDTH,
    height: HEIGHT,
    fonts: FONTS,
  });
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: WIDTH },
  });
  return resvg.render().asPng();
}

if (!isMainThread) {
  (async () => {
    const { framesDir, startFrame, endFrame } = workerData;
    for (let f = startFrame; f < endFrame; f++) {
      const png = await renderSingleFrame(f);
      const outPath = path.join(framesDir, `frame_${String(f).padStart(4, '0')}.png`);
      fs.writeFileSync(outPath, png);
      if ((f - startFrame) % 50 === 0) {
        parentPort.postMessage({ type: 'progress', count: 50 });
      }
    }
    parentPort.postMessage({ type: 'done' });
  })();
} else {
  (async () => {
    const isPreview = process.argv.includes('--preview');
    if (isPreview) {
      const previewDir = path.join(ROOT_DIR, 'out/previews');
      fs.mkdirSync(previewDir, { recursive: true });
      const previewFrames = [
        { name: 's1_token_embed.png', frame: 280 },
        { name: 's2_pos_enc.png', frame: 720 },
        { name: 's3_qkv.png', frame: 1150 },
        { name: 's4_self_attn.png', frame: 1620 },
        { name: 's5_multi_head.png', frame: 2080 },
        { name: 's6_res_ln.png', frame: 2560 },
        { name: 's7_ffn.png', frame: 2950 },
        { name: 's8_output.png', frame: 3430 },
      ];
      for (const p of previewFrames) {
        const png = await renderSingleFrame(p.frame);
        fs.writeFileSync(path.join(previewDir, p.name), png);
        console.log(`Rendered preview: ${p.name} (frame ${p.frame})`);
      }
      return;
    }

    const framesDir = path.join(ROOT_DIR, 'out/frames');
    fs.mkdirSync(framesDir, { recursive: true });

    const numWorkers = Math.min(8, os.cpus().length);
    const chunkSize = Math.ceil(TOTAL_FRAMES / numWorkers);
    console.log(`Rendering ${TOTAL_FRAMES} frames using ${numWorkers} workers...`);

    const t0 = Date.now();
    await Promise.all(
      Array.from({ length: numWorkers }).map((_, idx) => {
        const startFrame = idx * chunkSize;
        const endFrame = Math.min(TOTAL_FRAMES, startFrame + chunkSize);
        if (startFrame >= endFrame) return Promise.resolve();
        return new Promise((resolve, reject) => {
          const w = new Worker(new URL(import.meta.url), {
            workerData: { framesDir, startFrame, endFrame },
          });
          w.on('error', reject);
          w.on('exit', (code) => {
            if (code !== 0) reject(new Error(`Worker exited with ${code}`));
            else resolve();
          });
        });
      })
    );
    console.log(`All ${TOTAL_FRAMES} frames rendered in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

    // Build ffmpeg command with 8 delayed audio tracks
    const outMp4 = path.join(ROOT_DIR, 'out/transformer_explainer_1080p60.mp4');
    const args = [
      '-y',
      '-framerate', String(FPS),
      '-i', path.join(framesDir, 'frame_%04d.png'),
    ];
    for (const scene of SCENES) {
      args.push('-i', path.join(ROOT_DIR, 'public', scene.audioFile));
    }

    const filterParts = SCENES.map((scene, idx) => {
      const delayMs = Math.round(((scene.start + 10) / FPS) * 1000);
      return `[${idx + 1}:a]adelay=${delayMs}|${delayMs}[a${idx}]`;
    });
    const mixInputs = SCENES.map((_, idx) => `[a${idx}]`).join('');
    filterParts.push(`${mixInputs}amix=inputs=${SCENES.length}:duration=longest:normalize=0[aout]`);

    args.push(
      '-filter_complex', filterParts.join(';'),
      '-map', '0:v',
      '-map', '[aout]',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-r', String(FPS),
      '-crf', '16',
      '-preset', 'fast',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-t', '60',
      outMp4
    );

    console.log('Encoding MP4 with FFmpeg...');
    execFileSync(FFMPEG_BIN, args, { stdio: 'inherit' });
    console.log('Done! Output:', outMp4);

    // Print ffprobe summary
    const probe = execFileSync(FFPROBE_BIN, [
      '-v', 'error',
      '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate',
      '-of', 'default=noprint_wrappers=1',
      outMp4,
    ], { encoding: 'utf8' });
    console.log(probe);
  })();
}
