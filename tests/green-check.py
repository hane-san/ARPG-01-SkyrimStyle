"""The third island (D030): the bus both ways, walking, twelve regions, music, map, book, signs, leaves and roofs, direct entry, single file and a missed bus."""
import os,subprocess,sys,threading,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
# Three independent parts, each with its own server and browser, run side by side.
if len(sys.argv)<2:
 parts=[subprocess.Popen([sys.executable,__file__,part]) for part in ('ride','regions','phone')]
 sys.exit(max([half.wait() for half in parts],key=abs))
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
 eye:()=>walker.y,
 pixel(x,y){paint(0);const p=new Uint8Array(4);gl.readPixels(canvas.width*x|0,canvas.height*y|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return [...p];},
 async signs(){const at=n=>import(new URL('dist/'+n,location.origin+'/').href),[s,p,m]=await Promise.all(['green-scenery.js','bay-signs.js','green-map.js'].map(at)),built=s.buildGreenScenery(),out=p.paintBaySigns(built.signs,built.lightDirection,m.greenWorld.height,true);return [out.dropped,out.count];},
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
# The single file has everything in one script, so there the same access goes in just before that script ends.
def inject_single(route):
 response=route.fetch();text=response.text();cut=text.rindex('</script>');route.fulfill(response=response,body=text[:cut]+probe+text[cut:])
checks=[]
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
  def open_page(query='',size=(480,360),path='',mobile=False,block=False):
   context=browser.new_context(viewport={'width':size[0],'height':size[1]},has_touch=mobile,is_mobile=mobile);page=context.new_page();page._errors=[];page._asked=[]
   page.on('pageerror',lambda e:page._errors.append(str(e)));page.on('request',lambda r:page._asked.append(r.url))
   page.route('**/dist/island.js*',inject);page.route('**/dist/nagi-standalone.html*',inject_single)
   if block:page.route('**/dist/green.js*',lambda route:route.abort())
   page.goto(base+path+query,wait_until='load');page.wait_for_function("document.querySelector('#begin').disabled===false",timeout=60000);return page
  settled=lambda page,cond:page.wait_for_function(cond+'&&!nagi.grid.busy',timeout=30000)
  def painted(page,n=5):page.evaluate(f'_bayQA.frames({n})');page.wait_for_function('_bayQA.owed()===0',timeout=90000);assert page.evaluate('_bayQA.look().error')==0 and not page._errors,page._errors
  def sail(page,stage):page.wait_for_function(f"nagi.stage==='{stage}'&&!nagi.crossing",timeout=60000)

  if part=='ride':
   # 1. Nothing of the terrace is fetched until someone looks at the bus. It stands beside the bridge, five steps from the landing.
   page=open_page();page.locator('#begin').click();assert not [u for u in page._asked if '/green' in u or '/stage' in u],page._asked
   for n,key in enumerate('wwdds',1):page.keyboard.press(key);settled(page,f'nagi.grid.steps==={n}')
   page.keyboard.press('e');settled(page,'nagi.grid.heading===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[2,-1]
   page.wait_for_function("document.querySelector('#words').textContent.includes('なつかしい団地')",timeout=15000);painted(page)
   page.keyboard.press('w');page.wait_for_function("nagi.crossing==='green'",timeout=15000)
   overlay=page.evaluate("(()=>{const n=document.querySelector('#crossing');return [n.hidden,n.classList.contains('misty'),n.classList.contains('by-bus'),n.querySelector('b').textContent]})()");assert overlay==[False,True,True,'緑雨の台へ'],overlay
   page.keyboard.press('h');assert page.evaluate("document.querySelector('#travel-book').open")is False
   sail(page,'green');assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading,nagi.grid.steps]')==['terminus','lastStop',55,15,3,0]
   page.wait_for_function("document.querySelector('#place-jp').textContent==='バスの終点'",timeout=15000)
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>25 and view['vertices']>20000,view;checks.append(('arrival',view))
   page.wait_for_function("document.querySelector('#crossing').hidden",timeout=10000);painted(page)

   # 2. Walking and a word with the driver, who is not walked through.
   for n in range(1,3):page.keyboard.press('w');settled(page,f'nagi.grid.steps==={n}')
   page.evaluate('_bayQA.go(54,15,0)');page.wait_for_function("document.querySelector('#speaker').textContent==='終点の運転手'",timeout=15000)
   before=page.evaluate('nagi.grid.bumps');page.keyboard.press('w');settled(page,f'nagi.grid.bumps==={before+1}');assert page.evaluate('nagi.islanders')==14

   # 3. Map, book, and where the map comes from.
   label=page.evaluate("document.querySelector('#automap').getAttribute('aria-label')");assert '緑雨の台' in label,label
   page.keyboard.press('h');book=page.evaluate("[document.querySelector('#travel-book').open,document.querySelector('#book-description').textContent,document.querySelector('#take-bus').textContent,document.querySelector('#take-ferry').hidden,document.querySelector('#book-credit').hidden,document.querySelector('#green-credit').hidden]")
   assert book==[True,'バスの終点　／　曲「終点、相模の台」','古いバスで、凪の島へ帰る',True,True,False],book;page.keyboard.press('Escape')

   # 6. The bus home, and the first island is as it was, beside the stop.
   page.evaluate('_bayQA.go(55,15,1)');page.wait_for_function("document.querySelector('#words').textContent.includes('凪の島へ帰るバス')",timeout=15000);page.keyboard.press('w');sail(page,'island')
   assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading]')==['shore','shore',2,-1,0]
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['vertices']>50000,view
   page.keyboard.press('w');settled(page,'nagi.grid.j===-2');painted(page)
   # From one far island to the next by way of the first: the ferry still finds the bay, and the bus the terrace.
   page.keyboard.press('h');page.locator('#take-ferry').click();sail(page,'bay');page.keyboard.press('h');page.locator('#take-ferry').click();sail(page,'island')
   page.keyboard.press('h');page.locator('#take-bus').click();sail(page,'green');assert page.evaluate('nagi.grid.visited')>=3
   assert not page._errors,page._errors;page.context.close()

  elif part=='regions':
   page=open_page('?stage=green');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='green'
   dropped,count=page.evaluate('_bayQA.signs()');assert dropped==0 and count>0,(dropped,count)

   # 4. All twelve regions: their sky, their piece, a real picture and a quiet WebGL.
   spots={'terminus':(54,24,3),'wind':(44,8,1),'spring':(38,26,0),'market':(46,31,1),'summer':(45,43,1),'green':(37,46,0),'rain':(30,50,2),'field':(17,15,2),'winter':(57,63,2),'lawn':(7,19,1),'roofs':(42,48,1),'school':(34,67,3)}
   for name,(i,j,h) in spots.items():
    page.evaluate(f'_bayQA.go({i},{j},{h})');page.wait_for_function(f"nagi.region==='{name}'",timeout=20000)
    assert page.evaluate('nagi.musicTrack')==page.evaluate('_bayQA.track()'),name
    view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>18 and 5000<view['vertices']<1750000,(name,view);checks.append((name,view['vertices'],view['calls']))
   peaks=page.evaluate('_bayQA.peaks()');assert len(peaks)==12
   for name,(peak,rms,jump) in peaks.items():assert .03<peak<.95 and rms>.008 and jump<.35,(name,peak,rms,jump)

   # 5. Up the snail's shell, over the glass bridge, and down the long slide, on foot all the way.
   page.evaluate('_bayQA.go(39,52,0)');low=page.evaluate('_bayQA.eye()')
   def walk(cells):
    for i,j in cells:
     at=page.evaluate('[nagi.grid.i,nagi.grid.j,nagi.grid.heading]');want=[(0,-1),(1,0),(0,1),(-1,0)].index((i-at[0],j-at[1]))
     turns=(want-at[2])%4
     if turns:page.keyboard.press({1:'e',2:'x',3:'q'}[turns]);settled(page,f'nagi.grid.heading==={want}')
     page.keyboard.press('w');settled(page,f'nagi.grid.i==={i}&&nagi.grid.j==={j}')
   walk([(39,51),(39,50),(38,50),(38,49),(38,48),(39,48),(40,48),(40,49),(41,49)]);high=page.evaluate('_bayQA.eye()');assert high-low>13,(low,high);painted(page)
   assert not page._errors,page._errors;page.context.close()

  else:
   # 7. A phone: straight to the terrace, by flicks, over the lily leaves, nothing over the edge.
   page=open_page('?stage=green',(390,844),mobile=True);page.locator('#begin').tap();assert page.evaluate('nagi.stage')=='green'
   page.wait_for_function("document.querySelector('#place-jp').textContent==='バスの終点'",timeout=15000)
   page.locator('#open-book').tap();page.wait_for_timeout(600)
   fits=page.evaluate("(()=>{const n=document.querySelector('#travel-book');return [n.open,n.scrollHeight,n.clientHeight];})()");assert fits[0] and fits[1]<=fits[2]+1,fits
   page.locator('#close-book').tap();page.wait_for_timeout(500)
   client=page.context.new_cdp_session(page)
   def flick(dx,dy):
    t=time.time()
    for kind,x,y,at in (('touchStart',195,620,0),('touchMove',195+dx,620+dy,.08),('touchEnd',0,0,.12)):client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y,'id':1}],'timestamp':t+at})
   flick(0,-70);settled(page,'nagi.grid.steps===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[54,15]
   flick(70,0);settled(page,'nagi.grid.turns===1');flick(-70,0);settled(page,'nagi.grid.turns===2');assert page.evaluate('nagi.grid.heading')==3
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight")
   page.evaluate('_bayQA.go(26,51,1)');page.wait_for_function("nagi.region==='rain'",timeout=15000);steps=page.evaluate('nagi.grid.steps')
   for n in range(1,4):flick(0,-70);settled(page,f'nagi.grid.steps==={steps+n}')
   assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[29,51];painted(page)
   # The walker stands on a leaf, not in the water: what lies under the feet is leaf green, wherever the tiles meet.
   under=page.evaluate('_bayQA.pixel(.12,.10)');assert under[1]>under[0]*1.1 and under[1]>under[2]*1.3,under
   assert not page._errors,page._errors;page.context.close()

   # 8. The single file carries both far islands; free walking ignores the bus; a bus that cannot come leaves you on the island.
   page=open_page('?stage=green',path='dist/nagi-standalone.html');page.locator('#begin').click();assert page.evaluate('[nagi.stage,nagi.region]')==['green','terminus']
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>25 and view['vertices']>20000,view;painted(page)
   page.keyboard.press('h');page.locator('#take-bus').click();sail(page,'island');page.keyboard.press('h');page.locator('#take-ferry').click();sail(page,'bay')
   assert not [u for u in page._asked if '/green' in u or '/bay' in u or '/stage' in u];assert not page._errors,page._errors;page.context.close()
   page=open_page('?grid=0&stage=green');page.locator('#begin').click();assert page.evaluate("[nagi.stage,document.querySelector('#take-bus').hidden]")==['island',True];page.context.close()
   # Both rides fit the first island's book on a phone, down to the button that closes it (D026).
   page=open_page(size=(390,844),mobile=True);page.locator('#begin').tap();page.locator('#open-book').tap();page.wait_for_timeout(500)
   fits=page.evaluate("(()=>{const n=document.querySelector('#travel-book'),r=id=>document.querySelector(id).getBoundingClientRect();return [n.open,n.scrollHeight,n.clientHeight,r('#take-ferry').top===r('#take-bus').top];})()");assert fits[0] and fits[1]<=fits[2]+1 and fits[3],fits;page.context.close()
   page=open_page(block=True);page.locator('#begin').click();page.keyboard.press('h');page.locator('#take-bus').click();page.wait_for_function("nagi.crossing",timeout=10000);page.wait_for_function("!nagi.crossing",timeout=30000)
   page.wait_for_function("document.querySelector('#speaker').textContent.includes('バスが来ない')",timeout=10000);assert page.evaluate('[nagi.stage,nagi.musicTrack]')==['island','shore']
   page.unroute('**/dist/green.js*');page.keyboard.press('w');settled(page,'nagi.grid.steps===1');assert not page._errors,page._errors
   page.context.close()
  browser.close()
finally:server.shutdown()
if part=='ride':print('third island: the bus both ways, a word with the driver, map, book and the way on to the bay passed',checks)
elif part=='regions':print('third island: signs, 12 regions with their music, the leaves and the roofs on foot passed',{k:round(v[0],2) for k,v in peaks.items()},checks)
else:print('third island on a phone: direct entry, flicks, the lily leaves, the single file, free mode and a missed bus passed')
