import React from 'react';
import { interpolate, spring } from 'remotion';
import {
  COLORS,
  FONT_MONO,
  FONT_SANS,
  FPS,
  SCENES,
  SPRING_SNAPPY,
  TOTAL_FRAMES,
} from '../theme';
import { useSceneFrame } from '../frameContext';

export const TechBackground: React.FC = () => {
  const frame = useSceneFrame();
  const gridOffset = (frame * 0.25) % 60;

  const vLines: number[] = [];
  for (let x = 0; x <= 1920; x += 60) vLines.push(x);
  const hLines: number[] = [];
  for (let y = 0; y <= 1080; y += 60) hLines.push(y);

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 1920,
        height: 1080,
        backgroundColor: COLORS.bgDeep,
        display: 'flex',
        overflow: 'hidden',
      }}
    >
      {/* 3B1B-style radial ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1920,
          height: 1080,
          background:
            'radial-gradient(circle at 50% 42%, rgba(88, 196, 221, 0.11) 0%, rgba(167, 139, 250, 0.05) 38%, rgba(7, 11, 20, 0.96) 80%)',
        }}
      />
      {/* Crisp coordinate grid */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {vLines.map((x) => (
          <line
            key={`v-${x}`}
            x1={x + gridOffset}
            y1={0}
            x2={x + gridOffset}
            y2={1080}
            stroke="rgba(56, 189, 248, 0.045)"
            strokeWidth="1"
          />
        ))}
        {hLines.map((y) => (
          <line
            key={`h-${y}`}
            x1={0}
            y1={y + gridOffset * 0.5}
            x2={1920}
            y2={y + gridOffset * 0.5}
            stroke="rgba(56, 189, 248, 0.045)"
            strokeWidth="1"
          />
        ))}
      </svg>
      {/* Subtle ambient math particles */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = ((i * 173 + 90) % 1840) + 40;
        const baseY = ((i * 251 + 120) % 900) + 90;
        const y = baseY + Math.sin(frame * 0.025 + i * 1.4) * 14;
        const opacity = 0.16 + 0.1 * Math.sin(frame * 0.04 + i);
        const size = i % 3 === 0 ? 5 : 3;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              backgroundColor:
                i % 3 === 0
                  ? COLORS.cyan
                  : i % 3 === 1
                  ? COLORS.gold
                  : COLORS.violet,
              opacity,
            }}
          />
        );
      })}
    </div>
  );
};

export const TopProgressHUD: React.FC = () => {
  const frame = useSceneFrame();
  const activeIdx = SCENES.findIndex(
    (s) => frame >= s.start && frame < s.start + s.duration
  );
  const currentIdx = activeIdx === -1 ? SCENES.length - 1 : activeIdx;
  const globalPct = Math.min(100, (frame / TOTAL_FRAMES) * 100);

  return (
    <div
      style={{
        position: 'absolute',
        top: 24,
        left: 64,
        right: 64,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        {SCENES.map((s, idx) => {
          const isActive = idx === currentIdx;
          const isPast = idx < currentIdx;
          return (
            <div
              key={s.id}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px 8px',
                borderRadius: 8,
                backgroundColor: isActive
                  ? 'rgba(88, 196, 221, 0.18)'
                  : isPast
                  ? 'rgba(52, 211, 153, 0.09)'
                  : 'rgba(15, 23, 42, 0.65)',
                border: `1.5px solid ${
                  isActive
                    ? COLORS.cyan
                    : isPast
                    ? 'rgba(52, 211, 153, 0.4)'
                    : 'rgba(148, 163, 184, 0.18)'
                }`,
                color: isActive
                  ? COLORS.textPrimary
                  : isPast
                  ? COLORS.emerald
                  : COLORS.textMuted,
                fontFamily: FONT_SANS,
                fontSize: 15,
                fontWeight: isActive ? 700 : 400,
                whiteSpace: 'nowrap',
              }}
            >
              {s.shortLabel}
            </div>
          );
        })}
      </div>
      {/* Thin global progress bar */}
      <div
        style={{
          display: 'flex',
          height: 4,
          width: '100%',
          backgroundColor: 'rgba(148, 163, 184, 0.16)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${globalPct}%`,
            background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.violet}, ${COLORS.emerald})`,
          }}
        />
      </div>
    </div>
  );
};

export const SceneHeader: React.FC<{
  title: string;
  subtitleEn: string;
}> = ({ title, subtitleEn }) => {
  const frame = useSceneFrame();

  const enter = spring({
    frame,
    fps: FPS,
    config: SPRING_SNAPPY,
  });
  const y = interpolate(enter, [0, 1], [-18, 0]);
  const opacity = interpolate(enter, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 94,
        left: 68,
        transform: `translateY(${y}px)`,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <div
        style={{
          display: 'flex',
          fontFamily: FONT_SANS,
          fontSize: 34,
          fontWeight: 700,
          color: COLORS.textPrimary,
          letterSpacing: 0.5,
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: 'flex',
          fontFamily: FONT_MONO,
          fontSize: 16,
          color: COLORS.cyan,
          letterSpacing: 1.2,
          textTransform: 'uppercase',
          opacity: 0.9,
        }}
      >
        {subtitleEn}
      </div>
    </div>
  );
};

export const SubtitleBar: React.FC = () => {
  const frame = useSceneFrame();
  const activeScene = SCENES.find(
    (s) => frame >= s.start && frame < s.start + s.duration
  );
  if (!activeScene) return null;

  const localFrame = frame - activeScene.start;
  const activeCue = activeScene.cues.find(
    (c) => localFrame >= c.fromOffset && localFrame < c.toOffset
  );

  if (!activeCue) return null;

  const cueProgress = localFrame - activeCue.fromOffset;
  const fadeIn = interpolate(cueProgress, [0, 10], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    activeCue.toOffset - localFrame,
    [0, 10],
    [0, 1],
    { extrapolateRight: 'clamp' }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 34,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity,
      }}
    >
      <div
        style={{
          display: 'flex',
          padding: '12px 34px',
          borderRadius: 14,
          backgroundColor: 'rgba(7, 11, 20, 0.9)',
          border: '1.5px solid rgba(88, 196, 221, 0.38)',
          fontFamily: FONT_SANS,
          fontSize: 30,
          fontWeight: 700,
          color: COLORS.textPrimary,
          letterSpacing: 0.5,
        }}
      >
        {activeCue.text}
      </div>
    </div>
  );
};

export const TokenChip: React.FC<{
  text: string;
  color: string;
  tokenId?: string;
  scale?: number;
  opacity?: number;
  glow?: boolean;
  width?: number;
}> = ({
  text,
  color,
  tokenId,
  scale = 1,
  opacity = 1,
  glow = false,
  width = 148,
}) => {
  return (
    <div
      style={{
        width,
        padding: '12px 16px',
        borderRadius: 14,
        backgroundColor: glow ? `${color}22` : 'rgba(15, 23, 42, 0.92)',
        border: `2px solid ${color}`,
        transform: `scale(${scale})`,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
      }}
    >
      <span
        style={{
          fontFamily: FONT_SANS,
          fontSize: 32,
          fontWeight: 700,
          color: COLORS.textPrimary,
        }}
      >
        {text}
      </span>
      {tokenId && (
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 13,
            color,
            opacity: 0.95,
          }}
        >
          {tokenId.startsWith('pos=') || tokenId.startsWith('K_')
            ? tokenId
            : `ID #${tokenId}`}
        </span>
      )}
    </div>
  );
};

