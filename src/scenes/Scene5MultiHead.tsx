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
import { FlowCurve, SceneHeader } from '../components/SharedUI';

const HEADS = [
  {
    id: 1,
    name: 'Head 1 · 主谓关系',
    sub: '“追” ←→ “小猫”',
    color: COLORS.cyan,
    x: 150,
    links: [
      [0, 2, 0.85],
      [2, 0, 0.8],
    ],
  },
  {
    id: 2,
    name: 'Head 2 · 动宾关系',
    sub: '“追” ←→ “老鼠”',
    color: COLORS.gold,
    x: 710,
    links: [
      [2, 3, 0.9],
      [3, 2, 0.82],
    ],
  },
  {
    id: 3,
    name: 'Head 3 · 局部语序',
    sub: '“在” ←→ “追”',
    color: COLORS.violet,
    x: 1270,
    links: [
      [1, 2, 0.88],
      [0, 1, 0.55],
    ],
  },
];

export const Scene5MultiHead: React.FC = () => {
  const frame = useSceneFrame();
  const fps = FPS;
  const scene = SCENES[4];

  const concatSpring = spring({
    frame: Math.max(0, frame - 245),
    fps,
    config: SPRING_BOUNCE,
  });

  const woSpring = spring({
    frame: Math.max(0, frame - 310),
    fps,
    config: SPRING_SMOOTH,
  });

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, display: 'flex' }}>
      <SceneHeader title={scene.title} subtitleEn={scene.subtitleEn} />

      {/* 3 Parallel Attention Heads */}
      {HEADS.map((h, hIdx) => {
        const cardSpring = spring({
          frame: Math.max(0, frame - hIdx * 22),
          fps,
          config: SPRING_SMOOTH,
        });
        const linkDraw = interpolate(
          frame,
          [40 + hIdx * 22, 120 + hIdx * 22],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );

        return (
          <div
            key={h.id}
            style={{
              position: 'absolute',
              left: h.x,
              top: 225,
              width: 500,
              height: 310,
              borderRadius: 20,
              backgroundColor: 'rgba(15, 23, 42, 0.88)',
              border: `2px solid ${h.color}`,
              boxShadow: `0 0 28px ${h.color}28`,
              transform: `scale(${cardSpring})`,
              opacity: cardSpring,
              padding: '20px 24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  fontWeight: 700,
                  color: h.color,
                }}
              >
                {h.name}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  color: COLORS.textMuted,
                }}
              >
                {h.sub}
              </span>
            </div>

            {/* Mini Token Attention Graph */}
            <svg width="452" height="170">
              {h.links.map(([from, to, w], lIdx) => {
                const x1 = 56 + from * 112;
                const x2 = 56 + to * 112;
                return (
                  <FlowCurve
                    key={lIdx}
                    x1={x1}
                    y1={42}
                    x2={x2}
                    y2={132}
                    cx1={x1}
                    cy1={90}
                    cx2={x2}
                    cy2={90}
                    color={h.color}
                    strokeWidth={w * 6}
                    drawProgress={linkDraw}
                    particlePhase={(frame * 0.025 + hIdx * 0.3 + lIdx * 0.4) % 1}
                  />
                );
              })}
              {TOKENS.map((tok, tIdx) => {
                const cx = 56 + tIdx * 112;
                return (
                  <g key={tok.id}>
                    <rect
                      x={cx - 38}
                      y={12}
                      width={76}
                      height={34}
                      rx={8}
                      fill="rgba(30, 41, 59, 0.95)"
                      stroke={tok.color}
                      strokeWidth={1.5}
                    />
                    <text
                      x={cx}
                      y={35}
                      textAnchor="middle"
                      fill={COLORS.textPrimary}
                      fontFamily={FONT_SANS}
                      fontSize={18}
                      fontWeight={700}
                    >
                      {tok.text}
                    </text>

                    <rect
                      x={cx - 38}
                      y={128}
                      width={76}
                      height={34}
                      rx={8}
                      fill="rgba(30, 41, 59, 0.95)"
                      stroke={h.color}
                      strokeWidth={1.5}
                    />
                    <text
                      x={cx}
                      y={151}
                      textAnchor="middle"
                      fill={h.color}
                      fontFamily={FONT_MONO}
                      fontSize={15}
                      fontWeight={700}
                    >
                      H{h.id}_{tIdx}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        );
      })}

      {/* Merge curves from 3 Heads -> Concat */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        {HEADS.map((h, i) => {
          const draw = interpolate(frame, [200 + i * 10, 260 + i * 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <FlowCurve
              key={h.id}
              x1={h.x + 250}
              y1={535}
              x2={960}
              y2={665}
              cx1={h.x + 250}
              cy1={610}
              cx2={960}
              cy2={590}
              color={h.color}
              strokeWidth={4}
              drawProgress={draw}
              particlePhase={(frame * 0.03 + i * 0.33) % 1}
            />
          );
        })}
      </svg>

      {/* Concat & W_O Projection */}
      <div
        style={{
          position: 'absolute',
          left: 410,
          top: 670,
          width: 1100,
          padding: '22px 32px',
          borderRadius: 18,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: `2px solid ${COLORS.emerald}`,
          boxShadow: '0 0 32px rgba(52, 211, 153, 0.2)',
          opacity: concatSpring,
          transform: `translateY(${interpolate(concatSpring, [0, 1], [24, 0])}px)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: COLORS.textPrimary,
            }}
          >
            Concat(
          </span>
          {HEADS.map((h) => (
            <div
              key={h.id}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                backgroundColor: `${h.color}28`,
                border: `1.5px solid ${h.color}`,
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                color: h.color,
              }}
            >
              Head {h.id}
            </div>
          ))}
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: COLORS.textPrimary,
            }}
          >
            )
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            opacity: woSpring,
          }}
        >
          <span style={{ fontFamily: FONT_MONO, fontSize: 24, color: COLORS.gold }}>
            × W_O →
          </span>
          <div
            style={{
              padding: '10px 24px',
              borderRadius: 12,
              backgroundColor: 'rgba(52, 211, 153, 0.16)',
              border: `2px solid ${COLORS.emerald}`,
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 700,
              color: COLORS.emerald,
            }}
          >
            多视角融合特征
          </div>
        </div>
      </div>
    </div>
  );
};
