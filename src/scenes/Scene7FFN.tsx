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
  TOKENS,
} from '../theme';
import { SceneHeader, TokenChip } from '../components/SharedUI';

export const Scene7FFN: React.FC = () => {
  const frame = useSceneFrame();
  const fps = FPS;
  const scene = SCENES[6];

  const colXs = [360, 760, 1160, 1560];
  const wave1 = interpolate(frame, [40, 160], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const geluPulse = interpolate(frame, [150, 260], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const wave2 = interpolate(frame, [240, 340], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Render an independent MLP expansion-contraction tower per token
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, display: 'flex' }}>
      <SceneHeader title={scene.title} subtitleEn={scene.subtitleEn} />

      {/* Stage labels on left */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 265,
          display: 'flex',
          flexDirection: 'column',
          gap: 138,
          fontFamily: FONT_MONO,
          fontSize: 16,
          color: COLORS.textMuted,
        }}
      >
        <div>输入 (d=4)</div>
        <div style={{ color: COLORS.pink }}>升维 + GELU (4d)</div>
        <div style={{ color: COLORS.emerald }}>降维输出 (d=4)</div>
      </div>

      {TOKENS.map((tok, i) => {
        const enter = spring({
          frame: Math.max(0, frame - i * 12),
          fps,
          config: SPRING_SMOOTH,
        });
        const outSpring = spring({
          frame: Math.max(0, frame - (270 + i * 10)),
          fps,
          config: SPRING_BOUNCE,
        });

        const cx = colXs[i];
        const inNodes = [-45, -15, 15, 45];
        const hiddenNodes = [-115, -82, -49, -16, 16, 49, 82, 115];
        const outNodes = [-45, -15, 15, 45];

        return (
          <React.Fragment key={tok.id}>
            <div
              style={{
                position: 'absolute',
                left: cx - 74,
                top: 190,
                opacity: enter,
              }}
            >
              <TokenChip text={tok.text} color={tok.color} scale={0.86} />
            </div>

            <svg
              width="320"
              height="520"
              style={{
                position: 'absolute',
                left: cx - 160,
                top: 280,
                opacity: enter,
              }}
            >
              {/* Input -> Hidden connections */}
              {inNodes.map((ix, a) =>
                hiddenNodes.map((hx, b) => {
                  const active = (a + b + i) % 3 === 0;
                  return (
                    <line
                      key={`in-${a}-${b}`}
                      x1={160 + ix}
                      y1={40}
                      x2={160 + hx}
                      y2={230}
                      stroke={active ? COLORS.pink : COLORS.cyan}
                      strokeWidth={active ? 2 : 1}
                      opacity={wave1 * (active ? 0.75 : 0.16)}
                    />
                  );
                })
              )}

              {/* Hidden -> Output connections */}
              {hiddenNodes.map((hx, a) =>
                outNodes.map((ox, b) => {
                  const active = (a + b) % 2 === 0;
                  return (
                    <line
                      key={`out-${a}-${b}`}
                      x1={160 + hx}
                      y1={230}
                      x2={160 + ox}
                      y2={420}
                      stroke={active ? COLORS.emerald : COLORS.violet}
                      strokeWidth={active ? 2 : 1}
                      opacity={wave2 * (active ? 0.75 : 0.16)}
                    />
                  );
                })
              )}

              {/* Input layer nodes */}
              {inNodes.map((ix, idx) => (
                <circle
                  key={`n1-${idx}`}
                  cx={160 + ix}
                  cy={40}
                  r={10}
                  fill={tok.color}
                  stroke="#fff"
                  strokeWidth={1.5}
                />
              ))}

              {/* Hidden layer nodes with GELU sparks */}
              {hiddenNodes.map((hx, idx) => {
                const isFired = (idx + i) % 2 === 0 || idx === 3;
                const glow = geluPulse * (isFired ? 1 : 0.25);
                return (
                  <circle
                    key={`n2-${idx}`}
                    cx={160 + hx}
                    cy={230}
                    r={isFired && geluPulse > 0.4 ? 12 : 9}
                    fill={isFired ? COLORS.pink : '#1E293B'}
                    stroke={COLORS.pink}
                    strokeWidth={1.5}
                    opacity={0.35 + glow * 0.65}
                    style={{
                      filter:
                        isFired && geluPulse > 0.4
                          ? `drop-shadow(0 0 10px ${COLORS.pink})`
                          : undefined,
                    }}
                  />
                );
              })}

              {/* Output layer nodes */}
              {outNodes.map((ox, idx) => (
                <circle
                  key={`n3-${idx}`}
                  cx={160 + ox}
                  cy={420}
                  r={11}
                  fill={wave2 > 0.6 ? COLORS.emerald : '#1E293B'}
                  stroke={COLORS.emerald}
                  strokeWidth={2}
                  style={{
                    transform: `scale(${0.8 + outSpring * 0.2})`,
                    transformOrigin: `${160 + ox}px 420px`,
                  }}
                />
              ))}
            </svg>

            <div
              style={{
                position: 'absolute',
                left: cx - 72,
                top: 745,
                width: 144,
                textAlign: 'center',
                fontFamily: FONT_SANS,
                fontSize: 16,
                fontWeight: 600,
                color: COLORS.emerald,
                opacity: outSpring,
              }}
            >
              独立并行提炼完成
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
