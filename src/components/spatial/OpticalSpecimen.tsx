import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type { VisionInput } from './runtime';

// Each coarse triangle has 4 × 3 fine samples. Interpolating those samples
// onto the coarse faces gives all three views a common geometric register.
const PANELS = 54,
  SIDES = 10,
  U = PANELS * 4,
  V = SIDES * 3;
function buildSpecimen() {
  const tube = new THREE.TorusKnotGeometry(1, 0.245, U, V, 2, 3);
  const position = tube.getAttribute('position');
  const get = (u: number, v: number, axis: number) =>
    position.array[3 * (u * (V + 1) + v) + axis];
  const faceted = new Float32Array(position.count * 3);
  for (let u = 0; u <= U; u++)
    for (let v = 0; v <= V; v++) {
      const x = Math.min(Math.floor(u / 4) * 4, U - 4),
        y = Math.min(Math.floor(v / 3) * 3, V - 3);
      const s = (u - x) / 4,
        t = (v - y) / 3;
      for (let c = 0; c < 3; c++) {
        const a = get(x, y, c),
          b = get(x + 4, y, c),
          d = get(x, y + 3, c),
          e = get(x + 4, y + 3, c);
        faceted[3 * (u * (V + 1) + v) + c] =
          s + t < 1
            ? a * (1 - s - t) + b * s + d * t
            : b * (1 - t) + d * (1 - s) + e * (s + t - 1);
      }
    }
  tube.setAttribute('aFacet', new THREE.BufferAttribute(faceted, 3));
  // Drawing indexed triangles as points would overdraw each sample six times.
  const points = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv', 'aFacet'])
    points.setAttribute(name, tube.getAttribute(name));
  return { tube, points };
}

const vertex = /* glsl */ `
  attribute vec3 aFacet;
  uniform float uStage, uTime, uAspect, uHover, uSpan, uPx;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying vec3 vNormal, vEye;
  varying float vCloud, vMesh, vDepth, vSeed;
  void main() {
    vMesh = smoothstep(.54,.96,uStage);
    vCloud = smoothstep(.04,.44,uStage)*(1.-vMesh);
    vUv = uv;
    vSeed = fract(sin(dot(uv,vec2(517.3,219.7)))*4375.18);
    vec3 p = mix(position, aFacet, vMesh);
    #ifdef SAMPLES
      p += normal*(.006 + vCloud*(.024 + .011*sin(uv.x*62.832+uTime*1.1)));
    #endif
    vec4 eye = modelViewMatrix*vec4(p,1.);
    vEye = -eye.xyz;
    vNormal = normalize(normalMatrix*normal);
    vDepth = clamp(.50+(eye.z+10.)/max(.10,uSpan)*1.8,0.,1.);
    vec4 clip = projectionMatrix*eye;
    vec2 aspect = vec2(uAspect,1.);
    vec2 delta = (clip.xy/clip.w-uPointer)*aspect;
    float reach = exp(-dot(delta,delta)*56.)*uHover;
    clip.xy += clip.w*delta/aspect*reach*(.16+.58*vCloud);
    gl_Position = clip;
    gl_PointSize = uPx*mix(1.05,2.60,vDepth)*(.72+.55*vSeed);
  }
`;

const fragment = /* glsl */ `
  uniform float uLight;
  varying vec2 vUv;
  varying vec3 vNormal, vEye;
  varying float vCloud, vMesh, vDepth, vSeed;
  vec3 spectrum(float t) {
    return mix(mix(vec3(.18,.055,.92), vec3(.15,.43,1.), smoothstep(.06,.64,t)),
               vec3(.13,1.,.92),smoothstep(.42,.93,t));
  }
  float band(float distanceToStrip) { return exp(-distanceToStrip*distanceToStrip); }
  void main() {
    vec3 n=normalize(vNormal), eye=normalize(vEye);
    #ifdef SAMPLES
      float radius=length(gl_PointCoord-.5)*2.;
      if(radius>=1.) discard;
      float alpha=(1.-smoothstep(.22,1.,radius))*vCloud*(.65+.35*vSeed);
      vec3 ink=mix(spectrum(vDepth), vec3(.47,.88,1.),.14);
      ink=mix(ink, ink*vec3(.32,.43,.65),uLight);
      gl_FragColor=vec4(ink,alpha);
    #else
      // Analytic curved studio strip reflections: no HDRI or image downloads.
      vec3 r=reflect(-eye,n);
      float rim=pow(1.-clamp(dot(n,eye),0.,1.),2.);
      float foil=.5+.5*sin(r.x*2.7-r.y*1.7+vUv.x*6.283);
      vec3 base=mix(vec3(.027,.033,.125),vec3(.13,.027,.29),foil);
      float strip=band((r.x*.81+r.y*.55+.08)*5.5);
      float edge=band((r.y-.48+.21*r.x)*12.);
      float key=band((r.x+r.z*.65-.23)*7.);
      vec3 metal=base + spectrum(foil)*(.16+.27*rim)
                    + mix(vec3(.19,.62,1.),vec3(.68,.35,1.),foil)*strip*.72
                    + vec3(.77,.94,1.)*edge*.94 + vec3(.31,.98,.90)*key*.54;
      float groove=(.5+.5*cos(vUv.y*157.08))*(1.-smoothstep(.002,.012,fwidth(vUv.y)));
      metal *= .89+.11*groove;
      vec2 grid=vUv*vec2(${PANELS.toFixed(1)},${SIDES.toFixed(1)});
      vec3 lattice=vec3(grid,grid.x+grid.y);
      vec3 dist=abs(fract(lattice+.5)-.5)/max(fwidth(lattice),vec3(.001));
      float line=1.-smoothstep(.24,1.03,min(dist.x,min(dist.y,dist.z)));
      vec3 wire=mix(spectrum(vDepth),vec3(.75,.91,1.),.12);
      wire=mix(wire,wire*vec3(.38,.47,.69),uLight);
      vec3 bedding=mix(vec3(.008,.015,.048),vec3(.64,.74,.87),uLight);
      vec3 reconstruction=mix(bedding,wire,line*(.68+.32*rim));
      float sensor=1.-smoothstep(.04,.44,vCloud+vMesh);
      vec3 color=mix(mix(bedding,reconstruction,vMesh),metal,sensor);
      float alpha=mix(mix(.12,.22+.76*line,vMesh),1.,sensor);
      gl_FragColor=vec4(color,alpha);
    #endif
    #include <colorspace_fragment>
  }
`;

