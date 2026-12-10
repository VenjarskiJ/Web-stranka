import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/addons/loaders/DRACOLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import FilmFX from './FilmFX';
import type { Signal } from './signal';

type Props = {live:RefObject<Signal>; active:boolean; ready:()=>void; failed:()=>void; light:boolean};
const asset=(file:string)=>'./models/'+file;
function normalize(obj:T.Group,width:number) {
  const box=new T.Box3().setFromObject(obj), center=box.getCenter(new T.Vector3()), size=box.getSize(new T.Vector3());
  const root=new T.Group(); obj.position.sub(center); root.add(obj); root.scale.setScalar(width/Math.max(size.x,size.y,size.z)); return root;
}
function release(root:T.Group) {
  const mats=new Set<T.Material>(), tex=new Set<T.Texture>();
  root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m));}});
  mats.forEach(m=>{Object.values(m).forEach(v=>{if(v instanceof T.Texture)tex.add(v);});m.dispose();});
  tex.forEach(t=>{t.dispose();if(typeof ImageBitmap!=='undefined' && t.image instanceof ImageBitmap)t.image.close();});
}
function useFilmAssets(failed:()=>void) {
  const [assets,setAssets]=useState<{radio:T.Group;drone:T.Group;env:T.DataTexture}>();
  useEffect(()=>{
    let alive=true;
    const cleanup:(()=>void)[]=[];
    const own=(dispose:()=>void)=>{if(alive)cleanup.push(dispose);else dispose();};
    const mgr=new T.LoadingManager();
    const draco=new DRACOLoader(mgr).setDecoderPath(DRACO_GLTF_CONFIG).setWorkerLimit(1);
    const loader=new GLTFLoader(mgr).setDRACOLoader(draco);
    const model=async(file:string,width:number)=>{const {scene}=await loader.loadAsync(asset(file));own(()=>release(scene));return normalize(scene,width);};
    // Defer one task: React's development strict-mode probe never starts a duplicate download.
    const id=window.setTimeout(()=>{
      Promise.all([model('boombox.glb',2.92),model('ingenuity.glb',.67),new HDRLoader(mgr).loadAsync(asset('studio.hdr')).then(t=>{own(()=>t.dispose());t.mapping=T.EquirectangularReflectionMapping;return t;})])
        .then(([radio,drone,env])=>{if(alive)setAssets({radio,drone,env});})
        .catch(error=>{if(alive){console.warn('Signal Room: could not load studio assets.',error);failed();}});
    },0);
    return ()=>{alive=false;clearTimeout(id);mgr.abort();draco.dispose();cleanup.forEach(fn=>fn());};
  },[failed]);
  return assets;
}

