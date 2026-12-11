import { useEffect, useState } from 'react';

let webGL: boolean | undefined;
export function supportsWebGL() {
  if (webGL !== undefined) return webGL;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    webGL = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webGL = false;
  }
  return webGL;
}

export type VisionInput = {
  progress: number;
  x: number;
  y: number;
  inside: boolean;
  centerX: number;
  centerY: number;
  span: number;
  light: boolean;
  yaw: number;
};
export const clamp = (x: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, x));
export const motionMedia =
  '(min-width: 821px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
export function useRichMotion() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const media = matchMedia(motionMedia);
    const device = navigator as Navigator & {
      deviceMemory?: number;
      connection?: EventTarget & { saveData?: boolean };
    };
    const update = () =>
      setEnabled(
        media.matches &&
          !device.connection?.saveData &&
          (device.deviceMemory ?? 8) >= 4 &&
          (device.hardwareConcurrency || 8) >= 4,
      );
    update();
    media.addEventListener('change', update);
    device.connection?.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
      device.connection?.removeEventListener('change', update);
    };
  }, []);
  return enabled;
}
