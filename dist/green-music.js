// Twelve pieces for the terrace of green rain (D030), one for each of its regions. All written for this game; oscillators
// only. The first two islands play plain triads inside one key; these need sevenths, ninths and a borrowed minor chord or
// two, so they are written by chord name and by note, and arranged here into the same plain list of events.
// `bars` holds one bar per "|": "note:beats", "-" for a rest. Two chords in a bar share it (two beats and one in a waltz).
const {floor,min,max,abs}=Math;
const LETTER={C:0,D:2,E:4,F:5,G:7,A:9,B:11},QUALITY={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],m7b5:[0,3,6,10],6:[0,4,7,9],m6:[0,3,7,9],'7sus4':[0,5,7,10],sus4:[0,5,7],add9:[0,2,4,7],madd9:[0,2,3,7]};
const pitch=text=>{const [,l,a,o]=/^([A-G])([#b]?)(-?\d)?$/.exec(text);return LETTER[l]+(a==='#'?1:a==='b'?-1:0)+(o===undefined?0:12*(Number(o)+1));};
export function readChord(name){
 const [,root,quality,bass]=/^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(name),r=(pitch(root)+12)%12;if(!QUALITY[quality])throw new Error('chord '+name);
 return {name,root:r,tones:QUALITY[quality].map(k=>(r+k)%12),third:(r+(QUALITY[quality].includes(3)?3:QUALITY[quality].includes(4)?4:5))%12,seventh:(r+(QUALITY[quality].at(-1)>8?QUALITY[quality].at(-1):7))%12,bass:bass?(pitch(bass)+12)%12:r};
}
export const readBars=text=>text.trim().split('|').map(bar=>bar.trim().split(/\s+/).map(token=>{const [n,b]=token.split(':');return {midi:n==='-'?null:pitch(n),beats:Number(b)};}));
const near=(pc,around)=>{let m=around+((pc-around)%12+12)%12;return m-around>6?m-12:m;};
// Every chord of the piece with where it stands: [{beat,beats,chord}].
export function chordLine(track){
 const out=[];track.chords.trim().split('|').forEach((bar,k)=>{const names=bar.trim().split(/\s+/),first=names.length===1?track.meter:Math.ceil(track.meter/2);names.forEach((n,i)=>out.push({beat:k*track.meter+(i?first:0),beats:i?track.meter-first:first,chord:readChord(n)}));});return out;
}
function arrange(track){
 const events=[],meter=track.meter,line=chordLine(track),bars=readBars(track.bars),single=bars.length*meter,at=beat=>line.findLast(c=>c.beat<=beat+1e-6);
 // Warm chords: of all close positions, the one the hand would move to with the least travel.
 let hand=null;for(const c of line){const n=c.chord.tones.length;let best=null,cost=1e9;
  for(let inversion=0;inversion<n;inversion++)for(let low=50;low<62;low++){if(low%12!==c.chord.tones[inversion])continue;const v=[low];for(let k=1;k<n;k++){const pc=c.chord.tones[(inversion+k)%n];v.push(v[k-1]+((pc-v[k-1])%12+12)%12);}
   const travel=(hand||[55,59,62,66]).slice(0,4).reduce((s,h)=>s+min(...v.map(x=>abs(x-h))),0)+max(0,v[n-1]-70)*2+(c.chord.tones[inversion]===c.chord.root?0:.2);if(travel<cost){cost=travel;best=v;}}
  hand=c.voicing=best;}
 let foot=43;for(const c of line){foot=near(c.chord.bass,foot);if(foot<38)foot+=12;if(foot>50)foot-=12;c.foot=foot;}
 // A quiet inner voice walks between the thirds and sevenths of the chords; it sings in the second pass.
 let inner=64;for(const c of line){const a=near(c.chord.third,inner),b=near(c.chord.seventh,inner);inner=abs(a-inner)<=abs(b-inner)?a:b;if(inner<57)inner+=12;if(inner>69)inner-=12;c.inner=inner;}
 track.passes.forEach((pass,turn)=>{
  const from=turn*single,lift=pass.lift||0,full=pass.second||pass.inner?.84:1,put=(beat,voice,midi,beats,gain)=>events.push({beat:from+beat,voice,midi:midi+lift,beats,gain:gain*full}); // more players, each a little softer
  // Four-bar phrases breathe: a little more toward the third bar, less at the close.
  const breath=beat=>[.90,.96,1.04,.92][floor(beat/meter)%4]*(floor(beat/meter)>=bars.length*.72&&floor(beat/meter)<bars.length*.9?1.08:1);
  let beat=0;for(const bar of bars)for(const note of bar){
   if(note.midi!==null){const stress=(beat%meter===0?1:beat%1===0?.94:.86)*(track.voice??1),g=stress*breath(beat);put(beat,pass.lead||track.lead,note.midi+(pass.octave||0),note.beats*.97,g);
    if(pass.second&&note.beats>=1){const c=at(beat).chord;let under=null;for(let m=note.midi-3;m>note.midi-10;m--)if(c.tones.includes(((m%12)+12)%12)){under=m;break;}if(under)put(beat,pass.second,under+(pass.octave||0),note.beats*.95,g*.42);}
   }beat+=note.beats;}
  for(const c of line){
   if(track.pad!==false)for(const m of c.voicing)put(c.beat,pass.pad||track.pad||'pad',m,c.beats,.80*breath(c.beat));
   if(pass.inner)put(c.beat,pass.inner,c.inner,c.beats*.96,.62*breath(c.beat));
  }
  const bass=(pass.bass||track.bass).split(' ').map(t=>{const [b,l,which]=t.split(':');return [Number(b),Number(l),which];}),arp=pass.arp||track.arp;
  for(let k=0;k<bars.length;k++){
   const start=k*meter,shade=breath(start);
   for(const [b,l,which] of bass){const c=at(start+b),split=line.some(q=>q.beat>start+b&&q.beat<start+b+l),fifth=c.foot+(c.chord.tones.includes((c.chord.bass+7)%12)?7:((c.chord.tones.find(t=>t!==c.chord.bass&&t!==c.chord.root)??c.chord.root)-c.chord.bass+12)%12);put(start+b,track.low||'sub',which==='f'?fifth-(fifth>52?12:0):which==='o'?c.foot+12:c.foot,split?line.find(q=>q.beat>start+b).beat-start-b:l,(b===0?1:.8)*shade);}
   // Broken chords over two octaves, drawn as a little figure of steps; the figure turns over in the fourth bar.
   if(arp){const [voice,steps,shape,base,level]=arp,n=meter*steps,figure=k%4===3?[...shape].reverse():shape;for(let s=0;s<n;s++){const f=figure[s%figure.length];if(f===null)continue;const c=at(start+s/steps).chord,ladder=[];for(let m=base;ladder.length<9;m++)if(c.tones.includes(((m%12)+12)%12))ladder.push(m);put(start+s/steps,voice,ladder[f],max(.3,1/steps),level*(s%steps===0?1:s%2?.66:.82)*shade);}}
   for(const [voice,text] of Object.entries(pass.drums||track.drums||{}))for(let s=0;s<text.length;s++){const hit=text[s];if(hit==='.')continue;put(start+s*meter/text.length,voice,voice==='tick'?96:0,.2,(hit==='x'?1:.55)*(track.beat||.5));}
   if(track.bell&&k%track.bell===0)put(start,'bell',at(start).foot+12,meter*2,.5);
  }
 });
 // Off-beat eighths lean late where the piece swings.
 if(track.swing)for(const e of events){const f=e.beat%1;if(abs(f-.5)<1e-6)e.beat+=track.swing;}
 for(const e of events)e.gain*=track.trim??1;
 events.sort((a,b)=>a.beat-b.beat);
 return {events,length:single*track.passes.length,melodyBeats:bars.flat().reduce((s,n)=>s+n.beats,0)};
}
export const piece=t=>{const track={bass:'0:1.5:r 1.5:.5:r 2:1.5:f 3.5:.5:r',air:.30,...t};Object.defineProperty(track,'compose',{value:()=>arrange(track)});return Object.freeze(track);};
export const GREEN_TRACKS=Object.freeze({
 // The bus has gone. An avenue of gold leaves and a tune that keeps looking up: the theme of the whole terrace.
 lastStop:piece({trim:0.66,title:'終点、相模の台',bpm:92,meter:4,lead:'ocarina',arp:['epiano',2,[0,2,4,3,5,4,3,2],57,.40],drums:{drum:'x.....x.',tick:'..o...o.'},beat:.42,
  chords:'Dadd9|A/C#|Bm7|F#m7|Gmaj7|D/F#|Em7|Asus4 A|Dadd9|A/C#|Bm7|F#m7|Gmaj7|Gm6|D/A A7|Dadd9|Bbmaj7|C|Am7|Dadd9|Gmaj7|A/G|F#m7 Bm7|Em7 A7sus4',
  bars:`A4:1 B4:.5 D5:.5 E5:1.5 F#5:.5|E5:3 -:.5 C#5:.5|D5:1 E5:.5 F#5:.5 A5:1.5 F#5:.5|E5:1.5 C#5:.5 A4:2|B4:1 D5:.5 E5:.5 F#5:1 G5:1|F#5:1.5 E5:.5 D5:1 A4:1|E5:1.5 D5:.5 B4:1 G4:1|A4:2 C#5:1 E5:1|
   A4:1 B4:.5 D5:.5 E5:1.5 F#5:.5|E5:2 C#5:1 E5:1|F#5:1 A5:1 B5:1.5 A5:.5|A5:1.5 F#5:.5 E5:1 C#5:1|D5:1 E5:.5 F#5:.5 B5:1.5 A5:.5|G5:1 E5:1 D5:1 Bb4:1|A4:1 D5:1 E5:1 C#5:1|D5:3 -:1|
   D5:1.5 F5:.5 A5:2|G5:1.5 E5:.5 C5:2|C5:1 E5:1 G5:1.5 A5:.5|F#5:3 -:1|B4:1 D5:1 F#5:1.5 G5:.5|E5:2 C#5:1 A4:1|A5:1 E5:1 D5:1 F#5:1|G5:1 F#5:.5 E5:.5 D5:1 E5:1`,
  passes:[{},{second:'ocarina',inner:'strings',arp:['celesta',2,[0,2,4,3,5,4,3,2],69,.42]}]}),
 // Under the arcade as the shutters come down: a squeezebox with a shopping bag, swinging a little.
 supper:piece({trim:1.02,voice:.66,title:'夕飯まえの商店街',bpm:104,meter:4,lead:'squeeze',pad:'epiano',air:.2,swing:.13,bass:'0:.9:r 1:.9:f 2:.9:r 3:.9:f',arp:null,drums:{drum:'x...x...',brush:'..x...xo'},beat:.5,
  chords:'Fmaj7|D7|Gm7|C7|Am7 D7|Gm7|Bbmaj7 Bbm6|F/C C7|Fmaj7|D7|Gm7|C7|F7|Bbmaj7 Bbm6|Gm7 C7|F6|Dm7|G7|Cmaj7|A7|Dm7|G7|Gm7|C7',
  bars:`C5:1 A4:.5 C5:.5 E5:1 D5:1|C5:.5 A4:.5 F#4:1 A4:2|Bb4:1 G4:.5 Bb4:.5 D5:1 C5:1|Bb4:.5 G4:.5 E4:1 G4:1.5 C5:.5|E5:1.5 D5:.5 C5:1 A4:1|Bb4:1 D5:1 F5:1.5 E5:.5|D5:1.5 C5:.5 Db5:1 Bb4:1|A4:1 C5:1 Bb4:.5 A4:.5 G4:1|
   C5:1 A4:.5 C5:.5 E5:1 D5:1|F#5:1 E5:.5 D5:.5 C5:1 A4:1|Bb4:.5 C5:.5 D5:1 F5:1 D5:1|E5:1.5 D5:.5 C5:1 Bb4:1|A4:1 C5:1 Eb5:1.5 D5:.5|F5:1 D5:1 Db5:1 F5:1|G5:1 F5:.5 D5:.5 E5:1 C5:1|F5:1 C5:.5 A4:.5 F4:1 -:1|
   F5:2 A5:1 F5:1|E5:.5 D5:.5 B4:1 G4:2|E5:2 G5:1 E5:1|D5:.5 C#5:.5 A4:1 E4:2|F5:1 F5:.5 E5:.5 D5:1 C5:1|B4:1 D5:1 F5:1 D5:1|Bb4:1.5 D5:.5 G5:1 F5:1|E5:1 C5:1 Bb4:.5 A4:.5 G4:1`,
  passes:[{},{lead:'ocarina',octave:0,second:'squeeze',inner:'strings'}]}),
 // Forty-one days, all of them blue: a light offbeat step and a tune with its sandals half off.
 holiday:piece({trim:0.7,title:'夏やすみの棟',bpm:116,meter:4,lead:'ocarina',air:.24,bass:'0:1.4:r 1.5:.5:f 2:1.4:f 3.5:.5:r',arp:['pluck',2,[0,null,3,2,null,4,2,3],60,.62],drums:{drum:'x..x..x.',tick:'o.xo.xo.',brush:'..x...x.'},beat:.5,
  chords:'Amaj7|Dmaj7|C#m7|F#m7|Bm7|E7sus4 E7|Amaj7|C#7|F#m7|B7|Dmaj7|Dm6|A/E|F#m7|Bm7 E7|A6',
  bars:`E5:.5 C#5:.5 E5:1 -:.5 F#5:.5 E5:1|F#5:1.5 A5:.5 F#5:1 D5:1|E5:.5 G#4:.5 B4:1 -:.5 C#5:.5 B4:1|C#5:1.5 A4:.5 F#4:2|D5:.5 B4:.5 D5:1 -:.5 E5:.5 F#5:1|A5:1 F#5:.5 E5:.5 G#5:1 B4:1|C#5:1 E5:1 A5:2|G#5:1 F5:1 C#5:2|
   A5:1.5 G#5:.5 F#5:1 C#5:1|D#5:1 F#5:1 A5:1.5 F#5:.5|F#5:1 E5:.5 D5:.5 C#5:1 D5:1|F5:1.5 D5:.5 B4:2|C#5:.5 E5:.5 A5:1 -:.5 B5:.5 A5:1|F#5:1 E5:1 C#5:2|D5:1 F#5:1 E5:.5 D5:.5 B4:1|A4:3 -:1`,
  passes:[{},{lead:'reed',inner:'choir'},{second:'ocarina',inner:'strings',arp:['celesta',2,[0,null,3,2,null,4,2,3],69,.5]}]}),
 // Snow on the balconies of number eight, one window lit: a celesta waltz, and a warmer room in the middle of it.
 snowlight:piece({title:'八番棟の雪あかり',bpm:76,meter:3,lead:'celesta',air:.42,bass:'0:3:r',arp:['glass',2,[0,2,4,5,4,2],57,.34],bell:8,
  chords:'Gmadd9|Ebmaj7|Bb/D|F|Cm7|Gm/Bb|Am7b5|D7|Gmadd9|Ebmaj7|Bb|D7/F#|Ebmaj7|Cm6|D7|Gmadd9|Ebmaj7|F/Eb|Dm7|Gm7|Cm7|F7|Bbmaj7|D7',
  bars:`D5:1 G5:1.5 A5:.5|Bb5:2 G5:1|F5:1 D5:1.5 Eb5:.5|C5:2 A4:1|Eb5:1 G5:1.5 F5:.5|D5:2 Bb4:1|C5:1 Eb5:1 D5:.5 C5:.5|A4:2 -:1|D5:1 G5:1.5 A5:.5|Bb5:1.5 C6:.5 D6:1|D6:1 Bb5:1 F5:1|A5:2 F#5:1|G5:1 D5:1 Bb4:1|A4:1 C5:1 Eb5:1|D5:1 C5:1 F#4:1|G4:2 -:1|
   G5:2 F5:1|F5:1 C5:2|A5:2 F5:1|D5:3|Eb5:1 F5:1 G5:1|A5:2 C6:1|Bb5:2 F5:1|F#5:1 A5:1 C6:1`,
  passes:[{},{lead:'strings',inner:'choir',arp:['celesta',2,[0,2,4,5,4,2],69,.40]}]}),
 // The great greenhouse breathes: a pulse like a heart, running glass, and one long line held above the leaves.
 greenHeart:piece({title:'緑の心臓',bpm:102,meter:4,lead:'lead',pad:'choir',air:.44,bass:'0:.7:r .75:.7:r 2:1.6:f 3.5:.45:r',arp:['epiano',4,[0,3,5,2,4,6,3,5],55,.36],drums:{drum:'x..x......x.....',tick:'....o.......o.o.'},beat:.36,
  chords:'Cmaj7|D|Bm7|Em7|Am7|Bm7|Cmaj7|Dadd9|Cmaj7|Cm6|G/B|E7|Am7|D7|Gmaj7|F#m7b5 B7|Em7|Cmaj7|Gadd9|D/F#|Em7|A7|Cmaj7|D7sus4',
  bars:`E5:1.5 G5:.5 B5:2|A5:1.5 F#5:.5 D5:2|F#5:1 A5:1 F#5:1.5 E5:.5|E5:1 D5:.5 B4:.5 G4:2|C5:1.5 E5:.5 G5:2|F#5:1 D5:1 B4:2|E5:1 G5:1 B5:1 D6:1|A5:3 -:1|
   B5:1.5 G5:.5 E5:2|A5:1 G5:1 Eb5:2|D5:1 G5:1 B5:1.5 A5:.5|G#5:2 B5:1 E5:1|C6:1.5 B5:.5 A5:1 E5:1|F#5:1 A5:1 C6:1 A5:1|B5:2 F#5:1 G5:1|E5:1 C5:1 D#5:1 F#5:1|
   G5:2 F#5:.5 E5:.5 B4:1|E5:3 D5:1|D5:1 B4:1 G5:1.5 F#5:.5|F#5:1 A4:2 -:1|G5:1 B5:1 E6:1.5 D6:.5|C#6:2 A5:1 G5:1|B5:1 G5:1 E5:1 D5:1|G5:2 A5:2`,
  passes:[{},{lead:'ocarina',second:'lead',inner:'strings',arp:['glass',4,[0,3,5,2,4,6,3,5],62,.30]}]}),
 // Morning on the block with the cherry trees: a flute, and somebody's radio through the open window.
 blossom:piece({trim:0.74,title:'朝の花の棟',bpm:112,meter:3,lead:'flute',air:.26,bass:'0:1:r 1:.8:f 2:.8:o',arp:['pluck',2,[0,2,3,4,3,2],60,.46],drums:{tick:'o.xoxo'},beat:.36,
  chords:'Ebmaj7|Bb/D|Cm7|Gm7|Abmaj7|Eb/G|Fm7|Bb7|Ebmaj7|G7/D|Cm7|Eb7/Bb|Abmaj7|Abm6|Eb/Bb Bb7|Ebmaj7|Cm7|F7|Bbmaj7|Gm7|Abmaj7|Bb/Ab|Gm7 C7|Fm7 Bb7',
  bars:`Bb4:1 Eb5:1 F5:.5 G5:.5|F5:2 D5:1|Eb5:1 G5:1 C6:1|Bb5:2 G5:1|C6:1 Bb5:.5 Ab5:.5 Eb5:1|G5:2 Eb5:1|F5:1 Ab5:1 C5:1|D5:2 F5:1|Bb4:1 Eb5:1 F5:.5 G5:.5|F5:1 B4:1 D5:1|Eb5:1 G5:1 C6:1|Db6:1 Bb5:1 G5:1|C6:2 G5:1|B5:1 Ab5:1 F5:1|G5:1 F5:1 D5:1|Eb5:2 -:1|
   G5:2 Eb5:1|A4:1 C5:1 Eb5:1|D5:1 F5:1 A5:1|Bb5:3|C6:1 Ab5:1 Eb5:1|D5:1 F5:1 Bb5:1|Bb5:1 G5:1 E5:1|Ab5:1 F5:1 D5:1`,
  passes:[{},{lead:'celesta',second:'flute',inner:'strings'}]}),
 // The great kite takes the wind: men on the rope, drums on the ground, and then only sky.
 kite:piece({trim:0.76,title:'大凧、あがる',bpm:112,meter:4,lead:'horn',pad:'strings',air:.26,bass:'0:.9:r 1:.45:r 1.5:.45:r 2:.9:f 3:.9:r',arp:['pluck',2,[0,2,4,2,5,4,2,1],57,.50],drums:{drum:'x..xx.x.',brush:'..x...x.',tick:'x.o.x.oo'},beat:.62,
  chords:'D|C|G|Dadd9|Bm7|G|Em7|Asus4 A|D|C|G/B|Bbmaj7|C|D/A|G A|Dadd9',
  bars:`D5:1.5 A4:.5 D5:1 E5:1|E5:1 G5:2 E5:1|D5:1.5 B4:.5 D5:1 G5:1|F#5:3 -:1|F#5:1.5 E5:.5 D5:1 F#5:1|G5:1 A5:1 B5:1 G5:1|E5:1 G5:1 B5:1 A5:1|A5:2 E5:2|
   A5:1.5 F#5:.5 A5:1 B5:1|C6:1.5 B5:.5 G5:2|B5:1 A5:.5 G5:.5 D5:2|D5:1 F5:1 Bb5:2|C6:1 G5:1 E5:1 G5:1|A5:1 F#5:1 D5:1 F#5:1|B5:1 D6:1 C#6:1 A5:1|D6:3 -:1`,
  passes:[{},{lead:'flute',second:'horn',inner:'horn',arp:['epiano',2,[0,2,4,2,5,4,2,1],62,.42]}]}),
 // The hollow where it always rains: an electric piano, drops on wide leaves, and a last note that does not come down.
 rainfall:piece({trim:0.96,title:'あめふりの窪地',bpm:68,meter:4,lead:'epiano',air:.46,bass:'0:2:r 2:2:f',arp:['celesta',2,[5,null,2,null,4,3,null,1],69,.34],drums:{tick:'..o...oo'},beat:.24,bell:8,
  chords:'Gmaj7|F#m7|Em7|Bm7|Gmaj7|A/C#|Dmaj7|F#7|Bm|Bm/A|G#m7b5|Gmaj7|Em7|F#7sus4 F#7|Bm7|Bm7',
  bars:`F#5:2 D5:1 B4:1|A4:1 C#5:1 E5:2|D5:1.5 B4:.5 G4:1 B4:1|A4:2 F#4:2|B4:1 D5:1 F#5:1 G5:1|E5:2 C#5:1 A4:1|A5:1.5 F#5:.5 C#5:2|A#4:2 C#5:1 E5:1|
   D5:1.5 F#5:.5 B5:2|A5:1.5 F#5:.5 D5:2|B4:1 D5:1 F#5:1 G#5:1|B5:2 A5:1 F#5:1|G5:1 E5:1 D5:1 B4:1|B4:2 A#4:2|B4:2 D5:2|C#5:4`,
  passes:[{},{lead:'reed',second:'epiano',inner:'strings'}]}),
 // After school. A reed organ nobody closed, a hymn without words, and the long light down the corridor.
 afterschool:piece({trim:0.9,title:'放課後のオルガン',bpm:80,meter:4,lead:'organ',air:.34,bass:'0:2:r 2:2:f',arp:['epiano',2,[0,2,4,2,3,2,4,2],56,.32],
  chords:'Ab|Eb/G|Fm7|Db|Ab/C|Dbmaj7|Bbm7|Eb7|Ab|C7/G|Fm7|Ab7/Eb|Dbmaj7|Dbm6|Ab/Eb Eb7|Ab',
  bars:`C5:1 Eb5:1 Ab5:1.5 G5:.5|G5:1 Eb5:1 Bb4:2|Ab4:1 C5:1 Eb5:1.5 F5:.5|F5:1 Eb5:1 Db5:2|C5:1 Eb5:1 C5:1 Ab4:1|Db5:1 F5:1 Ab5:1 F5:1|Db5:1 Bb4:1 F5:1 Db5:1|Eb5:3 -:1|
   C5:1 Eb5:1 Ab5:1.5 Bb5:.5|C6:1 Bb5:1 G5:1 E5:1|Ab5:2 F5:1 C5:1|Eb5:1 Gb5:1 C6:2|C6:1 Ab5:1 F5:1 Ab5:1|Bb5:1.5 Ab5:.5 E5:2|Eb5:1 C5:1 Db5:1 Bb4:1|Ab4:3 -:1`,
  passes:[{},{lead:'ocarina',second:'organ',inner:'choir',arp:['celesta',2,[0,2,4,2,3,2,4,2],68,.36]}]}),
 // Beyond the fence it is noon in another country: slow triplets, a clarinet, and a jukebox a little below the pitch.
 otherNoon:piece({trim:0.76,title:'フェンスの向こうの正午',bpm:74,meter:4,lead:'reed',air:.36,bass:'0:1.4:r 1.67:.3:f 2:1.4:r 3.67:.3:f',arp:['pluck',3,[0,1,2,3,2,1],57,.58],drums:{drum:'x.....x.....',brush:'...x.....x.o'},beat:.44,
  chords:'C|Am7|Fmaj7|Fm6|C|Am7|D7|G7|C|C7|F|Bb7|C/G|A7|Dm7 G7|C6',
  bars:`E5:1.5 G5:.5 E5:1 C5:1|A5:2 G5:1 E5:1|F5:1 A5:1 C6:1 A5:1|Ab5:2 F5:1 D5:1|E5:1.5 D5:.5 C5:1 G4:1|C5:1 E5:1 G5:2|F#5:1.5 E5:.5 D5:1 A4:1|B4:1 D5:1 F5:2|
   E5:1.5 G5:.5 C6:1 B5:1|Bb5:2 G5:1 E5:1|A5:1 C6:1 A5:1 F5:1|Ab5:1.5 F5:.5 D5:2|G5:1 E5:1 C5:1 E5:1|C#5:1 E5:1 G5:2|F5:1 D5:1 B4:1 D5:1|C5:3 -:1`,
  passes:[{},{lead:'theremin',second:'reed',inner:'choir'}]}),
 // Five thousand years of the same clay: an earthen flute in five, and a drum that was a pot.
 clay:piece({trim:0.66,title:'土器の小道',bpm:98,meter:5,lead:'ocarina',air:.34,bass:'0:2.8:r 3:1.8:f',arp:['pluck',2,[0,2,1,3,2,null,4,2,3,1],57,.44],drums:{drum:'x..x.xx...',tick:'..o.o..oo.'},beat:.56,
  chords:'Dm|C|Dm|Am7|F|C|Bbmaj7|Am7|Dm|C|Bbmaj7|F/A|Gm7|Am7|C|Dm',
  bars:`D5:1 F5:1 G5:.5 A5:1.5 G5:1|E5:1 G5:1 E5:1 C5:2|D5:1 C5:.5 D5:.5 F5:1 A4:2|C5:1 E5:1 G5:1 E5:2|A5:1 C6:1 A5:1 F5:2|G5:1 E5:1 G5:1 C5:2|D5:1 F5:1 A5:1 F5:1 D5:1|E5:3 -:2|
   A5:1 D6:1 C6:.5 A5:1.5 G5:1|G5:1 C6:1 G5:1 E5:2|F5:1 D5:1 F5:1 Bb5:2|A5:1 C6:1 F5:1 C5:2|Bb4:1 D5:1 F5:1 G5:2|A5:1 G5:1 E5:1 C5:2|E5:1 C5:1 E5:1 G4:2|D5:4 -:1`,
  passes:[{},{lead:'flute',second:'ocarina',inner:'strings'}]}),
 // The road of rooftops, highest of all: everyone sings, and the second time the whole sky is a step nearer.
 rooftop:piece({title:'屋上の空の道',bpm:88,meter:4,lead:'lead',pad:'choir',air:.42,bass:'0:1.5:r 1.5:.5:f 2:1.5:o 3.5:.5:f',arp:['epiano',4,[0,2,4,5,4,2,3,5],56,.34],drums:{drum:'x.....x.x.......',tick:'....o.......o...'},beat:.38,
  chords:'Amaj7|B/A|G#m7|C#m7|F#m7|B7sus4 B7|Emaj7|E7|Amaj7|Am6|E/G#|C#7|F#m7|B7sus4 B7|Emaj7|E6',
  bars:`C#5:1 E5:1 G#5:1.5 A5:.5|F#5:2 D#5:1 B4:1|D#5:1 F#5:1 B5:1.5 G#5:.5|G#5:1 E5:1 C#5:2|A4:1 C#5:1 E5:1 F#5:1|E5:2 D#5:1 F#5:1|G#5:3 F#5:.5 G#5:.5|B5:2 G#5:1 D5:1|
   C#5:1 E5:1 A5:1.5 B5:.5|C6:2 A5:1 F#5:1|B5:1 G#5:1 E5:1 G#5:1|F5:1 G#5:1 C#6:1 B5:1|A5:1.5 G#5:.5 F#5:1 C#5:1|E5:1 F#5:1 D#5:1 B4:1|E5:4|-:1 B4:1 C#5:1 E5:1`,
  passes:[{},{lead:'ocarina',second:'lead',inner:'strings'},{lead:'strings',second:'ocarina',inner:'horn',lift:2,arp:['celesta',4,[0,2,4,5,4,2,3,5],68,.34]}]})
});
