// The third island, "the terrace of green rain" (D030): the plan and the rules, with no DOM, WebGL or audio.
// One cell is 7.5 m, as on the other islands, and here one metre is one real metre: every numbered block, road, path,
// playground and pond stands on the cells where the real housing estate has it (turned 31 degrees so that its streets
// follow the grid). The plan is derived from OpenStreetMap and Overture Maps data, (c) OpenStreetMap contributors, ODbL.
const {sin,cos,abs,min,max,hypot,round,floor,sqrt}=Math;
export const GREEN_CELL=7.5,GREEN_GROUND=1,GREEN_ROOF=15.2,GREEN_SIZE=Object.freeze({i1:61,j1:75});
const key=(i,j)=>i+','+j,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>max(a,min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export const greenRandom=seed=>{let s=(seed*2654435761>>>0)||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};};

// ---- The plan ----
// = street   . path   , grass   p playground   g bare ground   l the lawn beyond the fence   1-8 blocks of flats
// S school   c its corridor and classroom   G gymnasium   y courtyard   o poolside   q pool   t tennis court
// M shops   K halls by the field   L library   H bungalow   T water tower   J pit house
export const GREEN_PLAN=Object.freeze([
 '              ll=,,,,,,,..............=....................=  ',
 '            llll=pppppp=.,===========.=gggggggggKKKKKKK,,,,== ',
 '        llllllll=pppppp=,,===.=======.=gggggggggKKKKKKK,,,,==,',
 '      llllllllll=ppppp=.,,,,,.,,,,,,,.=gggggggggKKKKKKK,,,,===',
 '     lllllllllll=ppppp=.22222.........=ggggggggggggggggggg,===',
 '    lllllllllll===pppp.,2222222222222.=gggggggggggggg,,,,gg===',
 '   llllllllllll===ppp=.,,,,,,22222222.=ggggggggg,,,,ggggggg===',
 '  lllllllllllll===ppp==,=====.,,,,,,,.=ggggggggg,,,,,,,,,,g===',
 ' llllllllllllll===pp=.,,=====.pppp,,,.=gggggggggggggggg,,,g==,',
 ' lllHHlllllllll===pp=.,222222.........=ggggggggggKKKKK=======,',
 ' llllllllllllll==,,,.,,22222222222222.=ggggggggggKKKKK=======,',
 ' llllllllllllll==,,=.=,22222222222222.=ggggggggggKKKKK,,,====,',
 'lllllllllllllll==,,=,,=,,,,,,22222222.=gggggggggg==,,,,,,====,',
 'llllllllllllll===,,.....=====....ppp,.=gggggggggg==,,,,,,====,',
 'llllllllllllll=====.,33.========.ppp,.=gg..................==,',
 'llllllllllllll==,,=.,33.=,,,,,,,.ppp,.=============....==..===',
 'llllHHllllllll==,,=.,33...22222222222..p,,..=,,,,,,,,,,.=,,.=,',
 'llllllllllllll==,,=.,33.=,22222222222..p,44.===========.=,,.=,',
 'llllllllllllll==,,=.,33.=,,,,,,,.,,,,..p,44.===========.===.=,',
 'llllllllllllll==,,=.,33.========.pp..p.p,44.==.......,,,....=,',
 'llllllllllllll==,,=.,33.========.pp..p.p,44.=,4444444.......=,',
 'lllllllllllll=,=,,=.....,.3333..........,44.=,4444444.4444,.=,',
 'lllllllllllll=,=,,=.,33...3333.333333p.p,44.=,,,,,,,,.4444,.=,',
 'llllHHlllllll==,===.,33...,,,,.333333p.p,,,.=,pppp....,,,,,.==',
 'lllllllllllll==,,,=.,33....ppp.,,,,,,p..,44.=,pppp.========.=,',
 'lllllllllllll==,,,=.,33.=..ppp.,,,..,p.p,44.................=,',
 'lllllllllllll===,,=.,33.=,..............,44,.,4444.4444444..=,',
 'lllllllllllll===,,=.,33.=,3333.333333p.p.44,.,4444.4444444,.=,',
 'llllllllllll=,,=,,=.,33.=,3333.333333p.p.44,.,,,,,.,,,,,,,,.=,',
 'llllllllllll==,=,,,.,33.=,,,,,.,,,,,,p......................=,',
 'llllHHllllll=======.........................................==',
 'llllllllllll====,==........................................==,',
 'llllllllllll===,,==.ppp.ttttt.,,,,==......p........MMMMMMM...,',
 'llllllllllll===,,==.,66.ttttt.,,,,,,.p.pp.p..................,',
 'llllllllllll=,==,==.,66.ttttt.,,,,,,.p.,,.p.....55555.MMMMM..,',
 'llllllllllll==,,,==.,66................,,..................==,',
 'lllllllllll===,,,,=.,66..,66666666666p.p,55,...............==,',
 'lllllllllll===,,JJ=.,66..,66666666666p.,,55,.,5555.555555,,==,',
 'lllllllllll=====JJ=.,66..,,,,,,,.,,,,p.,,55,.,5555.555555,,===',
 'llllllllTll==,,,,,=.,66.,.pppppp.,,,,p.,,55,.==....,,,,,,,,==,',
 'lllllllllll==,,,,,=.,66..............p.,,55,.==.pp.,=========,',
 'lllllllllll=,,,,,,=......................55,.==....==========,',
 'lllllllllll=,,,====.,666666.666666666p.p.55,.==555.........===',
 'lllllllllll=,,,,,,=.,666666.666666666p.p.55,.==555.5555555,===',
 ' lllllllll==========,,,,,,,.,,,,,,,,,p.p.55,.==,,,.5555555,.==',
 '  llllllll=,,=,,,,=========.,=======,..p.,,,.=ppp..========.=,',
 '  llllllll=,,=,,,,===================....77.==p..==========.=,',
 '          ,,,=,,,,==,,,,,,,,,,,,,,,,=,.p.77.=,....=========.=,',
 '             =,,,,=,,,,,,,,,,,,,,,,,==.p.77.=,777...........=,',
 '               ,,,=,,,,,,,,,,,,,,,,,==.p.77.=,777777777777,.=,',
 '                ,,=,,,,,,,,,,,,,,,,,==.p.77.=,,,,777777777,.=,',
 '                 ,=,,,,,,,,,,,,,,,,,==.p.77.=.ppp.,,,,,,,,,.==',
 '                  =,,,,,,,,,,,,,,,,,==.p.,,.=.ppp.p========.=,',
 '                  =,,,,,,,,,,,,,,,,,==...77.=...............=,',
 '                  =,,,,,,,,,,,,,,,,,==.p.77.=,7777.7777777,.=,',
 '                  =.,,,,,,,,,,,,,,,,=,.p.77.=,7777.7777777,.=,',
 '                  =====================p.77..,,,,,.,,,,,,,,.=,',
 '                  ==gggggggggggGGGGGgg,p.77.=====p.,=======.=,',
 '                  ,=gggggggggggGGGGGgg,p....======.p=======.=,',
 '                  ==gggggggggggGGGGGgg,======,..............==',
 '                   =.ggggggggggggggggg,,,,88.,.888.8888888..=,',
 '                  ==.gSSSSSSSSSoooooog,,,,88...888.8888888,.=,',
 '                  ,=.gSSSSSSSSSooqqqog,,,,88.......,,,,,,,,.=,',
 '                  ==.gSSyyyyySSooqqqog,,,,88.==..pp.p======.=,',
 '                  ==.gSSyyyyySSooqqqog,,,,88,==......======.=,',
 '                  ==.gcccccccccoooooog,,,,88,==88888,.......=,',
 '                  ==.gccccccccccgggggg,,,,88,==88888888888,.=,',
 '                  =..ggggggggggggggggg,,,,88,.=,,,,,888888,.=.',
 '                  ==.ggggggggggggggggg,,,,88,====...ppppppp.=,',
 '                  ==.ggggggggggggggggg,,,....====,,,.....pp.=,',
 '                  ==.ggggggggggggggggg,,,........,LLppppp...=,',
 '                  ==.ggggggggggggggggg,,,.=888888,LLpppppp..=,',
 '                  ==.ggggggggggggggggg,,,.=888888.LL..ppp.p.=,',
 '                   =.ggggggggggggggggg,,,.=,,,,,,,,=pp.p.pp.=,',
 '                   =,,................=.,...................=,',
 '                   ========================================== '
]);
export const planAt=(i,j)=>GREEN_PLAN[j]?.[i]||' ';
// The numbered blocks as they are: [first column, last column, first row, last row]. Five storeys, all of them.
export const greenSlabs=Object.freeze(Object.entries({'2-1':[29,36,5,6],'2-2':[24,28,4,5],'2-3':[23,28,9,11],'2-4':[29,36,10,12],'2-5':[32,36,16,17],'2-6':[26,31,16,17],'3-1':[31,36,22,23],'3-2':[31,36,27,28],'3-3':[26,29,27,28],'3-4':[26,29,21,22],'3-5':[21,22,14,20],'3-6':[21,22,22,29],'4-1':[54,57,21,22],'4-2':[51,57,26,27],'4-3':[46,49,26,27],'4-4':[46,52,20,21],'4-5':[41,42,17,22],'4-6':[41,42,24,28],'5-1':[51,56,37,38],'5-2':[51,57,43,44],'5-3':[47,49,42,43],'5-4':[46,49,37,38],'5-5':[41,42,36,44],'5-6':[48,52,34,34],'6-1':[32,36,36,37],'6-2':[28,36,42,43],'6-3':[26,31,36,37],'6-4':[21,26,42,43],'6-5':[21,22,33,40],'7-1':[49,57,49,50],'7-2':[51,57,54,55],'7-3':[46,49,54,55],'7-4':[46,48,48,49],'7-5':[41,42,46,51],'7-6':[41,42,53,57],'8-1':[51,57,60,61],'8-2':[52,57,66,67],'8-3':[47,51,65,66],'8-4':[47,49,60,61],'8-5':[42,43,60,68],'8-6':[43,48,71,72]}).map(([name,[i0,i1,j0,j1]])=>Object.freeze({name,block:Number(name[0]),i0,i1,j0,j1})));
// The rim of the terrace, in cells: beyond it there is only cloud.
export const GREEN_RIM=Object.freeze([[16,-.8],[24,-1.2],[37,-1],[48,-1.4],[58,-1],[61.2,1.5],[61.8,12],[61.4,24],[62,38],[61.3,52],[61.9,66],[61.2,74.5],[57,76.6],[46,76.2],[36,77],[26,76.3],[18.6,76.6],[17.6,70],[18,60],[17.3,52],[14,48.4],[8,47],[2,46.5],[-.8,42],[-1.4,30],[-.8,16],[1,7],[6,2.5],[11,1]]);
// Signed distance to the rim in cells, positive on the terrace.
export function rimDistance(i,j){
 let inside=false,best=1e9;const p=GREEN_RIM;
 for(let a=0,b=p.length-1;a<p.length;b=a++){
  const [ax,az]=p[a],[bx,bz]=p[b];if((az>j)!==(bz>j)&&i<(bx-ax)*(j-az)/(bz-az)+ax)inside=!inside;
  const dx=bx-ax,dz=bz-az,t=clamp(((i-ax)*dx+(j-az)*dz)/(dx*dx+dz*dz),0,1);best=min(best,hypot(i-ax-dx*t,j-az-dz*t));
 }
 return inside?best:-best;
}

