// Thirteen pieces for the island of the dawn flower (D031), one for each of its regions. All written for this game, note by
// note, in the scales of the southern islands: do mi fa so ti for most, re mi so la ti where the stars and the grove are.
// No existing song is quoted. Oscillators only; the snakeskin lute, the island drum and the three clappers live in music.js.
const {piece}=await import('./green-music.js'+new URL(import.meta.url).search);
export const DAWN_TRACKS=Object.freeze({
 // Midday on the reef. Nobody hurries, least of all the drum.
 noon:piece({trim:0.68,title:'真昼の礁湖',bpm:104,meter:4,lead:'ocarina',air:.26,bass:'0:1.4:r 1.5:.5:f 2.5:1.2:r',arp:['sanshin',2,[null,2,4,3,null,2,5,3],57,.46],drums:{shima:'x..x..x.',sanba:'..o..xo.'},beat:.52,
  chords:'D|Gmaj7|A|D|Bm7|Gmaj7|Em7 A7|D|D|Gmaj7|A|Bm7|Gmaj7|D/F#|Em7 A7|D|Bm7|F#m7|Gmaj7|D|Em7|Bm7|Gmaj7 A|D',
  bars:`A4:.5 D5:.5 F#5:1 G5:.5 F#5:.5 D5:1|G5:1.5 A5:.5 F#5:1 D5:1|C#5:1 D5:.5 C#5:.5 A4:2|D5:1 F#5:.5 G5:.5 A5:2|A5:.5 G5:.5 F#5:1 D5:1 F#5:1|G5:1.5 F#5:.5 D5:1 G4:1|G4:.5 A4:.5 D5:1 C#5:1.5 A4:.5|D5:3 -:1|
   A4:.5 D5:.5 F#5:1 G5:.5 F#5:.5 D5:1|G5:1.5 A5:.5 D6:2|C#6:1 A5:.5 G5:.5 A5:2|F#5:1 D5:.5 F#5:.5 A5:2|G5:.5 F#5:.5 D5:1 G5:1 A5:1|F#5:1.5 G5:.5 A5:1 F#5:1|D5:.5 G5:.5 F#5:.5 D5:.5 C#5:1 A4:1|D5:3 -:1|
   F#5:1 A5:.5 F#5:.5 D5:2|C#5:1 F#5:.5 A5:.5 C#6:2|D6:1.5 C#6:.5 A5:1 G5:1|F#5:1 A5:1 F#5:.5 D5:.5 A4:1|G5:1 A5:.5 G5:.5 D5:2|F#5:1.5 D5:.5 A4:2|G4:.5 A4:.5 D5:1 C#5:1 A4:1|D5:3 -:1`,
  passes:[{},{lead:'sanshin',second:'flute',inner:'strings',arp:['epiano',2,[null,2,4,3,null,2,5,3],57,.42]}]}),
 // Shade under red tiles, a lute that has been in the house longer than the house.
 tiles:piece({trim:0.92,title:'赤瓦の昼さがり',bpm:84,meter:4,lead:'sanshin',pad:'epiano',air:.22,swing:.12,bass:'0:1.4:r 2:1.4:f',arp:null,drums:{shima:'x...o.x.',sanba:'..x...xo'},beat:.46,
  chords:'G|Em7|Cmaj7|D|G/B|Cmaj7|Am7 D7|G|Em7|Bm7|Cmaj7|G|Cmaj7|Cm6|G/D D7|G',
  bars:`D5:1.5 B4:.5 G4:1 B4:1|D5:1 G5:1.5 F#5:.5 D5:1|C5:1 D5:.5 C5:.5 B4:1 G4:1|F#5:1 D5:1 C5:.5 D5:.5 -:1|B4:1 D5:.5 F#5:.5 G5:2|G5:.5 F#5:.5 D5:1 C5:1 B4:1|C5:1 B4:.5 C5:.5 D5:1 F#4:1|G4:3 -:1|
   G5:1.5 F#5:.5 G5:1 B5:1|F#5:1 D5:1 B4:2|C5:1 G5:1 F#5:.5 G5:.5 D5:1|B4:1 D5:1 G5:2|C6:1 B5:.5 G5:.5 F#5:1 G5:1|G5:1.5 D5:.5 C5:2|B4:1 D5:1 F#5:.5 D5:.5 C5:1|G5:3 -:1`,
  passes:[{},{lead:'flute',second:'sanshin',inner:'strings',arp:['sanshin',2,[0,2,4,2,3,2,4,2],55,.34]}]}),
 // Brown water going out to meet blue water, in the rain.
 rainmouth:piece({trim:0.66,title:'雨の川口',bpm:66,meter:4,lead:'reed',air:.46,bass:'0:2:r 2:2:f',arp:['celesta',2,[4,null,2,null,5,3,null,1],69,.34],drums:{tick:'..o...oo'},beat:.24,bell:8,
  chords:'Am7|Em7|Fmaj7|Em7|Dm7|Am7|Fmaj7|E7sus4 E7|Fmaj7|Em7|Dm7|Am7|Bbmaj7|Am7|Fmaj7 E7sus4|Am7',
  bars:`E5:2 G5:1 E5:1|B4:3 G4:1|C5:1.5 E5:.5 F5:1 E5:1|E5:1 B4:3|F5:1.5 E5:.5 C5:1 F4:1|G4:1 C5:1 E5:2|F5:1 G5:.5 F5:.5 E5:1 C5:1|B4:2 E4:1 -:1|
   C5:1 E5:1 G5:1 B5:1|B5:2 G5:1 E5:1|F5:2 E5:1 C5:1|E5:3 -:1|F5:1 G5:.5 F5:.5 C5:2|C5:1 B4:.5 C5:.5 E5:2|F5:1 E5:1 B4:1 G4:1|E5:3 -:1`,
  passes:[{},{lead:'ocarina',second:'reed',inner:'choir'}]}),
 // The loom: the shuttle goes over in threes and the beam comes down in fours.
 weave:piece({trim:0.78,title:'糸の段々',bpm:120,meter:4,lead:'flute',air:.26,bass:'0:1.4:r 1.5:1.4:f 3:.9:r',arp:['sanshin',2,[0,2,4,1,3,5,2,4],57,.40],drums:{shima:'x..x..x.',sanba:'o.xo.xo.'},beat:.44,
  chords:'Amaj7|Dmaj7|A/C#|E|F#m7|Dmaj7|Bm7 E7|A|Dmaj7|A/C#|Bm7|C#m7|Dmaj7|E|A/E E7|A',
  bars:`E5:.5 C#5:.5 A4:.5 C#5:.5 E5:1 G#5:1|A5:1.5 G#5:.5 E5:1 D5:1|C#5:.5 D5:.5 E5:1 A4:1 C#5:1|E5:1 G#5:1 E5:2|A5:1 G#5:.5 E5:.5 C#5:2|D5:.5 E5:.5 D5:.5 C#5:.5 A4:1 D5:1|D5:1 C#5:.5 D5:.5 E5:1 G#4:1|A4:3 -:1|
   A5:1 D6:1.5 C#6:.5 A5:1|E5:1 A5:1 C#6:2|D6:1 C#6:.5 A5:.5 D5:2|E5:1 G#5:1 C#6:1 G#5:1|A5:1.5 G#5:.5 E5:.5 D5:.5 C#5:1|E5:1 D5:.5 E5:.5 G#5:2|A5:.5 G#5:.5 E5:1 D5:.5 C#5:.5 G#4:1|A4:3 -:1`,
  passes:[{},{lead:'celesta',second:'flute',inner:'strings'},{lead:'ocarina',second:'sanshin',inner:'choir'}]}),
 // Something small with red hair is counting your steps from behind the roots.
 roots:piece({trim:0.92,title:'千の根の森',bpm:126,meter:4,lead:'pluck',pad:'epiano',air:.30,swing:.10,bass:'0:.7:r 1:.45:f 2:.7:r 3:.45:f 3.5:.45:r',arp:['glass',2,[null,4,null,3,null,5,null,2],65,.40],drums:{shima:'x..x.xx.',sanba:'..xo..xx'},beat:.54,
  chords:'F|Bbmaj7|F|C|Dm7|Bbmaj7|Gm7 C7|F|Dm7|Am7|Bbmaj7|F/A|Gm7|Dm7|Bbmaj7 C|F',
  bars:`C5:.5 -:.5 C5:.5 A4:.5 F4:1 A4:.5 C5:.5|Bb4:.5 -:.5 Bb4:.5 C5:.5 F5:1.5 E5:.5|C5:.5 A4:.5 F5:1 -:.5 E5:.5 C5:1|E5:1 C5:.5 Bb4:.5 C5:2|A5:.5 -:.5 F5:.5 E5:.5 F5:1 C5:1|Bb4:.5 C5:.5 F5:1 E5:.5 F5:.5 A5:1|Bb5:.5 A5:.5 F5:1 E5:.5 C5:.5 Bb4:1|F5:1 C5:.5 A4:.5 F4:1 -:1|
   F5:1 A5:1 C6:1.5 A5:.5|C6:.5 A5:.5 E5:1 C5:2|Bb4:.5 -:.5 F5:.5 E5:.5 F5:1 Bb5:1|A5:1 F5:.5 E5:.5 C5:2|Bb4:1 F5:1 Bb5:1 A5:.5 F5:.5|A5:.5 F5:.5 C5:1 F5:.5 C5:.5 A4:1|Bb4:.5 C5:.5 F5:1 E5:1 C5:.5 E5:.5|F5:2 -:2`,
  passes:[{},{lead:'ocarina',second:'sanshin',inner:'reed'},{lead:'sanshin',octave:0,second:'flute',inner:'strings'}]}),
 // Walls that curve like folded cloth, and the sun walking down to the sea behind them.
 sunset:piece({trim:0.88,title:'日の入りの城',bpm:72,meter:4,lead:'strings',pad:'choir',air:.42,bass:'0:2:r 2:2:f',arp:['sanshin',2,[0,2,4,5,4,2,3,1],58,.44],drums:{shima:'x.....o.x.o.....'},beat:.52,bell:8,
  chords:'Bb|Ebmaj7|Bb/D|F|Gm7|Dm7|Ebmaj7|F7sus4 F7|Bb|Gm7|Ebmaj7|Ebm6|Bb/F|Gm7|Cm7 F7|Bb',
  bars:`F5:2 D5:1 F5:1|Bb5:1.5 A5:.5 F5:1 Eb5:1|D5:1 F5:1 Bb5:2|A5:1 Bb5:.5 A5:.5 F5:2|D6:1.5 Bb5:.5 A5:1 F5:1|F5:1 A5:.5 F5:.5 D5:2|Eb5:1 F5:.5 Eb5:.5 D5:1 Bb4:1|F5:2 A4:1 C5:1|
   D5:1 F5:1 Bb5:1.5 D6:.5|F6:2 D6:1 Bb5:1|Eb6:1 D6:.5 Bb5:.5 A5:1 Bb5:1|Bb5:2 F5:1 Eb5:1|D5:1 F5:1 A5:1 Bb5:1|F5:1.5 D5:.5 Bb4:2|Eb5:1 D5:.5 Eb5:.5 F5:1 A4:1|Bb4:3 -:1`,
  passes:[{lead:'horn'},{second:'flute',inner:'horn',arp:['epiano',2,[0,2,4,5,4,2,3,1],58,.40]}]}),
 // A lullaby for grains of sand that used to be stars.
 starsand:piece({title:'星の子の野',bpm:80,meter:3,lead:'celesta',pad:'choir',air:.44,bass:'0:3:r',arp:['glass',2,[0,2,4,5,4,2],55,.36],bell:8,
  chords:'Gadd9|Em7|Cmaj7|D/F#|Em7|Bm7|Cmaj7|D7sus4|Gadd9|B7|Em7|G7/D|Cmaj7|Cm6|G/D D7|G|Em7|Cmaj7|G/B|Am7|Em7|Cmaj7|Am7|D7',
  bars:`D5:1 G5:1 A5:1|B5:2 A5:1|G5:1 E5:1 D5:1|D5:1 E5:.5 D5:.5 A4:1|B4:1 E5:1 G5:1|A5:2 D5:1|E5:1 G5:1 B5:1|A5:3|D5:1 G5:1 B5:1|A5:1 B5:1 D#6:1|E6:2 B5:1|D6:1 B5:1 G5:1|E5:1 G5:1 C6:1|A5:1 G5:1 Eb5:1|D5:1 G5:1 F#5:1|G5:2 -:1|
   G5:1 B5:1 E6:1|D6:1 B5:1 G5:1|D5:1 G5:1 B5:1|C6:1 B5:.5 A5:.5 E5:1|G5:1 E5:1 B4:1|E5:2 G5:1|A5:1 G5:1 E5:1|F#5:2 D5:1`,
  passes:[{},{lead:'ocarina',second:'celesta',inner:'strings',arp:['musicbox',2,[0,2,4,5,4,2],67,.34]}]}),
 // The road the sun takes home at night. It breathes in its sleep; keep your voice down.
 burrow:piece({trim:1.1,title:'太陽の寝息',bpm:60,meter:4,lead:'glass',pad:'choir',air:.48,bass:'0:1.6:r 2:1.6:r',arp:['epiano',1,[0,3,5,4],50,.42],drums:{shima:'x.o.....'},beat:.40,bell:4,
  chords:'Bm7|Gmaj7|Em7|F#m7|Gmaj7|D/F#|Em7|F#7sus4 F#7|Bm7|Gmaj7|A|D|Gmaj7|Gm6|D/A A7|Bm',
  bars:`F#4:3 A4:1|G4:1 F#4:1 D4:2|D4:1 G4:1 B4:2|C#5:2 A4:2|D5:2 B4:1 G4:1|F#4:1 A4:1 D5:2|G4:1.5 F#4:.5 D4:2|E4:1 B4:1 A#4:2|D5:2 F#5:1 D5:1|G5:2 F#5:1 D5:1|C#5:2 E5:1 A5:1|F#5:3 D5:1|B4:1 D5:1 G5:2|G5:1 E5:1 D5:1 Bb4:1|A4:1 D5:1 C#5:2|B4:3 -:1`,
  passes:[{octave:12},{lead:'theremin',second:'glass',inner:'strings'}]}),
 // Dancing in a hall where the curtains are fish.
 ryugu:piece({trim:0.68,title:'龍の宮の舞',bpm:92,meter:4,lead:'ocarina',pad:'choir',air:.44,bass:'0:1.5:r 1.5:.5:f 2:1.5:o 3.5:.5:f',arp:['celesta',4,[0,2,4,5,3,5,4,2],67,.26],drums:{shima:'x.....o.x...o...',sanba:'....o.......o.o.'},beat:.36,
  chords:'Ebmaj7|Abmaj7|Eb/G|Bb|Cm7|Abmaj7|Fm7 Bb7|Eb|Cm7|Gm7|Abmaj7|Eb/G|Fm7|Cm7|Abmaj7 Abm6|Bb7sus4 Bb7',
  bars:`Bb4:.5 Eb5:.5 G5:1.5 Ab5:.5 G5:1|Eb5:1 G5:.5 Ab5:.5 Bb5:2|Bb5:.5 Ab5:.5 G5:1 Eb5:1 D5:1|D5:1 Eb5:.5 D5:.5 Bb4:2|G5:1.5 Ab5:.5 Bb5:1 D6:1|Eb6:1.5 D6:.5 Bb5:1 Ab5:1|G5:.5 Ab5:.5 Eb5:1 D5:1 Bb4:1|Eb5:3 -:1|
   Eb5:1 G5:.5 Eb5:.5 D5:1 Bb4:1|D5:2 G5:1 Bb5:1|Eb6:1 D6:.5 Bb5:.5 Ab5:1 G5:1|Bb5:2 G5:1 Eb5:1|Ab5:1.5 G5:.5 Eb5:1 Ab5:1|G5:1 D5:1 Eb5:2|Eb5:1 Ab5:1 Ab5:.5 G5:.5 Eb5:1|Eb5:1 Bb4:1 D5:2`,
  passes:[{},{lead:'strings',second:'ocarina',inner:'horn',arp:['sanshin',2,[0,2,4,5,3,5,4,2],55,.40]}]}),
 // Leaves, sand, breath. Hardly a piece at all.
 quiet:piece({trim:0.66,title:'しずかな森',bpm:54,meter:4,lead:'flute',air:.48,bass:'0:3.6:r',arp:['glass',1,[2,null,4,null],62,.30],bell:4,
  chords:'Dm7|Gm7|C|Fadd9|Bbmaj7|Gm7|Am7|Dm7|Bbmaj7|C|Dm7|Am7|Gm7|F6|Gm7 C7sus4|Dm7',
  bars:`A4:3 C5:1|D5:2 C5:1 G4:1|G4:2 A4:1 G4:1|F4:1 A4:3|D5:2 F5:1 D5:1|G5:2 F5:1 D5:1|C5:1.5 D5:.5 A4:2|D5:3 -:1|F5:2 A5:1 F5:1|G5:2 E5:1 G5:1|A5:3 C6:1|C6:1 A5:1 G5:2|F5:1 D5:1 G5:1 F5:1|A5:2 F5:1 D5:1|D5:1 F5:1 G5:1 F5:1|D5:3 -:1`,
  passes:[{},{lead:'ocarina',inner:'choir'}]}),
 // Dark blue, and a cold rock to sit on. It never quite comes to rest: nothing has, before sunrise.
 waiting:piece({trim:0.58,title:'夜明けを待つ岬',bpm:76,meter:4,lead:'ocarina',air:.44,bass:'0:3:r 3:1:f',arp:['sanshin',2,[0,3,2,4,null,3,2,1],52,.38],drums:{shima:'o.......'},beat:.42,
  chords:'Am7|Fmaj7|C/G|G|Am7|Fmaj7|Dm7|G7sus4|Am7|Em7|Fmaj7|C/E|Dm7|Am7|Fmaj7|G7sus4',
  bars:`E4:1 G4:1 C5:2|B4:.5 C5:.5 G4:1 F4:1 E4:1|G4:1 C5:1 E5:2|B4:1 G4:3|C5:1 E5:1 G5:2|F5:1 E5:1 C5:2|F5:1 G5:.5 F5:.5 C5:1 F4:1|G4:3 -:1|E5:1.5 F5:.5 G5:1 E5:1|B5:2 G5:1 E5:1|C6:1.5 B5:.5 G5:1 F5:1|E5:3 C5:1|F5:1 C5:1 F5:1 G5:1|E5:1 G5:1 C6:2|B5:1 C6:1 G5:2|G5:2 D5:2`,
  passes:[{},{lead:'flute',second:'ocarina',inner:'strings'}]}),
 // It opens. Everybody who has played today plays now.
 akemodoro:piece({title:'明けもどろの花',bpm:100,meter:4,lead:'lead',pad:'choir',air:.40,bass:'0:1.5:r 1.5:.5:f 2:1.5:o 3.5:.5:f',arp:['sanshin',2,[0,2,4,5,4,2,5,3],57,.46],drums:{shima:'x..x..x.x..x.xx.',sanba:'..x...x...x...xo',tick:'....o.......o...'},beat:.50,bell:8,
  chords:'Dadd9|A/C#|Bm7|Gmaj7|D/F#|Gmaj7|Em7|A7sus4 A7|Dadd9|F#7|Bm7|D7/A|Gmaj7|Gm6|D/A A7|D|Gmaj7|D/F#|Em7|Bm7|Gmaj7|D/F#|Em7|A7sus4 A7',
  bars:`D5:1 F#5:.5 A5:.5 D6:2|C#6:1.5 A5:.5 G5:1 A5:1|F#5:1 A5:.5 F#5:.5 D5:2|G5:1 F#5:.5 G5:.5 A5:1 D5:1|A5:1.5 F#5:.5 D5:1 A4:1|D5:1 G5:1 F#5:1.5 D5:.5|G5:1 A5:.5 G5:.5 D5:1 G5:1|A5:2 C#5:1 E5:1|
   D5:1 F#5:.5 A5:.5 D6:1.5 E6:.5|C#6:1 A#5:1 F#5:2|D6:1 F#6:1.5 D6:.5 A5:1|C6:1 A5:1 F#5:1 D5:1|G5:1 B5:1 D6:1 F#6:1|E6:1.5 D6:.5 Bb5:2|A5:1 D6:1 C#6:1 E6:1|D6:3 -:1|
   B5:1 A5:.5 G5:.5 F#5:1 G5:1|A5:2 F#5:1 D5:1|G5:1 F#5:.5 G5:.5 B5:1 D6:1|A5:1 F#5:1 D5:2|B4:1 D5:1 G5:1 F#5:1|D5:1 A5:1 D6:2|E6:1 D6:1 B5:1 G5:1|A5:1 G5:1 C#6:1 E6:1`,
  passes:[{},{lead:'ocarina',second:'lead',inner:'horn'},{lead:'strings',second:'flute',inner:'horn',lift:2,arp:['celesta',4,[0,2,4,5,4,2,3,5],67,.26]}]}),
 // Above the clouds, where somebody once stirred the sea with a long spear.
 heaven:piece({title:'天の七色の橋',bpm:66,meter:3,lead:'glass',pad:'choir',air:.48,bass:'0:3:r',arp:['celesta',2,[0,2,4,5,4,3],64,.34],bell:4,
  chords:'Emaj7|Amaj7|E/G#|B|C#m7|Amaj7|F#m7|B7sus4|Emaj7|G#m7|C#m7|E7/B|Amaj7|Am6|E/B B7|E|Amaj7|B/A|G#m7|C#m7|Amaj7|E/G#|F#m7|B7sus4 B7',
  bars:`B4:1 E5:1 G#5:1|G#5:2 E5:1|D#5:1 E5:1 B5:1|B5:2 F#5:1|G#5:1 B5:1 E6:1|E6:1 B5:1 A5:1|A5:1 G#5:1 E5:1|F#5:3|E5:1 B5:1 D#6:1|D#6:2 B5:1|E6:1 B5:1 G#5:1|D6:1 B5:1 G#5:1|A5:1 C#6:1 E6:1|F#6:1 E6:1 C6:1|B5:1 G#5:1 D#5:1|E5:3|
   E6:1 G#5:1 A5:1|B5:1 D#6:1 F#6:1|D#6:2 B5:1|G#5:2 E5:1|C#6:1 B5:1 A5:1|B5:1 G#5:1 E5:1|A5:1 C#6:1 E6:1|E6:1 B5:1 D#6:1`,
  passes:[{},{lead:'ocarina',second:'choir',inner:'strings'}]})
});
