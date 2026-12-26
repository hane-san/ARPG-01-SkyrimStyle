// Thirteen pieces for the second island, one for each of its districts. All written for this game; oscillators only, like
// the first island's. A squeezebox and a small electric organ carry the streets, a singing sine the places that looked up.
// Each has two strains of eight bars. Several share a turn of phrase: a rise to the fifth that falls back by a third.
export const BAY_TRACKS=Object.freeze({
 // The pier at dusk: an old popular-song scale, with the fourth and seventh left out of the tune.
 bayPoint:{title:'夕凪の桟橋',bpm:84,meter:4,root:57,scale:'minor',lead:'squeeze',bass:'walk',pad:true,arp:'glass',drums:'x...x..x',chords:[0,5,3,4,0,5,4,0,2,6,5,2,3,0,4,0],
  melody:'0:1 1:.5 2:.5 4:2 5:1.5 4:.5 2:2 1:1 2:1 4:1 1:1 1:3 -:1 0:1 2:.5 4:.5 7:2 5:1 4:1 2:2 1:1 2:.5 1:.5 0:1 -3:1 0:3 -:1 4:1 5:1 7:2 8:1.5 7:.5 5:2 4:1 5:1 7:1 5:1 4:3 -:1 7:1 9:1 8:1 7:1 5:2 4:2 2:1 1:1 4:1 1:1 0:3 -:1'},
 // Running across the great bridge: a steady pulse, and a tune that keeps climbing toward the towers.
 bayBridge:{title:'虹の橋をゆく',bpm:126,meter:4,root:62,scale:'major',lead:'organ',bass:'pulse',pad:true,arp:'pluck',drums:'x.x.x.xx',chords:[0,4,5,3,0,4,3,4,5,3,0,4,5,3,1,4],
  melody:'0:1 4:1.5 5:.5 4:1 6:2 4:1 3:1 2:1 3:1 4:1 7:1 5:3 -:1 4:1 7:1.5 8:.5 9:1 8:2 6:1 4:1 5:1 4:.5 3:.5 2:1 1:1 1:3 -:1 7:1.5 5:.5 2:1 5:1 5:1 4:1 3:2 4:1 7:1 9:1 11:1 8:3 -:1 9:1 7:1 5:1 7:1 10:2 8:1 7:1 5:1 3:1 5:1 7:1 6:2 8:1 -:1'},
 // The old battery, gone to grass: one flute, three slow beats, fireflies.
 bayBattery:{title:'草に還る台場',bpm:60,meter:3,root:62,scale:'dorian',lead:'flute',bass:'long',pad:true,arp:'glass',calm:true,chords:[0,3,0,6,5,3,4,0,6,3,2,5,6,3,4,0],
  melody:'4:2 3:1 5:2 3:1 2:1 0:1 2:1 1:2 -:1 2:1 4:1 5:1 5:1 3:2 1:1 3:1 1:1 0:2 -:1 6:2 8:1 7:1 5:2 6:1 4:1 2:1 4:2 -:1 8:1 6:1 5:1 3:2 5:1 4:1 3:1 1:1 0:2 -:1'},
 // A garden inside a spiral road: six light beats that go round, and round once more.
 bayLoop:{title:'ループの庭',bpm:132,meter:6,root:69,scale:'lydian',lead:'musicbox',bass:'sway',pad:true,arp:'glass',chords:[0,1,0,1,4,1,5,4,3,0,1,4,3,0,1,0],
  melody:'4:2 6:1 8:2 6:1 7:3 4:3 2:2 4:1 6:2 4:1 5:3 -:3 6:2 8:1 10:2 8:1 9:3 7:3 5:2 4:1 2:2 1:1 1:3 -:3 3:2 5:1 7:2 5:1 6:3 4:3 5:2 7:1 9:2 8:1 8:3 -:3 7:2 5:1 3:2 5:1 4:2 2:1 0:3 1:2 3:1 5:2 1:1 0:3 -:3'},
 // Under the ribs of the market whale: long bows and one great bell.
 bayMarket:{title:'くじらの市場',bpm:66,meter:4,root:55,scale:'minor',lead:'strings',bass:'long',pad:true,bell:true,arp:'glass',calm:true,chords:[0,3,6,2,5,3,4,0,5,6,0,4,5,3,4,0],
  melody:'0:2 2:1 3:1 5:3 3:1 6:2 4:1 3:1 2:3 -:1 5:2 4:1 2:1 3:2 5:2 4:1 3:1 1:2 0:3 -:1 7:2 5:1 4:1 6:2 8:1 6:1 7:1 4:1 2:2 1:3 -:1 2:1 4:1 5:2 7:1 5:1 3:2 4:1 5:1 4:1 1:1 0:3 -:1'},
 // A shipyard asleep, still counting rivets in five.
 bayDock:{title:'眠る造船所',bpm:104,meter:5,root:57,scale:'dorian',lead:'horn',bass:'pulse',pad:false,arp:'pluck',drums:'x..x.x.x..',chords:[0,0,6,3,0,2,6,0,3,6,2,5,3,6,4,0],
  melody:'0:1.5 2:.5 4:2 -:1 6:1 5:.5 4:.5 2:2 -:1 1:1 3:1 6:2 4:1 3:3 -:2 4:1.5 6:.5 7:2 6:1 4:1 2:1 4:2 -:1 3:1 1:1 -1:1 1:1 3:1 0:4 -:1 5:2 7:1 5:1 3:1 6:2 3:1 1:2 4:1 6:1 4:1 2:2 5:3 -:2 7:1.5 5:.5 3:1 5:1 7:1 8:2 6:2 -:1 4:1 3:1 1:1 4:1 1:1 0:4 -:1'},
 // The shopping arcade, lamps still on: a little electric organ with somewhere to be.
 bayArcade:{title:'有明銀座、まだ灯る',bpm:112,meter:4,root:60,scale:'minor',lead:'organ',bass:'walk',pad:false,arp:'pluck',drums:'x..x..x.',chords:[0,0,3,0,5,6,4,0,2,6,5,2,3,0,4,0],
  melody:'4:.5 5:.5 4:.5 2:.5 4:1 -:1 7:1 5:.5 4:.5 2:2 5:.5 7:.5 5:.5 4:.5 5:1 -:1 4:3 -:1 5:1 5:.5 7:.5 9:1 7:1 8:1 7:.5 5:.5 4:2 4:.5 5:.5 4:.5 2:.5 1:1 2:1 0:3 -:1 9:1 8:.5 7:.5 8:1 5:1 8:2 7:1 5:1 7:1 5:.5 4:.5 5:1 2:1 4:3 -:1 5:1 7:1 5:.5 4:.5 2:1 4:1 2:.5 1:.5 0:2 1:1 2:1 4:1 1:1 0:2 7:1 -:1'},
 // The flats toward supper: a small waltz heard through somebody's wall.
 bayFlats:{title:'団地、夕飯のころ',bpm:90,meter:3,root:65,scale:'major',lead:'keys',bass:'waltz',pad:false,arp:'glass',calm:true,chords:[0,4,5,2,3,0,1,4,3,4,2,5,3,4,0,0],
  melody:'4:1 2:1 4:1 6:2 4:1 5:1 4:1 2:1 2:2 -:1 3:1 5:1 7:1 4:2 2:1 3:1 2:1 1:1 1:2 -:1 7:1 6:1 5:1 6:2 4:1 4:1 6:1 8:1 7:2 -:1 5:1 7:1 9:1 8:1 6:1 4:1 2:1 3:1 1:1 0:2 -:1'},
 // Beneath the upturned pyramids: a voice that is not quite a voice, over dark water.
 bayPyramid:{title:'逆さの角錐',bpm:56,meter:4,root:62,scale:'harmonicMinor',lead:'theremin',bass:'long',pad:true,bell:true,arp:'glass',calm:true,chords:[0,5,3,4,0,5,1,4,5,2,3,0,5,1,4,0],
  melody:'4:3 3:1 5:4 7:2 6:1 5:1 4:3 -:1 2:2 4:2 7:3 5:1 3:2 1:2 4:3 -:1 9:3 7:1 4:4 5:2 7:1 8:1 7:3 -:1 5:2 4:1 2:1 3:2 5:2 4:1 6:1 1:2 0:3 -:1'},
 // The plaza of those who went up: wide leaps, a counting pulse and a turning music box.
 bayCosmos:{title:'星へ行った人たち',bpm:96,meter:4,root:64,scale:'lydian',lead:'theremin',bass:'pulse',pad:true,arp:'musicbox',drums:'x...x...',chords:[0,1,0,1,4,2,1,4,5,1,4,0,3,1,4,0],
  melody:'4:1 7:3 8:1 6:1 5:2 4:1 9:3 8:3 -:1 11:2 10:1 8:1 9:2 6:2 5:1 7:1 8:1 5:1 6:3 -:1 7:1 9:1 12:2 10:2 8:1 5:1 6:1 8:1 11:1 8:1 9:3 -:1 7:1.5 5:.5 3:2 5:1 8:1 10:1 8:1 8:1 6:1 4:1 1:1 0:3 -:1'},
 // The wheel that never quite stops: a fairground waltz at night, a shade too fast.
 bayWheel:{title:'止まらない観覧車',bpm:144,meter:3,root:62,scale:'harmonicMinor',lead:'squeeze',bass:'waltz',pad:false,arp:'musicbox',drums:'x..',chords:[0,5,3,4,0,5,4,0,3,0,4,0,3,0,4,0],
  melody:'7:1 6:1 7:1 9:2 7:1 8:1 7:1 5:1 4:2 -:1 4:1 7:1 9:1 11:2 9:1 8:1 6:1 4:1 7:2 -:1 10:1 8:1 7:1 9:1 7:1 4:1 8:1 6:1 4:1 7:2 -:1 5:1 7:1 10:1 9:1 8:1 7:1 6:1 4:1 1:1 0:2 -:1'},
 // The cape and its ship of stone: a reed in cool blue air.
 bayCape:{title:'石の船の岬',bpm:74,meter:4,root:60,scale:'dorian',lead:'reed',bass:'long',pad:true,arp:'musicbox',calm:true,chords:[0,3,6,0,2,6,3,4,2,6,3,0,2,6,4,0],
  melody:'0:1 2:1 4:2 5:1.5 4:.5 3:2 6:1 4:1 3:1 1:1 2:3 -:1 4:1 6:1 8:2 6:1.5 5:.5 3:2 5:1 3:1 5:1 7:1 4:3 -:1 6:1 8:1 9:2 8:1 6:1 3:2 5:1 7:1 5:1 3:1 4:3 -:1 2:1 4:1 6:1 8:1 8:2 6:1 3:1 4:1 3:1 1:1 4:1 0:3 -:1'},
 // The pink beach: glass, small waves, no hurry at all.
 bayBeach:{title:'桃いろの浜',bpm:120,meter:6,root:67,scale:'major',lead:'glass',bass:'sway',pad:true,arp:'musicbox',calm:true,chords:[0,3,0,4,5,3,1,4,5,2,3,0,5,1,4,0],
  melody:'4:3 2:2 1:1 3:3 5:3 4:2 7:1 4:3 1:3 -:3 2:2 4:1 7:3 5:2 3:1 5:3 3:2 1:1 3:2 5:1 4:3 -:3 7:3 9:2 7:1 6:3 4:3 5:2 7:1 10:2 9:1 9:3 -:3 7:2 5:1 2:3 3:2 5:1 8:3 6:2 4:1 1:3 0:3 -:3'}
});
for(const [id,track] of Object.entries(BAY_TRACKS))Object.defineProperty(track,'id',{value:id});
