import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AudioLines, Volume2, VolumeX, Crosshair, MoveUpRight } from 'lucide-react';
import SceneBoundary from '../spatial/SceneBoundary';
import { clamp, supportsWebGL, useRichMotion } from '../spatial/runtime';
import StudioSound from './StudioSound';
import { beacons, initialSignal, padColors } from './signal';
const Film=lazy(()=>import('./StageCanvas'));
const language={
  en:{edition:'Interactive edition',instrument:'Instrument 01',intro:'A field recorder for imaginary frequencies.',open:'Enter playground',exit:'Exit playground',sound:'Sound',on:'on',off:'off',orbit:'Drag to orbit · ← → to rotate',plate:'Studio photograph',load:'Load 3D',loading:'Developing scene…',unavailable:'Photo edition',flight:'Fly with WASD or arrows, or tap the beacon. Collect three to remix the colours.',rhythm:'Play a beat with keys 1–4 or the pads.',lock:'Colour remix unlocked',target:'Fly to beacon',score:'Signals collected',voices:['Kick','Chord','Hi-hat','Bass'],ready:'Live 3D',heading:'Signal Room',err:'Sound is unavailable in this browser.'},
  sk:{edition:'Interaktívna edícia',instrument:'Nástroj 01',intro:'Terénny rekordér pre imaginárne frekvencie.',open:'Vstúpiť do herne',exit:'Opustiť herňu',sound:'Zvuk',on:'zap.',off:'vyp.',orbit:'Potiahni pre otočenie · alebo použi ← →',plate:'Štúdiový záber',load:'Načítať 3D',loading:'Pripravujem scénu…',unavailable:'Fotografická edícia',flight:'Leť pomocou WASD alebo šípok, prípadne ťukni na maják. Zbieraj tri signály a zmeň farby scény.',rhythm:'Zahraj rytmus klávesmi 1–4 alebo dotykom na pady.',lock:'Farebný remix odomknutý',target:'Leť k majáku',score:'Zachytené signály',voices:['Kopák','Akord','Hi-hat','Basa'],ready:'Živá 3D scéna',heading:'Signal Room',err:'Zvuk tu nie je dostupný.'},
};
const keys=['arrowleft','arrowup','arrowright','arrowdown','a','w','d','s'];
export default function SignalRoom({lang,theme,blocked}:{lang:'en'|'sk';theme:'light'|'dark';blocked:boolean}) {
  const t=language[lang], rich=useRichMotion();
  const region=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),marker=useRef<HTMLSpanElement>(null),modeBtn=useRef<HTMLButtonElement>(null);
  const panel=useRef<HTMLDialogElement>(null);
  const live=useRef(initialSignal()),held=useRef(new Set<string>()),go=useRef(false),points=useRef(0),drag=useRef<number|null>(null);
  const audio=useRef<StudioSound | null>(null),audioRequest=useRef(0);
  const [game,setGame]=useState(false),[score,setScore]=useState(0),[sound,setSound]=useState(false),[audioError,setAudioError]=useState(false);
  const [pending,setPending]=useState(false),[manual,setManual]=useState(false),[failed,setFailed]=useState(false),[ready,setReady]=useState(false);
  const [near,setNear]=useState(false),[awake,setAwake]=useState(false),[inView,setInView]=useState(true),[tab,setTab]=useState(!document.hidden);
  const [hit,setHit]=useState<{i:number;n:number}|null>(null);
  const ok=useCallback(()=>setReady(true),[]),noGL=useCallback(()=>{setFailed(true);setReady(false);},[]);
  const wantFilm=(rich||manual)&&awake&&!failed&&supportsWebGL();
  useEffect(()=>{if(awake && (manual||rich) && !supportsWebGL())noGL()},[awake,manual,rich,noGL]);
  const active=(game||inView)&&tab&&!blocked;
  const note=useCallback((i:number)=>{const s=live.current;s.pulse=1;s.age=0;s.voice=i;audio.current?.note(i);setHit(old=>({i,n:(old?.n??0)+1}));},[]);
  useEffect(()=>{
    const root=region.current!;
    const nearObserver=new IntersectionObserver(([e])=>{setNear(e.isIntersecting);if(e.isIntersecting)setAwake(true);},{rootMargin:'160px'});
    const visible=new IntersectionObserver(([e])=>setInView(e.isIntersecting));
    nearObserver.observe(root);visible.observe(root);
    const hide=()=>{setTab(!document.hidden);if(document.hidden){audioRequest.current++;audio.current?.disable();setSound(false);setPending(false);held.current.clear();}};
    const blur=()=>{held.current.clear();drag.current=null;};
    document.addEventListener('visibilitychange',hide);window.addEventListener('blur',blur);
    return ()=>{nearObserver.disconnect();visible.disconnect();document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',blur);audioRequest.current++;audio.current?.dispose();audio.current=null;};
  },[]);
  useEffect(()=>{
    if(!near || blocked)return;
    let prev=window.scrollY,pt=performance.now();
    const scroll=()=>{const r=region.current!.getBoundingClientRect(),now=performance.now(),y=scrollY,s=live.current;
      const speed=clamp(Math.abs(y-prev)/Math.max(14,now-pt)*.55);s.velocity=Math.max(s.velocity,speed);s.scroll=clamp((innerHeight*.28-r.top)/Math.max(380,r.height*.96));
      audio.current?.whoosh(speed);prev=y;pt=now;};scroll();window.addEventListener('scroll',scroll,{passive:true});
    return()=>window.removeEventListener('scroll',scroll);
  },[near,blocked]);
  useEffect(()=>{
    if(!active || (!wantFilm && !game))return;
    let frame=0,last=performance.now();
    const step=(now:number)=>{const dt=Math.min(.05,(now-last)/1000);last=now;const s=live.current;
      s.age+=dt;s.velocity*=Math.exp(-dt*5);s.pulse*=Math.exp(-dt*5.5);
      if(s.game){const k=held.current,[bx,by]=beacons[points.current%beacons.length];
        let dx=Number(k.has('d')||k.has('arrowright'))-Number(k.has('a')||k.has('arrowleft'));
        let dy=Number(k.has('w')||k.has('arrowup'))-Number(k.has('s')||k.has('arrowdown'));
        if(dx||dy)go.current=false;
        if(go.current){dx=bx-s.pilotX;dy=by-s.pilotY;}
        const mag=Math.hypot(dx,dy);
        if(mag){const travel=go.current?Math.min(mag,dt*1.22):dt*.93;
          s.pilotX=clamp(s.pilotX+dx/mag*travel,-.85,.85);s.pilotY=clamp(s.pilotY+dy/mag*travel,-.76,.76);}
        if(marker.current){marker.current.style.left=(50+s.pilotX*50)+'%';marker.current.style.top=(50-s.pilotY*50)+'%';}
        if(Math.hypot(s.pilotX-bx,s.pilotY-by)<.1){go.current=false;const n=++points.current;s.unlocked=n>=3;setScore(n);note(n%4);}
      }
      frame=requestAnimationFrame(step);
    };frame=requestAnimationFrame(step);return()=>{cancelAnimationFrame(frame);held.current.clear();};
  },[active,wantFilm,game,note]);
  useEffect(()=>{
    if(!game)return;const body=document.body,prior=body.style.overflow;body.style.overflow='hidden';
    return()=>{body.style.overflow=prior;};
  },[game]);
  const switchMode=()=>{const next=!game,s=live.current,dialog=panel.current!,host=region.current!;
    if(next){host.style.minHeight=host.offsetHeight+'px';dialog.close();dialog.showModal();}
    else {dialog.close();dialog.show();host.style.minHeight='';}
    s.game=next;s.pilotX=-.32;s.pilotY=.06;s.unlocked=false;
    held.current.clear();go.current=false;points.current=0;setScore(0);setHit(null);setGame(next);audio.current?.click();
    if(next)stage.current?.focus({preventScroll:true});else modeBtn.current?.focus({preventScroll:true});};
  const toggleSound=async()=>{
    if(pending)return;
    if(sound){audio.current?.disable();setSound(false);return;}
    const id=++audioRequest.current;setPending(true);audio.current??=new StudioSound();
    const success=await audio.current.enable();if(id!==audioRequest.current)return;
    setPending(false);setSound(success);setAudioError(!success);if(success)audio.current.click();
  };
  const [bx,by]=beacons[score%beacons.length];
  return <section ref={region} id="signal-room" aria-label={t.heading} className={'signal-room'+(game?' is-playing':'')+(score>=3?' is-remixed':'')}
    onPointerOver={e=>{if(e.pointerType==='mouse' && (e.target as Element).closest('button') && !(e.relatedTarget instanceof Node && (e.target as Element).closest('button')?.contains(e.relatedTarget)))audio.current?.hover();}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))held.current.clear();}}
    onKeyDown={e=>{if(e.altKey||e.ctrlKey||e.metaKey||!game||blocked)return;const k=e.key.toLowerCase();
      if(k==='escape'){e.preventDefault();switchMode();}else if(keys.includes(k)){e.preventDefault();held.current.add(k);}
      else if(/^[1-4]$/.test(k)){e.preventDefault();if(!e.repeat)note(+k-1);}}}
    onKeyUp={e=>{held.current.delete(e.key.toLowerCase());}}>
    <dialog open ref={panel} className="room-panel" aria-label={t.heading} data-lenis-prevent={game?'':undefined}
      onCancel={e=>{if(game){e.preventDefault();switchMode();}}}>
    <header className="room-mast"><span className="room-kicker"><i/> JV—FM / 001</span>
      <button className="room-sound" type="button" onClick={toggleSound} disabled={pending} aria-pressed={sound}>{sound?<Volume2 size={16}/>:<VolumeX size={16}/>} {t.sound}: {sound?t.on:t.off}</button></header>
    <div className="room-caption"><span>{t.instrument} / {t.edition}</span><h2>Signal <em>Room.</em></h2></div>
    <div ref={stage} className="room-stage" tabIndex={0} role="group" aria-label={game?t.flight:ready?t.orbit:t.plate}
      onKeyDown={e=>{if(!game && ready && ['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();live.current.orbit+=e.key==='ArrowRight'?.2:-.2;}}}
      onPointerDown={e=>{if(game||!ready||e.button!==0)return;drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}
      onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect(),s=live.current,x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;
        const speed=clamp(Math.hypot(s.x-x,s.y-y)*3);s.velocity=Math.max(speed,s.velocity);
        if(drag.current!==null){s.orbit-=(e.clientX-drag.current)*.009;drag.current=e.clientX;audio.current?.whoosh(speed);}
        s.x=x;s.y=y;}}
      onPointerLeave={()=>{live.current.x=0;live.current.y=0;}}>
      <img className="room-print" src="./models/poster.jpg" width="1000" height="924" alt={lang==='sk'?'Štúdiový záber prenosného rádia BoomBox':'Studio photograph of the BoomBox portable stereo'}/>
      {wantFilm && <div className={'room-film'+(ready?' is-ready':'')} aria-hidden="true"><SceneBoundary onFail={noGL}><Suspense fallback={null}><Film live={live} light={theme==='light'} ready={ok} failed={noGL} active={active}/></Suspense></SceneBoundary></div>}
      <div className="room-vignette" aria-hidden="true"/><div className="room-fiducials" aria-hidden="true"><i/><i/><i/><i/></div>
      {game && <><span ref={marker} className={'room-tracker'+(ready?' on-film':'')} aria-hidden="true">⌖</span>
        <button type="button" className="room-beacon" style={{left:(50+bx*50)+'%',top:(50-by*50)+'%'}} onClick={()=>{go.current=true;}} aria-label={t.target}><Crosshair size={25}/></button></>}
      {game && hit && <i aria-hidden="true" key={hit.n} className={'room-wave voice-'+hit.i} style={{'--hit':padColors[hit.i]} as CSSProperties}/>}
      <div className="room-slate"><b>{game?'REC ●':'SIDE A'}</b><span>{game?'FM / '+String(score).padStart(2,'0'):ready?'GL / 01':'PL / 01'}</span></div>
    </div>
    <div className="room-deck"><p>{game?t.rhythm:t.intro}<small>{game?t.flight:ready?t.orbit:failed?t.unavailable:wantFilm?t.loading:t.plate}</small></p>
      <button ref={modeBtn} className="room-enter" type="button" aria-pressed={game} onClick={switchMode}>{game?t.exit:t.open}<MoveUpRight size={17}/></button></div>
    {!ready&&!failed&&!wantFilm && <button className="room-load" type="button" onClick={()=>{setManual(true);setAwake(true);}}>{t.load} ↗</button>}
    {game && <div className="room-console"><div className="room-channel"><span>JV—FM / CH 01–04</span><strong>Live <em>mix.</em></strong></div><div className="room-pads">{t.voices.map((v,i)=><button type="button" key={i} style={{'--hit':padColors[i]} as CSSProperties} onClick={()=>note(i)}><b>0{i+1}</b>{v}<AudioLines size={14}/></button>)}</div>
      <output aria-live="polite">{t.score}: {String(score).padStart(2,'0')} / {score>=3?t.lock:'03'}</output></div>}
    {audioError && <p role="status">{t.err}</p>}
    </dialog>
  </section>;
}
