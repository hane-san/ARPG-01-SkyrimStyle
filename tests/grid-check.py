"""Default grid mode (root entrance): grid-aligned roads and props, gliding steps, quarter turns, crab walk, automap."""
import math,sys,time
from kit import SPARING,add_code,launch,root,serve,side_by_side,sync_playwright
# Two walks that need nothing from one another: by keys on a desktop, by touch on a phone. And what answers on the way (D050).
PARTS=('touch','keys','stroll','wakes')
if len(sys.argv)<2:sys.exit(side_by_side([('grid '+name,['grid-check.py',name]) for name in PARTS]))
part=sys.argv[1];assert part in PARTS,part
# What the first island uploads to the graphics card, kept so that the walk through every cell can look at it (#18).
KEEP='''window._uploads=new Map();{const P=WebGLRenderingContext.prototype,bind=P.bindBuffer,upload=P.bufferData;let bound=null;
P.bindBuffer=function(t,b){if(t===this.ARRAY_BUFFER)bound=b;return bind.call(this,t,b);};
P.bufferData=function(t,d,u){if(t===this.ARRAY_BUFFER&&bound&&d instanceof Float32Array)_uploads.set(bound,d);return upload.call(this,t,d,u);};}'''
base=serve()
if part in('stroll','wakes'):
 import alive_home
 alive_home.check(part,base,KEEP);print('what answers whoever stands still on the first island:',{'stroll':'nothing passes the eye on any way','wakes':'everything comes and lies down again, still under reduced motion, prints on sand only'}[part]);sys.exit()
