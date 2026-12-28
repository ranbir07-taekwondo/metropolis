export class SpatialAudio{
 constructor(){this.ctx=null;this.enabled=true;this.last=0;}
 init(){if(!this.ctx)this.ctx=new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume();}
 play(kind='build',distance=0){if(!this.enabled||!this.ctx)return;const now=this.ctx.currentTime;if(now-this.last<.08)return;this.last=now;const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();const filter=this.ctx.createBiquadFilter();osc.type=kind==='build'?'triangle':'sine';osc.frequency.value=kind==='build'?220:kind==='road'?130:480;filter.type='lowpass';filter.frequency.value=kind==='build'?850:400;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,.035*Math.exp(-distance/60)),now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+.22);osc.connect(filter).connect(gain).connect(this.ctx.destination);osc.start(now);osc.stop(now+.23);}
}