// ---- Playgrounds: every one of the nineteen, by the number on the key plan ----
// `name` is what the children call it. Only `sure` names are the real ones; the others are stand-ins until somebody who
// played there says better: change the name here and the sign, the chart and the words on the screen follow.
export const greenParks=Object.freeze([
 {n:1,name:'どかん山',en:'PIPE HILL',i:19,j:4},{n:2,name:'ぶらんこ公園',en:'SWING PARK',i:31,j:8},{n:3,name:'パンダ公園',en:'PANDA PARK',i:34,j:14},
 {n:4,name:'さくら公園',en:'BLOSSOM PARK',i:33,j:20},{n:5,name:'たこ公園',en:'OCTOPUS PARK',i:28,j:25},{n:6,name:'ばねの広場',en:'SPRING RIDERS',i:39,j:24},
 {n:7,name:'でんしゃ公園',en:'TRAIN PARK',i:48,j:23.5},{n:8,name:'どうぶつ公園',en:'STONE ANIMALS',i:21,j:32},{n:9,name:'緑道公園',en:'THE GREENWAY',i:38,j:40,sure:true},
 {n:10,name:'とけい広場',en:'CLOCK SQUARE',i:45,j:33},{n:11,name:'あじさい公園',en:'HYDRANGEA PARK',i:28.5,j:39},{n:12,name:'ちきゅう公園',en:'GLOBE PARK',i:48.5,j:40},
 {n:13,name:'すなば',en:'SANDPIT',i:39,j:46},{n:14,name:'かたつむり公園',en:'SNAIL PARK',i:39,j:49,sure:true},{n:15,name:'にじ公園',en:'RAINBOW PARK',i:46,j:45},
 {n:16,name:'ながすべり公園',en:'LONG SLIDE PARK',i:47,j:52},{n:17,name:'ぎっこん公園',en:'SEESAW PARK',i:49.5,j:57.5},{n:18,name:'かまくら公園',en:'SNOW HUT PARK',i:49.5,j:63},{n:19,name:'新磯野公園',en:'SHIN-ISONO PARK',i:55,j:71,sure:true}
].map(Object.freeze));

