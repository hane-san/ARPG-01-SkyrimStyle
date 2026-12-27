import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {FEEL,FEEL_KNOBS,FEEL_TABLE,setFeel,resetFeel,readFeel,feelText,feelRound} from '../dist/feel.js';
import {GridWalker,GridGesture,CELL,STEP_SECONDS,TURN_SECONDS,HOLD_SECONDS} from '../dist/grid.js';
import {ISLANDS,SHARED_FILES} from '../dist/islands.js';
import {applyTune,tuneText} from '../scripts/tune.mjs';

const world={height:()=>0,walkable:()=>true,move:(x,z,dx,dz)=>({x:x+dx,z:z+dz})},dt=1/60;
const seconds=(walker,name,options)=>{let t=0;walker.command(name,options);while(walker.action&&t<9){walker.update(dt);t+=dt;}return t;};

test('every knob says what it does, starts inside its own range, and lies on its own steps',()=>{
 assert.ok(FEEL_KNOBS.length>=30);assert.equal(new Set(FEEL_KNOBS.map(k=>k.id)).size,FEEL_KNOBS.length);
 for(const k of FEEL_KNOBS){
  assert.ok(k.min<k.max&&k.step>0&&k.value>=k.min&&k.value<=k.max,k.id);assert.equal(feelRound(k,k.value),k.value,k.id+' is reachable by its slider');
  assert.ok(k.label.length>0&&k.label.length<=14&&k.note.length>=8,k.id);assert.equal(FEEL[k.group][k.name],k.value);
 }
 for(const {title} of Object.values(FEEL_TABLE))assert.ok(title);
});

test('a link carries only what was changed, comes back the same, and leaves nonsense out',()=>{
 try{
  assert.equal(feelText(),'');assert.equal(readFeel('1'),0);assert.equal(feelText(),'');
  assert.equal(readFeel('turn.quarter:0.8,look.fov:52,nobody.home:3,walk.flick:fast,walk.flick:,__proto__.x:1,sound.sea:99'),3);
  assert.deepEqual([FEEL.turn.quarter,FEEL.look.fov,FEEL.walk.flick,FEEL.sound.sea],[.8,52,.45,1],'out of range stops at the end of the slider');
  const text=feelText();assert.equal(text,'turn.quarter:0.8,look.fov:52,sound.sea:1');resetFeel();assert.equal(feelText(),'');
  assert.equal(readFeel(text),3);assert.equal(feelText(),text);assert.equal(setFeel('turn.quarter',.8000001),true);assert.equal(FEEL.turn.quarter,.8,'no tails of binary fractions');
 }finally{resetFeel();}
});

test('a changed number is felt at the very next step, turn and press, and never moves where a step lands',()=>{
 const w=new GridWalker(world,{origin:[0,0]});
 try{
  assert.ok(Math.abs(seconds(w,'forward')-STEP_SECONDS)<.04);w.update(dt);assert.ok(Math.abs(seconds(w,'turnRight')-TURN_SECONDS)<.04);
  readFeel('walk.glide:0.7,walk.run:0.25,walk.flick:0.8,turn.quarter:1.2,turn.settle:1,look.hold:0.3,look.limit:0.8,eye.height:1.2');
  for(let k=0;k<40;k++)w.update(dt);
  assert.ok(Math.abs(seconds(w,'forward')-.7)<.04);assert.ok(Math.abs(seconds(w,'forward',{run:true})-.25)<.04);assert.ok(Math.abs(seconds(w,'forward',{slow:true})-.8)<.04);
  assert.deepEqual([w.i,w.j,w.x,w.z],[3,-1,3*CELL,-CELL]);for(let k=0;k<60;k++)w.update(dt);
  assert.ok(Math.abs(seconds(w,'turnLeft')-1.2)<.04);assert.equal(w.heading,0);assert.ok(Math.abs(w.y-1.2)<.02,'the eyes settle at the new height: '+w.y);
  const g=new GridGesture(),box={top:0,height:800},finger=(x,y)=>({pointerId:1,pointerType:'mouse',buttons:1,button:0,clientX:x,clientY:y});
  g.begin(finger(200,600),box,0);assert.equal(g.arm(HOLD_SECONDS+.05),false);assert.equal(g.arm(.31),true);
  g.move(finger(2000,600),.4);assert.ok(g.look>.75&&g.look<=.8,g.look);
 }finally{resetFeel();}
 const again=new GridWalker(world,{origin:[0,0]});assert.ok(Math.abs(seconds(again,'forward')-STEP_SECONDS)<.04);
});

