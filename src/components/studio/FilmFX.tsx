import { useEffect, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector2 } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { Signal } from './signal';

const lens = {
  uniforms: { tDiffuse:{value:null}, speed:{value:0}, age:{value:9}, voice:{value:0}, aspect:{value:1}, remix:{value:0} },
  vertexShader:'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
    varying vec2 vUv; uniform sampler2D tDiffuse; uniform float speed,age,voice,aspect,remix;
    void main(){
      vec2 p=vUv-.5; vec2 q=p*vec2(aspect,1.);
      float r=length(q), wave=exp(-pow((r-age*.76)*12.,2.))*exp(-age*2.7);
      vec2 uv=clamp(vUv+p*(dot(p,p)*speed*.035+wave*.028),.001,.999);
      vec2 split=p*(speed*.008+wave*.012);
      vec3 col=vec3(texture2D(tDiffuse,uv+split).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-split).b);
      vec3 tint=.52+.46*cos(6.283*(voice*.23+vec3(.05,.34,.66)));
      col+=wave*tint*.4; col=mix(col,col.brg,remix*.26);
      gl_FragColor=vec4(col,1.);
    }`,
};
export default function FilmFX({live}:{live:RefObject<Signal>}) {
  const {gl,scene,camera,size,viewport}=useThree();
  const pipe=useRef<{c:EffectComposer;f:ShaderPass;b:UnrealBloomPass} | null>(null);
  useEffect(()=>{
    const c=new EffectComposer(gl), raw=new RenderPass(scene,camera);
    const b=new UnrealBloomPass(new Vector2(1,1),.12,.4,1.52), f=new ShaderPass(lens), out=new OutputPass();
    [raw,b,f,out].forEach(pass=>c.addPass(pass)); pipe.current={c,f,b};
    return ()=>{ pipe.current=null; [raw,b,f,out].forEach(p=>p.dispose()); c.dispose(); };
  },[gl,scene,camera]);
  useEffect(()=>{const p=pipe.current;if(p){p.c.setPixelRatio(viewport.dpr);p.c.setSize(size.width,size.height);p.f.uniforms.aspect.value=size.width/size.height;}},[gl,scene,camera,size.width,size.height,viewport.dpr]);
  useFrame((_,dt)=>{const p=pipe.current,s=live.current;if(!p)return;
    p.f.uniforms.speed.value=s.velocity;p.f.uniforms.age.value=s.age;p.f.uniforms.voice.value=s.voice;
    p.f.uniforms.remix.value=Number(s.unlocked);p.b.strength=.12+s.pulse*.13;
    p.c.render(Math.min(dt,.06));
  },1);
  return null;
}
