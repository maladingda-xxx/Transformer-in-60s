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
import { SceneHeader, TokenChip, VectorColumn } from '../components/SharedUI';

export const Scene2PositionalEncoding: React.FC = () => {
  const frame = useSceneFrame();
  const fps = FPS;
  const scene = SCENES[1];

  const colXs = [430, 780, 1130, 1480];

  const waveEnter = spring({
    frame: Math.max(0, frame - 35),
    fps,
    config: SPRING_SMOOTH,
  });

  const plusEnter = spring({
    frame: Math.max(0, frame - 140),
    fps,
    config: SPRING_BOUNCE,
  });

  const sumPhase = interpolate(frame, [210, 290], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Build sinusoidal SVG paths
  const buildWavePath = (freq: number, phaseShift: number, yCenter: number) => {
    const pts: string[] = [];
    for (let x = 260; x <= 1660; x += 14) {
      const norm = (x - 260) / 1400;
      const y =
        yCenter + Math.sin(norm * Math.PI * 2 * freq + phaseShift + frame * 0.04) * 26;
      pts.push(`${x === 260 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, display: 'flex' }}>
      <SceneHeader title={scene.title} subtitleEn={scene.subtitleEn} />

      {/* Sinusoidal PE Waves */}
      <svg
        width="1920"
        height="1080"
        style={{
          position: 'absolute',
          top: 0, left: 0,
          opacity: waveEnter,
          pointerEvents: 'none',
        }}
      >
        <path
          d={buildWavePath(2, 0, 255)}
          fill="none"
          stroke={COLORS.cyan}
          strokeWidth={2.5}
          opacity={0.75}
        />
        <path
          d={buildWavePath(4, Math.PI / 2, 255)}
          fill="none"
          stroke={COLORS.gold}
          strokeWidth={2.5}
          opacity={0.75}
        />
        <path
          d={buildWavePath(6, 0.8, 255)}
          fill="none"
          stroke={COLORS.violet}
          strokeWidth={2}
          opacity={0.55}
        />
        {/* Vertical sampling markers at each token */}
        {TOKENS.map((tok, i) => (
          <g key={tok.id}>
            <line
              x1={colXs[i]}
              y1={215}
              x2={colXs[i]}
              y2={315}
              stroke={tok.color}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              opacity={0.7}
            />
            <circle
              cx={colXs[i]}
              cy={255 + Math.sin((i / 3) * Math.PI * 4 + frame * 0.04) * 26}
              r={6}
              fill={tok.color}
              style={{ filter: `drop-shadow(0 0 8px ${tok.color})` }}
            />
          </g>
        ))}
      </svg>

      {/* Wave caption */}
      <div
        style={{
          position: 'absolute',
          top: 192,
          right: 84,
          opacity: waveEnter,
          fontFamily: FONT_MONO,
          fontSize: 16,
          color: COLORS.gold,
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          padding: '8px 16px',
          borderRadius: 10,
          border: `1px solid ${COLORS.gold}44`,
        }}
      >
        PE(pos) = sin / cos 多频位置波
      </div>

      {/* Token columns: Embed + PE = X */}
      {TOKENS.map((tok, i) => {
        const colSpring = spring({
          frame: Math.max(0, frame - i * 10),
          fps,
          config: SPRING_SNAPPY,
        });
        const peSpring = spring({
          frame: Math.max(0, frame - (80 + i * 12)),
          fps,
          config: SPRING_SMOOTH,
        });
        const finalValues = tok.embed.map((v, idx) => v + tok.pe[idx] * 0.5);
        const displayValues = tok.embed.map((v, idx) =>
          interpolate(sumPhase, [0, 1], [v, finalValues[idx]])
        );

        return (
          <React.Fragment key={tok.id}>
            {/* Token Header */}
            <div
              style={{
                position: 'absolute',
                left: colXs[i] - 74,
                top: 320,
              }}
            >
              <TokenChip
                text={tok.text}
                color={tok.color}
                tokenId={`pos=${i}`}
                scale={colSpring}
                opacity={colSpring}
              />
            </div>

            {/* Embedding Vector */}
            <div
              style={{
                position: 'absolute',
                left: colXs[i] - 115,
                top: 446,
                opacity: colSpring,
              }}
            >
              <VectorColumn
                values={tok.embed}
                color={tok.color}
                label="Embed"
                compact
              />
            </div>

            {/* Plus sign */}
            <div
              style={{
                position: 'absolute',
                left: colXs[i] - 18,
                top: 522,
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: 'rgba(251, 191, 36, 0.16)',
                border: `1.5px solid ${COLORS.gold}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                color: COLORS.gold,
                transform: `scale(${plusEnter})`,
                opacity: plusEnter,
                boxShadow:
                  sumPhase > 0.2
                    ? `0 0 18px ${COLORS.gold}88`
                    : 'none',
              }}
            >
              +
            </div>

            {/* PE Vector */}
            <div
              style={{
                position: 'absolute',
                left: colXs[i] + 35,
                top: 446,
                opacity: peSpring,
                transform: `translateY(${interpolate(peSpring, [0, 1], [-30, 0])}px)`,
              }}
            >
              <VectorColumn
                values={tok.pe}
                color={COLORS.gold}
                label={`PE(${i})`}
                compact
              />
            </div>

            {/* Combined Result X */}
            <div
              style={{
                position: 'absolute',
                left: colXs[i] - 49,
                top: 660,
                opacity: interpolate(frame, [195 + i * 8, 235 + i * 8], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
              }}
            >
              <VectorColumn
                values={displayValues}
                color={sumPhase > 0.8 ? COLORS.emerald : tok.color}
                label={`X_${i} (含位置)`}
                highlight={sumPhase > 0.8}
              />
            </div>
          </React.Fragment>
        );
      })}

      {/* Bottom-left helper label */}
      <div
        style={{
          position: 'absolute',
          top: 730,
          left: 110,
          fontFamily: FONT_SANS,
          fontSize: 20,
          color: COLORS.textMuted,
          opacity: sumPhase,
        }}
      >
        位置信息已注入向量 →
      </div>
    </div>
  );
};
