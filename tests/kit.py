"""What the browser checks share: a quiet server, a browser that draws in software, sparing pictures, checks side by side,
and everything a far island's check needs. Test access goes into intercepted local responses only, never into the game."""
import atexit,collections,functools,os,subprocess,sys,threading,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
# What the checks of hidden places ask of the page (D046, D047): sounds sung and still ringing, what answers, and where
# everything that moves within thirty metres is drawn at this moment.
ANSWERS="""Object.assign(_farQA,{
 sung:()=>voices?.sung||0,quiet:()=>voices.sounding===0,answers:()=>[stage.answers.who.reduced,stage.answers.things.filter(t=>!t.light).every(t=>t.a===0),stage.answers.things.some(t=>t.light&&t.a>0),stage.answers.trail.length],
 near(){const out=[];for(const m of stage.renderer.movers)if(Math.hypot(m.x-player.x,m.z-player.z)<30)m.place(reduced?0:time,(o,q=[])=>out.push([...o,...q].map(n=>n.toFixed(3)).join()));return out.join(';');}
});
"""
# The parts of each far island's check. They need nothing from one another, so each has its own server and browser.
FAR={'dawn':('threads','phone','ride','regions','secrets'),'green':('phone','regions','ride','secrets'),'bay':('voyage','phone','secrets')}
# What tests/browser-check.py runs beside its own part, the longest first.
ENTRY=[('upright',['upright-check.py']),*[(f'{name} {part}',[f'{name}-check.py',part]) for name,parts in FAR.items() for part in parts],('tune',['tune-check.py']),('rename',['rename-check.py'])]

class Quiet(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
 def log_message(self,*args):pass
def serve():
 """The repository on a free port, until the check ends."""
 server=ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=server.serve_forever,daemon=True).start();atexit.register(server.server_close);atexit.register(server.shutdown)
 return f'http://127.0.0.1:{server.server_port}/'
def launch(pw,*more):
 """Without a graphics card WebGL is drawn by SwiftShader. --use-angle=swiftshader is left out on purpose: the game is drawn by
 the same renderer without it, but with it the whole page goes through that renderer too, on every frame (docs/QA.md)."""
 return pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader',*more])
# How long a click or a wait may take on a machine that is busy with three other browsers. It says when to give up, not how
# fast the game has to be: what a check expects of the game's own times is written where it is checked.
PATIENCE=60000
def add_code(page,code):
 """Test access and sparing painters go into this page's responses only: after the game's script, and in the single file, where
 everything is one script, just before that script ends."""
 page.set_default_timeout(PATIENCE)
 def after(route):response=route.fetch();route.fulfill(response=response,body=response.text()+code)
 def inside(route):response=route.fetch();text=response.text();cut=text.rindex('</script>');route.fulfill(response=response,body=text[:cut]+code+text[cut:])
 page.route('**/dist/island.js*',after);page.route('**/dist/nagi-standalone.html*',inside)

def side_by_side(jobs,at_once=None):
 """Runs (name, [script, arguments]) as processes of their own, never more at once than there are processors, and says how
 long each took. Every job runs to its end; the answer is the worst exit code."""
 at_once=at_once or max(2,min(4,os.cpu_count() or 2));waiting=list(jobs);running=[];worst=0
 while waiting or running:
  while waiting and len(running)<at_once:
   name,(script,*rest)=waiting.pop(0);running.append((name,time.monotonic(),subprocess.Popen([sys.executable,str(root/'tests'/script),*rest])))
  time.sleep(.1)
  for job in [j for j in running if j[2].poll() is not None]:
   running.remove(job);name,since,process=job;worst=max(worst,abs(process.returncode));print(f'   {name}: {"passed" if process.returncode==0 else "FAILED"} in {time.monotonic()-since:.0f} s',flush=True)
 return worst

