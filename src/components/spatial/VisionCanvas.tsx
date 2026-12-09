import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import { DroneFlight } from '../HeroDrone';
import { OpticalSpecimen } from './OpticalSpecimen';
import type { VisionInput } from './runtime';

function Health({ ready, failed }: { ready: () => void; failed: () => void }) {
  const gl = useThree((s) => s.gl);
  const frames = useRef(0);
  const slow = useRef(0);
  useFrame((_, dt) => {
    if (++frames.current === 2) ready();
    // Ignore compilation/startup and isolated pauses. Prefer the illustration
    // to running an expensive software renderer at an unusable frame rate.
    if (frames.current > 18 && dt < 1) {
      slow.current = Math.max(0, slow.current + (dt > 0.095 ? 1 : -2));
      if (slow.current === 26) failed();
    }
  });
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', failed);
    return () => canvas.removeEventListener('webglcontextlost', failed);
  }, [gl, failed]);
  return null;
}

export default function VisionCanvas({
  live,
  active,
  target,
  destroyed,
  ready,
  failed,
}: {
  live: RefObject<VisionInput>;
  active: boolean;
  target: RefObject<HTMLButtonElement | null>;
  destroyed: boolean;
  ready: () => void;
  failed: () => void;
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[0.8, 1.4]}
      camera={{ position: [0, 0, 10], fov: 40, near: 0.1, far: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <Health ready={ready} failed={failed} />
      <ambientLight intensity={0.78} />
      <directionalLight position={[4, 6, 7]} color="#b8f6ff" intensity={2.1} />
      <directionalLight
        position={[-4, 2, 3]}
        color="#a985ff"
        intensity={1.35}
      />
      <OpticalSpecimen live={live} />
      <DroneFlight destroyed={destroyed} targetRef={target} />
    </Canvas>
  );
}