# Test-only access is appended to the local response, never shipped in the game.
probe="""
window._gridQA={
 paused:()=>paused,
 // The unfolded map: put to a spot, and what it says. Names are of places walked through, and a landing's of where it leads.
 chart:{look(i,j,u){chart.view.look(i,j,u);chart.paint();}},
 told(){const been=new Set([...walker.visited].map(k=>placeNameAt(...k.split(',').map(Number)).replace(/^第(\\d+)区　/,'$1　'))),names=chartSubject().names;return {names:names.length,unknown:names.filter(n=>n.kind!=='ride'&&!been.has(n.text)).map(n=>n.text)};},
 canStep:(i,j,ni,nj)=>walker.canStep(i,j,ni,nj),
 // Nothing drawn stands in the walker's eye, on any step (#18, tests/eyeway.js).
 async clear(){
  const {Drawn,eyeways}=await import('/tests/eyeway.js'),drawn=new Drawn();
  for(const [b,layer] of [...scenery.map(b=>[b,'scenery']),[world,'ground']]){const v=_uploads.get(b.buffer);if(v)for(let k=0;k+26<v.length;k+=27)drawn.add([v[k],v[k+1],v[k+2]],[v[k+9],v[k+10],v[k+11]],[v[k+18],v[k+19],v[k+20]],{layer,colour:[6,7,8].map(o=>Math.round(v[k+o]*255))});}
  // And whatever may move later (D050), as it stands before anybody comes. What flies all the time gives way to the eye: tests/alive_home.py walks with that.
  homeAnswers.forget();for(const m of movers){const v=_uploads.get(m.mesh.buffer),later=new Set();m.place(3.7,(o,q)=>later.add(o+'|'+q));m.place(0,(o,q)=>{if(!later.has(o+'|'+q))return;const at=k=>[0,1,2].map(n=>o[n]+q[n]*v[k]+q[3+n]*v[k+1]+q[6+n]*v[k+2]);for(let k=0;k+26<v.length;k+=27)drawn.add(at(k),at(k+9),at(k+18),{layer:'movers',colour:[6,7,8].map(o=>Math.round(v[k+o]*255))});});}
  _uploads.clear();return eyeways(walker,drawn,CAMERA_NEAR);
 },
 // The byways of the small island (D036): the way through the stone passage and the glass house, the rock that takes only
 // sides nobody could pass, the floors under the feet, and every piece inside the circle it is culled by.
 byways(){
  const both=(a,b)=>walker.canStep(...a,...b)&&walker.canStep(...b,...a),way=[[-1,-3],[-2,-3],[-3,-3],[-4,-3],[-4,-4]],floor=(i,j)=>surfaceAt(...cellCentre(i,j));
  const outside=scenery.filter(b=>{const v=_uploads.get(b.buffer);for(let k=0;k<v.length;k+=9)if(Math.hypot(v[k]-b.x,v[k+2]-b.z)>b.r)return true;return false;}).length;
  return {way:way.slice(1).every((c,k)=>both(way[k],c)),rock:BYWAYS.faced.filter(key=>{const [a,b]=key.split('>').map(k=>k.split(',').map(Number));return walker.canStep(...a,...b)||walker.canStep(...b,...a);}),floors:[floor(-1,-3),floor(-2,-3),floor(-4,-3),floor(-4,-4)],hangings:hangings.length,outside};
 },
 // The byways of the north (D038): the wall lets nobody through but at its two clefts, the road runs on under the roots, and
 // the shore leads round the bay through its own gate, which the order of the districts does not know of.
 northways(){
  const both=(a,b)=>walker.canStep(...a,...b)&&walker.canStep(...b,...a),way=list=>list.slice(1).every((c,k)=>both(list[k],c)),[a,b,c,d]=NORTHWAYS.gate,seen=new Set(['0,0']),queue=[[0,0]];
  for(const [i,j] of queue)for(const [x,z] of HEADINGS){const k=(i+x)+','+(j+z);if(!seen.has(k)&&walker.canStep(i,j,i+x,j+z)){seen.add(k);queue.push([i+x,j+z]);}}
  return {clefts:way([[-3,-28],[-2,-28],[-1,-28],[0,-28]])&&way([[-2,-28],[-2,-29],[-2,-30],[-1,-30],[-1,-31]]),rock:walker.canStep(-2,-29,-1,-29)||walker.canStep(-1,-29,-2,-29),roots:way([[4,-36],[5,-36],[6,-36],[7,-36],[8,-36]])&&way([[6,-37],[6,-36],[6,-35]])&&way([[7,-37],[7,-36],[7,-35]]),
   gate:both([a,b],[c,d])&&areaGates.has(edgeKey(a,b,c,d)),shores:NORTHWAYS.views.every(([i,j])=>seen.has(i+','+j)),order:areaOrder.slice(0,4).map(String),
   // The lookout, the hollow and the pool (D039): one walks out over the gorge, down into the flowers and across the water, and the floor there is stone or wood, not the land.
   lookout:way([[-8,-41],[-7,-41],...Array.from({length:9},(_,k)=>[-7,-42-k]),[-6,-50],[-5,-50],[-4,-50]])&&surfaceAt(...cellCentre(-4,-50))==='stone'&&height(...cellCentre(-4,-50))-terrainHeight(...cellCentre(-4,-50))>10,
   rail:HEADINGS.filter(([x,z])=>walker.canStep(-4,-50,-4+x,-50+z)).length===1,hollow:way([[22,-25],[22,-26],[22,-27],[22,-28],[22,-29],[23,-29],[24,-29]]),
   stones:way([[20,-25],...northGround().way.map(p=>walker.cellOf(...p)),[21,-21],[20,-21],[19,-21],[18,-21],[17,-22],[17,-23]].flatMap((c,k,l)=>k&&c[0]!==l[k-1][0]&&c[1]!==l[k-1][1]?[[l[k-1][0],c[1]],c]:[c])),sky:[[22,-21],[24,-22],[18,-21],[22,-22]].every(([i,j])=>regionTracker.resolve(...cellCentre(i,j),null)===areaRegionAt(...cellCentre(20,-25)))};
 },
 sounds(){
  const made=[],delay=audioCtx.createDelay,ring=audioCtx.createOscillator,was=[player.x,player.z],at=(x,z)=>{player.x=x;player.z=z;made.length=0;},out={},step=()=>{footstep(surfaceAt(player.x,player.z),5);return made.length;},wait=()=>{for(let k=0;k<900;k++)updateNearSounds(1/60);return made.length;};
  audioCtx.createDelay=function(t){made.push(t);return delay.call(this,t);};audioCtx.createOscillator=function(){made.push(0);return ring.call(this);};
  at(...cellCentre(-1,-3));out.road=step();at(...cellCentre(...BYWAYS.cloister));out.passage=step();at(...cellCentre(0,0));out.away=wait();at(...cellCentre(...BYWAYS.hut));out.hut=wait()>0;
  // Running water and the sails of the pinwheels are heard beside them and not from the landing; the paddles knock as the wheel turns (D037).
  const heard=(i,j)=>{at(...cellCentre(i,j));wait();return [nearLevels.water,nearLevels.sails];},[farWater,farSails]=heard(0,0),[wheel]=heard(6,-13),[,sails]=heard(-4,-7);out.loops=[farWater===0,farSails===0,wheel>.4,sails>.1];
  // The wind is heard in the clefts, the leaves under the great tree, and neither anywhere else (D038). At the end of the lookout it blows again (D039).
  const air=(i,j)=>{at(...cellCentre(i,j));wait();return [nearLevels.wind,nearLevels.leaves].map(v=>+v.toFixed(3));},[cleft,none]=air(-2,-29),[calm,crown]=air(6,-36),far=air(0,0),[rim]=air(-4,-50);out.air=[cleft>.1,none===0,calm===0,crown>.02,far[0]===0,far[1]===0,rim>.1];
  at(...cellCentre(6,-13));const before=knocks,then=time;for(let k=0;k<240;k++){time+=1/60;updateNearSounds(1/60);}time=then;out.knocks=knocks-before>=2&&knocks-before<=5;
  delete audioCtx.createDelay;delete audioCtx.createOscillator;[player.x,player.z]=was;return out;
 },
 // How much of a picture changes between two eyes, and between two moments.
 picture(at,then=0){const p=new Uint8Array(canvas.width*canvas.height*4);time+=then;Object.assign(camera,at);paintNow(0);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,p);time-=then;return p;},
 differs(a,b,far){let n=0,all=0;for(let k=0;k<a.length;k+=4,all++)if(Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2])>far)n++;return n/all;},
 // The evening at the edge of the bay (D040): the mood of the sky after one has stood somewhere for a while, and the picture
 // then. `sun` is the brightest spot of it, as red, green, blue and its place from the left, 0 to 1.
 stand(i,j,h){
  [player.x,player.z]=cellCentre(i,j);for(let k=0;k<1200;k++)updateRegion(1/60);const e=this.eye(i,j,h),p=this.picture(e),w=canvas.width,H=canvas.height;let best=0,at=0,warm=0;
  for(let k=0;k<p.length;k+=4){const l=p[k]+p[k+1]+p[k+2];if(l>best){best=l;at=k;}warm+=p[k]-p[k+2];}
  return {dusk:+skyMood.dusk.toFixed(3),region:regionTracker.current.id,bright:best,left:at/4%w/w,high:(at/4/w|0)/H,warm:warm/(w*H)};
 },
 // The hour on the cliff before the snow (D041): stay there so many seconds, and see how far on it is, what the sky is like, how
 // high the sun stands, and the colours of the snow: the tops of the far mountains one sees whole, their slopes to the west and east.
 stay(i,j,seconds){
  [player.x,player.z]=cellCentre(i,j);for(let k=0;k<seconds*60;k++)updateRegion(1/60);
  const p=this.picture(this.eye(0,-17,0)),m=gl.getUniform(prog,loc.uVP),snow=[];
  for(const [x,z,h,r] of [[-300,-2320,470,360],[-40,-2240,400,320]])for(const side of [-1,1]){
   const y=h*.86-6,v=[x+side*r*.1,y,z+r*.08,1],q=[0,1,3].map(n=>m[n]*v[0]+m[n+4]*v[1]+m[n+8]*v[2]+m[n+12]*v[3]),X=Math.round((q[0]/q[2]*.5+.5)*canvas.width),Y=Math.round((q[1]/q[2]*.5+.5)*canvas.height),k=4*(Y*canvas.width+X);
   snow.push([p[k],p[k+1],p[k+2]]);}
  return {hour:+cliffHour.toFixed(3),dusk:+skyMood.dusk.toFixed(3),glow:+skyMood.glow.toFixed(3),low:[...skyMood.low],high:[...skyMood.high],sun:Math.asin(gl.getUniform(prog,loc.uSun)[1])*180/Math.PI,snow};
 },
 put(i,j,h){walker.action=null;walker.i=i;walker.j=j;[walker.x,walker.z]=walker.center(i,j);walker.y=walker.eyeHeight(walker.x,walker.z);walker.heading=h;walker.yaw=-h*Math.PI/2;[player.x,player.z]=[walker.x,walker.z];},
 hour:()=>cliffHour,
 // The brightness of the ground at a place, seen from another cell.
 ground(from,to){
  const e=this.eye(...from),p=this.picture(e),m=gl.getUniform(prog,loc.uVP),v=[to[0],terrainHeight(...to),to[1],1],q=[0,1,2,3].map(r=>m[r]*v[0]+m[r+4]*v[1]+m[r+8]*v[2]+m[r+12]*v[3]);
  const x=Math.round((q[0]/q[3]*.5+.5)*canvas.width),y=Math.round((q[1]/q[3]*.5+.5)*canvas.height),k=4*(y*canvas.width+x);return {inside:x>=0&&x<canvas.width&&y>=0&&y<canvas.height&&q[3]>0,light:p[k]+p[k+1]+p[k+2]};
 },
 eye(i,j,h){const [x,z]=walker.center(i,j);return {x,y:walker.eyeHeight(x,z),z,yaw:-h*Math.PI/2};},
 smeared(i,j,h){const e=this.eye(i,j,h);return this.differs(this.picture(e),this.picture({...e,x:e.x+.06,z:e.z+.06}),40);},
 stirs(i,j,h){const e=this.eye(i,j,h);return this.differs(this.picture(e),this.picture(e,6),3);},
 go(i,j,h){walker.action=null;walker.i=i;walker.j=j;[walker.x,walker.z]=walker.center(i,j);walker.y=walker.eyeHeight(walker.x,walker.z);if(h!==undefined){walker.heading=h;walker.yaw=-h*Math.PI/2;}},
 // How often the small map has been painted, and where its arrow lies: how far from the walked cell on the map, and its angle.
 mapDrawn:(()=>{let n=0;const clear=automapCtx.clearRect;automapCtx.clearRect=function(...a){n++;return clear.apply(this,a);};return()=>n;})(),
 arrow(){
  const own=mapArrow.getBoundingClientRect(),map=automap.getBoundingClientRect(),size=map.width-2,[i0,j0]=areaStart(...areaOf(walker.i,walker.j)),unit=arrowAt.size/1.3,turned=mapArrow.style.transform.split("rotate(")[1];
  return {off:Math.abs((own.x+own.width/2-map.x-1)-(size/2+(walker.i-i0-AREA_SIZE/2+.5)*unit)),down:own.y+own.height/2-map.y,degrees:parseFloat(turned),unit};
 },
 corridor(n){
  const seen=new Set(['0,0']),queue=[[0,0]],dirs=[[0,-1],[1,0],[0,1],[-1,0]];
  while(queue.length){const [i,j]=queue.shift();
   for(let h=0;h<4;h++){const [dx,dz]=dirs[h];let k=0;while(k<n&&walker.canStep(i+dx*k,j+dz*k,i+dx*(k+1),j+dz*(k+1)))k++;if(k===n)return [i,j,h];}
   for(const [dx,dz] of dirs){const key=(i+dx)+','+(j+dz);if(!seen.has(key)&&walker.canStep(i,j,i+dx,j+dz)){seen.add(key);queue.push([i+dx,j+dz]);}}}
  return null;
 },
 roads(){const bad=[];for(const points of routes){const c=gridCells(points,GRID_ORIGIN,CELL,walkable);for(let k=1;k<c.length;k++){const [a,b]=[c[k-1],c[k]];if(!walker.canStep(a[0],a[1],b[0],b[1])||!walker.canStep(b[0],b[1],a[0],a[1]))bad.push([a,b]);}}return bad;},
 areas(){
  // D025: districts, gates and the maze, from the production data.
  const clash=[...areaRegions.entries()].filter(([k,r])=>{const [a,b]=k.split(',').map(Number);return [[a+1,b],[a-1,b],[a,b+1],[a,b-1]].some(([x,y])=>areaRegions.get(x+','+y)?.track===r.track);}).map(([k])=>k);
  let leaks=0,gatesUsed=0;
  for(let j=-60;j<=4;j++)for(let i=-60;i<=60;i++)for(const [dx,dz] of [[1,0],[0,1]]){const ni=i+dx,nj=j+dz;if(!crossesArea(i,j,ni,nj))continue;if(walker.canStep(i,j,ni,nj)){if(areaGates.has(edgeKey(i,j,ni,nj)))gatesUsed++;else leaks++;}}
  let mazeCells=0,mazeOpen=0;
  if(maze){const {i0,j0}=maze,seen=new Set([i0+','+j0]),q=[[i0,j0]];while(q.length){const [i,j]=q.pop();for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+dx,nj=j+dz;if(ni<i0||nj<j0||ni>=i0+7||nj>=j0+7||seen.has(ni+','+nj)||!walker.canStep(i,j,ni,nj))continue;seen.add(ni+','+nj);q.push([ni,nj]);}}mazeCells=seen.size;
   for(let a=0;a<7;a++)for(let b=0;b<7;b++){if(a<6&&walker.canStep(i0+a,j0+b,i0+a+1,j0+b))mazeOpen++;if(b<6&&walker.canStep(i0+a,j0+b,i0+a,j0+b+1))mazeOpen++;}}
  return {districts:areaRegions.size,clash,leaks,gatesUsed,gates:areaGates.size/2,maze,mazeCells,mazeOpen,first:areaRegions.get('0,0')?.id};
 },
 dial(){
  const both=([a,b],[c,d])=>walker.canStep(a,b,c,d)&&walker.canStep(c,d,a,b);
  const paths=dialPaths.map(path=>path.map(dialCell));
  const open=paths.every(path=>path.slice(1).every((v,k)=>both(path[k],v)));
  const blocked=[...dialWalls].every(key=>{const [a,b]=key.split('>').map(k=>k.split(',').map(Number));return !walker.canStep(...a,...b);});
  const cells=new Set(paths.flat().map(v=>v.join(',')));
  const routeWithout=avoid=>{
   const start=[-14,-21],q=[start],dist=new Map([[start.join(','),0]]);
   for(let k=0;k<q.length;k++){
    const a=q[k],d=dist.get(a.join(','));
    if(a[0]===-14&&a[1]===-24)return d;
    for(const [dx,dz] of HEADINGS){
     const b=[a[0]+dx,a[1]+dz],key=b.join(',');
     if(key!==avoid&&cells.has(key)&&!dist.has(key)&&both(a,b)){q.push(b);dist.set(key,d+1);}
    }
   }
   return -1;
  };
  return [cells.size,open,blocked,both([-14,-20],[-14,-21]),routeWithout(''),routeWithout('-16,-23'),routeWithout('-13,-23'),routeWithout('-13,-22')];
 },
 reach(){
  const seen=new Set(['0,0']),queue=[[0,0]];
  while(queue.length){const [i,j]=queue.pop();for(const [dx,dz] of [[0,-1],[1,0],[0,1],[-1,0]]){const k=(i+dx)+','+(j+dz);if(!seen.has(k)&&walker.canStep(i,j,i+dx,j+dz)){seen.add(k);queue.push([i+dx,j+dz]);}}}
  const cells=[...seen].map(k=>k.split(',').map(Number)).map(([i,j])=>cellCentre(i,j)),near=(x,z,r)=>cells.some(([a,b])=>Math.hypot(a-x,b-z)<r);
  return {dialReached:seen.has('-14,-25'),cells:cells.length,places:landmarks.filter(([,,x,z,r])=>!near(x,z,Math.max(r,CELL*.8))).map(l=>l[0]),islanders:npcs.filter(n=>!near(n.x,n.z,Math.max(4.8,CELL+.8))).map(n=>n.name),scenes:scenes.filter(s=>!near(s.x,s.z,s.radius)).map(s=>s.id),
   clearance:Math.min(...[...seen].filter(k=>!roadCells.has(k)).map(k=>{const [i,j]=k.split(',').map(Number),[x,z]=cellCentre(i,j);return collisionWorld.clearance(x,z);})),
   islandersOnGrid:npcs.every(n=>{const [i,j]=cellIndex(n.x,n.z),[x,z]=cellCentre(i,j);return Math.abs(x-n.x)<1e-9&&Math.abs(z-n.z)<1e-9&&!roadCells.has(i+','+j);})};
 }
};
"""
def install(page):add_code(page,SPARING+probe)