test('the numbers live in one place: no module keeps its own copy of a knob, and nobody stores them',async()=>{
 const source=name=>readFile(new URL('../dist/'+name,import.meta.url),'utf8'),island=await source('island.js'),tune=await source('tune.js');
 // Every knob is read somewhere in the game.
 const game=(await Promise.all(['grid.js','island.js','stage.js','music.js'].map(source))).join('\n');
 for(const k of FEEL_KNOBS)assert.ok(new RegExp('FEEL\\.'+k.group+'\\.'+k.name+'\\b').test(game)||new RegExp('\\b'+k.name+'\\b[^\\n]*\\}=FEEL\\.'+k.group+'\\b').test(game),k.id+' is used');
 // The panel waits until someone asks for it, and keeps what it is told in the address only.
 assert.equal(island.match(/import\('\.\/tune\.js'/g).length,1);assert.ok(!island.split('\n').some(l=>/^const \{.*\}=await import\(/.test(l)&&l.includes('tune')));
 assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(/.test(tune));
});

test('the register names every file of every far island, once, and has a word for each ride',async()=>{
 const all=(await readdir(new URL('../dist/',import.meta.url))).filter(n=>n.endsWith('.js')),listed=[...SHARED_FILES,...ISLANDS.flatMap(i=>i.files)];
 assert.equal(new Set(listed).size,listed.length);assert.ok(listed.every(n=>all.includes(n)));
 for(const {id,by,files,create,crossing,board,book,ashore,fails} of ISLANDS){
  assert.equal(files.at(-1),id+'.js');for(const n of all)if(n.startsWith(id+'-'))assert.ok(listed.includes(n),n+' is not in the register');
  assert.ok(/^\w+$/.test(create)&&by);for(const words of [crossing[id],board[id],board[id+'>island'],ashore,fails])assert.equal(words.length,2);
  for(const to of Object.keys(crossing))if(to!==id)assert.ok(board[id+'>'+to],id+' says where '+to+' is');
  for(const k of ['out','home','whole','note'])assert.ok(book[k],id+' '+k);assert.equal(book.credit.length,2);
 }
 assert.equal(new Set(ISLANDS.map(i=>i.by)).size,ISLANDS.length,'every island has a ride of its own');
});

test('a link from the panel can be written into the table, and only its first numbers change',async()=>{
 const source=await readFile(new URL('../dist/feel.js',import.meta.url),'utf8'),link='https://example.org/x/dist/index.html?stage=dawn&tune=turn.quarter:0.8,look.zoomIn:3.6,sound.steps:1.2';
 assert.equal(tuneText(link),'turn.quarter:0.8,look.zoomIn:3.6,sound.steps:1.2');assert.equal(tuneText('tune=eye.height:1.5'),'eye.height:1.5');
 const {source:next,changes}=applyTune(source,tuneText(link));assert.deepEqual(changes.map(c=>[c.id,c.to]),[['turn.quarter',.8],['look.zoomIn',3.6],['sound.steps',1.2]]);
 const table=(await import('data:text/javascript,'+encodeURIComponent(next))).FEEL;
 const expected=structuredClone(FEEL);expected.turn.quarter=.8;expected.look.zoomIn=3.6;expected.sound.steps=1.2;assert.deepEqual(table,expected);
 const [a,b]=[source,next].map(s=>s.split('\n'));assert.equal(a.length,b.length);assert.equal(a.filter((line,k)=>line!==b[k]).length,3);
 assert.equal(applyTune(source,'').source,source);assert.equal(applyTune(source,'turn.quarter:'+FEEL.turn.quarter).changes.length,0);
});
