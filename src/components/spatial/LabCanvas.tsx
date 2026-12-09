import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
type Theme = 'dark' | 'light';

function LatentBust({
  quality,
  theme,
  reducedMotion,
}: {
  quality: number;
  theme: Theme;
  reducedMotion: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const count = 5600;
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const random = (index: number, offset: number) => {
      const value = Math.sin(index * 91.73 + offset * 47.11) * 43758.5453;
      return value - Math.floor(value);
    };

    for (let index = 0; index < count; index += 1) {
      if (index < 3500) {
        const yUnit = random(index, 1) * 2 - 1;
        const angle = random(index, 2) * Math.PI * 2;
        const radius = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
        positions[index * 3] = Math.cos(angle) * radius * 0.72;
        positions[index * 3 + 1] = yUnit * 0.94 + 0.37;
        positions[index * 3 + 2] =
          Math.sin(angle) * radius * 0.61 +
          Math.exp(-Math.pow(yUnit + 0.02, 2) * 12) * 0.06;
      } else {
        const t = random(index, 3);
        const angle = random(index, 4) * Math.PI * 2;
        const width = 0.36 + t * 0.92;
        positions[index * 3] = Math.cos(angle) * width;
        positions[index * 3 + 1] = -0.55 - t * 0.76;
        positions[index * 3 + 2] = Math.sin(angle) * (0.33 + t * 0.2);
      }
    }

    const nextGeometry = new THREE.BufferGeometry();
    nextGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3),
    );
    return nextGeometry;
  }, []);

  useEffect(() => {
    geometry.setDrawRange(0, Math.floor(count * (0.18 + quality * 0.82)));
  }, [geometry, quality]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    if (!group.current || reducedMotion) return;
    group.current.rotation.y += delta * (0.12 + quality * 0.18);
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.025;
  });

  return (
    <group ref={group}>
      <points geometry={geometry}>
        <pointsMaterial
          color={
            quality > 0.9 ? '#67ffbf' : theme === 'dark' ? '#58e8ff' : '#167a91'
          }
          size={0.024}
          sizeAttenuation
          transparent
          opacity={0.72 + quality * 0.24}
          depthWrite={false}
          blending={
            theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending
          }
        />
      </points>
      <mesh scale={[0.79, 1.02, 0.68]} position={[0, 0.36, 0]}>
        <icosahedronGeometry args={[1, 3]} />
        <meshBasicMaterial
          color={quality > 0.9 ? '#67ffbf' : '#7758ff'}
          wireframe
          transparent
          opacity={0.025 + quality * 0.07}
        />
      </mesh>
    </group>
  );
}

function CameraRig({
  angle,
  index,
  quality,
  theme,
}: {
  angle: number;
  index: number;
  quality: number;
  theme: Theme;
}) {
  const group = useRef<THREE.Group>(null);
  const radians = THREE.MathUtils.degToRad(angle);
  const position = useMemo<[number, number, number]>(
    () => [Math.sin(radians) * 3.15, 0.24, Math.cos(radians) * 3.15],
    [radians],
  );
  const lineGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([...position, 0, 0.15, 0]), 3),
    );
    return geometry;
  }, [position]);

  useEffect(() => () => lineGeometry.dispose(), [lineGeometry]);

  useFrame(() => group.current?.lookAt(0, 0.18, 0));

  const colors = ['#53ecff', '#a968ff', '#ff62b2'];
  return (
    <>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial
          color={colors[index]}
          transparent
          opacity={0.12 + quality * 0.18}
        />
      </lineSegments>
      <group ref={group} position={position} scale={0.66}>
        <mesh>
          <boxGeometry args={[0.34, 0.22, 0.24]} />
          <meshBasicMaterial
            color={theme === 'dark' ? colors[index] : '#235e70'}
            wireframe
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[0, 0.16, -0.01]}>
          <boxGeometry args={[0.13, 0.08, 0.11]} />
          <meshBasicMaterial
            color={colors[index]}
            wireframe
            transparent
            opacity={0.7}
          />
        </mesh>
        <mesh position={[0, 0, 0.15]}>
          <torusGeometry args={[0.082, 0.017, 7, 22]} />
          <meshBasicMaterial color={colors[index]} transparent opacity={0.92} />
        </mesh>
        <mesh position={[0, 0, 0.155]}>
          <circleGeometry args={[0.05, 20]} />
          <meshBasicMaterial color={colors[index]} transparent opacity={0.42} />
        </mesh>
      </group>
    </>
  );
}

function CalibrationScene({
  angles,
  quality,
  theme,
  reducedMotion,
}: {
  angles: number[];
  quality: number;
  theme: Theme;
  reducedMotion: boolean;
}) {
  const orbit = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (orbit.current && !reducedMotion)
      orbit.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.16) * 0.08;
  });

  return (
    <>
      <ambientLight intensity={theme === 'dark' ? 0.65 : 1.4} />
      <directionalLight position={[2, 4, 3]} intensity={1.8} color="#adf5ff" />
      <group ref={orbit}>
        <LatentBust
          quality={quality}
          theme={theme}
          reducedMotion={reducedMotion}
        />
        {angles.map((angle, index) => (
          <CameraRig
            key={index}
            angle={angle}
            index={index}
            quality={quality}
            theme={theme}
          />
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.36, 0]}>
          <torusGeometry args={[2.85, 0.008, 4, 180]} />
          <meshBasicMaterial color="#51eaff" transparent opacity={0.2} />
        </mesh>
      </group>
    </>
  );
}

function ContextWatch({ onLoss }: { onLoss: () => void }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.domElement.addEventListener('webglcontextlost', onLoss);
    return () => gl.domElement.removeEventListener('webglcontextlost', onLoss);
  }, [gl, onLoss]);
  return null;
}

export default function LabCanvas(props: {
  angles: number[];
  quality: number;
  theme: Theme;
  reducedMotion: boolean;
  onLoss: () => void;
}) {
  return (
    <Canvas
      dpr={[0.65, 1.15]}
      camera={{ position: [4.6, 2.15, 7.6], fov: 42 }}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
    >
      <ContextWatch onLoss={props.onLoss} />
      <CalibrationScene {...props} />
    </Canvas>
  );
}
