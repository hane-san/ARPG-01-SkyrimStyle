"""What answers whoever stands still on the first island and further out (D050), asked in a browser: this island has no plan
that Node could read. Called by tests/grid-check.py as its part `alive`."""
from kit import add_code,launch,root,sync_playwright

# Every shape is read back from what was handed to the graphics card. Nothing here is ever shipped with the game.
PROBE="""
render=()=>{};
window._alive={
 A:homeAnswers,shapes:new Map(),
 ways(){const seen=new Set(['0,0']),list=[[0,0]];for(const [i,j] of list)for(const [a,b] of HEADINGS){const k=(i+a)+','+(j+b);if(!seen.has(k)&&walker.canStep(i,j,i+a,j+b)){seen.add(k);list.push([i+a,j+b]);}}this.open=seen;return list;},
 // The corners of a shape, and the middles of its sides and faces: a large one could close on the eye between its corners.
 points(mesh){
  let list=this.shapes.get(mesh);if(list)return list;const v=_uploads.get(mesh.buffer),seen=new Set();list=[];
  const add=p=>{const k=p.map(n=>n.toFixed(2)).join();if(!seen.has(k)){seen.add(k);list.push(p);}},mid=(...l)=>[0,1,2].map(n=>l.reduce((s,p)=>s+p[n],0)/l.length);
  for(let k=0;k+26<v.length;k+=27){const [a,b,c]=[0,9,18].map(o=>[v[k+o],v[k+o+1],v[k+o+2]]);[a,b,c,mid(a,b),mid(b,c),mid(a,c),mid(a,b,c)].forEach(add);}
  list.reach=Math.max(...list.map(p=>Math.hypot(...p)));this.shapes.set(mesh,list);return list;
 },
 eye:[0,0,0],calls:[],near:{gap:99},clock:0,
 tick(x,z,h,dt){const y=walker.eyeHeight(x,z);this.clock+=dt;this.A.update(dt,x,y,z,-h*Math.PI/2);this.calls.push(...this.A.take());this.eye=[x,y,z];},
 // Everything that moves near the eye: how close it comes, and that it is somewhere at all.
 look(){
  const [X,Y,Z]=this.eye;
  for(const m of movers){
   if(Math.hypot(m.x-X,m.z-Z)>m.r+3)continue;const list=this.points(m.mesh);
   m.place(this.clock,(o,q)=>{
    if(![...o,...q].every(Number.isFinite))throw Error(`something at ${m.x},${m.z} is drawn nowhere: ${o} ${q}`);
    if(Math.hypot(o[0]-m.x,o[2]-m.z)>m.r+.6)this.outside.add([m.x,m.z].map(Math.round).join()+' by '+Math.round(Math.hypot(o[0]-m.x,o[2]-m.z)-m.r));
    const size=Math.max(Math.hypot(q[0],q[1],q[2]),Math.hypot(q[3],q[4],q[5]),Math.hypot(q[6],q[7],q[8]));if(Math.hypot(o[0]-X,o[1]-Y,o[2]-Z)>list.reach*size+this.near.gap)return;
    for(const p of list){const gap=Math.hypot(o[0]+q[0]*p[0]+q[3]*p[1]+q[6]*p[2]-X,o[1]+q[1]*p[0]+q[4]*p[1]+q[7]*p[2]-Y,o[2]+q[2]*p[0]+q[5]*p[1]+q[8]*p[2]-Z);if(gap<this.near.gap)this.near={gap:+gap.toFixed(3),thing:[m.x,m.z].map(Math.round),eye:[X,Y,Z].map(n=>+n.toFixed(2)),time:+this.clock.toFixed(1)};}
   });
  }
 },
 outside:new Set(),
 // Each thing has a cell from which it can be woken, and the nearest one is well within its reach.
 reached(){
  const cells=this.ways();
  return this.A.things.map((t,n)=>{
   if(t.cells)return {n,at:[...t.cells][0].split(',').map(Number),ok:[...t.cells].every(k=>this.open.has(k))};
   let best=null;for(const [i,j] of cells){const [x,z]=cellCentre(i,j),d=Math.hypot(x-t.x,z-t.z);if(!best||d<best.d)best={i,j,d};}
   return {n,at:[best.i,best.j],where:[t.x,t.z].map(Math.round),ok:best.d<t.near-.3};
  });
 },
 facing(i,j,t){const [x,z]=cellCentre(i,j),a=t.x-x,b=t.z-z;return Math.abs(a)>Math.abs(b)?(a>0?1:3):(b>0?2:0);},
 // Whoever comes to each of them and waits: it comes, it says something but not too much, and it lies down when they leave.
 wakes(seconds=12){
  const out=[];
  for(const [n,t] of this.A.things.entries()){
   const {at:[i,j]}=this.places[n],[x,z]=cellCentre(i,j),h=this.facing(i,j,t),[a,b]=HEADINGS[h];this.A.forget();this.calls=[];
   for(let k=-20;k<=0;k++)this.tick(x+a*k*.35,z+b*k*.35,h,1/30);
   let most=0;for(let k=0;k<seconds*30;k++){this.tick(x,z,h,1/30);if(k%9===0)this.look();most=Math.max(most,t.a);}
   const calls=this.calls,loud=Math.max(0,...calls.map(c=>c.level));for(let k=0;k<12*30;k++)this.tick(x-a*160,z-b*160,h,1/30);
   if(most<.98||t.a!==0||calls.length>90||loud>.2||calls.some(c=>!(c.level>0)))out.push({n,where:[t.x,t.z].map(Math.round),most,after:t.a,calls:calls.length,loud});
  }
  return out;
 },
 // A walk over every cell round about: a stay in each new one, long enough for things to come, and on along the ways between.
 stroll(part,parts,stay=9){
  const near=(i,j)=>{const [x,z]=cellCentre(i,j);return movers.some(m=>Math.hypot(m.x-x,m.z-z)<Math.min(m.r,16)+4);},cells=this.ways().filter(([i,j])=>near(i,j)),all=new Set(cells.map(String)),seen=new Set();let steps=0,count=0;this.A.forget();this.calls=[];
  for(const first of cells){
   if(seen.has(String(first)))continue;seen.add(String(first));if(count++%parts!==part){const flood=[first];for(const [i,j] of flood)for(const [a,b] of HEADINGS){const k=(i+a)+','+(j+b);if(all.has(k)&&!seen.has(k)&&walker.canStep(i,j,i+a,j+b)){seen.add(k);flood.push([i+a,j+b]);}}continue;}
   const path=[[first,0]];let [x,z]=cellCentre(...first);for(let k=0;k<stay*8;k++){this.tick(x,z,0,1/8);if(k%2===0)this.look();}
   while(path.length){
    const [[i,j],back]=path[path.length-1],h=HEADINGS.findIndex(([a,b])=>{const k=(i+a)+','+(j+b);return all.has(k)&&!seen.has(k)&&walker.canStep(i,j,i+a,j+b);});
    const go=(from,to,h,wait)=>{const [ax,az]=cellCentre(...from),[bx,bz]=cellCentre(...to);for(let q=1;q<=9;q++){this.tick(ax+(bx-ax)*q/9,az+(bz-az)*q/9,h,.045);this.look();}steps++;for(let k=0;k<wait*8;k++){this.tick(bx,bz,h,1/8);if(k%2===0)this.look();}};
    if(h<0){path.pop();if(path.length)go([i,j],path[path.length-1][0],(back+2)%4,0);continue;}
    const to=[i+HEADINGS[h][0],j+HEADINGS[h][1]];seen.add(String(to));path.push([to,h]);go([i,j],to,h,stay);
   }
  }
  return {cells:cells.length,steps,calls:this.calls.length,...this.near,outside:[...this.outside]};
 },
 // A picture may be painted twice in one moment, once for every eye that looks: painting must change nothing.
 poses(near=1e9){const out=[],[X,,Z]=this.eye;for(const m of movers)if(Math.hypot(m.x-X,m.z-Z)<near)m.place(reduced?0:this.clock,(o,q)=>out.push([...o,...q].map(n=>n.toFixed(4)).join()));return out;},
 twice(){this.A.forget();let bad=0;for(const [n,t] of this.A.things.entries()){if(n%6)continue;const {at:[i,j]}=this.places[n],[x,z]=cellCentre(i,j);for(let k=0;k<90;k++)this.tick(x,z,this.facing(i,j,t),1/15);const a=this.poses(80).join(';');this.poses(80);if(a!==this.poses(80).join(';'))bad++;}return bad;},
 // Reduced motion: what shines may go on and off where it is, and nothing else changes at all.
 stills(){
  const moved=[],awake=new Set();
  for(const [n,t] of this.A.things.entries()){
   const {at:[i,j]}=this.places[n],[x,z]=cellCentre(i,j),h=this.facing(i,j,t),[a,b]=HEADINGS[h];this.A.forget();for(let k=20;k>0;k--)this.tick(x-a*.01*k,z-b*.01*k,h,1/30);let last=this.poses(90);
   for(let k=0;k<30*11;k++){
    this.tick(x,z,h,1/30);if(k%5)continue;const now=this.poses(90),was=new Set(last),is=new Set(now),gone=last.filter(p=>!is.has(p)),come=now.filter(p=>!was.has(p));if(gone.length&&come.length&&!moved.some(m=>m.n===n))moved.push({n,from:gone[0],to:come[0]});last=now;
    for(const s of this.A.things)if(s.a>0){awake.add(s.light?'light':'other');if(s.a!==1)awake.add('halfway');}
   }
  }
  return {moved,awake:[...awake].sort()};
 },
 // The beast at the end of a way in the maze keeps still under every look, and has turned when one comes back.
 beasts(){
  const end=LIVE.maze.ends[0],i=Math.round((end.x-GRID_ORIGIN[0])/CELL),j=Math.round((end.z-GRID_ORIGIN[1])/CELL),[a,b]=HEADINGS[end.h],[x,z]=[end.x,end.z],beast=()=>{const out=[];for(const m of movers)if(Math.hypot(m.x-x-a*2.7,m.z-z-b*2.7)<.1)m.place(this.clock,(o,q)=>out.push(q.map(n=>n.toFixed(3)).join()));return out.join(';');};
  this.A.forget();for(let k=0;k<60;k++)this.tick(x,z,end.h,1/30);const first=beast();for(let k=0;k<30*40;k++)this.tick(x,z,end.h,1/30);const watched=beast();
  for(let k=0;k<=30;k++)this.tick(x-a*k*.25,z-b*k*.25,(end.h+2)%4,1/30);const behind=beast();return {there:first.length>0,watched:first===watched,turned:behind!==first};
 },
 // The threads between the stars reach from star to star once all have come.
 threads(){
  const t=this.A.things.findIndex(t=>Math.abs(t.x-210.5)<1&&Math.abs(t.z+112.5)<1),{at:[i,j]}=this.places[t],[x,z]=cellCentre(i,j);this.A.forget();for(let k=0;k<30*8;k++)this.tick(x,z,0,1/30);const stars=[],ends=[];
  for(const m of movers)if(Math.abs(m.x-210.5)<1&&Math.abs(m.z+112.5)<1)m.place(this.clock,(o,q)=>{if(Math.abs(q[3])+Math.abs(q[5])<1e-9&&q[4]<.5)stars.push(o);else ends.push(o,[o[0]+q[3],o[1]+q[4],o[2]+q[5]]);});
  return {stars:stars.length,threads:ends.length/2,loose:ends.filter(e=>!stars.some(s=>Math.hypot(...s.map((v,n)=>v-e[n]))<.01)).length};
 },
 // Prints are laid on sand and nowhere else, on both sides of the way, and never more than there is room for.
 prints(){
  const laid=[],t=tracks,walk=(from,to)=>{const [ax,az]=cellCentre(...from),[bx,bz]=cellCentre(...to),n=60;for(let k=0;k<=n;k++)t.walk(ax+(bx-ax)*k/n,az+(bz-az)*k/n,softGround,(slot,x,z,dx,dz,foot)=>{laid.push([slot,x,z,dx,dz,foot]);layPrint(slot,x,z,dx,dz,foot);});};
  // Two ways of three cells each: one all sand, one with none.
  const ground=(i,j)=>{let n=0;for(let k=0;k<=30;k++)if(softGround(...cellCentre(i+k/15,j)))n++;return n;},rows=this.ways().filter(([i,j])=>walker.canStep(i,j,i+1,j)&&walker.canStep(i+1,j,i+2,j)),soft=rows.find(([i,j])=>ground(i,j)===31),hard=rows.find(([i,j])=>ground(i,j)===0),there=([i,j])=>{walk([i,j],[i+2,j]);walk([i+2,j],[i,j]);};
  t.forget();const start=t.laid;there(soft);const sand=laid.length,first=laid.slice(0,2);t.forget();there(hard);const rock=laid.length-sand;
  for(const [i,j] of rows.slice(0,200)){t.forget();there([i,j]);}let off=0;for(const [,x,z] of laid)if(surfaceAt(x,z)!=='sand')off++;
  return {start,sand,off,rock,sides:first.length===2&&first[0][5]!==first[1][5],slots:Math.max(...laid.map(p=>p[0]))<t.most,room:t.most};
 }
};
"""
def check(part,base,keep):
 with sync_playwright() as pw:
  browser=launch(pw)
  def island(query='',code=PROBE,**context):
   errors=[];page=browser.new_context(viewport={'width':360,'height':640},**context).new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.add_init_script(keep);add_code(page,code)
   page.goto(base+'dist/index.html'+query);page.wait_for_function('!!window.nagi&&!document.querySelector("#begin").disabled',timeout=90000);return page,errors
  page,errors=island()
  reached=page.evaluate('_alive.places=_alive.reached()');assert len(reached)>140 and all(r['ok'] for r in reached),[r for r in reached if not r['ok']]
  if part=='wakes':
   found=page.evaluate('_alive.wakes()');assert not found,found
   beasts=page.evaluate('_alive.beasts()');assert beasts=={'there':True,'watched':True,'turned':True},beasts
   assert page.evaluate('_alive.twice()')==0
   threads=page.evaluate('_alive.threads()');assert threads=={'stars':9,'threads':9,'loose':0},threads
   prints=page.evaluate('_alive.prints()');assert prints['start']==0 and prints['sand']>20 and prints['off']==0 and prints['rock']==0 and prints['sides'] and prints['slots'],prints
   near=page.evaluate('_alive.near');assert near['gap']>.6,near
   # Under reduced motion only what shines answers, all at once and where it is.
   still,more=island(reduced_motion='reduce');still.evaluate('_alive.places=_alive.reached()');calm=still.evaluate('_alive.stills()');assert calm=={'moved':[],'awake':['light']},calm
   # The earlier free walking knows nothing of all this.
   free,most=island('?grid=0',code='render=()=>{};window._none=()=>[homeAnswers===null,movers.length,tracks===null];');assert free.evaluate('_none()')==[True,0,True]
   errors+=more+most
  else:
   walk=page.evaluate('_alive.stroll(0,1)');print('   ',walk,flush=True);assert walk['cells']>400 and walk['steps']>600 and walk['gap']>.6 and not walk['outside'],walk
  assert not errors,errors
  browser.close()
