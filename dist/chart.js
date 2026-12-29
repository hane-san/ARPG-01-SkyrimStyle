// The unfolded map (D049): one sheet over the walk, moved with a finger and brought nearer with two. No WebGL, no sound, and
// nothing kept. island.js says what is drawn on it. It shows the ground, where one has walked and who was met there; it never
// marks, counts or hints at the small wonders, which are found by wandering.
//
// Where the sheet looks. x and y are the cell in its middle, u the width of a cell in pixels. Cell (i,j) covers i to i+1.
export function createChartView(){
 const view={x:0,y:0,u:16,w:1,h:1,least:4,most:34,area:{i0:0,j0:0,i1:1,j1:1},
  // The window's size and the land there is, from its first cell to the one after its last. Close by is eleven cells or so.
  frame(w,h,area){
   view.w=w;view.h=h;view.area=area;view.most=Math.max(34,w/11);view.least=Math.min(view.most,w/(area.i1-area.i0+1.5),h/(area.j1-area.j0+1.5));return view.keep();
  },
  // Never smaller than the whole, never past the edge of the land; whatever fits is kept in the middle.
  keep(){
   const {area}=view;view.u=Math.min(view.most,Math.max(view.least,view.u));
   const along=(at,size,from,to)=>{const half=size/2/view.u,a=from-.75+half,b=to+.75-half;return a>=b?(from+to)/2:Math.min(b,Math.max(a,at));};
   view.x=along(view.x,view.w,area.i0,area.i1);view.y=along(view.y,view.h,area.j0,area.j1);return view;
  },
  at:(i,j)=>[view.w/2+(i-view.x)*view.u,view.h/2+(j-view.y)*view.u],
  cell:(px,py)=>[view.x+(px-view.w/2)/view.u,view.y+(py-view.h/2)/view.u],
  look(i,j,u=view.u){view.u=u;view.x=i;view.y=j;return view.keep();},
  whole(){return view.look((view.area.i0+view.area.i1)/2,(view.area.j0+view.area.j1)/2,view.least);},
  drag(dx,dy){view.x-=dx/view.u;view.y-=dy/view.u;return view.keep();},
  // The spot under the fingers stays under them.
  zoom(by,px=view.w/2,py=view.h/2){
   const [i,j]=view.cell(px,py);view.u=Math.min(view.most,Math.max(view.least,view.u*by));
   view.x=i-(px-view.w/2)/view.u;view.y=j-(py-view.h/2)/view.u;return view.keep();
  }
 };
 return view;
}
// Which names can stand on the sheet without lying over one another. The first in the list come first; the rest wait until
// there is room for them. Each is {x,y,w,h} around its middle, and may be pushed a little to stay inside the window; `tries`
// are other places for it, as steps from there. `taken` are spots no name may cover.
export function placeNames(names,w,h,taken=[],gap=3){
 const out=[];taken=[...taken];
 for(const n of names){
  if(n.x<-n.w/4||n.x>w+n.w/4||n.y<0||n.y>h)continue;
  for(const [dx,dy] of [[0,0],...n.tries||[]]){
   const x=Math.min(w-n.w/2-gap,Math.max(n.w/2+gap,n.x+dx)),y=Math.min(h-n.h/2-gap,Math.max(n.h/2+gap,n.y+dy));
   if(taken.some(o=>Math.abs(o.x-x)<(o.w+n.w)/2+gap&&Math.abs(o.y-y)<(o.h+n.h)/2+gap))continue;
   const spot={...n,x,y};taken.push(spot);out.push(spot);break;
  }
 }
 return out;
}
// Cells as one shape, row by row: no seams between neighbours, and few corners.
export function cellRuns(i0,j0,n,m,inside){
 const runs=[];
 for(let j=j0;j<j0+m;j++)for(let i=i0;i<i0+n;i++){if(!inside(i,j))continue;const from=i;while(i+1<i0+n&&inside(i+1,j))i++;runs.push([from,j,i-from+1]);}
 return runs;
}
// The sheet itself. `subject` gives, each time it is unfolded: area, walker {i,j,yaw}, paint(c,view) in cells, over(c,view) in
// pixels, and names [{i,j,text,kind}] with the most important first.
export function createChart({sheet,canvas,subject,near=22}){
 const view=createChartView(),fingers=new Map(),c=canvas.getContext('2d');let now=null,waiting=0,span=null;
 const measure=()=>{const r=canvas.getBoundingClientRect();return [Math.max(1,r.width),Math.max(1,r.height)];};
 function draw(){
  waiting=0;if(!now||!sheet.open)return;
  const [w,h]=measure(),ratio=Math.min(devicePixelRatio||1,2),W=Math.round(w*ratio),H=Math.round(h*ratio);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  if(w!==view.w||h!==view.h)view.frame(w,h,now.area);
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
  const k=view.u*ratio;c.setTransform(k,0,0,k,(w/2-view.x*view.u)*ratio,(h/2-view.y*view.u)*ratio);now.paint(c,view);
  c.setTransform(ratio,0,0,ratio,0,0);now.over(c,view);names();arrow();north();
 }
 // North is always up.
 function north(){
  const x=view.w-17,y=20;c.beginPath();c.arc(x,y,12,0,7);c.fillStyle='rgba(24,43,53,.62)';c.fill();c.beginPath();c.moveTo(x,y-9);c.lineTo(x+3.6,y-2);c.lineTo(x-3.6,y-2);c.closePath();c.fillStyle='#fbf8ea';c.fill();
  c.font='700 9px system-ui,-apple-system,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('N',x,y+4);
 }
 function names(){
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const list=now.names.map(n=>{const ride=n.kind==='ride',size=n.kind==='here'?13:ride?11:12,font=(n.kind==='here'?'700 ':'600 ')+size+'px system-ui,-apple-system,sans-serif';c.font=font;const [x,y]=view.at(n.i,n.j),w=c.measureText(n.text).width+4,h=size+4;return {...n,font,x,y:y+(ride?-size-4:0),w,h,tries:ride?[[0,2*size+8],[w/2+12,size+4],[-w/2-12,size+4]]:[[0,-h-8],[0,h+8],[0,-2*h-12],[0,2*h+12]]};});
  const [x,y]=view.at(now.walker.i+.5,now.walker.j+.5),marks=now.names.filter(n=>n.kind==='ride').map(n=>{const [x,y]=view.at(n.i,n.j);return {x,y,w:16,h:12};});
  for(const n of placeNames(list,view.w,view.h,[{x,y,w:22,h:22},...marks])){c.font=n.font;c.lineWidth=3.6;c.strokeStyle='rgba(24,43,53,.86)';c.strokeText(n.text,n.x,n.y);c.fillStyle=n.kind==='ride'?'#ffd9a0':'#fbf8ea';c.fillText(n.text,n.x,n.y);}
 }
 function arrow(){
  const {i,j,yaw}=now.walker,[x,y]=view.at(i+.5,j+.5),s=Math.max(8,Math.min(13,view.u*.8));if(x<-s||y<-s||x>view.w+s||y>view.h+s)return;
  c.save();c.translate(x,y);c.rotate(-yaw);c.beginPath();c.moveTo(0,-.86*s);c.lineTo(.64*s,.57*s);c.lineTo(0,.24*s);c.lineTo(-.64*s,.57*s);c.closePath();c.lineWidth=3.4;c.strokeStyle='#18313c';c.stroke();c.fillStyle='#ff8d57';c.fill();c.restore();
 }
 const paint=()=>{if(!waiting)waiting=requestAnimationFrame(draw);};
 const place=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 const pair=()=>{const [a,b]=[...fingers.values()];return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.max(12,Math.hypot(a[0]-b[0],a[1]-b[1]))};};
 canvas.addEventListener('pointerdown',e=>{if(e.button>0||fingers.size>1)return;e.preventDefault();fingers.set(e.pointerId,place(e));span=fingers.size===2?pair():null;try{canvas.setPointerCapture(e.pointerId);}catch{}});
 canvas.addEventListener('pointermove',e=>{
  const old=fingers.get(e.pointerId);if(!old)return;const at=place(e);fingers.set(e.pointerId,at);
  if(fingers.size===1)view.drag(at[0]-old[0],at[1]-old[1]);
  else{const next=pair();view.drag(next.x-span.x,next.y-span.y);view.zoom(next.d/span.d,next.x,next.y);span=next;}
  paint();
 });
 const lift=e=>{fingers.delete(e.pointerId);span=null;};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,lift);
 canvas.addEventListener('wheel',e=>{e.preventDefault();view.zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode?16:1)))*.004),...place(e));paint();},{passive:false});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 const act={
  nearer(){view.zoom(1.45);paint();},farther(){view.zoom(1/1.45);paint();},whole(){view.whole();paint();},
  here(){view.look(now.walker.i+.5,now.walker.j+.5,Math.max(view.u,view.w/near));paint();},
  drag(dx,dy){view.drag(dx,dy);paint();}
 };
 // A sheet of another size is drawn at once, before it is shown: a frame later it would be seen stretched, and still measured
 // by the old window.
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(sheet.open)draw();}).observe(canvas);
 return {view,...act,paint,
  // Unfolded where one stands, a good step's walk to either side.
  unfold(){now=subject();fingers.clear();span=null;const [w,h]=measure();view.frame(w,h,now.area).look(now.walker.i+.5,now.walker.j+.5,w/near);draw();},
  fold(){now=null;fingers.clear();span=null;}
 };
}
