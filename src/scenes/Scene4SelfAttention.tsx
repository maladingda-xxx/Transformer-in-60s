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
import { FlowCurve, SceneHeader, TokenChip, VectorColumn } from '../components/SharedUI';

const ATTENTION_WEIGHTS = [0.42, 0.08, 0.12, 0.38];

export const Scene4SelfAttention: React.FC = () => {
  const frame = useSceneFrame();
  const fps = FPS;
  const scene = SCENES[3];

  const colXs = [360, 740, 1120, 1500];

  const topEnter = spring({ frame, fps, config: SPRING_SNAPPY });
  const scorePhase = interpolate(frame, [95, 195], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mergePhase = interpolate(frame, [260, 360], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outSpring = spring({
    frame: Math.max(0, frame - 330),
    fps,
    config: SPRING_BOUNCE,
  });

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, display: 'flex' }}>
      <SceneHeader title={scene.title} subtitleEn={scene.subtitleEn} />

      {/* Top row: All 4 Tokens with Keys & Values */}
      {TOKENS.map((tok, i) => {
        const w = ATTENTION_WEIGHTS[i];
        const isHigh = w > 0.3;
        return (
          <div
            key={tok.id}
            style={{
              position: 'absolute',
              left: colXs[i] - 74,
              top: 215,
              opacity: topEnter,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <TokenChip
              text={tok.text}
              color={tok.color}
              tokenId={`K_${i}, V_${i}`}
              glow={scorePhase > 0.5 && isHigh}
            />
            {/* Attention Weight Bar */}
            <div
              style={{
                width: 148,
                padding: '6px 10px',
                borderRadius: 10,
                backgroundColor: 'rgba(15, 23, 42, 0.85)',
                border: `1px solid ${isHigh ? COLORS.gold : COLORS.borderSubtle}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                opacity: scorePhase,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  color: isHigh ? COLORS.gold : COLORS.textMuted,
                  fontWeight: isHigh ? 700 : 400,
                }}
              >
                <span>权重</span>
                <span>{(w * scorePhase).toFixed(2)}</span>
              </div>
              <div
                style={{
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: 'rgba(148, 163, 184, 0.18)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${w * 100 * scorePhase}%`,
                    backgroundColor: isHigh ? COLORS.gold : COLORS.cyan,
                    boxShadow: isHigh ? `0 0 10px ${COLORS.gold}` : 'none',
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}

      {/* Flowing Attention Curves from all Keys/Values -> Focal Query "追" */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        {TOKENS.map((tok, i) => {
          const w = ATTENTION_WEIGHTS[i];
          const strokeW = 1.5 + w * 16;
          const draw = interpolate(frame, [55 + i * 10, 120 + i * 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <FlowCurve
              key={tok.id}
              x1={colXs[i]}
              y1={385}
              x2={960}
              y2={615}
              cx1={colXs[i]}
              cy1={510}
              cx2={960}
              cy2={495}
              color={w > 0.3 ? COLORS.gold : COLORS.cyan}
              strokeWidth={strokeW}
              drawProgress={draw}
              particlePhase={(frame * (0.015 + w * 0.03) + i * 0.25) % 1}
              opacity={0.25 + w * 1.4}
              showParticle={w > 0.15}
            />
          );
        })}
      </svg>

      {/* Focal Center: Query "追" receiving weighted V context */}
      <div
        style={{
          position: 'absolute',
          left: 610,
          top: 620,
          width: 700,
          padding: '22px 28px',
          borderRadius: 20,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: `2px solid ${COLORS.gold}`,
          boxShadow: '0 0 36px rgba(251, 191, 36, 0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              color: COLORS.cyan,
            }}
          >
            Query: “追” (Q_2)
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 700,
              color: COLORS.textPrimary,
            }}
          >
            0.42·V(小猫) + 0.38·V(老鼠) + ...
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 16,
              color: COLORS.textMuted,
            }}
          >
            动作“追”自动关联了施动者“小猫”与受动者“老鼠”
          </div>
        </div>

        <div
          style={{
            transform: `scale(${interpolate(outSpring, [0, 1], [0.7, 1])})`,
            opacity: 0.35 + mergePhase * 0.65,
          }}
        >
          <VectorColumn
            values={[0.78, 0.44, 0.61, 0.52]}
            color={COLORS.emerald}
            label="Z_2 (上下文融合)"
            highlight={mergePhase > 0.7}
          />
        </div>
      </div>
    </div>
  );
};