# A software renderer can need seconds for one picture, and the game's clock moves at most 1/15 s per picture, so waiting
# times would measure the machine rather than the game. SPARING lets the simulation, the interface and the sound run on
# every frame and really paints one picture every second and a half: enough to notice one that breaks on the way. A window
# with a new shape is painted at once. _sparing.now() asks for the next frame, and _sparing.rest=0 for every one from now on.
# A slow machine can need longer than that for one picture. Orders for the next one then piled up behind it, and a press of a
# button waited for all of them. So it reads one pixel back, which waits until the picture is really there, and rests four
# times as long as the picture took (ten seconds at most).
SPARING="""
const paintNow=render;let paintAgain=0;window._sparing={rest:1500,now(){paintAgain=0;}};addEventListener('resize',_sparing.now);
render=dt=>{
 if(!_sparing.rest)return paintNow(dt);if(performance.now()<paintAgain)return;
 const since=performance.now();paintNow(dt);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 const done=performance.now();paintAgain=done+Math.max(_sparing.rest,Math.min(10000,4*(done-since)));
};
"""
# ONCE paints one picture for every shape of the window and every island, for a check of what lies over the picture. The
# browser reports a turned phone with its next frame, so a check that turns it must not keep the painter busy (D034).
ONCE="""
const paintNow=render;let due=true,drawn=null;addEventListener('resize',()=>{due=true;});
render=dt=>{if(!due&&drawn===stage)return;due=false;drawn=stage;paintNow(dt);};
"""
# ASKED goes further and paints only what the check asks for: frames(n) lets the game's own loop paint the next n, and
# look() paints one more and reads it back.
ASKED="""
const paint=render;let owed=0;
render=dt=>{if(owed>0){owed--;paint(dt);}};
window.paused_=()=>paused;
window._farQA={
 told(){
  const names=chartSubject().names,sheet=document.querySelector('#chart'),d=sheet.getContext('2d').getImageData(0,0,sheet.width,sheet.height).data,seen=new Set();for(let k=0;k<d.length;k+=4*37)seen.add(d[k]>>3<<10|d[k+1]>>3<<5|d[k+2]>>3);
  return {places:names.filter(n=>n.kind!=='ride').map(n=>n.text),rides:names.filter(n=>n.kind==='ride').map(n=>n.text),colours:seen.size};
 },
 frames(n){owed=n;},owed:()=>owed,
 islanders:()=>npcs.length,track:()=>stage.region.track,eye:()=>walker.y,
 // Where only the way matters and not the pace, the walk may take its shortest times (the pace has its own tests).
 hurry(){readFeel('walk.glide:0.18,turn.quarter:0.3,turn.about:0.4');},
 // The eyes go along at once, as on arrival: a look() straight after must not show the place just left.
 go(i,j,h){walker.action=null;walker.i=i;walker.j=j;[walker.x,walker.z]=walker.center(i,j);walker.y=walker.eyeHeight(walker.x,walker.z);walker.heading=h;walker.yaw=-h*Math.PI/2;Object.assign(player,{x:walker.x,y:walker.y,z:walker.z,yaw:walker.yaw});resetCameraHistory();},
 // What is on the screen: how many different colours a grid of pixels has, and whether WebGL is content.
 look(){paint(0);const w=canvas.width,h=canvas.height,p=new Uint8Array(4),seen=new Set();for(let a=1;a<12;a++)for(let b=1;b<12;b++){gl.readPixels(w*a/12|0,h*b/12|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);seen.add((p[0]>>3)+','+(p[1]>>3)+','+(p[2]>>3));}return {colours:seen.size,error:gl.getError(),vertices:drawnVertices,calls:drawCalls};},
 pixel(x,y){paint(0);const p=new Uint8Array(4);gl.readPixels(canvas.width*x|0,canvas.height*y|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return [...p];},
 async peaks(){
  const out={};
  for(const id of Object.keys(stage.tracks)){
   const ctx=new OfflineAudioContext(1,22050*14,22050),quiet=ctx.createGain();quiet.connect(ctx.destination);const m=new RegionMusic(ctx,quiet);m.add(stage.tracks);m.play(id);m.schedule(m.playing,13);
   const d=(await ctx.startRendering()).getChannelData(0);let peak=0,sum=0,jump=0;for(let k=0;k<d.length;k++){const v=Math.abs(d[k]);if(v>peak)peak=v;sum+=v*v;if(k&&Math.abs(d[k]-d[k-1])>jump)jump=Math.abs(d[k]-d[k-1]);}
   out[id]=[peak,Math.sqrt(sum/d.length),jump];
  }
  return out;
 }
};
"""
HEADINGS=[(0,-1),(1,0),(0,1),(-1,0)]