// ---- Water: a stream under the glass, the school pool and a pond in the shape of an enormous foot ----
const FOOT=[[29.4,51.2,5.3,2.35],[33.4,51.5,2.5,2],[23.5,49,1.25,.95],[22.7,50.8,.82,.66],[22.8,52.1,.72,.56],[23.3,53.2,.62,.5],[24.1,54.1,.55,.45]];
export function pondDepth(i,j){let best=-9;for(const [x,z,a,b] of FOOT){const d=(1-hypot((i-x)/a,(j-z)/b))*min(a,b);if(d>best)best=d;}return best;}
export const STREAM=Object.freeze({i:39,j0:35,j1:41,bridge:38});
export const isWater=(i,j)=>pondDepth(i,j)>.12||i===STREAM.i&&j>=STREAM.j0&&j<=STREAM.j1&&j!==STREAM.bridge||planAt(i,j)==='q';
const pads=[];for(let i=25;i<=35;i++)pads.push([i,51]);for(const j of [48,49,50,52,53])pads.push([30,j]);pads.push([27,50],[27,49],[33,52],[33,53]);
export const greenPads=new Set(pads.filter(([i,j])=>pondDepth(i,j)>.12).map(p=>key(...p)));

// ---- Ways above the ground: each is a line of cells with a height at every one ----
const way=(id,cells,h0,h1,style)=>{const at=new Map();cells.forEach((c,k)=>at.set(key(...c),k));return Object.freeze({id,style,cells,at,from:h0,to:h1,h:cells.map((_,k)=>mix(h0,h1,clamp((k-.5)/(cells.length-2),0,1)))});};
export const greenWays=Object.freeze([
 // The slope runs from the edge of the first cell to the edge of the last. The snail: up its shell and onto the roof of number 7-5.
 way('snail',[[39,51],[39,50],[38,50],[38,49],[38,48],[39,48],[40,48],[40,49],[41,49]],GREEN_GROUND,GREEN_ROOF,'snail'),
 way('bridge',[[42,48],[43,48],[44,48],[45,48],[46,48]],GREEN_ROOF,GREEN_ROOF,'glass'),
 way('slide',[[54,50],[54,51],[54,52],[53,52],[52,52],[51,52],[50,52],[49,52],[48,52]],GREEN_ROOF,GREEN_GROUND,'slide'),
 // The old concrete pipes of the first playground can be walked through.
 way('pipe',[[17,2],[18,2],[19,2],[20,2],[21,2]],GREEN_GROUND,GREEN_GROUND,'pipe')
]);
const wayCells=new Map();for(const w of greenWays)w.cells.forEach((c,k)=>{if(k>0&&k<w.cells.length-1)wayCells.set(key(...c),{way:w,k});});
const wayLinks=new Set();for(const w of greenWays)for(let k=1;k<w.cells.length;k++){const a=key(...w.cells[k-1]),b=key(...w.cells[k]);wayLinks.add(a+'>'+b);wayLinks.add(b+'>'+a);}
export const wayAt=(i,j)=>wayCells.get(key(i,j))||null;
const ROOFS=new Set(['7-5','7-4','7-1']),roofCells=new Set();for(const s of greenSlabs)if(ROOFS.has(s.name))for(let j=s.j0;j<=s.j1;j++)for(let i=s.i0;i<=s.i1;i++)roofCells.add(key(i,j));
export const isRoof=(i,j)=>roofCells.has(key(i,j));

// ---- Rooms: the school's corridor, one classroom and the gymnasium. Walls everywhere but the doors ----
export const greenHalls=Object.freeze([
 {id:'corridor',i0:22,j0:65,i1:31,j1:65,h:3.5,doors:[[21,65,22,65],[31,65,32,65],[26,64,26,65],[24,65,24,66],[29,65,29,66]]},
 {id:'classroom',i0:22,j0:66,i1:31,j1:66,h:3.5,doors:[[24,65,24,66],[29,65,29,66]]},
 {id:'gym',i0:31,j0:57,i1:35,j1:59,h:9.5,doors:[[30,58,31,58],[33,59,33,60],[35,58,36,58]]}
].map(Object.freeze));
export const hallAt=(i,j)=>greenHalls.find(h=>i>=h.i0&&i<=h.i1&&j>=h.j0&&j<=h.j1)||null;
const doors=new Set();for(const h of greenHalls)for(const [a,b,c,d] of h.doors){doors.add(key(a,b)+'>'+key(c,d));doors.add(key(c,d)+'>'+key(a,b));}
// The fence around the other country's lawn: two gates, both left open.
export const GREEN_GATES=Object.freeze([14,30]);
const fenced=(i,j,ni,nj)=>(('lHT'.includes(planAt(i,j)))!==('lHT'.includes(planAt(ni,nj))))&&!(j===nj&&GREEN_GATES.includes(j));

