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
} from '../theme';
import { FlowCurve, SceneHeader } from '../components/SharedUI';

const RAW_BARS = [1.85, -1.42, 0.95, 2.35, -0.78, 1.15];
const NORM_BARS = [0.62, -1.18, 0.12, 1.38, -0.82, 0.28];

export const Scene6ResidualLayerNorm: React.FC = () => {
  const frame = useSceneFrame();
  const fps = FPS;
  const scene = SCENES[5];

  const mainEnter = spring({ frame, fps, config: SPRING_SNAPPY });
  const bypassDraw = interpolate(frame, [45, 145], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const addSpring = spring({
    frame: Math.max(0, frame - 150),
    fps,
    config: SPRING_BOUNCE,
  });
  const normPhase = interpolate(frame, [235, 340], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lnEnter = spring({
    frame: Math.max(0, frame - 210),
    fps,
    config: SPRING_SMOOTH,
  });

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, display: 'flex' }}>
      <SceneHeader title={scene.title} subtitleEn={scene.subtitleEn} />

      {/* Left: Residual Connection Diagram */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        {/* Main trunk */}
        <FlowCurve
          x1={190}
          y1={560}
          x2={350}
          y2={560}
          color={COLORS.cyan}
          strokeWidth={4}
          drawProgress={mainEnter}
          particlePhase={(frame * 0.02) % 1}
        />
        <FlowCurve
          x1={630}
          y1={560}
          x2={790}
          y2={560}
          color={COLORS.emerald}
          strokeWidth={4}
          drawProgress={mainEnter}
          particlePhase={(frame * 0.02 + 0.3) % 1}
        />
        {/* Residual Bypass Arc (x -> +) */}
        <FlowCurve
          x1={250}
          y1={560}
          x2={830}
          y2={520}
          cx1={280}
          cy1={290}
          cx2={800}
          cy2={290}
          color={COLORS.coral}
          strokeWidth={5}
          drawProgress={bypassDraw}
          particlePhase={(frame * 0.025) % 1}
        />
        {/* From + to LayerNorm */}
        <FlowCurve
          x1={870}
          y1={560}
          x2={1060}
          y2={560}
          color={COLORS.gold}
          strokeWidth={4.5}
          drawProgress={addSpring}
          particlePhase={(frame * 0.03) % 1}
        />
      </svg>

      {/* Input X */}
      <div
        style={{
          position: 'absolute',
          left: 95,
          top: 515,
          padding: '18px 26px',
          borderRadius: 14,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${COLORS.cyan}`,
          fontFamily: FONT_MONO,
          fontSize: 24,
          fontWeight: 700,
          color: COLORS.cyan,
          opacity: mainEnter,
        }}
      >
        输入 X
      </div>

      {/* Bypass label */}
      <div
        style={{
          position: 'absolute',
          left: 410,
          top: 295,
          padding: '10px 22px',
          borderRadius: 12,
          backgroundColor: 'rgba(251, 113, 133, 0.14)',
          border: `1.5px solid ${COLORS.coral}`,
          fontFamily: FONT_SANS,
          fontSize: 20,
          fontWeight: 700,
          color: COLORS.coral,
          opacity: bypassDraw,
        }}
      >
        残差高速通道 (保留原始特征 X)
      </div>

      {/* Sublayer Attention Box */}
      <div
        style={{
          position: 'absolute',
          left: 350,
          top: 495,
          width: 280,
          height: 130,
          borderRadius: 18,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${COLORS.violet}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          opacity: mainEnter,
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: COLORS.textPrimary }}>
          Attention 子层
        </span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.violet }}>
          Sublayer(X)
        </span>
      </div>

      {/* Addition Node (+) */}
      <div
        style={{
          position: 'absolute',
          left: 790,
          top: 520,
          width: 80,
          height: 80,
          borderRadius: '50%',
          backgroundColor: 'rgba(251, 191, 36, 0.16)',
          border: `2.5px solid ${COLORS.gold}`,
          boxShadow: `0 0 28px ${COLORS.gold}55`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_MONO,
          fontSize: 38,
          fontWeight: 800,
          color: COLORS.gold,
          transform: `scale(${addSpring})`,
          opacity: addSpring,
        }}
      >
        +
      </div>

      {/* Right: LayerNorm Distribution Stabilization Card */}
      <div
        style={{
          position: 'absolute',
          left: 1065,
          top: 270,
          width: 740,
          height: 550,
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${COLORS.emerald}`,
          boxShadow: '0 0 36px rgba(52, 211, 153, 0.16)',
          padding: '28px 34px',
          opacity: lnEnter,
          transform: `translateX(${interpolate(lnEnter, [0, 1], [36, 0])}px)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: COLORS.emerald }}>
              LayerNorm 层归一化
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 17, color: COLORS.textMuted, marginTop: 4 }}>
              将每个 Token 的特征分布拉回稳定区间
            </div>
          </div>
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(52, 211, 153, 0.14)',
              border: `1px solid ${COLORS.emerald}`,
              fontFamily: FONT_MONO,
              fontSize: 18,
              color: COLORS.emerald,
            }}
          >
            μ = 0, σ = 1
          </div>
        </div>

        {/* Animated Bar Chart Centering around 0-axis */}
        <div
          style={{
            position: 'relative',
            height: 330,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            padding: '0 24px',
          }}
        >
          {/* Zero baseline */}
          <div
            style={{
              position: 'absolute',
              left: 20,
              right: 20,
              top: '50%',
              height: 2,
              backgroundColor: 'rgba(148, 163, 184, 0.4)',
            }}
          />
          {RAW_BARS.map((raw, idx) => {
            const val = interpolate(normPhase, [0, 1], [raw, NORM_BARS[idx]]);
            const barH = Math.abs(val) * 62;
            const isPos = val >= 0;
            const barColor = normPhase > 0.7 ? COLORS.emerald : COLORS.coral;

            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  width: 68,
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    bottom: isPos ? '50%' : undefined,
                    top: isPos ? undefined : '50%',
                    width: 48,
                    height: barH,
                    borderRadius: isPos ? '8px 8px 0 0' : '0 0 8px 8px',
                    backgroundColor: `${barColor}55`,
                    border: `2px solid ${barColor}`,
                    boxShadow: `0 0 16px ${barColor}44`,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: isPos ? `calc(50% - ${barH + 28}px)` : `calc(50% + ${barH + 8}px)`,
                    fontFamily: FONT_MONO,
                    fontSize: 15,
                    fontWeight: 700,
                    color: COLORS.textPrimary,
                  }}
                >
                  {val.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: COLORS.textMuted,
            textAlign: 'center',
          }}
        >
          {normPhase < 0.5 ? '归一化前：数值波动剧烈' : '归一化后：分布平滑稳定，训练更高效'}
        </div>
      </div>
    </div>
  );
};
