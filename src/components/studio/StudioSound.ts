/** All voices are synthesized locally. Nothing is constructed before a user gesture. */
export default class StudioSound {
  private ctx?: AudioContext;
  private out?: GainNode;
  private ambience: OscillatorNode[] = [];
  private lastFx = -10;
  private enabled = false;
  async enable() {
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.out = this.ctx.createGain();
        this.out.gain.value = 0;
        const limiter = this.ctx.createDynamicsCompressor();
        this.out.connect(limiter).connect(this.ctx.destination);
        for (const hz of [55, 82.4, 110.3]) {
          const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
          osc.frequency.value = hz; gain.gain.value = .015;
          osc.connect(gain).connect(this.out); osc.start();
          this.ambience.push(osc);
        }
      }
      this.enabled = true;
      await this.ctx.resume();
      if (!this.enabled || !this.ctx) return false;
      this.out!.gain.setTargetAtTime(.42, this.ctx.currentTime, .08);
      return this.ctx.state === 'running';
    } catch { this.enabled = false; return false; }
  }
  disable() {
    this.enabled = false;
    if (this.ctx && this.out) {
      this.out.gain.cancelScheduledValues(this.ctx.currentTime);
      this.out.gain.setTargetAtTime(0, this.ctx.currentTime, .015);
      void this.ctx.suspend().catch(() => {});
    }
  }
  private tone(hz: number, end: number, duration: number, volume: number, type: OscillatorType, delay=0) {
    const c = this.ctx;
    if (!this.enabled || !c || c.state !== 'running' || !this.out) return;
    const osc = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
    osc.type = type; osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end, t+duration);
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(volume,t+.008);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(g).connect(this.out); osc.start(t); osc.stop(t+duration+.01);
    osc.onended = () => { osc.disconnect(); g.disconnect(); };
  }
  note(i: number) {
    if (i===0) this.tone(138,40,.34,.64,'sine');
    if (i===1) [220,261.63,329.63,392].forEach((hz,j)=>this.tone(hz,hz,.65,.09,'triangle',j*.026));
    if (i===2) [0,.086,.174].forEach((d,j)=>this.tone(1800+j*300,3200,.05,.052,'square',d));
    if (i===3) { this.tone(110,55,.52,.33,'triangle'); this.tone(164.8,82.4,.48,.1,'sine'); }
  }
  click() { this.tone(660,880,.1,.09,'sine'); }
  hover() { if (this.rate(.12)) this.tone(1100,1320,.075,.036,'sine'); }
  private rate(min: number) {
    if (!this.enabled || !this.ctx || this.ctx.currentTime - this.lastFx < min) return false;
    this.lastFx=this.ctx.currentTime; return true;
  }
  whoosh(speed:number) {
    if (speed>.35 && this.rate(.42)) this.tone(125+speed*150,53,.28,.044,'triangle');
  }
  dispose() {
    this.enabled = false;
    this.ambience.forEach(o=>{o.stop();o.disconnect();}); this.ambience=[];
    if(this.ctx) void this.ctx.close().catch(()=>{});
    this.ctx=undefined; this.out=undefined;
  }
}