// ---- Seasons: each part of the estate keeps its own ----
export const seasonAt=(i,j)=>{
 if(isRoof(i,j)||wayAt(i,j)&&['snail','glass','slide'].includes(wayAt(i,j).way.style)&&!(i>48&&j>50))return 'roofs';
 const c=planAt(i,j);if('lHT'.includes(c))return 'lawn';
 if(i<=18&&j>=9&&j<=47)return 'field';
 if(j>=56&&i<=39||j===56&&i<40)return 'school';
 if(j>=57&&i>=40||j===56&&i>=43)return 'winter';
 if(j<=13&&i>=38)return 'wind';
 if(i>=36&&i<=42&&j>=28)return 'green';
 if(j<=27&&i<=42)return 'spring';
 if(i<=35)return 'rain';
 if(j<=29)return 'terminus';
 if(j<=35)return 'market';
 return 'summer';
};

// ---- Things ----
// area: [columns, rows] from the given cell; open: it can be walked under or over.
export const greenProps=[];const solid=new Map();
const prop=(kind,i,j,extra={})=>{const p={kind,i,j,w:1,d:1,open:false,seed:i*131+j*977+7,...extra};p.x=(i+(p.w-1)/2)*GREEN_CELL;p.z=(j+(p.d-1)/2)*GREEN_CELL;greenProps.push(p);if(!p.open)for(let b=0;b<p.d;b++)for(let a=0;a<p.w;a++)solid.set(key(i+a,j+b),p);return p;};
// autumn: the last stop
prop('bus',56,15,{to:'island'});prop('shelter',54,16);for(const i of [40,42,44,46,48,50,52])prop('keyaki',i,14);for(const i of [45,47,49,51])prop('keyaki',i,16);
prop('ticket',52,19);prop('trainRide',47,23,{w:2});prop('potatoCart',56,25);prop('persimmon',49,24);prop('phone',58,19);prop('car',47,18);prop('car',50,17);prop('car',53,18);prop('leafPile',46,22);prop('leafPile',58,28);prop('momiji',44,29);prop('momiji',52,29);prop('bench',55,20);
// the shops before supper
prop('clock',45,33);prop('elephantRide',50,32);prop('vending',49,32);prop('bicycles',43,34);prop('gachapon',59,34);prop('lanterns',53,33,{open:true});prop('bench',47,32);prop('ginkgo',43,31);prop('ginkgo',47,30);prop('ginkgo',56,30);
// summer
prop('ladder',45,45,{w:2});prop('globe',49,40);prop('yagura',47,47);prop('paddling',51,40);prop('iceBox',50,45);prop('hydrant',44,41);for(const i of [51,53,55,57])prop('sunflowers',i,39);prop('sunflowers',46,44);prop('sunflowers',45,50);prop('asagao',58,37);prop('asagao',58,43);prop('keyakiGreen',46,52);prop('sand',47,51,{open:true});prop('tyres',45,56);
// winter
prop('seesaw',49,57);prop('snowHut',49,63);prop('snowman',52,63);prop('arbour',55,71);prop('fountain',53,69);prop('watchtower',46,73);prop('snowLantern',45,69);prop('snowLantern',49,69);prop('snowLantern',58,70);prop('car',54,64);prop('car',56,57);prop('bench',57,72);prop('camellia',53,73);prop('camellia',57,68);prop('piano',51,62);
// spring
prop('mound',18,4,{w:3});prop('sidepipes',18,6);prop('swings',30,8,{w:2});prop('panda',34,14);prop('koala',35,15);prop('cherryBig',33,19);prop('octopus',27,24,{w:2,d:2});prop('streamers',36,21,{open:true});prop('riders',39,24);prop('bench',34,8);prop('rakugaki',24,8,{open:true});prop('car',26,8);prop('car',28,20);prop('car',27,14);for(const [i,j] of [[25,7],[33,3],[28,3],[20,11],[23,24],[31,24],[34,25],[36,25]])prop('cherry',i,j);prop('stroller',36,14);
// the wind field
prop('kiteAnchor',43,10);prop('goal',39,6);prop('goal',47,6);prop('bleachers',44,1,{w:2});prop('windsock',46,12);prop('weathercocks',56,7);prop('dish',51,6);prop('smallKites',41,3,{open:true});prop('bench',52,13);prop('susuki',56,3);prop('susuki',56,11);prop('susuki',52,12);
// the greenhouse
for(const [i,j,k] of [[37,29,'palm'],[40,29,'treefern'],[37,31,'banana'],[40,31,'palm'],[37,33,'treefern'],[40,33,'banana'],[40,36,'palm'],[37,37,'monstera'],[40,40,'treefern'],[37,41,'palm'],[37,43,'banana'],[40,43,'palm'],[40,45,'monstera'],[37,55,'treefern'],[40,53,'banana']])prop(k,i,j);
prop('basin',40,34);prop('sandpit',39,46);prop('incubator',37,35);prop('birdcage',40,55);prop('steppingStones',39,38,{open:true});prop('snail',39,49);prop('cocoons',38,40,{open:true});
// rain
prop('animals',21,32);prop('umbrellaStand',26,33);prop('boatPond',36,47);prop('jizo',20,55);prop('frog',28,55);prop('busWaiting',24,45);prop('valve',35,55);for(const [i,j] of [[27,39],[29,39],[31,39],[22,31],[29,31],[33,31],[20,48],[24,47],[27,47],[33,48],[35,48],[20,51],[19,54],[24,55],[31,55],[34,54],[26,38],[30,38],[34,38],[34,40]])prop('hydrangea',i,j);prop('treefern',22,47);prop('willow',36,54);prop('willow',21,46);
// after school
prop('assembly',30,69);prop('bars',22,70);prop('climbing',24,72);prop('jungleGym',27,71);prop('halfTyres',31,73,{w:3});prop('weatherBox',35,68);prop('capsule',34,70);prop('reader',28,59);prop('flagpole',24,59);prop('hutch',37,66);prop('courtTree',26,63);prop('schoolBags',22,66);prop('desks',26,66);prop('organ',31,66);prop('anatomy',27,66);prop('starBall',33,58);prop('vault',31,59);prop('pianoStage',35,57);prop('goal',37,71);prop('slippers',22,65,{open:true});prop('poolLadder',32,63);prop('startBlocks',36,63);for(const [i,j] of [[22,58],[26,58],[37,60],[38,63],[39,68],[39,72],[38,58]])prop('ginkgo',i,j);
// beyond the fence
prop('mailbox',6,10);prop('mailbox',6,17);prop('mailbox',6,24);prop('mailbox',6,31);prop('sprinkler',9,20);prop('sprinkler',10,8);prop('table',8,27);prop('guardhouse',12,13);prop('backstop',3,37);prop('pole',10,14);prop('jukebox',8,23);prop('driveIn',2,13);prop('oak',10,34);prop('oak',3,27);prop('oak',11,24);prop('oak',7,13);prop('oak',4,42);prop('mower',7,35,{open:true});prop('jetBalloon',9,17,{open:true});
// mulberry and clay
for(const [i,j] of [[16,11],[17,13],[16,17],[17,19],[16,21],[17,24],[16,26],[17,28],[14,33],[16,33],[14,41],[16,43],[14,46],[17,46],[12,46]])prop('mulberry',i,j);prop('cocoonShed',16,14);prop('pot',14,36);prop('pot',13,43);prop('standingStone',15,40);prop('fireCircle',14,39);prop('column',17,33);
// up on the roofs
prop('tank',42,51);prop('roofHouse',41,46);prop('telescope',47,49);prop('laundry',51,50);prop('antennaFarm',53,49);prop('roofGarden',56,50);prop('tank',57,50);prop('windmillToy',42,46);