def settle(page):
 # Software rendering can run the fixed 60 Hz simulation slower than real time: wait until a quiet cell persists, watched
 # on every frame for a quarter of a second and at least six frames.
 page.evaluate("window._quiet={state:'',since:0,frames:0}")
 try:page.wait_for_function('''()=>{const g=nagi.grid,p=nagi.position,state=JSON.stringify([g.busy,p,g.steps,g.turns,g.bumps]),q=_quiet;
  if(g.busy||state!==q.state){q.state=state;q.since=performance.now();q.frames=0;return false;}return ++q.frames>=6&&performance.now()-q.since>=250;}''',timeout=20000)
 except Exception:raise AssertionError('walker never settled '+str(page.evaluate("[nagi.grid,document.querySelector('#side-left').className,document.querySelector('#side-right').className,document.body.className]")))
def cell(page):
 p=page.evaluate('nagi.position');c=page.evaluate('nagi.grid.cell')
 i=(p['x']-8)/c;j=(p['z']-30)/c
 assert abs(i-round(i))<1e-9 and abs(j-round(j))<1e-9,p
 return round(i),round(j)
HEADINGS=[(0,-1),(1,0),(0,1),(-1,0)]
OFFSET={'w':0,'d':1,'s':2,'a':3}
def turn_key(page,key):
 """Press a turning key and wait for the turn to begin before settling: on a slow, loaded renderer no frame may run for a
 while, and settle() would otherwise see an idle walker before the press was handled. The outcome is asserted by the caller."""
 turns=page.evaluate('nagi.grid.turns');page.keyboard.press(key)
 try:page.wait_for_function(f'nagi.grid.turns>{turns}',timeout=15000)
 except Exception:pass
 settle(page)
def expect_step(page,key):
 """Press a movement key once: one cell if the edge is open, otherwise a bump that neither moves nor sounds."""
 i,j=cell(page);h=page.evaluate('nagi.grid.heading');dx,dz=HEADINGS[(h+OFFSET[key])%4]
 open_=page.evaluate('([a,b,c,d])=>_gridQA.canStep(a,b,c,d)',[i,j,i+dx,j+dz])
 steps,bumps,feet=page.evaluate('[nagi.grid.steps,nagi.grid.bumps,nagi.footsteps]')
 page.keyboard.press(key)
 # Wait for the press to start its step or bump before settling: on a slow, loaded renderer no frame may run for half a
 # second, and settle() would then see a still, idle walker before the press was even handled. The outcome is then
 # asserted exactly as before.
 try:page.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{steps+bumps}',timeout=15000)
 except Exception:pass
 settle(page)
 state=lambda:{'key':key,'open':open_,'from':(i,j),'cell':cell(page),'steps':(steps,page.evaluate('nagi.grid.steps')),'bumps':(bumps,page.evaluate('nagi.grid.bumps')),'feet':(feet,page.evaluate('nagi.footsteps')),'audio':page.evaluate('nagi.audioState'),'grid':page.evaluate('nagi.grid')}
 if open_:assert cell(page)==(i+dx,j+dz) and page.evaluate('nagi.grid.steps')==steps+1 and page.evaluate('nagi.footsteps')==feet+1,state()
 else:assert cell(page)==(i,j) and page.evaluate('nagi.grid.bumps')==bumps+1 and page.evaluate('nagi.grid.steps')==steps and page.evaluate('nagi.footsteps')==feet,state()
 return open_

