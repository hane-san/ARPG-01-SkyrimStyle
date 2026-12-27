"""The second island (D029): ferry both ways, walking, regions, music, map, book, direct entry, single file and a failed crossing."""
import os,subprocess,sys,threading,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
# Two independent halves, each with its own server and browser, run side by side.
if len(sys.argv)<2:
 halves=[subprocess.Popen([sys.executable,__file__,part]) for part in ('voyage','phone')]
 sys.exit(max([half.wait() for half in halves],key=abs))
part=sys.argv[1]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
# Test-only access is appended to the local response, never shipped in the game.
# A software renderer can need seconds for one picture, and the game's clock moves at most 1/15 s per picture, so waiting
# times would measure the machine rather than the game. While the check walks, the simulation, the interface and the sound
# run on every frame but only the pictures it asks for are painted: frames(n) lets the game's own loop paint the next n,
# and look() paints one more and reads it back.
probe="""
const paint=render;let owed=0;
render=dt=>{if(owed>0){owed--;paint(dt);}};
window._bayQA={
 frames(n){owed=n;},owed:()=>owed,
 islanders:()=>npcs.length,track:()=>stage.region.track,
 // The eyes go along at once, as on arrival: a look() straight after must not show the place just left.
 go(i,j,h){walker.action=null;walker.i=i;walker.j=j;[walker.x,walker.z]=walker.center(i,j);walker.y=walker.eyeHeight(walker.x,walker.z);walker.heading=h;walker.yaw=-h*Math.PI/2;Object.assign(player,{x:walker.x,y:walker.y,z:walker.z,yaw:walker.yaw});resetCameraHistory();},
 // What is on the screen: how many different colours a grid of pixels has, and whether WebGL is content.
 look(){paint(0);const w=canvas.width,h=canvas.height,p=new Uint8Array(4),seen=new Set();for(let a=1;a<12;a++)for(let b=1;b<12;b++){gl.readPixels(w*a/12|0,h*b/12|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);seen.add((p[0]>>3)+','+(p[1]>>3)+','+(p[2]>>3));}return {colours:seen.size,error:gl.getError(),vertices:drawnVertices,calls:drawCalls};},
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
def inject(route):
 response=route.fetch();route.fulfill(response=response,body=response.text()+probe)
checks=[]
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
  def open_page(query='',size=(480,360),path='',mobile=False,block=False):
   context=browser.new_context(viewport={'width':size[0],'height':size[1]},has_touch=mobile,is_mobile=mobile);page=context.new_page();page._errors=[];page._asked=[]
   page.on('pageerror',lambda e:page._errors.append(str(e)));page.on('request',lambda r:page._asked.append(r.url))
   page.route('**/dist/island.js*',inject)
   if block:page.route('**/dist/bay.js*',lambda route:route.abort())
   page.goto(base+path+query,wait_until='load');page.wait_for_function("document.querySelector('#begin').disabled===false",timeout=60000);return page
  settled=lambda page,cond:page.wait_for_function(cond+'&&!nagi.grid.busy',timeout=30000)
  def painted(page,n=5):page.evaluate(f'_bayQA.frames({n})');page.wait_for_function('_bayQA.owed()===0',timeout=90000);assert page.evaluate('_bayQA.look().error')==0 and not page._errors,page._errors
  def sail(page,stage):page.wait_for_function(f"nagi.stage==='{stage}'&&!nagi.crossing",timeout=60000)

  if part=='voyage':
   # 1. The first island neither fetches nor builds any of it until someone looks at the boat.
   page=open_page();page.locator('#begin').click();assert not [u for u in page._asked if '/bay' in u],page._asked
   assert page.evaluate('[nagi.stage,nagi.islanders,nagi.region]')==['island',page.evaluate('_bayQA.islanders()'),'shore']
   page.keyboard.press('x');settled(page,'nagi.grid.heading===2');page.wait_for_function("document.querySelector('#words').textContent.includes('もう一歩')",timeout=15000)
   painted(page)
   page.keyboard.press('w');page.wait_for_function("nagi.crossing==='bay'",timeout=15000)
   overlay=page.evaluate("(()=>{const n=document.querySelector('#crossing');return [n.hidden,n.classList.contains('misty'),n.querySelector('b').textContent]})()");assert overlay==[False,True,'夕凪の湾へ'],overlay
   # Nothing can be pressed on the water.
   page.keyboard.press('w');page.keyboard.press('h');assert page.evaluate("document.querySelector('#travel-book').open")is False
   sail(page,'bay');assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading,nagi.grid.steps]')==['bay-point','bayPoint',51,39,3,0]
   page.wait_for_function("document.querySelector('#place-jp').textContent==='夕凪の突端'",timeout=15000)
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>25 and view['vertices']>20000,view;checks.append(('arrival',view))
   page.wait_for_function("document.querySelector('#crossing').hidden",timeout=10000)
   painted(page)

   # 2. The same feet: turn, step, bump, and a talk with the ferryman.
   before=page.evaluate('nagi.grid.bumps');page.keyboard.press('w');settled(page,f'nagi.grid.bumps==={before+1}');assert page.evaluate('nagi.stage')=='bay'
   page.keyboard.press('x');settled(page,'nagi.grid.heading===1')
   for n in range(1,4):page.keyboard.press('w');settled(page,f'nagi.grid.steps==={n}')
   page.keyboard.press('d');settled(page,'nagi.grid.j===40')
   page.wait_for_function("document.querySelector('#speaker').textContent==='渡し守'",timeout=15000);assert page.evaluate('nagi.islanders')==12

   # 3. Map and book.
   label=page.evaluate("document.querySelector('#automap').getAttribute('aria-label')");assert '夕凪の湾' in label,label
   page.keyboard.press('n');page.wait_for_function("document.querySelector('#automap').getAttribute('aria-label').includes('近く')&&!document.querySelector('#automap').getAttribute('aria-label').includes('夕凪')",timeout=5000);page.keyboard.press('n')
   page.keyboard.press('h');book=page.evaluate("[document.querySelector('#travel-book').open,document.querySelector('#book-description').textContent,document.querySelector('#take-ferry').textContent,document.querySelector('#book-credit').hidden]")
   assert book==[True,'夕凪の突端　／　曲「夕凪の桟橋」','渡し舟で、凪の島へ帰る',False],book;page.keyboard.press('Escape')

   # 4. All thirteen districts: their sky, their piece, a real picture and a quiet WebGL.
   spots={'bay-bridge':(24,30,0),'bay-battery':(31,49,1),'bay-loop':(20,12,0),'bay-market':(66,38,0),'bay-dock':(88,39,1),'bay-arcade':(80,60,1),'bay-flats':(66,59,2),'bay-pyramid':(70,80,2),'bay-cosmos':(62,75,1),'bay-wheel':(40,79,3),'bay-cape':(12,78,3),'bay-beach':(33,60,0),'bay-point':(53,39,3)}
   for name,(i,j,h) in spots.items():
    page.evaluate(f'_bayQA.go({i},{j},{h})');page.wait_for_function(f"nagi.region==='{name}'",timeout=20000)
    assert page.evaluate('nagi.musicTrack')==page.evaluate('_bayQA.track()'),name
    view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>18 and 5000<view['vertices']<1750000,(name,view);checks.append((name,view['vertices'],view['calls']))
   peaks=page.evaluate('_bayQA.peaks()')
   for name,(peak,rms,jump) in peaks.items():assert .03<peak<.95 and rms>.008 and jump<.35,(name,peak,rms,jump)

   # 5. The ferry home, and the first island is as it was.
   page.evaluate('_bayQA.go(51,39,2)');page.wait_for_function("document.querySelector('#words').textContent.includes('凪の島へ帰る')",timeout=15000);page.keyboard.press('w');sail(page,'island')
   assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading]')==['shore','shore',0,0,0]
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['vertices']>50000,view
   page.keyboard.press('w');settled(page,'nagi.grid.j===-1');painted(page)
   page.keyboard.press('h');page.locator('#take-ferry').click();sail(page,'bay');assert page.evaluate('nagi.grid.visited')>4
   assert not page._errors,page._errors;page.context.close()

  else:
   # 6. A phone: straight to the bay, walking by flicks, the far landing's boat back to the pier, nothing over the edge.
   page=open_page('?stage=bay',(390,844),mobile=True);page.locator('#begin').tap();assert page.evaluate('nagi.stage')=='bay'
   page.wait_for_function("document.querySelector('#place-jp').textContent==='夕凪の突端'",timeout=15000)
   # The travel book fits the screen without scrolling, down to the button that closes it (D026).
   page.locator('#open-book').tap();page.wait_for_timeout(600)
   fits=page.evaluate("(()=>{const n=document.querySelector('#travel-book');return [n.open,n.scrollHeight,n.clientHeight];})()");assert fits[0] and fits[1]<=fits[2]+1,fits
   page.keyboard.press('Escape');page.wait_for_timeout(500)
   client=page.context.new_cdp_session(page)
   # Explicit event times stand for the finger's real timing, whatever the software renderer is doing.
   def flick(dx,dy):
    t=time.time()
    for kind,x,y,at in (('touchStart',195,620,0),('touchMove',195+dx,620+dy,.08),('touchEnd',0,0,.12)):client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y,'id':1}],'timestamp':t+at})
   flick(70,0);settled(page,'nagi.grid.turns===1');heading=page.evaluate('nagi.grid.heading');assert heading in(0,2),heading
   flick(70 if heading==0 else -70,0);settled(page,'nagi.grid.turns===2');assert page.evaluate('nagi.grid.heading')==1
   flick(0,-70);settled(page,'nagi.grid.steps===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[52,39]
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight")
   page.locator('#open-book').tap();page.wait_for_timeout(300)
   page.locator('#resume-journey').scroll_into_view_if_needed();assert page.locator('#resume-journey').is_visible();page.locator('#close-book').tap()
   # Held on, the flick walks three cells and then runs; letting go eases out on the cell being entered.
   page.evaluate('_bayQA.go(24,41,0)');page.wait_for_timeout(200);start=page.evaluate('nagi.grid.steps');t=time.time()
   client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':195,'y':620,'id':1}],'timestamp':t});client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':195,'y':550,'id':1}],'timestamp':t+.08})
   page.wait_for_function(f'nagi.grid.steps>={start+6}&&nagi.actualSpeed>17',timeout=30000);client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   page.wait_for_function('!nagi.grid.busy',timeout=15000);stopped=page.evaluate('nagi.grid.steps');page.wait_for_timeout(700);assert page.evaluate('nagi.grid.steps')==stopped and page.evaluate('nagi.grid.heading')==0
   painted(page)
   page.evaluate('_bayQA.go(21,21,3)');page.wait_for_function("document.querySelector('#words').textContent.includes('ひとまわり')",timeout=15000);flick(0,-70)
   page.wait_for_function("nagi.crossing==='point'",timeout=15000);sail(page,'bay');page.wait_for_function('nagi.grid.i===51&&nagi.grid.j===39',timeout=30000)
   assert not page._errors,page._errors;page.context.close()

   # 7. The single file carries the bay too; free walking ignores it; a boat that cannot come leaves you on the island.
   page=open_page('?stage=bay',path='dist/nagi-standalone.html');page.locator('#begin').click();assert page.evaluate('[nagi.stage,nagi.region]')==['bay','bay-point'];assert not [u for u in page._asked if '/bay' in u];assert not page._errors,page._errors;page.context.close()
   page=open_page('?grid=0&stage=bay');page.locator('#begin').click();assert page.evaluate("[nagi.stage,document.querySelector('#take-ferry').hidden]")==['island',True];page.context.close()
   page=open_page(block=True);page.locator('#begin').click();page.keyboard.press('h');page.locator('#take-ferry').click();page.wait_for_function("nagi.crossing",timeout=10000);page.wait_for_function("!nagi.crossing",timeout=30000)
   page.wait_for_function("document.querySelector('#speaker').textContent.includes('舟が出ない')",timeout=10000);assert page.evaluate('[nagi.stage,nagi.musicTrack]')==['island','shore']
   page.unroute('**/dist/bay.js*');page.keyboard.press('w');settled(page,'nagi.grid.steps===1');assert not page._errors,page._errors
   page.context.close()
  browser.close()
finally:server.shutdown()
if part=='voyage':print('second island: ferry both ways, 13 districts, music, map and book passed',{k:round(v[0],2) for k,v in peaks.items()},checks)
else:print('second island on a phone: direct entry, flicks and running, the far boat, the single file, free mode and a missing boat passed')