export const VectorColumn: React.FC<{
  values: number[];
  color: string;
  label?: string;
  progress?: number;
  compact?: boolean;
  highlight?: boolean;
}> = ({
  values,
  color,
  label,
  progress = 1,
  compact = false,
  highlight = false,
}) => {
  const cellW = compact ? 64 : 84;
  const cellH = compact ? 30 : 40;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      {label && (
        <div
          style={{
            display: 'flex',
            fontFamily: FONT_MONO,
            fontSize: compact ? 13 : 16,
            fontWeight: 700,
            color,
          }}
        >
          {label}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          padding: 6,
          borderRadius: 10,
          backgroundColor: highlight ? `${color}18` : 'rgba(15, 23, 42, 0.88)',
          border: `1.5px solid ${highlight ? color : `${color}88`}`,
        }}
      >
        {values.map((v, i) => {
          const val = v * progress;
          const intensity = Math.min(0.45, Math.abs(val) * 0.42);
          return (
            <div
              key={i}
              style={{
                width: cellW,
                height: cellH,
                borderRadius: 6,
                backgroundColor:
                  val >= 0
                    ? `rgba(88, 196, 221, ${0.12 + intensity})`
                    : `rgba(244, 114, 182, ${0.12 + intensity})`,
                border: `1px solid ${color}44`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontSize: compact ? 13 : 16,
                fontWeight: 700,
                color: COLORS.textPrimary,
              }}
            >
              {val >= 0 ? `+${val.toFixed(2)}` : val.toFixed(2)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const FlowCurve: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx1?: number;
  cy1?: number;
  cx2?: number;
  cy2?: number;
  color: string;
  strokeWidth?: number;
  drawProgress: number;
  particlePhase: number;
  opacity?: number;
  showParticle?: boolean;
}> = ({
  x1,
  y1,
  x2,
  y2,
  cx1,
  cy1,
  cx2,
  cy2,
  color,
  strokeWidth = 3,
  drawProgress,
  particlePhase,
  opacity = 1,
  showParticle = true,
}) => {
  const midY = (y1 + y2) / 2;
  const c1x = cx1 ?? x1;
  const c1y = cy1 ?? midY;
  const c2x = cx2 ?? x2;
  const c2y = cy2 ?? midY;

  const d = `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
  const clamped = Math.max(0, Math.min(1, drawProgress));
  if (clamped <= 0.01) return null;

  // Evaluate cubic bezier at t for flowing particle
  const t = particlePhase % 1;
  const u = 1 - t;
  const px =
    u * u * u * x1 +
    3 * u * u * t * c1x +
    3 * u * t * t * c2x +
    t * t * t * x2;
  const py =
    u * u * u * y1 +
    3 * u * u * t * c1y +
    3 * u * t * t * c2y +
    t * t * t * y2;

  return (
    <g opacity={opacity * clamped}>
      {/* Soft 3B1B glow halo */}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth * 2.5}
        strokeLinecap="round"
        opacity={0.22}
      />
      {/* Core crisp curve */}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {showParticle && clamped > 0.75 && (
        <>
          <circle
            cx={px}
            cy={py}
            r={Math.max(7, strokeWidth * 1.9)}
            fill={color}
            opacity={0.35}
          />
          <circle
            cx={px}
            cy={py}
            r={Math.max(4, strokeWidth * 1.1)}
            fill="#FFFFFF"
          />
        </>
      )}
    </g>
  );
};