with sync_playwright() as pw:
 browser=launch(pw)
 errors=[]
 if part=='keys':
  # ?grid=0 keeps the earlier free walking and shows no grid interface.
  page=browser.new_page(viewport={'width':1280,'height':800});page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(base+'?grid=0',wait_until='networkidle');page.wait_for_function('!!window.nagi',timeout=30000)
  assert page.url.endswith('dist/index.html?grid=0'),page.url
  assert page.evaluate('nagi.grid') is None
  page.locator('#begin').click();page.wait_for_timeout(300);assert not page.locator('#automap').is_visible()
  page.close()

  page=browser.new_page(viewport={'width':1280,'height':800});page.on('pageerror',lambda e:errors.append(str(e)));install(page);page.add_init_script(KEEP)
  page.goto(base,wait_until='networkidle');page.wait_for_function('!!window.nagi && !!nagi.grid && !!window._gridQA',timeout=30000)
  assert page.evaluate('nagi.grid.cell')==7.5
  # Layout: every road cell can be walked both ways (no prop on a road), islanders sit on free cells,
  # and every place name, islander greeting and quiet scene can be reached from the landing.
  bad_roads=page.evaluate('_gridQA.roads()');assert bad_roads==[],bad_roads
  reach=page.evaluate('_gridQA.reach()')
  assert reach['dialReached'] and reach['cells']>=13881,reach
  assert page.evaluate('_gridQA.dial()')==[25,True,True,True,5,5,9,11]
  assert reach['places']==[] and reach['islanders']==[] and reach['scenes']==[] and reach['islandersOnGrid'],reach
  # No reachable cell off the roads stands with its nose against a rock or a wall (D018).
  assert reach['clearance']>=1.2,reach['clearance']
  # The byways (D036). The glass house can be entered from the road and left by its north door.
  byways=page.evaluate('_gridQA.byways()');assert byways=={'way':True,'rock':[],'floors':['sand','stone','stone','grass'],'hangings':23,'outside':0},byways
  north=page.evaluate('_gridQA.northways()');order=north.pop('order');assert north=={'clefts':True,'rock':False,'roots':True,'gate':True,'shores':True,'lookout':True,'rail':True,'hollow':True,'stones':True,'sky':True} and order[0]=='0,0',(north,order)
  # Where the eye stands exactly on an edge of the sea or the ground, half the picture used to be smeared with its colour.
  smeared=[page.evaluate('([i,j,h])=>_gridQA.smeared(i,j,h)',at) for at in ([-1,-4,2],[25,-28,2],[1,-52,0])];assert max(smeared)<.05,smeared
  # The shadows of the clouds drift, and what hangs under the eaves of the hut swings.
  assert page.evaluate('_gridQA.stirs(2,-12,0)')>.01
  # So do the wheel at the end of the channel and the washing in the back lane (D037).
  moving=[page.evaluate('([i,j,h])=>_gridQA.stirs(i,j,h)',at) for at in ([6,-14,2],[-1,-6,1])];assert min(moving)>.01,moving
  # And the light that falls through the leaves of the great tree (D038).
  assert page.evaluate('_gridQA.stirs(5,-36,1)')>.01
  # And the reeds before the evening sun (D040).
  assert page.evaluate('_gridQA.stirs(17,-23,3)')>.01
  # No post, blade or sheet that is only drawn stands on a way, where it would pass through the eye (#18).
  clear=page.evaluate('_gridQA.clear()');assert clear['cells']==reach['cells'] and clear['triangles']>300000 and clear['looks']>2000000,{**clear,'places':len(clear['places'])}
  assert clear['places']==[],clear['places'][:20]
  # Under reduced motion the same view stands still.
  still=browser.new_page(viewport={'width':330,'height':440},reduced_motion='reduce');still.on('pageerror',lambda e:errors.append(str(e)));install(still)
  still.goto(base,wait_until='networkidle');still.wait_for_function('!!window._gridQA',timeout=30000)
  assert [still.evaluate('([i,j,h])=>_gridQA.stirs(i,j,h)',at) for at in ([2,-12,0],[6,-14,2],[-1,-6,1],[5,-36,1],[20,-23,1])]==[0,0,0,0,0]
  # The edge of the bay is always in evening light, with the low sun left of the cape; a few steps away the day is back (D040).
  shore,stones,meadow,flowers,home=[still.evaluate('([i,j,h])=>_gridQA.stand(i,j,h)',at) for at in ([17,-23,3],[21,-23,3],[17,-34,3],[22,-29,3],[0,0,0])]
  assert shore['dusk']==stones['dusk']==1 and meadow['dusk']==flowers['dusk']==home['dusk']==0,(shore,stones,meadow,flowers,home)
  assert all(v['bright']>690 and .2<v['left']<.5 and .5<v['high']<.75 and v['warm']>meadow['warm']+25 for v in (shore,stones)),(shore,stones,meadow)
  # Reeds and water rest too, and the shadow of the floating house lies on the grass, still.
  assert [still.evaluate('([i,j,h])=>_gridQA.stirs(i,j,h)',at) for at in ([17,-23,3],[16,-29,0])]==[0,0]
  shade,light=[still.evaluate('([a,b])=>_gridQA.ground(a,b)',[[17,-29,0],at]) for at in ([141.2,-210.6],[128.4,-210.6])];assert shade['inside'] and light['inside'] and .7<shade['light']/light['light']<.93,(shade,light)
  # Before the snow the sky rests in the gold, and nothing there moves by itself (D041).
  rest=[still.evaluate('([i,j,s])=>_gridQA.stay(i,j,s)',at) for at in ([0,-17,20],[0,-17,60])];assert rest[0]==rest[1] and rest[0]['hour']==.5 and rest[0]['glow']==1,rest
  assert [still.evaluate('([i,j,h])=>_gridQA.stirs(i,j,h)',at) for at in ([0,-17,0],[0,-18,3])]==[0,0]
  still.close()
  # On the cliff before the snow the day turns to gold and then to dusk while one stays, the snow with it; walking away brings
  # the day back, and coming again it begins anew (D041).
  cliff=browser.new_page(viewport={'width':390,'height':620});cliff.on('pageerror',lambda e:errors.append(str(e)));install(cliff)
  cliff.goto(base,wait_until='networkidle');cliff.wait_for_function('!!window._gridQA',timeout=30000)
  day,noon,gold,dusk,late,back,again=[cliff.evaluate('([i,j,s])=>_gridQA.stay(i,j,s)',at) for at in ([0,-12,20],[0,-17,2],[0,-17,43],[0,-17,45],[0,-17,60],[0,-12,20],[0,-17,2])]
  hours=dict(day=day,noon=noon,gold=gold,dusk=dusk,late=late,back=back,again=again)
  assert [round(v['hour'],2) for v in hours.values()]==[0,.02,.5,1,1,0,.02],hours
  assert day['dusk']==back['dusk']==back['glow']==0 and noon['dusk']<.05<.55<gold['dusk']<.7 and dusk['dusk']>.97 and 11<gold['sun']<14 and 3<dusk['sun']<4,hours
  assert all(abs(a-b)<.004 for a,b in zip(day['low']+day['high'],back['low']+back['high'])),hours
  warm=lambda c:c[0]-c[2]
  for west,east in ((0,1),(2,3)):
   lit=[v['snow'][west] for v in (day,gold,dusk)];shaded=[v['snow'][east] for v in (day,gold,dusk)]
   # Pale by day; in the gold the west is far warmer than the east; at dusk it is rose, redder and with less green.
   assert abs(warm(lit[0]))<35 and warm(lit[1])>60 and warm(lit[1])>warm(shaded[1])+40 and warm(lit[2])>60 and lit[2][1]<lit[1][1]-15,(west,lit,shaded)
  # The hour goes on in the game itself, and rests with it behind the travel book.
  cliff.locator('#begin').click();cliff.wait_for_function("getComputedStyle(document.querySelector('#arrival')).visibility === 'hidden'",timeout=15000)
  cliff.evaluate('_gridQA.put(0,-17,0)');cliff.wait_for_function('_gridQA.hour()>.01',timeout=15000);cliff.locator('#open-book').click()
  held=cliff.evaluate('_gridQA.hour()');cliff.wait_for_timeout(700);assert cliff.evaluate('_gridQA.hour()')==held
  cliff.keyboard.press('Escape');cliff.wait_for_function(f'_gridQA.hour()>{held}',timeout=15000);cliff.close()
  print('layout:',reach['cells'],'reachable cells; all roads open; all places, islanders and scenes reachable',flush=True)
  assert 'マス目' in page.locator('.notes p').inner_text()
  page.bring_to_front()
  page.locator('#begin').click();page.wait_for_function("getComputedStyle(document.querySelector('#arrival')).visibility === 'hidden'",timeout=15000)
  # Keys reach the game only while its canvas has focus; a page that has just been opened beside a closed one can still be
  # settling its focus, so wait for that precondition before pressing (an intermittent lost first press came from this).
  page.wait_for_function("document.hasFocus() && document.activeElement===document.querySelector('#world') && !document.hidden",timeout=15000)
  # Steps come back twice in the stone passage and nowhere else; the vessels ring only for whoever is near the hut (D036).
  page.wait_for_function("nagi.audioState==='running'",timeout=15000)
  assert page.evaluate('_gridQA.sounds()')=={'road':0,'passage':2,'away':0,'hut':True,'loops':[True]*4,'air':[True]*7,'knocks':True}
  start=page.evaluate('nagi.position');assert cell(page)==(0,0) and start['yaw']==0 and page.evaluate('nagi.grid.road')
  assert page.locator('#automap').is_visible() and page.evaluate('nagi.grid.automap')
  box=page.locator('#automap').bounding_box();assert box['width']>=140,box
  # From the landing, the first open cell ahead is one step.
  for turn in range(4):
   i,j=cell(page);h=page.evaluate('nagi.grid.heading');dx,dz=HEADINGS[h]
   if page.evaluate('([a,b,c,d])=>_gridQA.canStep(a,b,c,d)',[i,j,i+dx,j+dz]):break
   turn_key(page,'e')
  else:raise AssertionError('no open cell beside the landing')
  assert expect_step(page,'w')
  # Then, on the nearest straight stretch of four open cells, single presses, a held glide and its stop.
  corridor=page.evaluate('_gridQA.corridor(4)');assert corridor,'no straight stretch of four cells'
  page.evaluate('([i,j,h])=>_gridQA.go(i,j,h)',corridor);settle(page)
  assert expect_step(page,'w')
  before=page.evaluate('nagi.grid.steps');i,j=cell(page)
  page.keyboard.down('w');page.wait_for_function(f'nagi.grid.steps>={before+2}',timeout=15000);page.keyboard.up('w');settle(page)
  held=page.evaluate('nagi.grid.steps')-before;h=page.evaluate('nagi.grid.heading');dx,dz=HEADINGS[h]
  assert cell(page)==(i+dx*held,j+dz*held)
  p=page.evaluate('nagi.position');page.wait_for_timeout(600);assert page.evaluate('nagi.position')==p
  # Quarter turns keep the cell; side-steps and the backward step keep the heading.
  turn_key(page,'e');assert page.evaluate('nagi.grid.heading')==(h+1)%4 and cell(page)==(i+dx*held,j+dz*held)
  for key in ['d','a','s','w']:expect_step(page,key)
  assert page.evaluate('nagi.grid.heading')==(h+1)%4
  turn_key(page,'ArrowLeft');assert page.evaluate('nagi.grid.heading')==h
  # The drawn view never jumps while turning, including through north (a full-circle snap flashed one wrong frame).
  page.evaluate("window._yaws=[];(function sample(){_yaws.push(nagi.camera.yaw);if(_yaws.length<100000)requestAnimationFrame(sample);})()")
  turns0=page.evaluate('nagi.grid.turns')
  drawn=page.evaluate('_gridQA.mapDrawn()')
  for key in ['e','e','e','e','e','q','q','q','q','q']:page.keyboard.press(key);settle(page)
  # Every press counts, even ones that arrive while a turn is still playing: ten turns land back on the heading.
  page.wait_for_function(f'nagi.grid.turns>={turns0+10}&&!nagi.grid.busy&&nagi.grid.heading==={h}',timeout=30000);settle(page)
  yaws=page.evaluate('_yaws');page.evaluate('_yaws.length=100000')
  assert len(yaws)>20 and max(abs(b-a) for a,b in zip(yaws,yaws[1:]))<1,max(abs(b-a) for a,b in zip(yaws,yaws[1:]))
  assert page.evaluate('nagi.grid.heading')==h
  # A turn only turns the arrow (D042): the map under it is painted at most once for each new heading, never for each angle.
  assert page.evaluate('_gridQA.mapDrawn()')-drawn<=10,(drawn,page.evaluate('_gridQA.mapDrawn()'))
  arrow=page.evaluate('_gridQA.arrow()');assert arrow['off']<1.5 and abs(arrow['degrees']+page.evaluate('nagi.position.yaw')*180/math.pi)%360<.6,arrow
  # Walking on until the sea or a prop: a bump neither moves nor adds a footstep.
  before=page.evaluate('nagi.grid.bumps');page.keyboard.down('w');page.wait_for_function(f'nagi.grid.bumps>{before}',timeout=60000)
  # Holding on against the wall bumps once only: no repeated nudge that reads as camera shake.
  bumped=page.evaluate('nagi.grid.bumps');trace=[]
  for _ in range(6):page.wait_for_timeout(250);trace.append(page.evaluate('[nagi.grid.bumps,nagi.grid.i,nagi.grid.j,nagi.grid.heading,nagi.grid.steps]'))
  assert page.evaluate('nagi.grid.bumps')==bumped,(bumped,trace)
  page.keyboard.up('w');settle(page)
  edge=page.evaluate('nagi.position');shore=page.evaluate('nagi.footsteps');assert not expect_step(page,'w')
  assert page.evaluate('nagi.position')==edge and page.evaluate('nagi.footsteps')==shore
  # D049: M unfolds the map and folds it again, N changes the small one, and the sheet decides whether there is a small one.
  chart=lambda:page.evaluate('nagi.grid.unfolded');at=page.evaluate('nagi.position');open_=lambda id:page.evaluate(f"document.querySelector('#{id}').open")
  page.keyboard.press('m');page.wait_for_function('!!nagi.grid.unfolded');assert open_('chart-sheet') and page.evaluate('_gridQA.paused()')
  view=chart();assert abs(view['x']-cell(page)[0]-.5)<12 and view['u']>view['least'],view
  # The wheel brings the spot under the pointer nearer; the mouse draws the land along.
  sheet=page.locator('#chart').bounding_box();mx,my=sheet['x']+sheet['width']*.3,sheet['y']+sheet['height']*.6;page.mouse.move(mx,my)
  for _ in range(4):page.mouse.wheel(0,-300)
  page.wait_for_function(f"nagi.grid.unfolded.u>{view['u']*1.8}")
  near=chart();page.mouse.down();page.mouse.move(mx+60,my-40,steps=4);page.mouse.up();moved=chart();assert abs(near['x']-moved['x']-60/near['u'])<.05 and abs(moved['y']-near['y']-40/near['u'])<.05,(near,moved)
  # No small map, a near one, the whole district; keys walk nobody while the sheet is open.
  for name,shown in [('none',False),('near',True),('area',True)]:
   page.locator(f'.chart-small [data-map={name}]').click();assert page.evaluate("[...document.querySelectorAll('.chart-small [aria-pressed=true]')].map(b=>b.dataset.map)")==[name]
   page.keyboard.press('m');page.wait_for_function(f"!nagi.grid.unfolded&&nagi.grid.automap==={str(shown).lower()}"+(f"&&nagi.grid.map==='{name}'" if shown else ''));page.keyboard.press('m');page.wait_for_function('!!nagi.grid.unfolded')
  page.keyboard.press('w');page.wait_for_timeout(200);page.keyboard.press('m');page.wait_for_function('!nagi.grid.unfolded&&!_gridQA.paused()');assert page.evaluate('nagi.position')==at and page.locator('#automap').is_visible()
  page.keyboard.press('n');page.wait_for_function("nagi.grid.map==='near'");page.keyboard.press('n');page.wait_for_function("nagi.grid.map==='area'")
  # Folded and unfolded again in one breath, it stays open: the word that it was closed arrives late (D049).
  page.evaluate("for(let k=0;k<3;k++)window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',key:'m',bubbles:true}))");page.wait_for_timeout(300);assert open_('chart-sheet') and page.evaluate('_gridQA.paused()');page.keyboard.press('m');page.wait_for_function('!_gridQA.paused()')
  # Escape folds it, H turns from the map to the book and M back again; a press beside the sheet closes it.
  page.keyboard.press('m');page.wait_for_function('!!nagi.grid.unfolded');page.keyboard.press('h');page.wait_for_function('!nagi.grid.unfolded');assert open_('travel-book') and not open_('chart-sheet') and page.evaluate('_gridQA.paused()')
  page.keyboard.press('m');page.wait_for_function('!!nagi.grid.unfolded');assert open_('chart-sheet') and not open_('travel-book')
  page.keyboard.press('Escape');page.wait_for_function('!_gridQA.paused()');assert not open_('chart-sheet')
  page.keyboard.press('m');page.wait_for_function('!!nagi.grid.unfolded');page.mouse.click(8,400);page.wait_for_function('!_gridQA.paused()');assert not open_('chart-sheet') and page.evaluate('nagi.position')==at
  # The travel book explains the controls.
  page.keyboard.press('h');page.wait_for_timeout(200);assert 'カニ歩き' in page.locator('.book-controls').inner_text()
  assert '曲「' in page.locator('#book-description').inner_text()
  page.keyboard.press('Escape');page.wait_for_timeout(200)
  page.screenshot(path=str(root/'grid-desktop.png'))
  # D025: each 20 x 20 district has its own piece and sky; the first island is district 1 and keeps the shore. Borders
  # are closed hedges except at gates, no two neighbouring districts share a piece, and the hedge maze is a perfect maze.
  areas=page.evaluate('_gridQA.areas()')
  assert areas['first']=='shore' and areas['districts']>=20 and areas['clash']==[] and areas['leaks']==0 and areas['gates']>=10,areas
  assert areas['maze'] and areas['mazeCells']==49 and areas['mazeOpen']==48,areas
  page.evaluate('_gridQA.go(0,0)');page.wait_for_function("nagi.region==='shore' && nagi.musicTrack==='shore'",timeout=20000)
  base_sky=page.evaluate('nagi.skyHorizon')
  page.evaluate('_gridQA.go(0,-21,0)');page.wait_for_function("nagi.region.startsWith('area:') && nagi.musicTrack && nagi.musicTrack!=='shore'",timeout=20000)
  assert page.evaluate('nagi.grid.areaNumber')>=2
  page.wait_for_timeout(2500);assert page.evaluate('nagi.skyHorizon')!=base_sky
  page.evaluate('_gridQA.go(0,0)');page.wait_for_function("nagi.region==='shore' && nagi.musicTrack==='shore'",timeout=20000)
  assert page.evaluate('nagi.audioState')=='running'
  page.close()

 else:
  # Touch (D016, D022): the upper half only glances; tap is one action; a held flick up repeats; a sideways flick turns; a held slide looks; corner buttons crab.
  context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  mobile=context.new_page();mobile.on('pageerror',lambda e:errors.append(str(e)));install(mobile)
  mobile.goto(base,wait_until='networkidle');mobile.wait_for_function('!!window.nagi && !!nagi.grid',timeout=30000)
  # D022: a quick double tap on the title never zooms: the second quick touchend is cancelled and the page scale stays 1.
  mobile.evaluate("window._taps=[];addEventListener('touchend',e=>_taps.push(e.defaultPrevented))")
  title=mobile.locator('h1').bounding_box();tx,ty=title['x']+title['width']/2,title['y']+title['height']/2
  title_cdp=context.new_cdp_session(mobile);t=time.time()
  for k,at in enumerate([t,t+.05,t+.2,t+.25]):title_cdp.send('Input.dispatchTouchEvent',{'type':'touchStart' if k%2==0 else 'touchEnd','touchPoints':[{'x':tx,'y':ty,'id':1}] if k%2==0 else [],'timestamp':at})
  taps=mobile.evaluate('_taps');assert taps[:2]==[False,True],taps
  assert mobile.evaluate('visualViewport.scale')==1 and not mobile.evaluate('nagi.started')
  mobile.wait_for_timeout(500)
  mobile.locator('#begin').tap();mobile.wait_for_function("getComputedStyle(document.querySelector('#arrival')).visibility === 'hidden'",timeout=15000)
  cdp=context.new_cdp_session(mobile)
  # Explicit event times stand for the finger's real timing: software rendering can otherwise delay a release
  # by more than the 0.3 s tap window, or a flick past the 0.2 s crab threshold.
  def touch(kind,x=0,y=0,at=None):
   event={'type':kind,'touchPoints':[] if kind in ['touchEnd','touchCancel'] else [{'x':x,'y':y,'id':1}]}
   if at is not None:event['timestamp']=at
   cdp.send('Input.dispatchTouchEvent',event)
  # touch() waits until the page has dealt with each event. While a slow machine paints that takes several pictures, and a quick
  # touch becomes a long one; so where the pace of the finger is what counts, the painter rests (resting) and it moves in real time.
  def resting(on):mobile.evaluate("on=>new Promise(done=>{_sparing.rest=on?1e7:1500;_sparing.now();requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(done)));})",on)
  def finger(*events):
   for wait,kind,x,y in events:mobile.wait_for_timeout(wait*1000);touch(kind,x,y)
  actions=lambda:mobile.evaluate('nagi.grid.steps+nagi.grid.bumps')
  # A tap that should act: wait for its step or bump to begin before settling, since a slow renderer may run no frame for a
  # while and settle() would otherwise see an idle walker before the tap was handled. The outcome is asserted as before.
  def acted(before):
   try:mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before}',timeout=15000)
   except Exception:pass
   settle(mobile)
  touch('touchStart',195,250);touch('touchMove',195,150);mobile.wait_for_timeout(500);touch('touchEnd');mobile.wait_for_timeout(300)
  assert actions()==0
  # D022: the upper half never walks or turns, but a press-in there glances and zooms just like below.
  t=time.time();touch('touchStart',300,250,t);touch('touchEnd',at=t+.06);mobile.wait_for_timeout(600);assert actions()==0 and mobile.evaluate('nagi.grid.turns')==0
  clicks0=mobile.evaluate('nagi.grid.holdClicks');touch('touchStart',300,250)
  mobile.wait_for_function(f'nagi.grid.holdClicks>{clicks0} && nagi.fov<62',timeout=15000)
  ax,ay=mobile.evaluate('nagi.grid.zoomAnchor');assert ax>.4 and ay>.3,(ax,ay)
  touch('touchMove',360,252);mobile.wait_for_function('nagi.grid.look<-.2',timeout=15000);touch('touchMove',360,150);mobile.wait_for_timeout(500)
  assert actions()==0 and mobile.evaluate('nagi.grid.turns')==0
  touch('touchEnd');mobile.wait_for_function('Math.abs(nagi.grid.look)<.01 && nagi.fov===68',timeout=15000)
  t=time.time();touch('touchStart',195,700,t);touch('touchEnd',at=t+.06);acted(0);assert actions()==1,mobile.evaluate('nagi.grid')
  # A press held longer than the tap window is not a step.
  t=time.time();touch('touchStart',195,700,t);touch('touchEnd',at=t+.6);settle(mobile);assert actions()==1
  touch('touchStart',195,700);touch('touchMove',195,640);mobile.wait_for_function('nagi.grid.steps+nagi.grid.bumps>=2',timeout=15000);mobile.wait_for_timeout(800);touch('touchEnd');settle(mobile)
  done=actions();mobile.wait_for_timeout(600);assert actions()==done
  grid=lambda key:mobile.evaluate('nagi.grid.'+key)
  # D019: a quick sideways flick turns a quarter at once, while the finger is still down, and only once; no step.
  heading,turns,before=grid('heading'),grid('turns'),actions()
  t=time.time();touch('touchStart',195,700,t);touch('touchMove',260,705,t+.08);mobile.wait_for_function(f'nagi.grid.turns>{turns}',timeout=15000)
  mobile.wait_for_timeout(1200);assert grid('turns')==turns+1 and abs(grid('look'))<.01,mobile.evaluate('nagi.grid')
  touch('touchEnd');settle(mobile)
  assert grid('heading')==(heading+1)%4 and grid('turns')==turns+1 and actions()==before,mobile.evaluate('nagi.grid')
  t=time.time();touch('touchStart',195,700,t);touch('touchMove',130,705,t+.08);touch('touchEnd',at=t+.12)
  mobile.wait_for_function(f'nagi.grid.turns>{turns+1}',timeout=15000);settle(mobile)
  assert grid('heading')==heading and actions()==before
  # Held press (one click), then a short slide right. The finger rests for more than half a second: that is long enough even
  # just after a step or a turn (D049): the view follows the finger, the heading stays; letting go settles.
  clicks=grid('holdClicks')
  t=time.time();touch('touchStart',150,700,t);mobile.wait_for_function(f'nagi.grid.holdClicks>{clicks}',timeout=15000)
  # D021/D024: the click alone already zooms in, magnifying around the pressed spot itself (it stays under the finger),
  # without turning the eyes at all.
  mobile.wait_for_function('nagi.fov<62',timeout=15000)
  ax,ay=mobile.evaluate('nagi.grid.zoomAnchor');assert abs(ax-(150/390*2-1))<.02 and abs(ay-(1-700/844*2))<.02,(ax,ay)
  assert abs(grid('look'))<1e-6 and grid('zoom')>1.1,mobile.evaluate('nagi.grid')
  assert grid('heading')==heading and grid('turns')==turns+2
  touch('touchMove',150+30,702,t+.7);touch('touchMove',150+90,702,t+.75)
  mobile.wait_for_function('nagi.grid.look<-.3',timeout=15000)
  # The glance leans a little into the distance (D020), and the plain view returns when the finger lifts.
  mobile.wait_for_function('nagi.fov<62',timeout=15000)
  assert grid('heading')==heading and grid('turns')==turns+2 and grid('holdClicks')==clicks+1
  touch('touchEnd');mobile.wait_for_function('Math.abs(nagi.grid.look)<.01 && nagi.fov===68',timeout=15000);assert grid('heading')==heading
  # D049: a slow slide of the thumb, half a second long, is a flick and turns; the picture is not magnified on the way.
  mobile.evaluate("window._fov=68;(function watch(){_fov=Math.min(_fov,nagi.fov);requestAnimationFrame(watch);})()")
  resting(True);turns,clicks=grid('turns'),grid('holdClicks')
  slide=lambda way:finger((0,'touchStart',195,650),*((.05,'touchMove',195+way*k*7,650+k*.4) for k in range(1,11)),(.02,'touchEnd',0,0))
  slide(1);mobile.wait_for_function(f'nagi.grid.turns>{turns}',timeout=15000);settle(mobile);assert grid('heading')==(heading+1)%4 and grid('turns')==turns+1
  slide(-1);mobile.wait_for_function(f'nagi.grid.turns>{turns+1}',timeout=15000);settle(mobile);assert grid('heading')==heading
  # A thumb that keeps the walk going and wanders sideways walks on, and nothing is magnified.
  before=actions();finger((0,'touchStart',180,700),(.05,'touchMove',180,630));mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before}',timeout=15000)
  for k in range(1,9):touch('touchMove',180+k*7,630+k*1.5);mobile.wait_for_timeout(60)
  assert abs(grid('look'))<.01;touch('touchEnd');settle(mobile)
  # A hand that grips the phone at its edge magnifies nothing, and a touch the system takes away does nothing.
  before,turns=actions(),grid('turns');touch('touchStart',4,560);mobile.wait_for_timeout(900);touch('touchEnd')
  finger((0,'touchStart',195,650),(.05,'touchCancel',0,0));mobile.wait_for_timeout(400);assert (actions(),grid('turns'),grid('holdClicks'))==(before,turns,clicks) and mobile.evaluate('_fov')==68,mobile.evaluate('[_fov,nagi.grid]')
  # Nor when the picture hangs just after the finger has landed (D051): it has gone by the end of the hang, but the page paints a
  # few pictures more before it hears of it. Only touches that did end during the hang count, by the events' own times.
  mobile.evaluate("""()=>{const next=requestAnimationFrame;let hang=0,clicks=0,end=0;window._gone=[];
   addEventListener('pointerdown',()=>{hang=900;clicks=nagi.grid.holdClicks;end=0;},true);addEventListener('pointercancel',e=>{if(e.timeStamp<end)_gone.push(nagi.grid.holdClicks-clicks);},true);
   window.requestAnimationFrame=f=>next(()=>{if(hang){const until=performance.now()+hang;hang=0;while(performance.now()<until);end=performance.now();}f(performance.now());});window._unhang=()=>{window.requestAnimationFrame=next;};}""")
  for _ in range(20):
   touch('touchStart',195,650);time.sleep(.06);touch('touchCancel');mobile.wait_for_timeout(100);gone=mobile.evaluate('_gone')
   if len(gone)==5:break
  assert gone==[0]*5 and (actions(),grid('turns'))==(before,turns),(gone,mobile.evaluate('nagi.grid'))
  # A finger that stays magnifies all the same.
  clicks=grid('holdClicks');touch('touchStart',195,650);mobile.wait_for_function(f'nagi.grid.holdClicks>{clicks}',timeout=15000);touch('touchCancel');mobile.evaluate('_unhang()');resting(False);mobile.wait_for_function('nagi.fov===68',timeout=15000);assert (actions(),grid('turns'))==(before,turns)
  # Held press, then a long look: it eases into 45 degrees and only the eyes move; sliding up as well does not walk.
  turns,clicks,before=grid('turns'),grid('holdClicks'),actions()
  t=time.time();touch('touchStart',100,700,t);mobile.wait_for_function(f'nagi.grid.holdClicks>{clicks}',timeout=15000)
  touch('touchMove',100+30,702,t+.7);touch('touchMove',100+30+250,702,t+.8)
  mobile.wait_for_function('nagi.grid.look<-.68',timeout=15000);mobile.wait_for_timeout(300)
  assert grid('look')>-math.pi/4 and grid('heading')==heading and grid('turns')==turns and grid('holdClicks')==clicks+1
  touch('touchMove',100+30+250,620,t+1);mobile.wait_for_timeout(1200)
  assert actions()==before and grid('heading')==heading
  touch('touchEnd');mobile.wait_for_function('Math.abs(nagi.grid.look)<.01',timeout=15000);settle(mobile);assert actions()==before
  # Two quick flicks up in a row: the second lands mid-step and is kept, so both step.
  before=actions()
  t=time.time();touch('touchStart',195,700,t);touch('touchMove',195,640,t+.04);touch('touchEnd',at=t+.08)
  t=max(time.time(),t+.15);touch('touchStart',195,700,t);touch('touchMove',195,640,t+.04);touch('touchEnd',at=t+.08)
  mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>={before+2}',timeout=15000);settle(mobile);assert actions()==before+2
  # The faint corner buttons side-step: a tap is one cell, facing unchanged; holding walks on cell by cell.
  for selector,inset in [('#side-left',0),('#side-right',1)]:
   rect=mobile.locator(selector).bounding_box()
   assert rect and rect['y']>844*.75 and 44<=rect['width']<=64 and 44<=rect['height']<=110,(selector,rect)
   assert (rect['x']<80) if inset==0 else (rect['x']+rect['width']>390-80),(selector,rect)
  assert mobile.evaluate("getComputedStyle(document.querySelector('#side-left')).opacity")<'0.6'
  def press(selector,seconds):
   rect=mobile.locator(selector).bounding_box();x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
   t=time.time();touch('touchStart',x,y,t)
   if seconds:mobile.wait_for_timeout(int(seconds*1000))
   touch('touchEnd',at=t+max(.06,seconds))
  heading,turns,before=grid('heading'),grid('turns'),actions()
  press('#side-right',0);mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before}',timeout=15000);settle(mobile)
  assert actions()==before+1 and grid('heading')==heading and grid('turns')==turns
  before=actions();press('#side-left',0);mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before}',timeout=15000);settle(mobile)
  assert actions()==before+1 and grid('heading')==heading
  before=actions()
  rect=mobile.locator('#side-left').bounding_box();x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
  touch('touchStart',x,y);mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>={before+2}',timeout=20000);touch('touchEnd');settle(mobile)
  done=actions();mobile.wait_for_timeout(600);assert actions()==done and grid('heading')==heading and grid('turns')==turns
  # A quick downward flick steps back once, facing unchanged; holding on does not repeat it.
  heading,before=grid('heading'),actions()
  t=time.time();touch('touchStart',195,640,t);touch('touchMove',195,700,t+.08);mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before}',timeout=15000)
  mobile.wait_for_timeout(1500);touch('touchEnd');settle(mobile)
  assert actions()==before+1 and grid('heading')==heading
  # Held press then slide down is a step back as well: nothing turns you round by accident.
  turns,before,clicks=grid('turns'),actions(),grid('holdClicks')
  t=time.time();touch('touchStart',195,640,t);mobile.wait_for_function(f'nagi.grid.holdClicks>{clicks}',timeout=15000);touch('touchMove',195,700,t+.7)
  mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before}',timeout=15000);mobile.wait_for_timeout(1500);touch('touchEnd');settle(mobile)
  assert grid('heading')==heading and grid('turns')==turns and actions()==before+1
  # Held press then slide up: strolls forward, facing unchanged.
  heading,before,clicks=grid('heading'),actions(),grid('holdClicks')
  t=time.time();touch('touchStart',195,700,t);mobile.wait_for_function(f'nagi.grid.holdClicks>{clicks}',timeout=15000);touch('touchMove',195,640,t+.7)
  mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before}',timeout=15000);touch('touchEnd');settle(mobile)
  assert actions()>before and grid('heading')==heading
  # A quick tap is judged on its own event times: it steps once and never looks, turns or strolls, even when a slow
  # software-rendered frame lets the wall-clock click sound before the release arrives (the click is only a cue).
  heading,turns,before=grid('heading'),grid('turns'),actions()
  t=time.time();touch('touchStart',195,700,t);touch('touchEnd',at=t+.06);acted(before)
  assert actions()==before+1 and grid('heading')==heading and grid('turns')==turns and abs(grid('look'))<.01
  # D023: on a touch screen the bottom bar reads < メニュー … map > with a step-back v in the middle; nothing overlaps,
  # all stay in the bottom fifth, the map is a little smaller, and the greeting sits high, clear of all of them.
  boxes={k:mobile.locator(k).bounding_box() for k in ['#side-left','#open-book','#step-back','#automap','#side-right']}
  assert all(boxes.values()),boxes
  xs=[boxes[k]['x'] for k in ['#side-left','#open-book','#step-back','#automap','#side-right']];assert xs==sorted(xs),boxes
  for k,b in boxes.items():assert b['y']>844*.8 and b['y']+b['height']<=844,(k,b)
  assert 120<=boxes['#automap']['width']<=136 and boxes['#automap']['x']+boxes['#automap']['width']>390*.6,boxes['#automap']
  assert boxes['#open-book']['x']<390*.4 and 'メニュー' in mobile.locator('#open-book').inner_text()
  overlaps=lambda a,b:min(a['x']+a['width'],b['x']+b['width'])-max(a['x'],b['x'])>0 and min(a['y']+a['height'],b['y']+b['height'])-max(a['y'],b['y'])>0
  names=list(boxes);assert not [(a,b) for i,a in enumerate(names) for b in names[i+1:] if overlaps(boxes[a],boxes[b])],boxes
  mobile.evaluate("document.querySelector('#greeting').setAttribute('aria-hidden','false')")
  words=mobile.locator('#greeting').bounding_box()
  assert words['y']+words['height']<844/2 and not any(overlaps(words,b) for b in boxes.values()),(words,boxes)
  mobile.evaluate("document.querySelector('#greeting').setAttribute('aria-hidden','true')")
  # D024: a small arrow-only compass sits at the top right, clear of the place name, and turns with the view.
  cbox=mobile.locator('#compass').bounding_box();assert cbox and cbox['width']<=36 and cbox['x']>390*.75 and cbox['y']<80,cbox
  assert not overlaps(cbox,mobile.locator('#place').bounding_box() or {'x':0,'y':0,'width':0,'height':0})
  before_compass,turns_before=grid('compass'),grid('turns')
  t=time.time();touch('touchStart',195,700,t);touch('touchMove',260,705,t+.08);touch('touchEnd',at=t+.12);mobile.wait_for_function(f'nagi.grid.turns>{turns_before}',timeout=15000);settle(mobile)
  assert abs(abs(grid('compass')-before_compass)-90)<1 or abs(abs(grid('compass')-before_compass)-270)<1,(before_compass,grid('compass'))
  # D025: the small map shows the whole district by default. D049: a tap unfolds the large one, a sheet from the lower edge;
  # no touch on it ever walks.
  assert grid('map')=='area'
  before,turns,at=actions(),grid('turns'),mobile.evaluate('nagi.position');chart=lambda:mobile.evaluate('nagi.grid.unfolded')
  mobile.locator('#automap').tap();mobile.wait_for_function('!!nagi.grid.unfolded',timeout=5000);mobile.wait_for_timeout(300)
  parts={k:mobile.locator(k).bounding_box() for k in ['#chart-sheet','#chart','#close-chart','#chart-farther','#chart-nearer','#chart-whole','#chart-here','.chart-small [data-map=area]','.chart-small [data-map=near]','.chart-small [data-map=none]','#fold-chart']};whole=parts['#chart-sheet']
  assert whole['x']>=0 and whole['x']+whole['width']<=390 and whole['y']>=0 and 844-24<=whole['y']+whole['height']<=844 and parts['#chart']['width']>=330 and parts['#chart']['height']>=400,parts
  for k,b in parts.items():assert b['x']>=whole['x'] and b['x']+b['width']<=whole['x']+whole['width']+.5 and b['y']>=whole['y'] and b['y']+b['height']<=whole['y']+whole['height']+.5 and b['width']>=44 and b['height']>=44,(k,b)
  # One finger draws the land along; two bring it nearer around the spot between them.
  def fingers(kind,spots):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':n+1} for n,(x,y) in enumerate(spots)]})
  c=parts['#chart'];cx,cy=c['x']+c['width']/2,c['y']+c['height']/2;mobile.evaluate('_gridQA.chart.look(0,-9,30)');view=chart()
  fingers('touchStart',[(cx,cy)]);fingers('touchMove',[(cx+30,cy+10)]);fingers('touchMove',[(cx+54,cy+36)]);fingers('touchEnd',[]);moved=chart()
  assert abs(view['x']-moved['x']-54/30)<.05 and abs(view['y']-moved['y']-36/30)<.05,(view,moved)
  spot=lambda v,px,py:(v['x']+(px-cx)/v['u'],v['y']+(py-cy)/v['u'])
  mobile.evaluate('_gridQA.chart.look(0,-9,25)');view=chart();fingers('touchStart',[(cx-20,cy-40)]);fingers('touchStart',[(cx-20,cy-40),(cx+80,cy-40)])
  for d in (4,8,12):fingers('touchMove',[(cx-20-d,cy-40),(cx+80+d,cy-40)])
  fingers('touchEnd',[]);moved=chart();assert abs(moved['u']/view['u']-1.24)<.02,(view,moved)
  a,b=spot(view,cx+30,cy-40),spot(moved,cx+30,cy-40);assert abs(a[0]-b[0])<.1 and abs(a[1]-b[1])<.1,(a,b)
  # The buttons: nearer, farther, the whole land, and back to where one stands.
  mobile.locator('#chart-whole').tap();mobile.wait_for_function('nagi.grid.unfolded.u===nagi.grid.unfolded.least');mobile.locator('#chart-nearer').tap();mobile.wait_for_function('nagi.grid.unfolded.u>nagi.grid.unfolded.least*1.3')
  mobile.locator('#chart-farther').tap();mobile.wait_for_function('nagi.grid.unfolded.u<nagi.grid.unfolded.least*1.05');mobile.locator('#chart-here').tap();mobile.wait_for_function('nagi.grid.unfolded.u>14')
  # It names where one has been and no other place, and hints at none of the hidden things.
  told=mobile.evaluate('_gridQA.told()');assert told['names'] and told['unknown']==[],told
  # Without the small map a step just as before; the sheet is reached from the travel book then.
  mobile.locator('.chart-small [data-map=none]').tap();mobile.locator('#fold-chart').tap();mobile.wait_for_function('!nagi.grid.unfolded&&!_gridQA.paused()&&!nagi.grid.automap');assert not mobile.locator('#automap').is_visible()
  mobile.locator('#open-book').tap();mobile.locator('#open-chart').tap();mobile.wait_for_function('!!nagi.grid.unfolded');assert not mobile.evaluate("document.querySelector('#travel-book').open")
  mobile.locator('.chart-small [data-map=area]').tap();mobile.locator('#close-chart').tap();mobile.wait_for_function('!_gridQA.paused()&&nagi.grid.automap');assert mobile.locator('#automap').is_visible()
  mobile.wait_for_timeout(500);assert (actions(),grid('turns'))==(before,turns) and mobile.evaluate('nagi.position')==at
  # A tap that just misses a small button is meant for it: beside メニュー the book opens, under v one steps back. Above the map
  # it is a step like any other.
  box=mobile.locator('#open-book').bounding_box();t=time.time();touch('touchStart',box['x']+20,box['y']-6,t);touch('touchEnd',at=t+.06);mobile.wait_for_function("document.querySelector('#travel-book').open",timeout=5000);assert actions()==before
  mobile.locator('#resume-journey').tap();mobile.wait_for_function('!_gridQA.paused()')
  box=mobile.locator('#automap').bounding_box();t=time.time();touch('touchStart',box['x']+40,box['y']-6,t);touch('touchEnd',at=t+.06);acted(before);assert actions()==before+1 and not mobile.evaluate('_gridQA.paused()')
  # The v button steps back one cell, facing unchanged.
  heading,turns,before=grid('heading'),grid('turns'),actions()
  press('#step-back',0);mobile.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before}',timeout=15000);settle(mobile)
  assert actions()==before+1 and grid('heading')==heading and grid('turns')==turns
  # Portrait lifts the horizon a little (a lens shift): the view still spans 68 degrees.
  mobile.wait_for_function('nagi.fov===68',timeout=10000)
  mobile.screenshot(path=str(root/'grid-mobile.png'))
 assert not errors,errors
 browser.close()
if part=='keys':print('default grid mode by keys: regional music and sky, grid layout, single and gliding steps, quarter turns, shore bumps and automap passed')
else:print('default grid mode by touch: turn flicks, hold click, view-only look with its limit, queued quick flicks, corner side-step buttons, stroll, bottom bar and automap passed')