export function OpticalSpecimen({ live }: { live: RefObject<VisionInput> }) {
  const root = useRef<THREE.Group>(null),
    dots = useRef<THREE.Points>(null);
  const geometry = useMemo(buildSpecimen, []);
  const materials = useMemo(() => {
    const uniforms = {
      uStage: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uHover: { value: 0 },
      uSpan: { value: 1 },
      uPx: { value: 1 },
      uPointer: { value: new THREE.Vector2(-5, -5) },
      uLight: { value: 0 },
    };
    const base = {
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      toneMapped: false,
    };
    return {
      uniforms,
      surface: new THREE.ShaderMaterial(base),
      samples: new THREE.ShaderMaterial({
        ...base,
        defines: { SAMPLES: 1 },
        depthWrite: false,
      }),
    };
  }, []);
  useEffect(
    () => () => {
      materials.surface.dispose();
      materials.samples.dispose();
      geometry.points.dispose();
      geometry.tube.dispose();
    },
    [materials, geometry],
  );

  useFrame(({ clock, viewport, size, gl }, delta) => {
    if (!root.current || !live.current) return;
    const { x, y, inside, centerX, centerY, span, progress, light, yaw } =
      live.current;
    const dt = Math.min(0.06, delta),
      t = clock.elapsedTime,
      u = materials.uniforms;
    u.uTime.value = t;
    u.uAspect.value = size.width / Math.max(1, size.height);
    u.uStage.value = THREE.MathUtils.damp(
      u.uStage.value,
      THREE.MathUtils.clamp(progress, 0, 1),
      10,
      dt,
    );
    u.uHover.value = THREE.MathUtils.damp(
      u.uHover.value,
      inside ? 1 : 0,
      9,
      dt,
    );
    u.uPointer.value.set(x, y);
    u.uLight.value = light ? 1 : 0;
    u.uPx.value = gl.getPixelRatio();
    u.uSpan.value = Math.max(0.01, span * viewport.height);
    root.current.position.set(
      centerX * viewport.width * 0.5,
      centerY * viewport.height * 0.5,
      0,
    );
    root.current.scale.setScalar(u.uSpan.value / 3.35);
    root.current.rotation.x = THREE.MathUtils.damp(
      root.current.rotation.x,
      0.16 + 0.2 * u.uStage.value + (inside ? y - centerY : 0) * 0.1,
      7,
      dt,
    );
    root.current.rotation.y = THREE.MathUtils.damp(
      root.current.rotation.y,
      -0.2 +
        0.48 * u.uStage.value +
        yaw +
        (inside ? x - centerX : 0) * 0.14 +
        0.045 * Math.sin(t * 0.23),
      7,
      dt,
    );
    root.current.rotation.z = -0.28 + 0.035 * Math.sin(t * 0.21);
    if (dots.current)
      dots.current.visible = u.uStage.value > 0.04 && u.uStage.value < 0.96;
  });
  return (
    <group ref={root} dispose={null} rotation={[0.16, -0.2, -0.28]}>
      <mesh
        geometry={geometry.tube}
        material={materials.surface}
        renderOrder={1}
        frustumCulled={false}
      />
      <points
        ref={dots}
        geometry={geometry.points}
        material={materials.samples}
        renderOrder={2}
        frustumCulled={false}
      />
    </group>
  );
}
