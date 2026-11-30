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
import { FlowCurve, SceneHeader, VectorColumn } from '../components/SharedUI';

const WEIGHT_MATRICES = [
  {
    key: 'Q',
    title: 'W_Q (查询权重)',
    desc: '我在找什么信息？',
    color: COLORS.cyan,
    y: 260,
    vec: [0.68, -0.22, 0.91, 0.14],
  },
  {
    key: 'K',
    title: 'W_K (键权重)',
    desc: '我能提供什么特征？',
    color: COLORS.gold,
    y: 495,
    vec: [-0.31, 0.84, 0.45, -0.19],
  },
  {
    key: 'V',
    title: 'W_V (值权重)',
    desc: '我实际携带的语义内容',
    color: COLORS.emerald,
    y: 730,
    vec: [0.55, 0.37, -0.62, 0.88],
  },
];

export const Scene3QKV: React.FC = () => {
  const frame = useSceneFrame();
  const fps = FPS;
  const scene = SCENES[2];

  const leftEnter = spring({ frame, fps, config: SPRING_SNAPPY });

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, display: 'flex' }}>
      <SceneHeader title={scene.title} subtitleEn={scene.subtitleEn} />

      {/* Left: Input Matrix X (4 tokens) */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 320,
          opacity: leftEnter,
          transform: `translateX(${interpolate(leftEnter, [0, 1], [-40, 0])}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          padding: 22,
          borderRadius: 18,
          backgroundColor: 'rgba(15, 23, 42, 0.84)',
          border: `1.5px solid ${COLORS.borderSubtle}`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            color: COLORS.textPrimary,
          }}
        >
          输入矩阵 X
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {TOKENS.map((tok) => (
            <VectorColumn
              key={tok.id}
              values={tok.embed}
              color={tok.color}
              label={tok.text}
              compact
            />
          ))}
        </div>
      </div>

      {/* Flowing curves from X -> W_Q/W_K/W_V -> Q/K/V */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        {WEIGHT_MATRICES.map((m, idx) => {
          const draw1 = interpolate(
            frame,
            [50 + idx * 25, 115 + idx * 25],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const draw2 = interpolate(
            frame,
            [155 + idx * 25, 220 + idx * 25],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          return (
            <React.Fragment key={m.key}>
              <FlowCurve
                x1={505}
                y1={470}
                x2={740}
                y2={m.y + 75}
                cx1={600}
                cy1={470}
                cx2={610}
                cy2={m.y + 75}
                color={m.color}
                strokeWidth={3.5}
                drawProgress={draw1}
                particlePhase={(frame * 0.02 + idx * 0.3) % 1}
              />
              <FlowCurve
                x1={1040}
                y1={m.y + 75}
                x2={1250}
                y2={m.y + 75}
                cx1={1145}
                cy1={m.y + 75}
                cx2={1145}
                cy2={m.y + 75}
                color={m.color}
                strokeWidth={3.5}
                drawProgress={draw2}
                particlePhase={(frame * 0.025 + idx * 0.3) % 1}
              />
            </React.Fragment>
          );
        })}
      </svg>

      {/* Center: 3 Dynamic Weight Matrices W_Q, W_K, W_V */}
      {WEIGHT_MATRICES.map((m, idx) => {
        const cardSpring = spring({
          frame: Math.max(0, frame - (65 + idx * 25)),
          fps,
          config: SPRING_BOUNCE,
        });
        const outSpring = spring({
          frame: Math.max(0, frame - (190 + idx * 25)),
          fps,
          config: SPRING_SMOOTH,
        });
        // Matrix multiplication sweep highlight
        const sweepCol = Math.floor((frame * 0.12 + idx) % 4);

        return (
          <React.Fragment key={m.key}>
            <div
              style={{
                position: 'absolute',
                left: 740,
                top: m.y,
                width: 300,
                padding: '16px 20px',
                borderRadius: 16,
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                border: `2px solid ${m.color}`,
                boxShadow: `0 0 24px ${m.color}33`,
                transform: `scale(${cardSpring})`,
                opacity: cardSpring,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 20,
                    fontWeight: 700,
                    color: m.color,
                  }}
                >
                  {m.title}
                </span>
              </div>
              {/* 4x4 animated matrix grid */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 5,
                }}
              >
                {Array.from({ length: 16 }).map((_, cellIdx) => {
                  const col = cellIdx % 4;
                  const isSwept = col === sweepCol;
                  return (
                    <div
                      key={cellIdx}
                      style={{
                        width: 60,
                        height: 16,
                        borderRadius: 3,
                        backgroundColor: isSwept ? m.color : `${m.color}33`,
                        transition: 'background-color 0.1s',
                      }}
                    />
                  );
                })}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 15,
                  color: COLORS.textMuted,
                }}
              >
                {m.desc}
              </div>
            </div>

            {/* Right: Projected Q, K, V Stacks */}
            <div
              style={{
                position: 'absolute',
                left: 1255,
                top: m.y - 12,
                opacity: outSpring,
                transform: `translateX(${interpolate(outSpring, [0, 1], [32, 0])}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 18px',
                borderRadius: 16,
                backgroundColor: 'rgba(15, 23, 42, 0.85)',
                border: `1.5px solid ${m.color}88`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 28,
                  fontWeight: 800,
                  color: m.color,
                  width: 36,
                }}
              >
                {m.key}
              </div>
              {TOKENS.map((tok, tIdx) => (
                <VectorColumn
                  key={tok.id}
                  values={m.vec.map((v, r) => v * (0.8 + ((tIdx + r) % 3) * 0.15))}
                  color={m.color}
                  label={`${m.key}_${tIdx}`}
                  compact
                />
              ))}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
