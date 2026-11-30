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
import { FlowCurve, SceneHeader, TokenChip } from '../components/SharedUI';

const CANDIDATES = [
  { word: '了', prob: 0.76, color: COLORS.emerald, isWinner: true },
  { word: '。', prob: 0.14, color: COLORS.cyan, isWinner: false },
  { word: '呢', prob: 0.06, color: COLORS.violet, isWinner: false },
  { word: '吗', prob: 0.04, color: COLORS.textMuted, isWinner: false },
];

export const Scene8Output: React.FC = () => {
  const frame = useSceneFrame();
  const fps = FPS;
  const scene = SCENES[7];

  const leftEnter = spring({ frame, fps, config: SPRING_SNAPPY });
  const barProgress = interpolate(frame, [70, 200], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const winnerSpring = spring({
    frame: Math.max(0, frame - 230),
    fps,
    config: SPRING_BOUNCE,
  });

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, display: 'flex' }}>
      <SceneHeader title={scene.title} subtitleEn={scene.subtitleEn} />

      {/* Left: Final Context Sequence */}
      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 270,
          opacity: leftEnter,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 18,
            color: COLORS.cyan,
          }}
        >
          DECODER / TRANSFORMER 最终特征
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {TOKENS.map((tok) => (
            <TokenChip
              key={tok.id}
              text={tok.text}
              color={tok.color}
              width={136}
              glow={tok.id === 3}
            />
          ))}
          {/* Predicted next token slot */}
          <div
            style={{
              width: 136,
              height: 82,
              borderRadius: 14,
              border: `2.5px dashed ${COLORS.emerald}`,
              backgroundColor:
                winnerSpring > 0.2
                  ? 'rgba(52, 211, 153, 0.2)'
                  : 'rgba(15, 23, 42, 0.6)',
              boxShadow:
                winnerSpring > 0.5 ? `0 0 32px ${COLORS.emerald}66` : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_SANS,
              fontSize: 36,
              fontWeight: 800,
              color: COLORS.emerald,
              transform: `scale(${0.9 + winnerSpring * 0.12})`,
            }}
          >
            {winnerSpring > 0.35 ? '了' : '?'}
          </div>
        </div>

        {/* Summary sentence card */}
        <div
          style={{
            marginTop: 28,
            padding: '22px 28px',
            borderRadius: 16,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: `1.5px solid ${COLORS.borderSubtle}`,
            opacity: winnerSpring,
            transform: `translateY(${interpolate(winnerSpring, [0, 1], [16, 0])}px)`,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: COLORS.textMuted }}>
            完整预测输出：
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 38,
              fontWeight: 800,
              color: COLORS.textPrimary,
              marginTop: 8,
              letterSpacing: 4,
            }}
          >
            小猫在追老鼠
            <span style={{ color: COLORS.emerald, textShadow: `0 0 18px ${COLORS.emerald}` }}>
              了
            </span>
          </div>
        </div>
      </div>

      {/* Flow Curve to Linear + Softmax */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        <FlowCurve
          x1={880}
          y1={360}
          x2={1060}
          y2={480}
          cx1={970}
          cy1={360}
          cx2={970}
          cy2={480}
          color={COLORS.emerald}
          strokeWidth={4}
          drawProgress={interpolate(frame, [20, 80], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })}
          particlePhase={(frame * 0.03) % 1}
        />
      </svg>

      {/* Right: Softmax Probability Distribution */}
      <div
        style={{
          position: 'absolute',
          left: 1065,
          top: 250,
          width: 750,
          padding: '28px 34px',
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: `2px solid ${COLORS.emerald}88`,
          boxShadow: '0 0 36px rgba(52, 211, 153, 0.16)',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: COLORS.textPrimary }}>
            Linear + Softmax 词表概率
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.emerald }}>
            Σ P(w) = 1.00
          </div>
        </div>

        {CANDIDATES.map((c, idx) => {
          const pct = Math.round(c.prob * 100 * barProgress);
          const isGlow = c.isWinner && winnerSpring > 0.4;
          return (
            <div
              key={c.word}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 54,
                  borderRadius: 12,
                  backgroundColor: isGlow ? `${c.color}33` : 'rgba(30, 41, 59, 0.85)',
                  border: `2px solid ${c.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_SANS,
                  fontSize: 28,
                  fontWeight: 800,
                  color: c.isWinner ? c.color : COLORS.textPrimary,
                  boxShadow: isGlow ? `0 0 20px ${c.color}66` : 'none',
                }}
              >
                {c.word}
              </div>

              <div
                style={{
                  flex: 1,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: 'rgba(148, 163, 184, 0.14)',
                  overflow: 'hidden',
                  padding: 3,
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${c.prob * 100 * barProgress}%`,
                    borderRadius: 8,
                    background: c.isWinner
                      ? `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.emerald})`
                      : c.color,
                    boxShadow: isGlow ? `0 0 18px ${COLORS.emerald}` : 'none',
                  }}
                />
              </div>

              <div
                style={{
                  width: 76,
                  textAlign: 'right',
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 700,
                  color: c.isWinner ? COLORS.emerald : COLORS.textMuted,
                }}
              >
                {pct}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