function Dust({live}:{live:RefObject<Signal>}) {
  const coords=useMemo(()=>{let seed=17;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    return Float32Array.from({length:2600*3},(_,i)=>(rand()-.5)*[12,8,7][i%3]);},[]);
  const uniforms=useMemo(()=>({uTime:{value:0},uMouse:{value:new T.Vector2()},uBeat:{value:0},uRemix:{value:0}}),[]);
  useFrame((_,dt)=>{const s=live.current;uniforms.uTime.value+=Math.min(.06,dt);
    uniforms.uMouse.value.set(s.x*2.7,s.y*1.7);uniforms.uBeat.value=s.pulse;uniforms.uRemix.value=+s.unlocked;});
  return <points frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[coords,3]}/></bufferGeometry>
    <shaderMaterial uniforms={uniforms} transparent depthWrite={false} blending={T.AdditiveBlending}
      vertexShader={`uniform float uTime,uBeat;uniform vec2 uMouse; varying float hue;void main(){
        vec3 p=position;float t=uTime*.16;float a=sin(p.z*1.31+t)+.48*cos(p.x*.83-t);
        p.xy+=.32*vec2(cos(a+p.y),sin(a+p.x));vec2 d=p.xy-uMouse;float l=length(d);
        p.xy+=(d+vec2(-d.y,d.x)*1.3)*exp(-l*l*.78)*(.52+uBeat*.85);
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(7./max(1.,-mv.z),1.,3.);hue=fract(position.x*23.61+position.z);
      }`}
      fragmentShader={`varying float hue;uniform float uRemix;void main(){float d=length(gl_PointCoord-.5)*2.;
        vec3 c=mix(vec3(.4,.22,.85),vec3(.8,.96,.48),smoothstep(.49,.8,hue));gl_FragColor=vec4(mix(c,c.brg,uRemix*.7),(1.-smoothstep(.18,1.,d))*.56);}`}/>
  </points>;
}
function Scene({live,ready,failed,light}:Props) {
  const {scene,gl,camera}=useThree(), assets=useFilmAssets(failed);
  const radio=useRef<T.Group>(null),drone=useRef<T.Group>(null), elapsed=useRef(0),frames=useRef(0),slow=useRef(0);
  const [v,ray,forward,aim]=useMemo(()=>Array.from({length:4},()=>new T.Vector3()),[]);
  useEffect(()=>{const canvas=gl.domElement;canvas.addEventListener('webglcontextlost',failed);return()=>canvas.removeEventListener('webglcontextlost',failed);},[gl,failed]);
  useEffect(()=>{if(!assets)return;scene.environment=assets.env;scene.environmentIntensity=.58;return()=>{scene.environment=null;};},[assets,scene]);
  useFrame((_,raw)=>{
    if(!assets || !radio.current || !drone.current)return;
    const dt=Math.min(.06,raw),k=1-Math.exp(-dt*5),s=live.current,t=(elapsed.current+=dt),p=s.game?0:s.scroll;
    const a=s.orbit+.24+s.x*.075+p*1.38,dist=5.75-.88*p;
    v.set(Math.sin(a)*dist,1.72+s.y*.18+Math.sin(p*2.4)*1.3,Math.cos(a)*dist);
    if(frames.current===0)camera.position.copy(v);else camera.position.lerp(v,k);
    aim.set(0,.08+p*.23,0);camera.lookAt(aim);camera.updateMatrixWorld();
    radio.current.position.y=.045*Math.sin(t*.8);radio.current.rotation.z=.022*Math.sin(t*.52)+s.pulse*.023;
    const px=s.game?s.pilotX:.63*Math.sin(t*.29+.97),py=s.game?s.pilotY:.44+.09*Math.sin(t*.61);
    ray.set(px,py,.5).unproject(camera).sub(camera.position).normalize();camera.getWorldDirection(forward);
    drone.current.position.copy(camera.position).addScaledVector(ray,3.54/ray.dot(forward));
    drone.current.rotation.set(.07*Math.sin(t*2.1),t*.48,-.10*Math.cos(t*1.7));drone.current.scale.setScalar(s.game?.63:.54);
    if(++frames.current===2)ready();
    if(frames.current>35 && raw<1){slow.current=Math.max(0,slow.current+(raw>.12?1:-2));if(slow.current===30)failed();}
  });
  return <><color attach="background" args={[light?'#2a2435':'#191423']}/>
    <hemisphereLight args={['#ffe9db','#7676ab',.55]}/>
    <directionalLight position={[3,5,4]} color="#fff4dd" intensity={1.1}/>
    <directionalLight position={[-3,1,-2]} color="#ab87ff" intensity={1.65}/>
    <pointLight position={[1,-1,2.4]} color="#ff9a54" intensity={1.2}/>
    {assets && <><group ref={radio}><primitive object={assets.radio} dispose={null}/></group><group ref={drone}><primitive object={assets.drone} dispose={null}/></group></>}
    <Dust live={live}/><FilmFX live={live}/>
  </>;
}
export default function StageCanvas(props:Props) {
  return <Canvas frameloop={props.active?'always':'never'} dpr={[1,1.35]} camera={{position:[1.4,1.72,5.6],fov:36,near:.085,far:45}}
    gl={{antialias:false,alpha:false,powerPreference:'high-performance'}}>
    <Scene {...props}/>
  </Canvas>;
}
