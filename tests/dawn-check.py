"""The fourth island (D031): the plank boat both ways, the first threads on foot, knots that say what they wait for, thirteen regions, music, map, book, the birth of an island, direct entry, single file and a day without wind."""
from kit import FarIsland
extra="""Object.assign(_farQA,{
 sung:()=>voices?.sung||0,quiet:()=>voices.sounding===0,answers:()=>[stage.answers.who.reduced,stage.answers.things.filter(t=>!t.light).every(t=>t.a===0),stage.answers.things.some(t=>t.light&&t.a>0),stage.answers.trail.length],
 // Where everything that moves within thirty metres is drawn at this moment.
 near(){const out=[];for(const m of stage.renderer.movers)if(Math.hypot(m.x-player.x,m.z-player.z)<30)m.place(reduced?0:time,(o,q)=>out.push([...o,...q].map(n=>n.toFixed(3)).join()));return out.join(';');},
 held:()=>stage.progress?.threads.filter(t=>t.held).map(t=>t.id)||[],next:()=>stage.progress,
 async signs(){const at=n=>import(new URL('dist/'+n,location.origin+'/').href),[s,p,m]=await Promise.all(['dawn-scenery.js','bay-signs.js','dawn-map.js'].map(at)),built=s.buildDawnScenery({amount:()=>1,next:()=>null}),out=p.paintBaySigns(built.signs,built.lightDirection,m.dawnWorld.height,true);return [out.dropped,out.count];}
});
"""
with FarIsland('dawn',extra) as far:
  open_page,settled,painted,sail,look,words,walk,part=far.open_page,far.settled,far.painted,far.sail,far.look,far.words,far.walk,far.part
  trail=lambda page,goal:page.evaluate("async goal=>(await import(new URL('dist/dawn-map.js?reload='+nagiBoot,location.origin+'/').href)).dawnTrail(goal)",goal)

  if part=='ride':
   # 1. Nothing of the island is fetched until someone looks at the boat. It is moored two steps from the landing.
   page=open_page();page.locator('#begin').click();assert not [u for u in page._asked if '/dawn' in u or '/stage' in u],page._asked
   page.keyboard.press('d');settled(page,'nagi.grid.steps===1');page.keyboard.press('e');settled(page,'nagi.grid.heading===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[1,0]
   words(page,'神さまの島まで');painted(page)
   page.keyboard.press('w');page.wait_for_function("nagi.crossing==='dawn'",timeout=15000)
   overlay=page.evaluate("(()=>{const n=document.querySelector('#crossing');return [n.hidden,n.classList.contains('misty'),n.classList.contains('by-sail'),n.classList.contains('by-bus'),n.querySelector('b').textContent]})()");assert overlay==[False,True,True,False,'明けもどろの島へ'],overlay
   sail(page,'dawn');assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading,nagi.grid.steps]')==['lagoon','noon',32,60,0,0]
   page.wait_for_function("document.querySelector('#place-jp').textContent==='真昼の礁湖'",timeout=15000)
   look(page,name='arrival')
   page.wait_for_function("document.querySelector('#crossing').hidden",timeout=10000);painted(page)

   for n in range(1,3):page.keyboard.press('w');settled(page,f'nagi.grid.steps==={n}')

   # 2. A word with the boatman, who is not walked through; map, book and the words that say the island is imagined.
   page.evaluate('_farQA.go(33,59,1)');page.wait_for_function("document.querySelector('#speaker').textContent==='舟守のウミ'",timeout=20000)
   before=page.evaluate('nagi.grid.bumps');page.keyboard.press('w');settled(page,f'nagi.grid.bumps==={before+1}');assert page.evaluate('nagi.islanders')==12
   label=page.evaluate("document.querySelector('#automap').getAttribute('aria-label')");assert '明けもどろの島' in label,label
   page.keyboard.press('h');book=page.evaluate("[document.querySelector('#travel-book').open,document.querySelector('#book-description').textContent,document.querySelector('#take-sail').textContent,document.querySelector('#take-ferry').hidden,document.querySelector('#take-bus').hidden,document.querySelector('#green-credit').hidden,document.querySelector('#dawn-credit').hidden,document.querySelectorAll('#book-threads i').length,document.querySelectorAll('#book-threads i.held').length]")
   assert book==[True,'真昼の礁湖　／　曲「真昼の礁湖」','帆かけ舟で、凪の島へ帰る',True,True,True,False,7,0],book;page.keyboard.press('Escape')

   # 3. The boat home, and the first island is as it was, on the shore beside the mooring. Then on to the terrace by bus.
   page.evaluate('_farQA.go(32,61,2)');words(page,'凪の島へ帰る舟');page.keyboard.press('w');sail(page,'island')
   assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading]')==['shore','shore',1,0,0]
   look(page,0,50000)
   page.keyboard.press('a');settled(page,'nagi.grid.i===0');page.keyboard.press('w');settled(page,'nagi.grid.j===-1');painted(page)
   page.keyboard.press('h');page.locator('#take-bus').click();sail(page,'green');page.keyboard.press('h');page.locator('#take-bus').click();sail(page,'island')
   page.keyboard.press('h');page.locator('#take-sail').click();sail(page,'dawn');assert page.evaluate('nagi.grid.visited')>=3
   assert not page._errors,page._errors;page.context.close()

  elif part=='threads':
   # 4. The first three finds on foot: the tide goes out, the fire gives its thread, and the knot at the north gate comes undone.
   page=open_page('?stage=dawn');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='dawn'
   page.evaluate('_farQA.go(32,44,0)');bumps=page.evaluate('nagi.grid.bumps');page.keyboard.press('w');settled(page,f'nagi.grid.bumps==={bumps+1}');words(page,'赤い糸の結びめ');assert page.evaluate('nagi.grid.j')==44;painted(page)
   page.evaluate('_farQA.go(32,60,0)');walk(page,trail(page,'tide'));words(page,'潮が引いて');assert page.evaluate('_farQA.held()')==[]
   way=trail(page,'red');page.evaluate('([i,j])=>_farQA.go(i,j,0)',way[-7]);walk(page,way[-6:]);words(page,'ニライの火から');assert page.evaluate('_farQA.held()')==['red']
   page.evaluate('_farQA.go(32,44,0)');page.keyboard.press('w');settled(page,'nagi.grid.j===43');painted(page)
   # Over the bar of sand to the blue one, and back between the boats it lined up at the river's mouth.
   way=trail(page,'blue');page.evaluate('([i,j])=>_farQA.go(i,j,0)',way[-9]);walk(page,way[-8:]);words(page,'いちばん青いところ');assert sorted(page.evaluate('_farQA.held()'))==['blue','red']
   page.evaluate('_farQA.go(20,58,3)');walk(page,[(19,58),(18,58),(17,58),(16,58)]);painted(page)

   # 5. The others, each stepped onto; the bridge of seven threads waits for all of them, and then an island is born.
   for goal in ('yellow','green','orange','indigo','violet','woven','born'):
    way=trail(page,goal);page.evaluate('([i,j])=>_farQA.go(i,j,0)',way[-3]);walk(page,way[-2:]);page.wait_for_function("id=>_farQA.next().threads.some(t=>t.id===id&&t.held)||id==='woven'||id==='born'",arg=goal,timeout=15000)
    says={'yellow':'五つの穂のいろ','green':'神のおりた木','orange':'沈む日の','indigo':'星の子は','violet':'ねむる日のそば','woven':'七つの糸が','born':'天の槍矛から'}[goal];words(page,says)
   assert len(page.evaluate('_farQA.held()'))==7
   page.wait_for_timeout(1500);look(page,18);painted(page)
   # Down the second bridge to the beach: heaven is high above, and the walk ends on the sand.
   page.evaluate('_farQA.go(79,58,2)');high=page.evaluate('_farQA.eye()');walk(page,[(79,59),(79,60)]);page.evaluate('_farQA.go(44,62,0)');walk(page,[(44,61),(44,60),(44,59)]);low=page.evaluate('_farQA.eye()');assert high-low>35,(high,low)
   page.keyboard.press('h');assert page.evaluate("document.querySelectorAll('#book-threads i.held').length")==7;page.keyboard.press('Escape')
   assert not page._errors,page._errors;page.context.close()

  elif part=='regions':
   page=open_page('?stage=dawn');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='dawn'
   dropped,count=page.evaluate('_farQA.signs()');assert dropped==0 and count>0,(dropped,count)
   # 6. Every region: its sky, its piece, a real picture and a quiet WebGL. The cape is dark until the bridge is woven.
   spots={'lagoon':(40,59,1),'village':(32,54,0),'mangrove':(9,55,1),'basho':(12,38,0),'banyan':(32,40,0),'castle':(10,24,0),'stars':(20,6,3),'cave':(44,13,0),'palace':(60,28,0),'grove':(46,51,0),'cape':(63,48,1),'sky':(79,52,2)}
   far.regions(page,spots)
   page.evaluate("async()=>{const m=await import(new URL('dist/dawn-map.js?reload='+nagiBoot,location.origin+'/').href);m.dawnHold(...m.dawnGoals.map(g=>g.id));}");page.evaluate('_farQA.go(63,48,1)');page.wait_for_function("nagi.region==='dawn'",timeout=20000)
   look(page,18,5000,name='dawn')
   peaks=far.music(page,13)
   assert not page._errors,page._errors;page.context.close()

  elif part=='secrets':
   # On foot to three places where a way ends (D046): the words, the sounds, what moves, and what a quiet screen leaves still.
   page=open_page('?stage=dawn');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='dawn'
   opened="async()=>{const m=await import(new URL('dist/dawn-map.js?reload='+nagiBoot,location.origin+'/').href);m.dawnHold(...m.dawnGoals.map(g=>g.id));}";page.evaluate(opened)
   been=0
   for id,cells,heading,say,most in (('frogs',[(14,34),(15,34)],1,'きこえなくなったら',4),('run',[(37,13),(37,14)],2,'だれが、いつ',6),('sanshin',[(39,54),(39,53)],0,None,6)):
    (i,j),(a,b)=cells;page.evaluate('([i,j,h])=>_farQA.go(i,j,h)',[i,j,heading]);before=page.evaluate('_farQA.sung()');walk(page,cells[1:]);assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[a,b],id
    if say:words(page,say)
    page.wait_for_function(f'_farQA.sung()>={before+most}',timeout=30000);first=page.evaluate('_farQA.near()');look(page,18,5000,name=id);page.wait_for_timeout(700);assert page.evaluate('_farQA.near()')!=first,id+' stands still';been+=1
   # Sounds end: nothing keeps ringing once one has gone.
   page.evaluate('_farQA.go(32,58,0)');page.wait_for_function('_farQA.quiet()',timeout=30000);assert been==3
   # A step on the star sand stays for a while as light.
   page.evaluate('_farQA.go(20,4,1)');walk(page,[(21,4),(22,4),(23,4)]);assert page.evaluate('_farQA.answers()[3]')>=2;look(page,18,5000,name='sand')
   assert not page._errors,page._errors;page.context.close()
   page=open_page('?stage=dawn',reduced=True);page.locator('#begin').click();page.evaluate(opened);page.evaluate('_farQA.go(37,14,2)');page.wait_for_timeout(2500)
   assert page.evaluate('_farQA.answers()')[:3]==[True,True,True]
   still=page.evaluate('_farQA.near()');page.wait_for_timeout(500);assert page.evaluate('_farQA.near()')==still,'something moves although it was asked not to';painted(page)
   assert not page._errors,page._errors;page.context.close()

  else:
   # 7. A phone: straight to the island, by flicks, nothing over the edge, and no picture hidden behind the screen's lower half.
   page=open_page('?stage=dawn',(390,844),mobile=True);page.locator('#begin').tap();assert page.evaluate('nagi.stage')=='dawn'
   page.wait_for_function("document.querySelector('#place-jp').textContent==='真昼の礁湖'",timeout=15000)
   page.locator('#open-book').tap();page.wait_for_timeout(600)
   fits=page.evaluate("(()=>{const n=document.querySelector('#travel-book');return [n.open,n.scrollHeight,n.clientHeight];})()");assert fits[0] and fits[1]<=fits[2]+1,fits
   page.locator('#close-book').tap();page.wait_for_timeout(500)
   client,flick=far.finger(page)
   flick(0,-70);settled(page,'nagi.grid.steps===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[32,59]
   flick(70,0);settled(page,'nagi.grid.turns===1');flick(-70,0);settled(page,'nagi.grid.turns===2');assert page.evaluate('nagi.grid.heading')==0
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight");painted(page)
   assert not page._errors,page._errors;page.context.close()

   # 8. The single file carries the island too; free walking ignores the boat; a boat that cannot sail leaves you on the island.
   page=open_page('?stage=dawn',path='dist/nagi-standalone.html');page.locator('#begin').click();assert page.evaluate('[nagi.stage,nagi.region]')==['dawn','lagoon']
   look(page);painted(page)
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
if part=='ride':print('fourth island: the plank boat both ways, a word with the boatman, map, book and the way on by bus passed',far.pictures)
elif part=='threads':print('fourth island: a knot that says what it waits for, the first threads on foot, all seven, the bridge, the birth and the way down passed')
elif part=='secrets':print('fourth island: three hidden places on foot, their sounds, footprints of light, and stillness for whoever asked for it passed',far.pictures)
elif part=='regions':print('fourth island: pictures, 13 regions with their music, and the cape before and after its morning passed',peaks,far.pictures)
else:print('fourth island on a phone: direct entry, flicks, the book, the single file, free mode and a day without wind passed')