class FarIsland:
 """with FarIsland('dawn',extra) as far: ... far.part names the part that is running. `extra` is more test access."""
 def __init__(self,name,extra=''):
  if len(sys.argv)<2:sys.exit(side_by_side([(f'{name} {part}',[f'{name}-check.py',part]) for part in FAR[name]]))
  self.name=name;self.part=sys.argv[1];assert self.part in FAR[name],self.part;self.probe=ASKED+extra;self.pictures=[];self.spent=collections.Counter();self.inside=False
  for tool in ('open_page','settled','painted','sail','look','words','walk','music'):setattr(self,tool,self.timed(tool,getattr(self,tool)))
 # Each part says at the end which of its tools took the time, so the next slow check is easy to find.
 def timed(self,name,tool):
  @functools.wraps(tool)
  def run(*args,**kwargs):
   if self.inside:return tool(*args,**kwargs)
   self.inside=True;since=time.monotonic()
   try:return tool(*args,**kwargs)
   finally:self.inside=False;self.spent[name]+=time.monotonic()-since
  return run
 def __enter__(self):
  self.since=time.monotonic();self.base=serve();self.playwright=sync_playwright();self.browser=launch(self.playwright.__enter__(),'--autoplay-policy=no-user-gesture-required');return self
 def __exit__(self,kind,error,trace):
  try:self.browser.close()
  finally:self.playwright.__exit__(kind,error,trace)
  print(f'   {self.name} {self.part}: '+', '.join(f'{name} {s:.0f} s' for name,s in self.spent.most_common(4))+f' of {time.monotonic()-self.since:.0f} s',flush=True);return False
 def open_page(self,query='',size=(330,440),path='',mobile=False,block=False,reduced=False):
  context=self.browser.new_context(viewport={'width':size[0],'height':size[1]},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce' if reduced else 'no-preference');page=context.new_page();page._errors=[];page._asked=[]
  page.on('pageerror',lambda e:page._errors.append(str(e)));page.on('request',lambda r:page._asked.append(r.url))
  add_code(page,self.probe)
  if block:page.route(f'**/dist/{self.name}.js*',lambda route:route.abort())
  page.goto(self.base+path+query,wait_until='load');page.wait_for_function("document.querySelector('#begin').disabled===false",timeout=60000);return page
 def settled(self,page,condition):page.wait_for_function(condition+'&&!nagi.grid.busy',timeout=30000)
 def painted(self,page,n=5):page.evaluate(f'_farQA.frames({n})');page.wait_for_function('_farQA.owed()===0',timeout=90000);assert page.evaluate('_farQA.look().error')==0 and not page._errors,page._errors
 def sail(self,page,stage):page.wait_for_function(f"nagi.stage==='{stage}'&&!nagi.crossing",timeout=60000)
 def words(self,page,text,where='#words',timeout=20000):page.wait_for_function('([where,text])=>document.querySelector(where).textContent.includes(text)',arg=[where,text],timeout=timeout)
 # One real picture: many colours, a quiet WebGL, and neither empty nor too heavy.
 def look(self,page,colours=25,least=20000,most=1750000,name=None):
  view=page.evaluate('_farQA.look()');assert view['error']==0 and view['colours']>colours and least<view['vertices']<most,(name,view)
  if name:self.pictures.append((name,view['vertices'],view['calls']))
  return view
 # On foot, one key press for every turn and step, over cells that must be open.
 def walk(self,page,cells):
  for i,j in cells:
   at=page.evaluate('[nagi.grid.i,nagi.grid.j,nagi.grid.heading]')
   if at[:2]==[i,j]:continue
   want=HEADINGS.index((i-at[0],j-at[1]));turns=(want-at[2])%4
   if turns:page.keyboard.press({1:'e',2:'x',3:'q'}[turns]);self.settled(page,f'nagi.grid.heading==={want}')
   page.keyboard.press('w');self.settled(page,f'nagi.grid.i==={i}&&nagi.grid.j==={j}')
 # The unfolded map (D049): the island's own ground in many colours, the names of the regions one has walked in and of no other,
 # a word at every landing, and the whole of it at one press. It folds away on the same key and nobody has moved.
 def unfold(self,page,places,rides):
  was=page.evaluate('nagi.position');page.keyboard.press('m');page.wait_for_function('!!nagi.grid.unfolded',timeout=10000);told=page.evaluate('_farQA.told()')
  assert sorted(told['places'])==sorted(places) and sorted(told['rides'])==sorted(rides) and told['colours']>8,told
  page.locator('#chart-whole').click();page.wait_for_function('nagi.grid.unfolded.u===nagi.grid.unfolded.least');whole=page.evaluate('_farQA.told()');assert whole['colours']>8,whole
  page.keyboard.press('m');page.wait_for_function('!nagi.grid.unfolded&&!paused_()');assert page.evaluate('nagi.position')==was
 # Every region: its sky, its piece, a real picture and a quiet WebGL.
 def regions(self,page,spots):
  for name,(i,j,h) in spots.items():
   page.evaluate(f'_farQA.go({i},{j},{h})');page.wait_for_function(f"nagi.region==='{name}'",timeout=20000)
   assert page.evaluate('nagi.musicTrack')==page.evaluate('_farQA.track()'),name
   self.look(page,18,5000,name=name)
 def music(self,page,count):
  peaks=page.evaluate('_farQA.peaks()');assert len(peaks)==count
  for name,(peak,rms,jump) in peaks.items():assert .03<peak<.95 and rms>.008 and jump<.35,(name,peak,rms,jump)
  return {k:round(v[0],2) for k,v in peaks.items()}
 # Explicit event times stand for the finger's real timing, whatever the software renderer is doing.
 def finger(self,page):
  client=page.context.new_cdp_session(page)
  def flick(dx,dy):
   t=time.time()
   for kind,x,y,at in (('touchStart',195,620,0),('touchMove',195+dx,620+dy,.08),('touchEnd',0,0,.12)):client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y,'id':1}],'timestamp':t+at})
  return client,flick
