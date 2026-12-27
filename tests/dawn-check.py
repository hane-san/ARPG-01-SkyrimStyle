"""The fourth island (D031): the plank boat both ways, the first threads on foot, knots that say what they wait for, thirteen regions, music, map, book, the birth of an island, direct entry, single file and a day without wind."""
import os,subprocess,sys,threading,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
# Four independent parts, each with its own server and browser, run side by side.
if len(sys.argv)<2:
 parts=[subprocess.Popen([sys.executable,__file__,part]) for part in ('ride','threads','regions','phone')]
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
 eye:()=>walker.y,held:()=>stage.progress?.threads.filter(t=>t.held).map(t=>t.id)||[],next:()=>stage.progress,
 said:()=>[document.querySelector('#speaker').textContent,document.querySelector('#words').textContent],
 pixel(x,y){paint(0);const p=new Uint8Array(4);gl.readPixels(canvas.width*x|0,canvas.height*y|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return [...p];},
 async signs(){const at=n=>import(new URL('dist/'+n,location.origin+'/').href),[s,p,m]=await Promise.all(['dawn-scenery.js','bay-signs.js','dawn-map.js'].map(at)),built=s.buildDawnScenery({amount:()=>1,next:()=>null}),out=p.paintBaySigns(built.signs,built.lightDirection,m.dawnWorld.height,true);return [out.dropped,out.count];},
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
   if block:page.route('**/dist/dawn.js*',lambda route:route.abort())
   page.goto(base+path+query,wait_until='load');page.wait_for_function("document.querySelector('#begin').disabled===false",timeout=60000);return page
  settled=lambda page,cond:page.wait_for_function(cond+'&&!nagi.grid.busy',timeout=30000)
  def painted(page,n=5):page.evaluate(f'_bayQA.frames({n})');page.wait_for_function('_bayQA.owed()===0',timeout=90000);assert page.evaluate('_bayQA.look().error')==0 and not page._errors,page._errors
  def sail(page,stage):page.wait_for_function(f"nagi.stage==='{stage}'&&!nagi.crossing",timeout=60000)

  sail_words=lambda page,text:page.wait_for_function(f"document.querySelector('#words').textContent.includes('{text}')",timeout=20000)
  # On foot, one key press for every turn and step, over cells that must be open.
  def walk(page,cells):
   for i,j in cells:
    at=page.evaluate('[nagi.grid.i,nagi.grid.j,nagi.grid.heading]')
    if at[:2]==[i,j]:continue
    want=[(0,-1),(1,0),(0,1),(-1,0)].index((i-at[0],j-at[1]));turns=(want-at[2])%4
    if turns:page.keyboard.press({1:'e',2:'x',3:'q'}[turns]);settled(page,f'nagi.grid.heading==={want}')
    page.keyboard.press('w');settled(page,f'nagi.grid.i==={i}&&nagi.grid.j==={j}')
  trail=lambda page,goal:page.evaluate("async goal=>(await import(new URL('dist/dawn-map.js?reload='+nagiBoot,location.origin+'/').href)).dawnTrail(goal)",goal)

  if part=='ride':
   # 1. Nothing of the island is fetched until someone looks at the boat. It is moored two steps from the landing.
   page=open_page();page.locator('#begin').click();assert not [u for u in page._asked if '/dawn' in u or '/stage' in u],page._asked
   page.keyboard.press('d');settled(page,'nagi.grid.steps===1');page.keyboard.press('e');settled(page,'nagi.grid.heading===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[1,0]
   sail_words(page,'神さまの島まで');painted(page)
   page.keyboard.press('w');page.wait_for_function("nagi.crossing==='dawn'",timeout=15000)
   overlay=page.evaluate("(()=>{const n=document.querySelector('#crossing');return [n.hidden,n.classList.contains('misty'),n.classList.contains('by-sail'),n.classList.contains('by-bus'),n.querySelector('b').textContent]})()");assert overlay==[False,True,True,False,'明けもどろの島へ'],overlay
   sail(page,'dawn');assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading,nagi.grid.steps]')==['lagoon','noon',32,60,0,0]
   page.wait_for_function("document.querySelector('#place-jp').textContent==='真昼の礁湖'",timeout=15000)
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>25 and 20000<view['vertices']<1750000,view;checks.append(('arrival',view))
   page.wait_for_function("document.querySelector('#crossing').hidden",timeout=10000);painted(page)

   for n in range(1,3):page.keyboard.press('w');settled(page,f'nagi.grid.steps==={n}')

   # 2. A word with the boatman, who is not walked through; map, book and the words that say the island is imagined.
   page.evaluate('_bayQA.go(33,59,1)');page.wait_for_function("document.querySelector('#speaker').textContent==='舟守のウミ'",timeout=20000)
   before=page.evaluate('nagi.grid.bumps');page.keyboard.press('w');settled(page,f'nagi.grid.bumps==={before+1}');assert page.evaluate('nagi.islanders')==12
   label=page.evaluate("document.querySelector('#automap').getAttribute('aria-label')");assert '明けもどろの島' in label,label
   page.keyboard.press('h');book=page.evaluate("[document.querySelector('#travel-book').open,document.querySelector('#book-description').textContent,document.querySelector('#take-sail').textContent,document.querySelector('#take-ferry').hidden,document.querySelector('#take-bus').hidden,document.querySelector('#green-credit').hidden,document.querySelector('#dawn-credit').hidden,document.querySelectorAll('#book-threads i').length,document.querySelectorAll('#book-threads i.held').length]")
   assert book==[True,'真昼の礁湖　／　曲「真昼の礁湖」','帆かけ舟で、凪の島へ帰る',True,True,True,False,7,0],book;page.keyboard.press('Escape')

   # 3. The boat home, and the first island is as it was, on the shore beside the mooring. Then on to the terrace by bus.
   page.evaluate('_bayQA.go(32,61,2)');sail_words(page,'凪の島へ帰る舟');page.keyboard.press('w');sail(page,'island')
   assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading]')==['shore','shore',1,0,0]
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['vertices']>50000,view
   page.keyboard.press('a');settled(page,'nagi.grid.i===0');page.keyboard.press('w');settled(page,'nagi.grid.j===-1');painted(page)
   page.keyboard.press('h');page.locator('#take-bus').click();sail(page,'green');page.keyboard.press('h');page.locator('#take-bus').click();sail(page,'island')
   page.keyboard.press('h');page.locator('#take-sail').click();sail(page,'dawn');assert page.evaluate('nagi.grid.visited')>=3
   assert not page._errors,page._errors;page.context.close()

  elif part=='threads':
   # 4. The first three finds on foot: the tide goes out, the fire gives its thread, and the knot at the north gate comes undone.
   page=open_page('?stage=dawn');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='dawn'
   page.evaluate('_bayQA.go(32,44,0)');bumps=page.evaluate('nagi.grid.bumps');page.keyboard.press('w');settled(page,f'nagi.grid.bumps==={bumps+1}');sail_words(page,'赤い糸の結びめ');assert page.evaluate('nagi.grid.j')==44;painted(page)
   page.evaluate('_bayQA.go(32,60,0)');walk(page,trail(page,'tide'));sail_words(page,'潮が引いて');assert page.evaluate('_bayQA.held()')==[]
   way=trail(page,'red');page.evaluate('([i,j])=>_bayQA.go(i,j,0)',way[-7]);walk(page,way[-6:]);sail_words(page,'ニライの火から');assert page.evaluate('_bayQA.held()')==['red']
   page.evaluate('_bayQA.go(32,44,0)');page.keyboard.press('w');settled(page,'nagi.grid.j===43');painted(page)
   # Over the bar of sand to the blue one, and back between the boats it lined up at the river's mouth.
   way=trail(page,'blue');page.evaluate('([i,j])=>_bayQA.go(i,j,0)',way[-9]);walk(page,way[-8:]);sail_words(page,'いちばん青いところ');assert sorted(page.evaluate('_bayQA.held()'))==['blue','red']
   page.evaluate('_bayQA.go(20,58,3)');walk(page,[(19,58),(18,58),(17,58),(16,58)]);painted(page)

   # 5. The others, each stepped onto; the bridge of seven threads waits for all of them, and then an island is born.
   for goal in ('yellow','green','orange','indigo','violet','woven','born'):
    way=trail(page,goal);page.evaluate('([i,j])=>_bayQA.go(i,j,0)',way[-3]);walk(page,way[-2:]);page.wait_for_function("id=>_bayQA.next().threads.some(t=>t.id===id&&t.held)||id==='woven'||id==='born'",arg=goal,timeout=15000)
    words={'yellow':'五つの穂のいろ','green':'神のおりた木','orange':'沈む日の','indigo':'星の子は','violet':'ねむる日のそば','woven':'七つの糸が','born':'天の槍矛から'}[goal];sail_words(page,words)
   assert len(page.evaluate('_bayQA.held()'))==7
   page.wait_for_timeout(1500);view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>18,view;painted(page)
   # Down the second bridge to the beach: heaven is high above, and the walk ends on the sand.
   page.evaluate('_bayQA.go(79,58,2)');high=page.evaluate('_bayQA.eye()');walk(page,[(79,59),(79,60)]);page.evaluate('_bayQA.go(44,62,0)');walk(page,[(44,61),(44,60),(44,59)]);low=page.evaluate('_bayQA.eye()');assert high-low>35,(high,low)
   page.keyboard.press('h');assert page.evaluate("document.querySelectorAll('#book-threads i.held').length")==7;page.keyboard.press('Escape')
   assert not page._errors,page._errors;page.context.close()

  elif part=='regions':
   page=open_page('?stage=dawn');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='dawn'
   dropped,count=page.evaluate('_bayQA.signs()');assert dropped==0 and count>0,(dropped,count)
   # 6. Every region: its sky, its piece, a real picture and a quiet WebGL. The cape is dark until the bridge is woven.
   spots={'lagoon':(40,59,1),'village':(32,54,0),'mangrove':(9,55,1),'basho':(12,38,0),'banyan':(32,40,0),'castle':(10,24,0),'stars':(20,6,3),'cave':(44,13,0),'palace':(60,28,0),'grove':(46,51,0),'cape':(63,48,1),'sky':(79,52,2)}
   for name,(i,j,h) in spots.items():
    page.evaluate(f'_bayQA.go({i},{j},{h})');page.wait_for_function(f"nagi.region==='{name}'",timeout=20000)
    assert page.evaluate('nagi.musicTrack')==page.evaluate('_bayQA.track()'),name
    view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>18 and 5000<view['vertices']<1750000,(name,view);checks.append((name,view['vertices'],view['calls']))
   page.evaluate("async()=>{const m=await import(new URL('dist/dawn-map.js?reload='+nagiBoot,location.origin+'/').href);m.dawnHold(...m.dawnGoals.map(g=>g.id));}");page.evaluate('_bayQA.go(63,48,1)');page.wait_for_function("nagi.region==='dawn'",timeout=20000)
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>18,view;checks.append(('dawn',view['vertices'],view['calls']))
   peaks=page.evaluate('_bayQA.peaks()');assert len(peaks)==13
   for name,(peak,rms,jump) in peaks.items():assert .03<peak<.95 and rms>.008 and jump<.35,(name,peak,rms,jump)
   assert not page._errors,page._errors;page.context.close()

  else:
   # 7. A phone: straight to the island, by flicks, nothing over the edge, and no picture hidden behind the screen's lower half.
   page=open_page('?stage=dawn',(390,844),mobile=True);page.locator('#begin').tap();assert page.evaluate('nagi.stage')=='dawn'
   page.wait_for_function("document.querySelector('#place-jp').textContent==='真昼の礁湖'",timeout=15000)
   page.locator('#open-book').tap();page.wait_for_timeout(600)
   fits=page.evaluate("(()=>{const n=document.querySelector('#travel-book');return [n.open,n.scrollHeight,n.clientHeight];})()");assert fits[0] and fits[1]<=fits[2]+1,fits
   page.locator('#close-book').tap();page.wait_for_timeout(500)
   client=page.context.new_cdp_session(page)
   def flick(dx,dy):
    t=time.time()
    for kind,x,y,at in (('touchStart',195,620,0),('touchMove',195+dx,620+dy,.08),('touchEnd',0,0,.12)):client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y,'id':1}],'timestamp':t+at})
   flick(0,-70);settled(page,'nagi.grid.steps===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[32,59]
   flick(70,0);settled(page,'nagi.grid.turns===1');flick(-70,0);settled(page,'nagi.grid.turns===2');assert page.evaluate('nagi.grid.heading')==0
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight");painted(page)
   assert not page._errors,page._errors;page.context.close()

   # 8. The single file carries the island too; free walking ignores the boat; a boat that cannot sail leaves you on the island.
   page=open_page('?stage=dawn',path='dist/nagi-standalone.html');page.locator('#begin').click();assert page.evaluate('[nagi.stage,nagi.region]')==['dawn','lagoon']
   view=page.evaluate('_bayQA.look()');assert view['error']==0 and view['colours']>25 and view['vertices']>20000,view;painted(page)
   page.keyboard.press('h');page.locator('#take-sail').click();sail(page,'island');painted(page)
   assert not [u for u in page._asked if '/green' in u or '/dawn' in u or '/bay' in u or '/stage' in u];assert not page._errors,page._errors;page.context.close()
   page=open_page('?grid=0&stage=dawn');page.locator('#begin').click();assert page.evaluate("[nagi.stage,document.querySelector('#take-sail').hidden]")==['island',True];page.context.close()
   # All three rides stand in one row of the first island's book on a phone, two lines each, and the closing button still fits (D026).
   for size in ((390,844),(375,812)):
    page=open_page(size=size,mobile=True);page.locator('#begin').tap();page.locator('#open-book').tap();page.wait_for_timeout(500)
    fits=page.evaluate("(()=>{const n=document.querySelector('#travel-book'),r=['#take-ferry','#take-bus','#take-sail'].map(id=>document.querySelector(id).getBoundingClientRect());return [n.open,n.scrollHeight-n.clientHeight,new Set(r.map(b=>b.top)).size,Math.max(...r.map(b=>b.height)),n.scrollWidth-n.clientWidth];})()");assert fits[0] and fits[1]<=(1 if size[0]==390 else 40) and fits[2]==1 and fits[3]<62 and fits[4]<=0,(size,fits);page.context.close()
   page=open_page(block=True);page.locator('#begin').click();page.keyboard.press('h');page.locator('#take-sail').click();page.wait_for_function("nagi.crossing",timeout=10000);page.wait_for_function("!nagi.crossing",timeout=30000)
   page.wait_for_function("document.querySelector('#speaker').textContent.includes('風が合わない')",timeout=10000);assert page.evaluate('[nagi.stage,nagi.musicTrack]')==['island','shore']
   page.unroute('**/dist/dawn.js*');page.keyboard.press('w');settled(page,'nagi.grid.steps===1');assert not page._errors,page._errors
   page.context.close()
  browser.close()
finally:server.shutdown()
if part=='ride':print('fourth island: the plank boat both ways, a word with the boatman, map, book and the way on by bus passed',checks)
elif part=='threads':print('fourth island: a knot that says what it waits for, the first threads on foot, all seven, the bridge, the birth and the way down passed')
elif part=='regions':print('fourth island: pictures, 13 regions with their music, and the cape before and after its morning passed',{k:round(v[0],2) for k,v in peaks.items()},checks)
else:print('fourth island on a phone: direct entry, flicks, the book, the single file, free mode and a day without wind passed')
