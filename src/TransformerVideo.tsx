import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Series,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { SCENES } from './theme';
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

const SceneWrapper: React.FC<{
  duration: number;
  audioFile: string;
  children: React.ReactNode;
}> = ({ duration, audioFile, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [duration - 14, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      {children}
      <Sequence from={10}>
        <Audio src={staticFile(audioFile)} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const TransformerVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <TechBackground />
      <TopProgressHUD />
      <Series>
        {SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
              <SceneWrapper duration={scene.duration} audioFile={scene.audioFile}>
                <Comp />
              </SceneWrapper>
            </Series.Sequence>
          );
        })}
      </Series>
      <SubtitleBar />
    </AbsoluteFill>
  );
};
