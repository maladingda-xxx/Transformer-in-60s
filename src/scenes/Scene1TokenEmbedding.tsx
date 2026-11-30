import React from 'react';
import { interpolate, spring } from 'remotion';
import { useSceneFrame } from '../frameContext';
import {
  COLORS,
  FONT_MONO,
  FONT_SANS,
  FPS,
  SCENES,
  SPRING_BOUNCE,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  TOKENS,
} from '../theme';
import {
  FlowCurve,
  SceneHeader,
  TokenChip,
  VectorColumn,
} from '../components/SharedUI';

export const Scene1TokenEmbedding: React.FC = () => {
  const frame = useSceneFrame();
  const fps = FPS;
  const scene = SCENES[0];

  // Phase 1: Full sentence banner appears (0 - 60f)
  const sentenceEnter = spring({ frame, fps, config: SPRING_SNAPPY });
  const sentenceFadeOut = interpolate(frame, [95, 130], [1, 0.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Phase 2: Split into 4 colored tokens (70 - 180f)
  // Phase 3: Embedding lookup matrix & vectors (180 - 495f)
  const embedLabelEnter = spring({
    frame: Math.max(0, frame - 190),
    fps,
    config: SPRING_SMOOTH,
  });

  const colXs = [430, 780, 1130, 1480];

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, display: 'flex' }}>
      <SceneHeader title={scene.title} subtitleEn={scene.subtitleEn} />

      {/* Input sentence pill */}
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          opacity: sentenceEnter * sentenceFadeOut,
          transform: `scale(${interpolate(sentenceEnter, [0, 1], [0.88, 1])})`,
        }}
      >
        <div
          style={{
            padding: '16px 44px',
            borderRadius: 18,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: `1.5px solid ${COLORS.cyan}66`,
            boxShadow: '0 0 32px rgba(88, 196, 221, 0.16)',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              color: COLORS.cyan,
            }}
          >
            INPUT
          </span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 40,
              fontWeight: 700,
              color: COLORS.textPrimary,
              letterSpacing: 6,
            }}
          >
            “小猫在追老鼠”
          </span>
        </div>
      </div>

      {/* SVG Flow Curves from Sentence -> Tokens -> Embeddings */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        {TOKENS.map((tok, i) => {
          const splitDraw = interpolate(frame, [65 + i * 10, 115 + i * 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const embedDraw = interpolate(
            frame,
            [200 + i * 12, 250 + i * 12],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          return (
            <React.Fragment key={tok.id}>
              <FlowCurve
                x1={960}
                y1={274}
                x2={colXs[i]}
                y2={352}
                color={tok.color}
                strokeWidth={2.5}
                drawProgress={splitDraw}
                particlePhase={(frame * 0.02 + i * 0.25) % 1}
                opacity={0.75}
              />
              <FlowCurve
                x1={colXs[i]}
                y1={462}
                x2={colXs[i]}
                y2={565}
                color={tok.color}
                strokeWidth={3}
                drawProgress={embedDraw}
                particlePhase={(frame * 0.025 + i * 0.2) % 1}
                opacity={0.9}
              />
            </React.Fragment>
          );
        })}
      </svg>

      {/* 4 Colored Tokens */}
      {TOKENS.map((tok, i) => {
        const tokSpring = spring({
          frame: Math.max(0, frame - (80 + i * 12)),
          fps,
          config: SPRING_BOUNCE,
        });
        return (
          <div
            key={tok.id}
            style={{
              position: 'absolute',
              left: colXs[i] - 74,
              top: 356,
            }}
          >
            <TokenChip
              text={tok.text}
              color={tok.color}
              tokenId={tok.tokenId}
              scale={interpolate(tokSpring, [0, 1], [0.5, 1])}
              opacity={tokSpring}
              glow={frame > 180}
            />
          </div>
        );
      })}

      {/* Embedding Vectors */}
      <div
        style={{
          position: 'absolute',
          top: 525,
          left: 110,
          opacity: embedLabelEnter,
          transform: `translateX(${interpolate(embedLabelEnter, [0, 1], [-24, 0])}px)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 700,
            color: COLORS.cyan,
          }}
        >
          词嵌入向量
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 15,
            color: COLORS.textMuted,
          }}
        >
          d_model = 4 (示意)
        </div>
      </div>

      {TOKENS.map((tok, i) => {
        const vecSpring = spring({
          frame: Math.max(0, frame - (220 + i * 16)),
          fps,
          config: SPRING_SMOOTH,
        });
        const numProgress = interpolate(
          frame,
          [235 + i * 16, 300 + i * 16],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
        return (
          <div
            key={tok.id}
            style={{
              position: 'absolute',
              left: colXs[i] - 49,
              top: 572,
              opacity: vecSpring,
              transform: `translateY(${interpolate(vecSpring, [0, 1], [28, 0])}px)`,
            }}
          >
            <VectorColumn
              values={tok.embed}
              color={tok.color}
              label={`E(${tok.text})`}
              progress={numProgress}
              highlight={frame > 300 + i * 16}
            />
          </div>
        );
      })}
    </div>
  );
};
