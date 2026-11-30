import React from 'react';
import { useCurrentFrame } from 'remotion';

let overrideFrame: number | null = null;

export const setOverrideFrame = (f: number | null) => {
  overrideFrame = f;
};

export const FrameProvider: React.FC<{
  frame: number;
  children: React.ReactNode;
}> = ({ children }) => <>{children}</>;

export const useSceneFrame = (): number => {
  if (overrideFrame !== null) {
    return overrideFrame;
  }
  return useCurrentFrame();
};