export const greenResidents=Object.freeze([
 {id:'driver',name:'終点の運転手',i:54,j:14,look:'driver',lines:['ここは終点。\nでもね、折り返せば始発なんです。','回数券、まだ使えますよ。\nこどもの分だけ、残っています。','次の発車は、\n五時のチャイムが鳴りおわったら。']},
 {id:'tofu',name:'とうふ屋',i:53,j:34,look:'tofu',lines:['夕飯のにおいで、\nどの階段かわかるんだよ。','ラッパはね、\n「とうふ」って鳴るように吹くんだ。']},
 {id:'latchkey',name:'かぎっ子ロボット',i:48,j:36,look:'robot',lines:['カギハ、首カラ\nサゲテイマス。','家ハ、五階。\n……ドノ夏ノ、五階デスカ？']},
 {id:'cicada',name:'虫とりの子',i:46,j:42,look:'net',lines:['セミは、七番棟が\nいちばん鳴くんだ。','すべり台、のぼるときは\nはだしがいいよ。']},
 {id:'warden',name:'管理人さん',i:28,j:12,look:'broom',lines:['春の棟の掃除は、\n花びらだけで三日かかる。','番号はね、数えた順じゃない。\n歩いた順なんだ。']},
 {id:'kites',name:'大凧の世話役',i:45,j:10,look:'happi',lines:['大凧は、ひとりじゃ上がらない。\n風も、頭数に入れるんだ。','赤いほうがお日さま、\n緑のほうが大地。そう教わった。']},
 {id:'botanist',name:'温室の学者',i:39,j:32,look:'botanist',lines:['湿度、九十八パーセント。\n思い出には、ちょうどいいの。','この椰子はね、だれかが\n夏休みの宿題で植えたのよ。']},
 {id:'umbrella',name:'かさの子',i:32,j:47,look:'umbrella',lines:['この池、足あとなんだって。\nかたっぽだけ。','もうかたっぽは、\nどこに下ろしたのかな。']},
 {id:'snail',name:'からの上の番人',i:40,j:50,look:'cat',lines:['ゆっくりで、いい。\nのろいのは、えらいのだ。','てっぺんの先は、七の五の屋上。\nそこから、空の道。']},
 {id:'astronomer',name:'屋上の天文部',i:54,j:49,look:'scarf',lines:['富士山はね、西の山のうしろ。\n見えないけど、いるんだ。','むかし大きなひとが背負ってきて、\nあそこに置いて、忘れたんだって。']},
 {id:'librarian',name:'雪の図書当番',i:49,j:71,look:'coat',lines:['返すのは、いつでもいいの。\n冬は、長いから。','ここの本は、\nひらくと少し、春のにおいがする。']},
 {id:'teacher',name:'当直の先生',i:27,j:65,look:'teacher',lines:['下校の放送が鳴っても、\nだれも帰らない日があります。','体育館へ、どうぞ。\n今日は星が、よく晴れています。']},
 {id:'mower',name:'芝刈りの番',i:12,j:18,look:'robot2',lines:['WELCOME.　ドウゾ。\nコノ空モ、オナジ空デス。','フェンスハ、\n風ニハ、見エマセン。']},
 {id:'clay',name:'土の人',i:15,j:38,look:'dogu',lines:['五千年まえも、\nここは見晴らしがよかった。','器のうずは、水のかたち。\n水のうずは、時間のかたち。']}
].map(Object.freeze));
for(const r of greenResidents)solid.set(key(r.i,r.j),{kind:'resident',i:r.i,j:r.j});

