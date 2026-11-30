import React from 'react';
import { interpolate } from 'remotion';
import { SCENES } from './theme';
import { setOverrideFrame } from './frameContext';
import {
  SubtitleBar,
  TechBackground,
  TopProgressHUD,
} from './components/SharedUI';
import { Scene1TokenEmbedding } from './scenes/Scene1TokenEmbedding';
import { Scene2PositionalEncoding } from './scenes/Scene2PositionalEncoding';
import { Scene3QKV } from './scenes/Scene3QKV';
import { Scene4SelfAttention } from './scenes/Scene4SelfAttention';
import { Scene5MultiHead } from './scenes/Scene5MultiHead';
import { Scene6ResidualLayerNorm } from './scenes/Scene6ResidualLayerNorm';
import { Scene7FFN } from './scenes/Scene7FFN';
import { Scene8Output } from './scenes/Scene8Output';

const SCENE_COMPONENTS = [
  Scene1TokenEmbedding,
  Scene2PositionalEncoding,
  Scene3QKV,
  Scene4SelfAttention,
  Scene5MultiHead,
  Scene6ResidualLayerNorm,
  Scene7FFN,
  Scene8Output,
];

const SetFrameMarker: React.FC<{ frame: number }> = ({ frame }) => {
  setOverrideFrame(frame);
  return null;
};

export const RenderFrame: React.FC<{ frame: number }> = ({ frame }) => {
  const activeIdx = SCENES.findIndex(
    (s) => frame >= s.start && frame < s.start + s.duration
  );
  const idx = activeIdx === -1 ? SCENES.length - 1 : activeIdx;
  const scene = SCENES[idx];
  const localFrame = Math.max(0, frame - scene.start);
  const Comp = SCENE_COMPONENTS[idx];

  const fadeIn = interpolate(localFrame, [0, 12], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    localFrame,
    [scene.duration - 14, scene.duration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  setOverrideFrame(frame);

  return (
    <div
      style={{
        position: 'relative',
        width: 1920,
        height: 1080,
        display: 'flex',
        backgroundColor: '#070B14',
        overflow: 'hidden',
      }}
    >
      <TechBackground />
      <TopProgressHUD />
      <SetFrameMarker frame={localFrame} />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1920,
          height: 1080,
          display: 'flex',
          opacity: Math.min(fadeIn, fadeOut),
        }}
      >
        <Comp />
      </div>
      <SetFrameMarker frame={frame} />
      <SubtitleBar />
    </div>
  );
};
