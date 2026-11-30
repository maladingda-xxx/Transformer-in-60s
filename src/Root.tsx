import React from 'react';
import { Composition } from 'remotion';
import { TransformerVideo } from './TransformerVideo';
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TransformerExplainer"
      component={TransformerVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