// ---- Planting: trees and hedges on the grass, never two side by side ----
const PLANTS={spring:['cherry','cherry','nanohana','cherry','azalea'],terminus:['ginkgo','momiji','keyaki','persimmon','cosmos'],market:['ginkgo','momiji','cosmos'],summer:['keyakiGreen','sunflowers','asagao','keyakiGreen'],winter:['camellia','bare','pineSnow','bare','pineSnow'],
 rain:['hydrangea','hydrangea','fern','treefern'],green:['fern','monstera','palm'],school:['ginkgo','poplar','azalea'],field:['mulberry','mulberry','susuki'],wind:['susuki','susuki','keyakiGreen'],lawn:[],roofs:[]};
{
 const r=greenRandom(41);
 for(let j=0;j<76;j++)for(let i=0;i<62;i++){
  if(planAt(i,j)!==','||solid.has(key(i,j))||wayAt(i,j)||isWater(i,j)||rimDistance(i,j)<.55||pondDepth(i,j)>-.5)continue;
  if([[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].some(([a,b])=>solid.has(key(i+a,j+b))&&solid.get(key(i+a,j+b)).kind!=='resident'))continue;
  // A block's own front garden stays low; elsewhere anything may grow.
  if(i===40&&j>35&&j<41||i===STREAM.i&&j===STREAM.bridge)continue;const list=PLANTS[seasonAt(i,j)];if(!list.length||r()>.46)continue;prop(list[floor(r()*list.length)],i,j,{wild:true});
 }
}
// ---- What an aerial photograph of 2008 shows beside the flats (GSI): rows of bicycle sheds under sky-blue roofs, two turning
// circles with a tree in the middle, and the striped shade of a trellis over the greenway. Drawn into the nearest free cells.
// [column, row, columns, rows, two rows deep]
const SHEDS=[[30,3,3,1],[35,3,2,1],[35,8,2,1,1],[27,8,2,1],[23,15,1,2],[43,16,1,3],[51,18,2,1],[54,19,2,1],[23,22,1,2],[34,24,2,1,1],[55,24,3,1],[54,36,4,1],[44,37,1,2,1],[55,41,3,1],[51,41,2,1],[43,46,1,2],[54,47,4,1],[55,53,4,1],[55,58,3,1],[46,59,1,2],[55,64,3,1]];
const makeRoom=(i,j)=>{const p=solid.get(key(i,j));if(!p)return;if(!p.wild)throw Error('a '+p.kind+' stands at '+i+','+j);solid.delete(key(i,j));greenProps.splice(greenProps.indexOf(p),1);};
for(const [i,j,w,d,two] of SHEDS){for(let b=0;b<d;b++)for(let a=0;a<w;a++)makeRoom(i+a,j+b);prop('shed',i,j,{w,d,two:!!two});}
for(const [i,j] of [[30,19],[46,39]]){makeRoom(i,j);prop('circle',i,j);}
prop('trellis',38,42,{d:3,open:true});
const BUILT='12345678SMKLHTJ';
export const isBuilt=(i,j)=>BUILT.includes(planAt(i,j))&&planAt(i,j)!==' ';
export const greenSolid=(i,j)=>solid.get(key(i,j))||null;

// ---- Heights ----
const noise=(x,z)=>sin(x*.71+sin(z*.43)*1.7)*sin(z*.62+x*.19)*.5+sin(x*1.9+z*1.3)*sin(z*1.7-x*.8)*.25;
export function groundHeight(i,j){
 let h=GREEN_GROUND+noise(i,j)*.05;const c=planAt(round(i),round(j));
 // Rolling grass beyond the fence; a mound with pipes in it; the hollow where the rain gathers.
 const west=ease((13.2-i-.13*(j-14)*.6)/4);if(west>0&&j<48)h+=west*(.55+.55*sin(i*.62+j*.21)*sin(j*.37-i*.13));
 h+=1.9*Math.exp(-(((i-19)/1.5)**2+((j-4)/.62)**2)*1.3);
 const pond=pondDepth(i,j);if(pond>-2.6)h=mix(h,-1.15,ease((pond+2.1)/2.7));
 const stream=max(abs(i-STREAM.i)-.40,max(STREAM.j0-.42-j,j-STREAM.j1-.42));if(stream<.09)h=mix(h,-.7,ease((.09-stream)/.16));
 if(c==='q'||pondDepth(i,j)<-3&&i>32.4&&i<35.6&&j>61.4&&j<64.6){const d=max(abs(i-34)-1.42,abs(j-63)-1.42);h=mix(h,-1.3,ease((.06-d)/.1));}
 return h;
}
const wayHeight=(w,k,i,j)=>{
 let best=1e9,h=w.h[k];
 for(const [a,b] of [[k-1,k],[k,k+1]]){const p=w.cells[a],q=w.cells[b],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp((i-p[0])*dx+(j-p[1])*dz,0,1),d=hypot(i-p[0]-dx*t,j-p[1]-dz*t);if(d<best-1e-9){best=d;h=mix(w.from,w.to,clamp((a+t-.5)/(w.cells.length-2),0,1));}}
 return h;
};
export function greenHeight(x,z){
 const i=x/GREEN_CELL,j=z/GREEN_CELL,ci=round(i),cj=round(j),id=key(ci,cj),w=wayCells.get(id);
 if(w)return w.way.style==='pipe'?groundHeight(i,j)+.12:wayHeight(w.way,w.k,i,j);
 if(roofCells.has(id))return GREEN_ROOF;
 // Leaves and the lake's edge carry a walker a hand's breadth above the water.
 if(greenPads.has(id)||pondDepth(ci,cj)>-2.2)return max(.2,groundHeight(i,j));
 if(ci===STREAM.i&&cj===STREAM.bridge)return GREEN_GROUND+.06;
 return groundHeight(i,j);
}

// ---- Where a walker may stand and step ----
let reach=null;
function clear(i,j){
 const c=planAt(i,j),id=key(i,j);if(c===' '||solid.has(id))return false;
 if(wayCells.has(id)||roofCells.has(id))return true;
 return !isBuilt(i,j)&&rimDistance(i,j)>.62&&(greenPads.has(id)||!isWater(i,j));
}
const levelOf=(i,j)=>{const w=wayCells.get(key(i,j));return w?w.way.id:isRoof(i,j)?'roof':'ground';};
function mayStep(i,j,ni,nj){
 if(abs(i-ni)+abs(j-nj)!==1||!clear(i,j)||!clear(ni,nj))return false;
 const a=levelOf(i,j),b=levelOf(ni,nj);if(wayLinks.has(key(i,j)+'>'+key(ni,nj)))return true;
 if(a!==b||a!=='ground'&&a!=='roof')return false;
 if(fenced(i,j,ni,nj))return false;
 if(hallAt(i,j)!==hallAt(ni,nj)&&!doors.has(key(i,j)+'>'+key(ni,nj)))return false;
 return true;
}
export const GREEN_ARRIVAL=Object.freeze({i:55,j:15,heading:3});
export function greenReach(i=GREEN_ARRIVAL.i,j=GREEN_ARRIVAL.j){
 const seen=new Map([[key(i,j),null]]),queue=[[i,j]];
 for(let n=0;n<queue.length;n++){const [a,b]=queue[n];for(const [di,dj] of [[0,-1],[1,0],[0,1],[-1,0]]){const k=key(a+di,b+dj);if(!seen.has(k)&&mayStep(a,b,a+di,b+dj)){seen.set(k,[a,b]);queue.push([a+di,b+dj]);}}}
 return seen;
}
reach=greenReach();
// Corners that nobody can reach are not ground at all: they fill with thicket.
export const greenThickets=[];
for(let j=0;j<76;j++)for(let i=0;i<62;i++)if(clear(i,j)&&!reach.has(key(i,j)))greenThickets.push([i,j]);
export const greenOpen=(i,j)=>reach.has(key(i,j));
export const greenStep=(i,j,ni,nj)=>greenOpen(i,j)&&greenOpen(ni,nj)&&mayStep(i,j,ni,nj);
export const greenWorld=Object.freeze({
 height:greenHeight,walkable:(x,z)=>greenOpen(round(x/GREEN_CELL),round(z/GREEN_CELL)),
 move(x,z,dx,dz){const i=round(x/GREEN_CELL),j=round(z/GREEN_CELL),ni=round((x+dx)/GREEN_CELL),nj=round((z+dz)/GREEN_CELL);return greenStep(i,j,ni,nj)?{x:x+dx,z:z+dz}:{x,z};}
});
export const greenRoad=(i,j)=>'=.'.includes(planAt(i,j))&&greenOpen(i,j)||!!wayAt(i,j);
export function greenSurface(x,z){
 const i=round(x/GREEN_CELL),j=round(z/GREEN_CELL),c=planAt(i,j);if(wayAt(i,j)||isRoof(i,j)||hallAt(i,j))return 'stone';if(greenPads.has(key(i,j)))return 'grass';
 return '=.ot'.includes(c)?'stone':'pgy'.includes(c)?'sand':'grass';
}

// ---- Weather and light of every part ----
const rgb=h=>[0,2,4].map(k=>parseInt(h.slice(k,k+2),16)/255);
const mood=(bands,sunColour,cloudLit,cloudShade,light,shade,n)=>Object.freeze({bands:bands.split(' ').map(rgb),sunColour:rgb(sunColour),cloudLit:rgb(cloudLit),cloudShade:rgb(cloudShade),light:rgb(light).map(v=>v*(n.gain??1)),shade:rgb(shade),
 power:n.power??1,sun:n.sun??.3,lamps:n.lamps??.3,stars:n.stars??0,fog:n.fog??1,ring:0,mist:n.mist??.4,west:n.west??1,east:n.east??0,banks:n.banks??.5,towers:n.towers??0,scales:n.scales??0,cover:n.cover??0,rain:n.rain??0,snow:n.snow??0,petals:n.petals??0,leaves:n.leaves??0,motes:n.motes??0,aurora:n.aurora??0,damp:n.damp??0});
const region=(id,name,en,track,m)=>Object.freeze({id,name,en,track,mood:m});
export const greenRegions=Object.freeze({
 terminus:region('terminus','バスの終点','THE LAST STOP','lastStop',mood('fbe3b4 f3c690 a9bfb6 5d8f9e','fff0c4','fff1d6','b39a9a','ffd79a','7f8ba0',{sun:.30,scales:.95,banks:.25,leaves:1,fog:.85,mist:.25,gain:1.1})),
 market:region('market','夕飯まえの商店街','SHOPS BEFORE SUPPER','supper',mood('ffce8c f49a72 a88aa4 56678f','ffe2a0','ffd8b0','8a6f8c','ffb879','776f96',{sun:.10,scales:.8,banks:.35,leaves:.45,lamps:1,fog:.95,mist:.35})),
 summer:region('summer','夏やすみの棟','SUMMER HOLIDAY BLOCKS','holiday',mood('f3f7e4 a8dfe6 52b4dd 1f74b9','fffbe6','ffffff','9fbcd0','fff6dc','6f93ad',{sun:.72,towers:1,banks:.12,power:1.12,west:.75,east:.25,fog:.7,mist:.12,gain:1.1})),
 winter:region('winter','八番棟の冬','WINTER AT NUMBER EIGHT','snowlight',mood('8d9cc4 5b6ea8 2f4384 162457','dfe8ff','b9c7e8','4d5b8c','a9bdf0','5d6ca0',{sun:.42,stars:1,lamps:1,banks:.3,snow:1,power:.55,fog:.9,mist:.4,aurora:.8})),
 green:region('green','緑道の大温室','THE GREENWAY UNDER GLASS','greenHeart',mood('e9f2cf bfe0bb 86c5a8 4d9a8d','fdffe0','f8ffe9','9cc3ac','eaffc8','5f8f80',{sun:.55,banks:.4,cover:.25,motes:1,damp:.7,lamps:.7,power:1.0,west:.6,east:.4,fog:1.9,mist:.9})),
 spring:region('spring','朝の花の棟','BLOSSOM MORNING BLOCKS','blossom',mood('ffeadc f9cfd2 bcd3e6 86afd8','fff4d8','ffffff','c9b4cc','ffe6cf','8f93b8',{sun:.28,west:0,east:1,banks:.45,petals:1,mist:.5,fog:.95})),
 wind:region('wind','風の原','THE KITE FIELD','kite',mood('eef5ec bfe2e8 7cc1de 3f8fc8','fffbe2','ffffff','a9c2d2','fff3d2','7796b0',{sun:.6,scales:.55,banks:.6,west:.35,east:.65,leaves:.12,fog:.7,mist:.15,power:1.08})),
 rain:region('rain','あめふりの窪地','THE RAIN HOLLOW','rainfall',mood('d7e0de b2c3cc 8a9db6 66789a','e8f0f0','dfe7ea','8796ac','d6e4e6','7f8fa8',{sun:.4,cover:1,banks:.2,rain:1,power:.42,damp:1,lamps:.8,fog:1.35,mist:.8})),
 school:region('school','放課後','AFTER SCHOOL','afterschool',mood('ffc98a f58d7f 9a6f9f 4a4c88','ffe9b0','ffc9a4','7d5f8e','ffb07c','75689a',{sun:.07,banks:.85,stars:.35,lamps:.8,motes:.25,mist:.45,fog:.95})),
 lawn:region('lawn','フェンスの向こう','BEYOND THE FENCE','otherNoon',mood('f8f4dc d6ebe2 8fd3da 3aa3c2','fffdf0','ffffff','b5cbd0','fffbe4','7ea2ac',{sun:.86,banks:.1,west:.5,east:.5,power:1.16,fog:.55,mist:.05})),
 field:region('field','桑と土器の小道','MULBERRY AND CLAY LANE','clay',mood('f1e6cc d9cfb8 a3b8ac 6f938f','fff3cc','fff4dc','ab9f96','f6dfae','84867c',{sun:.18,west:.2,east:.8,banks:.6,cover:.3,mist:1,fog:1.5,motes:.2})),
 roofs:region('roofs','屋上の空の道','THE ROAD OF ROOFTOPS','rooftop',mood('ffdcc0 eeb0b4 8f9fd0 43569e','fff2cc','ffe9d8','8f7fae','ffd3a8','7a78a8',{sun:.14,banks:.95,stars:.55,scales:.3,lamps:.7,mist:.2,fog:.6,motes:.4}))
});
export const greenRegionAt=(x,z)=>greenRegions[seasonAt(round(x/GREEN_CELL),round(z/GREEN_CELL))];

export const greenPlaces=Object.freeze([
 ['終点　相模の台','THE LAST STOP',55,15,6],['五時の時計','THE FIVE O’CLOCK CLOCK',45,33,9],['まぼろしの大凧','THE GREAT KITE',44,7,10],['足あとの池','THE FOOTPRINT POND',30,49,7],['大温室の泉','THE SPRING UNDER GLASS',38,34,7],
 ['かたつむり公園','SNAIL PARK',39,51,6],['七の五　屋上','ROOF OF 7-5',41,48,6],['空の渡り廊下','THE GLASS PASSAGE',44,48,6],['長い長いすべり台','THE LONG, LONG SLIDE',54,51,6],['一階のろうか','THE GROUND-FLOOR CORRIDOR',24,65,6],['体育館の星空','STARS IN THE GYMNASIUM',32,58,7],['八月のプール','THE POOL THAT STAYED IN AUGUST',32,64,7],
 ['ひらいた門','THE OPEN GATE',13,14,7],['市松の給水塔','THE CHEQUERED WATER TOWER',8,40,8],['土の家','THE HOUSE OF EARTH',15,37,6],['雪の図書館','THE SNOW LIBRARY',49,70,6],['やぐら','THE FESTIVAL TOWER',47,48,6],
 ...greenParks.filter(p=>![9,10,14].includes(p.n)).map(p=>[p.name,p.en,p.i,p.j,9])
].map(([name,en,i,j,r])=>Object.freeze([name,en,i*GREEN_CELL,j*GREEN_CELL,r])));

const scene=(id,i,j,radius,name,words)=>Object.freeze({id,i,j,radius,name,words});
export const greenScenes=Object.freeze([
 scene('green:west',44,15,60,'西の道のさき','つきあたりは、山。\nいつも、そうだった。'),
 scene('green:kite',43,7,46,'大きな凧','二つの文字は、お日さまと、大地。\nつなの先は、まだ持てる。'),
 scene('green:foot',30,51,40,'足あとの池','歩いて五十歩。\nひとりぶんの、足あと。'),
 scene('green:palm',38,37,30,'硝子の屋根の下','棟と棟のあいだで、\n空気が、葉っぱの味をしている。'),
 scene('green:snail',39,49,22,'かたつむり','背なかの道は、ひとまわりで五階ぶん。\n急ぐと、目がまわる。'),
 scene('green:roof',42,48,16,'屋上のへり','アンテナは、みんな\nおなじ方をむいている。\nむこうに、なにがあったんだっけ。'),
 scene('green:octopus',28,25,22,'たこのすべり台','足は八本、順番は一列。'),
 scene('green:globe',49,40,18,'まわる地球','二十さいの子も、\n七さいの子も、\nまわると、おなじ速さ。'),
 scene('green:desk',26,66,12,'ひとつの机','落書きの日付だけが、\nまだ夏やすみのまえ。'),
 scene('green:stars',33,58,20,'体育館','床のラインの上を、\n流れ星がひとつ、反則して通る。'),
 scene('green:capsule',34,70,16,'帰ってきたカプセル','ながい、ながい、おつかいでした。\n中には、砂つぶが、ほんの少し。'),
 scene('green:pot',14,36,12,'うずまきの器','指のあとが、残っている。\nあなたのより、すこし小さい。'),
 scene('green:bungalow',5,16,24,'おなじ形の家','郵便受けだけが、\nそれぞれの名前をおぼえている。'),
 scene('green:clock',45,33,20,'五時の時計','「また、あした。」\nそう言えば、あしたは来た。'),
 scene('green:hut',49,63,16,'かまくら','みかんが、ひとつ。\nだれの番か、まだ決めていない。')
]);
