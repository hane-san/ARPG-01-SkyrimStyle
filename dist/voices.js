// Small sounds that belong to one spot (D046): a crab going home, a glass float in the wind, a stone under the foot. Every
// one is made on the spot out of a few tones and a little noise; nothing is fetched. island.js sends them through the
// quiet bus for near sounds, from their own side and as faint as they are far.
// Each voice is told a note (semitones above its own first one) and how loud to be, and writes itself down with two pens:
// tone(from, to, start, length, loud, shape) and hiss(from, to, start, length, loud, narrow).
const semitones=(base,n)=>base*2**(n/12);
export const VOICES=Object.freeze({
 bell(n,l,{tone}){const f=semitones(523.25,n);tone(f,f,0,2.6,l);tone(f*2.76,f*2.76,0,1.0,l*.24);tone(f*5.4,f*5.4,0,.35,l*.08);},
 glass(n,l,{tone}){const f=semitones(1046.5,n);tone(f,f,0,1.7,l*.8);tone(f*2.32,f*2.32,0,.7,l*.2);tone(f*4.1,f*4.1,0,.2,l*.08);},
 drop(n,l,{tone}){const f=semitones(740,n);tone(f*.82,f,0,1.5,l*.9);tone(f*2,f*2.02,.01,.5,l*.18);tone(f*.82,f,.31,1.1,l*.26);},
 pluck(n,l,{tone}){const f=semitones(220,n);tone(f*1.012,f,0,1.15,l,'triangle');tone(f*2.01,f*2,0,.42,l*.34,'sawtooth');tone(f*3,f*3,0,.2,l*.14,'triangle');},
 wood(n,l,{tone}){const f=semitones(330,n);tone(f,f*.62,0,.17,l*1.3,'triangle');},
 drum(n,l,{tone,hiss}){const f=semitones(82,n);tone(f*1.7,f,0,.62,l*2,'sine');hiss(420,160,0,.07,l*.5,.7);},
 step(n,l,{tone,hiss}){tone(semitones(250,n),semitones(170,n),0,.05,l,'triangle');hiss(1100,700,0,.045,l*.8,1);},
 click(n,l,{hiss}){for(let k=0;k<4;k++)hiss(3400+300*k,3000,k*.055+.02*(k%2),.028,l*.7,1.4);},
 rustle(n,l,{hiss}){hiss(2100,3200,0,.42,l*.55,.8);hiss(3000,1900,.12,.5,l*.35,.8);},
 wings(n,l,{hiss}){for(let k=0;k<9;k++)hiss(1000-40*k,620,k*.085,.07,l*.8*(1-k*.09),.9);},
 splash(n,l,{hiss,tone}){hiss(1900,480,0,.6,l*.9,.6);tone(300,520,.05,.12,l*.4);tone(420,760,.16,.1,l*.26);},
 breath(n,l,{hiss}){hiss(820,380,0,1.3,l,.8);hiss(1700,900,.04,.6,l*.4,.8);},
 horn(n,l,{tone,hiss}){const f=semitones(174.6,n);for(const [q,d] of [[1,1],[2,.34],[3,.14]]){tone(f*q*.97,f*q,0,2.4,l*d,'triangle');tone(f*q*1.004,f*q*1.004,.12,2.0,l*d*.6);}hiss(500,420,0,1.2,l*.3,1.4);},
 gecko(n,l,{tone}){for(let k=0;k<6;k++)tone(2700,2050,k*.105,.042,l*.36,'triangle');},
 frog(n,l,{tone}){const f=semitones(250,n);for(let k=0;k<4;k++)tone(f*1.1,f,k*.052,.048,l*.62,'triangle');tone(f*2.02,f*1.9,0,.2,l*.12,'triangle');},
 pip(n,l,{tone}){const f=semitones(1760,n);tone(f*.92,f*1.12,0,.10,l*.7);tone(f*1.12,f*.98,.075,.16,l*.6);},
 trill(n,l,{tone}){for(let k=0;k<11;k++)tone(2050*.945**k,1930*.945**k,k*.105-k*k*.0024,.082,l*.42);},
 coo(n,l,{tone}){const f=semitones(430,n);tone(f,f*.94,0,.3,l*.8);tone(f*1.04,f*.88,.36,.52,l*.8);},
 mew(n,l,{tone}){const f=semitones(620,n);tone(f*.86,f*1.34,0,.17,l*.55,'triangle');tone(f*1.34,f*.84,.15,.36,l*.55,'triangle');},
 shimmer(n,l,{tone}){[0,4,7,12,16].forEach((s,k)=>{const f=semitones(1046.5,n+s);tone(f,f,k*.07,1.5,l*.34);});},
 squeal(n,l,{hiss,tone}){for(let k=0;k<7;k++){tone(semitones(1500,k%3),semitones(1900,k%3),k*.09,.05,l*.16);}hiss(1400,2300,0,.7,l*.22,1.1);}
});
// What a voice may do at once: more than this and the next one is left out, so a pond full of frogs stays a pond.
const MOST_VOICES=26;
export function createVoices(ctx,out){
 const {min,max}=Math;
 let noise=null,sounding=0,sung=0;
 const air=()=>{if(noise)return noise;const n=ctx.sampleRate|0;noise=ctx.createBuffer(1,n,ctx.sampleRate);const v=noise.getChannelData(0);for(let k=0;k<n;k++)v[k]=Math.random()*2-1;return noise;};
 return {
  get sounding(){return sounding;},get sung(){return sung;},
  // `far` is how much of it arrives here (0 to 1), `side` where it comes from (-1 left, 1 right).
  sing(name,note,level,far=1,side=0){
   const voice=VOICES[name];if(!voice||far<=.01||sounding>=MOST_VOICES||ctx.state!=='running')return false;
   const now=ctx.currentTime+.012,bus=ctx.createGain(),pan=ctx.createStereoPanner?ctx.createStereoPanner():null;let last=null,end=0;
   bus.gain.value=far;if(pan){pan.pan.value=max(-1,min(1,side));bus.connect(pan);pan.connect(out);}else bus.connect(out);
   const swell=(source,start,length,loud,...more)=>{
    const g=ctx.createGain(),t=now+start,rise=min(.012,length*.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(max(.0002,loud),t+rise);g.gain.exponentialRampToValueAtTime(.00005,t+length);
    let from=source;for(const node of more){from.connect(node);from=node;}from.connect(g);g.connect(bus);source.start(t,...(source.buffer?[Math.random()*.8]:[]));source.stop(t+length+.02);sounding++;
    const nodes=[source,...more,g];source.onended=()=>{sounding--;for(const node of nodes)node.disconnect();if(source===last){bus.disconnect();pan?.disconnect();}};
    if(t+length>end){end=t+length;last=source;}
   };
   voice(note,level,{
    tone(from,to,start,length,loud,shape='sine'){const o=ctx.createOscillator();o.type=shape;o.frequency.setValueAtTime(from,now+start);if(to!==from)o.frequency.exponentialRampToValueAtTime(to,now+start+length*.8);swell(o,start,length,loud);},
    hiss(from,to,start,length,loud,narrow=1){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=air();s.loop=true;f.type='bandpass';f.Q.value=narrow;f.frequency.setValueAtTime(from,now+start);f.frequency.exponentialRampToValueAtTime(to,now+start+length);swell(s,start,length,loud,f);}
   });
   sung++;return true;
  }
 };
}
