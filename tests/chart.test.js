// The unfolded map (D049): where the sheet may look, how it is moved, and which names have room on it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createChartView,placeNames,cellRuns} from '../dist/chart.js';
const close=(a,b,by=1e-6)=>assert.ok(Math.abs(a-b)<=by,a+' is not '+b);
// The four islands' shapes, a phone's sheet and a wide one.
const AREAS=[{i0:-10,j0:-39,i1:50,j1:1},{i0:0,j0:0,i1:105,j1:96},{i0:0,j0:0,i1:62,j1:76},{i0:0,j0:0,i1:84,j1:72}],SHEETS=[[344,480],[284,180],[720,640]];

test('the whole island always fits, in the middle, and the sheet never leaves the land',()=>{
 for(const area of AREAS)for(const [w,h] of SHEETS){
  const view=createChartView();view.frame(w,h,area).whole();
  const [x0,y0]=view.at(area.i0,area.j0),[x1,y1]=view.at(area.i1,area.j1);
  assert.ok(x0>=0&&y0>=0&&x1<=w&&y1<=h,[x0,y0,x1,y1,w,h].join());close(x0,w-x1,.5);close(y0,h-y1,.5);assert.ok(x0<w*.02||y0<h*.02,'as large as it can be');
  // However far one drags, there is land to be seen, and dragging back at once moves it again.
  for(const u of [view.least,16,view.most])for(const [dx,dy] of [[9999,0],[-9999,0],[0,9999],[0,-9999],[9999,-9999]]){
   view.look(area.i0+5,area.j0+5,u).drag(dx,dy);const [i,j]=view.cell(w/2,h/2);assert.ok(i>=area.i0&&i<=area.i1&&j>=area.j0&&j<=area.j1);
   const before=[view.x,view.y];view.drag(-Math.sign(dx)*20,-Math.sign(dy)*20);
   if(dx&&view.w/view.u<area.i1-area.i0)assert.notEqual(view.x,before[0]);if(dy&&view.h/view.u<area.j1-area.j0)assert.notEqual(view.y,before[1]);
  }
 }
});

test('two fingers and the wheel: the spot under them stays under them, between the whole and close by',()=>{
 const view=createChartView();view.frame(344,480,AREAS[1]).look(50,50,12);
 for(const [by,px,py] of [[1.3,80,300],[1.2,300,100],[.9,172,240],[1.1,20,470]]){const spot=view.cell(px,py);view.zoom(by,px,py);const after=view.at(...spot);close(after[0],px,1e-6);close(after[1],py,1e-6);}
 view.zoom(1000);assert.equal(view.u,view.most);view.zoom(1e-6);assert.equal(view.u,view.least);
 // A finger moves the land with it, one to one.
 view.look(50,50,20);const [x,y]=view.at(40,45);view.drag(13,-7);const [nx,ny]=view.at(40,45);close(nx,x+13);close(ny,y-7);
 // cell and at are each other's way back.
 const [i,j]=view.cell(...view.at(33.25,61.5));close(i,33.25);close(j,61.5);
 // Turned to another window, it still shows the same spot.
 const middle=[view.x,view.y];view.frame(300,420,AREAS[1]);close(view.x,middle[0]);close(view.y,middle[1]);
});

test('names never lie over one another, over the walker or over a landing; the first come first and may step aside',()=>{
 const name=(text,x,y,more={})=>({text,x,y,w:60,h:16,...more}),over=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;
 const three=placeNames([name('a',100,100),name('b',110,104),name('c',100,140)],340,480);assert.deepEqual(three.map(n=>n.text),['a','c']);
 const aside=placeNames([name('a',100,100),name('b',110,104,{tries:[[0,-4],[0,24]]})],340,480);assert.deepEqual(aside.map(n=>[n.text,n.y]),[['a',100],['b',128]]);
 const walker={x:100,y:100,w:22,h:22};assert.deepEqual(placeNames([name('a',100,100)],340,480,[walker]),[]);
 assert.equal(placeNames([name('a',100,100,{tries:[[0,-24]]})],340,480,[walker])[0].y,76);
 // Half over the edge it is pushed back in; well outside it is left out.
 const rim=placeNames([name('a',5,100),name('b',335,300),name('c',-40,200),name('d',100,-3)],340,480);assert.deepEqual(rim.map(n=>n.text),['a','b']);
 for(const n of rim)assert.ok(n.x-n.w/2>=0&&n.x+n.w/2<=340);
 // A crowd: whatever is written can be read.
 let seed=7;const next=n=>(seed=seed*16807%2147483647)%n,crowd=Array.from({length:80},(_,k)=>name('n'+k,next(340),next(480),{w:30+next(60),tries:[[0,-20],[0,20]]})),out=placeNames(crowd,340,480,[walker]);
 assert.ok(out.length>12&&out[0].text==='n0');for(let a=0;a<out.length;a++){assert.ok(!over(out[a],walker));for(let b=a+1;b<out.length;b++)assert.ok(!over(out[a],out[b]),out[a].text+' '+out[b].text);}
});

test('cells as one shape: row by row, every cell once',()=>{
 const inside=(i,j)=>(i*7+j*13)%5!==0,runs=cellRuns(-3,2,9,6,inside),seen=new Set();
 for(const [i,j,n] of runs)for(let k=0;k<n;k++){assert.ok(inside(i+k,j)&&!seen.has((i+k)+','+j));seen.add((i+k)+','+j);}
 let all=0;for(let j=2;j<8;j++)for(let i=-3;i<6;i++)if(inside(i,j))all++;assert.equal(seen.size,all);
 assert.deepEqual(cellRuns(0,0,5,1,()=>true),[[0,0,5]]);
});
