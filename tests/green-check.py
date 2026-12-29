"""The third island (D030): the bus both ways, walking, twelve regions, music, map, book, signs, leaves and roofs, direct entry, single file and a missed bus."""
from kit import ANSWERS,FarIsland
signs="""Object.assign(_farQA,{async signs(){const at=n=>import(new URL('dist/'+n,location.origin+'/').href),[s,p,m]=await Promise.all(['green-scenery.js','bay-signs.js','green-map.js'].map(at)),built=s.buildGreenScenery(),out=p.paintBaySigns(built.signs,built.lightDirection,m.greenWorld.height,true);return [out.dropped,out.count];}});
"""
with FarIsland('green',ANSWERS+signs) as far:
  open_page,settled,painted,sail,look,words,part=far.open_page,far.settled,far.painted,far.sail,far.look,far.words,far.part

  if part=='ride':
   # 1. Nothing of the terrace is fetched until someone looks at the bus. It stands beside the bridge, five steps from the landing.
   page=open_page();page.locator('#begin').click();assert not [u for u in page._asked if '/green' in u or '/stage' in u],page._asked
   for n,key in enumerate('wwdds',1):page.keyboard.press(key);settled(page,f'nagi.grid.steps==={n}')
   page.keyboard.press('e');settled(page,'nagi.grid.heading===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[2,-1]
   words(page,'なつかしい団地');painted(page)
   page.keyboard.press('w');page.wait_for_function("nagi.crossing==='green'",timeout=15000)
   overlay=page.evaluate("(()=>{const n=document.querySelector('#crossing');return [n.hidden,n.classList.contains('misty'),n.classList.contains('by-bus'),n.querySelector('b').textContent]})()");assert overlay==[False,True,True,'緑雨の台へ'],overlay
   page.keyboard.press('h');assert page.evaluate("document.querySelector('#travel-book').open")is False
   sail(page,'green');assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading,nagi.grid.steps]')==['terminus','lastStop',55,15,3,0]
   page.wait_for_function("document.querySelector('#place-jp').textContent==='バスの終点'",timeout=15000)
   look(page,name='arrival')
   page.wait_for_function("document.querySelector('#crossing').hidden",timeout=10000);painted(page)

   # 2. Walking and a word with the driver, who is not walked through.
   for n in range(1,3):page.keyboard.press('w');settled(page,f'nagi.grid.steps==={n}')
   page.evaluate('_farQA.go(54,15,0)');page.wait_for_function("document.querySelector('#speaker').textContent==='終点の運転手'",timeout=15000)
   before=page.evaluate('nagi.grid.bumps');page.keyboard.press('w');settled(page,f'nagi.grid.bumps==={before+1}');assert page.evaluate('nagi.islanders')==14

   # 3. Map, book, and where the map comes from.
   label=page.evaluate("document.querySelector('#automap').getAttribute('aria-label')");assert '緑雨の台' in label,label
   far.unfold(page,['バスの終点'],['凪の島へ'])
   page.keyboard.press('h');book=page.evaluate("[document.querySelector('#travel-book').open,document.querySelector('#book-description').textContent,document.querySelector('#take-bus').textContent,document.querySelector('#take-ferry').hidden,document.querySelector('#book-credit').hidden,document.querySelector('#green-credit').hidden]")
   assert book==[True,'バスの終点　／　曲「終点、相模の台」','古いバスで、凪の島へ帰る',True,True,False],book;page.keyboard.press('Escape')

   # 6. The bus home, and the first island is as it was, beside the stop.
   page.evaluate('_farQA.go(55,15,1)');words(page,'凪の島へ帰るバス');page.keyboard.press('w');sail(page,'island')
   assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading]')==['shore','shore',2,-1,0]
   look(page,0,50000)
   page.keyboard.press('w');settled(page,'nagi.grid.j===-2');painted(page)
   # From one far island to the next by way of the first: the ferry still finds the bay, and the bus the terrace.
   page.keyboard.press('h');page.locator('#take-ferry').click();sail(page,'bay');page.keyboard.press('h');page.locator('#take-ferry').click();sail(page,'island')
   page.keyboard.press('h');page.locator('#take-bus').click();sail(page,'green');assert page.evaluate('nagi.grid.visited')>=3
   assert not page._errors,page._errors;page.context.close()

  elif part=='regions':
   page=open_page('?stage=green');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='green'
   dropped,count=page.evaluate('_farQA.signs()');assert dropped==0 and count>0,(dropped,count)

   # 4. All twelve regions: their sky, their piece, a real picture and a quiet WebGL.
   spots={'terminus':(54,24,3),'wind':(44,8,1),'spring':(38,26,0),'market':(46,31,1),'summer':(45,43,1),'green':(37,46,0),'rain':(23,53,1),'field':(17,15,2),'winter':(57,63,2),'lawn':(7,19,1),'roofs':(42,48,1),'school':(34,67,3)}
   far.regions(page,spots)
   peaks=far.music(page,12)

   # 5. Up the snail's shell, over the glass bridge, and down the long slide, on foot all the way.
   page.evaluate('_farQA.go(39,52,0)');low=page.evaluate('_farQA.eye()')
   far.walk(page,[(39,51),(39,50),(38,50),(38,49),(38,48),(39,48),(40,48),(40,49),(41,49)]);high=page.evaluate('_farQA.eye()');assert high-low>13,(low,high);painted(page)
   assert not page._errors,page._errors;page.context.close()

  elif part=='secrets':
   # On foot to three places where a way ends (D048): the words, the sounds, what moves, and what a quiet screen leaves still.
   page=open_page('?stage=green');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='green'
   for id,cells,heading,say,most in (('catch',[(13,22),(13,21)],0,'いい球をなげる',3),('supper',[(33,14),(33,15)],2,'よそってある',3),('kotatsu',[(52,71),(52,72)],2,'あたたかさ',2)):
    page.evaluate('([i,j,h])=>_farQA.go(i,j,h)',[*cells[0],heading]);before=page.evaluate('_farQA.sung()');far.walk(page,cells[1:]);assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==list(cells[1]),id
    words(page,say);page.wait_for_function(f'_farQA.sung()>={before+most}',timeout=40000);first=page.evaluate('_farQA.near()');look(page,18,5000,name=id);page.wait_for_timeout(700);assert page.evaluate('_farQA.near()')!=first,id+' stands still'
   # The cat goes ahead to the boots and is not in the way; past the stairs somebody seems to come home; then all is quiet.
   page.evaluate('_farQA.go(18,45,2)');page.wait_for_timeout(300);before=page.evaluate('_farQA.near()');far.walk(page,[(18,j) for j in range(46,53)]);assert page.evaluate('_farQA.near()')!=before;look(page,18,5000,name='cat')
   page.evaluate('_farQA.go(31,9,2)');before=page.evaluate('_farQA.sung()');page.wait_for_function(f'_farQA.sung()>={before+5}',timeout=40000);look(page,18,5000,name='stairs')
   page.evaluate('_farQA.go(55,15,3)');page.wait_for_function('_farQA.quiet()',timeout=60000);painted(page)
   assert not page._errors,page._errors;page.context.close()
   page=open_page('?stage=green',reduced=True);page.locator('#begin').click();page.evaluate('_farQA.go(33,15,2)');page.wait_for_timeout(2500)
   assert page.evaluate('_farQA.answers()')[:3]==[True,True,True]
   still=page.evaluate('_farQA.near()');page.wait_for_timeout(500);assert page.evaluate('_farQA.near()')==still,'something moves although it was asked not to';painted(page)
   assert not page._errors,page._errors;page.context.close()

  else:
   # 7. A phone: straight to the terrace, by flicks, over the lily leaves, nothing over the edge.
   page=open_page('?stage=green',(390,844),mobile=True);page.locator('#begin').tap();assert page.evaluate('nagi.stage')=='green'
   page.wait_for_function("document.querySelector('#place-jp').textContent==='バスの終点'",timeout=15000)
   page.locator('#open-book').tap();page.wait_for_timeout(600)
   fits=page.evaluate("(()=>{const n=document.querySelector('#travel-book');return [n.open,n.scrollHeight,n.clientHeight];})()");assert fits[0] and fits[1]<=fits[2]+1,fits
   page.locator('#close-book').tap();page.wait_for_timeout(500)
   client,flick=far.finger(page)
   flick(0,-70);settled(page,'nagi.grid.steps===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[54,15]
   flick(70,0);settled(page,'nagi.grid.turns===1');flick(-70,0);settled(page,'nagi.grid.turns===2');assert page.evaluate('nagi.grid.heading')==3
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight")
   page.evaluate('_farQA.go(24,51,1)');page.wait_for_function("nagi.region==='rain'",timeout=15000);steps=page.evaluate('nagi.grid.steps')
   for n in range(1,4):flick(0,-70);settled(page,f'nagi.grid.steps==={steps+n}')
   assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[27,51];painted(page)
   # The walker stands on a leaf, not in the water: what lies under the feet is leaf green, wherever the tiles meet.
   under=page.evaluate('_farQA.pixel(.12,.10)');assert under[1]>under[0]*1.1 and under[1]>under[2]*1.3,under
   assert not page._errors,page._errors;page.context.close()

   # 8. The single file carries both far islands; free walking ignores the bus; a bus that cannot come leaves you on the island.
   page=open_page('?stage=green',path='dist/nagi-standalone.html');page.locator('#begin').click();assert page.evaluate('[nagi.stage,nagi.region]')==['green','terminus']
   look(page);painted(page)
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
if part=='ride':print('third island: the bus both ways, a word with the driver, map, book and the way on to the bay passed',far.pictures)
elif part=='regions':print('third island: signs, 12 regions with their music, the leaves and the roofs on foot passed',peaks,far.pictures)
elif part=='secrets':print('third island: three hidden places on foot, their sounds, the cat, the stairs, and stillness for whoever asked for it passed',far.pictures)
else:print('third island on a phone: direct entry, flicks, the lily leaves, the single file, free mode and a missed bus passed')
