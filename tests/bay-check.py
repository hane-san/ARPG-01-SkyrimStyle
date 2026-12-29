"""The second island (D029): ferry both ways, walking, regions, music, map, book, direct entry, single file and a failed crossing."""
import time
from kit import ANSWERS,FarIsland
with FarIsland('bay',ANSWERS) as far:
  open_page,settled,painted,sail,look,words,part=far.open_page,far.settled,far.painted,far.sail,far.look,far.words,far.part;walk=far.walk

  if part=='voyage':
   # 1. The first island neither fetches nor builds any of it until someone looks at the boat.
   page=open_page();page.locator('#begin').click();assert not [u for u in page._asked if '/bay' in u],page._asked
   assert page.evaluate('[nagi.stage,nagi.islanders,nagi.region]')==['island',page.evaluate('_farQA.islanders()'),'shore']
   page.keyboard.press('x');settled(page,'nagi.grid.heading===2');words(page,'もう一歩')
   painted(page)
   page.keyboard.press('w');page.wait_for_function("nagi.crossing==='bay'",timeout=15000)
   overlay=page.evaluate("(()=>{const n=document.querySelector('#crossing');return [n.hidden,n.classList.contains('misty'),n.querySelector('b').textContent]})()");assert overlay==[False,True,'夕凪の湾へ'],overlay
   # Nothing can be pressed on the water.
   page.keyboard.press('w');page.keyboard.press('h');assert page.evaluate("document.querySelector('#travel-book').open")is False
   sail(page,'bay');assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading,nagi.grid.steps]')==['bay-point','bayPoint',51,39,3,0]
   page.wait_for_function("document.querySelector('#place-jp').textContent==='夕凪の突端'",timeout=15000)
   look(page,name='arrival')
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
   far.unfold(page,['夕凪の突端'],['凪の島へ','夕凪の突端へ'])
   page.keyboard.press('h');book=page.evaluate("[document.querySelector('#travel-book').open,document.querySelector('#book-description').textContent,document.querySelector('#take-ferry').textContent,document.querySelector('#book-credit').hidden]")
   assert book==[True,'夕凪の突端　／　曲「夕凪の桟橋」','渡し舟で、凪の島へ帰る',False],book;page.keyboard.press('Escape')

   # 4. All thirteen districts: their sky, their piece, a real picture and a quiet WebGL.
   spots={'bay-bridge':(24,30,0),'bay-battery':(31,49,1),'bay-loop':(20,12,0),'bay-market':(66,38,0),'bay-dock':(88,39,1),'bay-arcade':(80,60,1),'bay-flats':(66,59,2),'bay-pyramid':(70,80,2),'bay-cosmos':(62,75,1),'bay-wheel':(40,79,3),'bay-cape':(12,78,3),'bay-beach':(33,60,0),'bay-point':(53,39,3)}
   far.regions(page,spots)
   peaks=far.music(page,13)

   # 5. The ferry home, and the first island is as it was.
   page.evaluate('_farQA.go(51,39,2)');words(page,'凪の島へ帰る');page.keyboard.press('w');sail(page,'island')
   assert page.evaluate('[nagi.region,nagi.musicTrack,nagi.grid.i,nagi.grid.j,nagi.grid.heading]')==['shore','shore',0,0,0]
   look(page,0,50000)
   page.keyboard.press('w');settled(page,'nagi.grid.j===-1');painted(page)
   page.keyboard.press('h');page.locator('#take-ferry').click();sail(page,'bay');assert page.evaluate('nagi.grid.visited')>4
   assert not page._errors,page._errors;page.context.close()

  elif part=='secrets':
   # On foot to three places where a way ends (D047): the words, the sounds, what moves, and what a quiet screen leaves still.
   page=open_page('?stage=bay');page.locator('#begin').click();assert page.evaluate('nagi.stage')=='bay'
   for id,cells,heading,say,most in (('scales',[(70,41),(70,42)],2,'つりあうもの',5),('letters',[(63,64),(62,64)],3,'宛て先の棟',2),('clocks',[(12,74),(12,75)],2,'自分が正しい',4)):
    page.evaluate('([i,j,h])=>_farQA.go(i,j,h)',[*cells[0],heading]);before=page.evaluate('_farQA.sung()');walk(page,cells[1:]);assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==list(cells[1]),id
    words(page,say);page.wait_for_function(f'_farQA.sung()>={before+most}',timeout=40000);first=page.evaluate('_farQA.near()');look(page,18,5000,name=id);page.wait_for_timeout(700);assert page.evaluate('_farQA.near()')!=first,id+' stands still'
   # Walking on through the pigeons sends them up; the walker is not held up by any of it, and sounds end.
   page.evaluate('_farQA.go(60,73,0)');before=page.evaluate('_farQA.near()');walk(page,[(60,72),(60,71)]);assert page.evaluate('_farQA.near()')!=before;look(page,18,5000,name='birds')
   page.evaluate('_farQA.go(51,39,3)');page.wait_for_function('_farQA.quiet()',timeout=40000);painted(page)
   assert not page._errors,page._errors;page.context.close()
   page=open_page('?stage=bay',reduced=True);page.locator('#begin').click();page.evaluate('_farQA.go(70,42,2)');page.wait_for_timeout(2500)
   assert page.evaluate('_farQA.answers()')[:3]==[True,True,True]
   still=page.evaluate('_farQA.near()');page.wait_for_timeout(500);assert page.evaluate('_farQA.near()')==still,'something moves although it was asked not to';painted(page)
   assert not page._errors,page._errors;page.context.close()

  else:
   # 6. A phone: straight to the bay, walking by flicks, the far landing's boat back to the pier, nothing over the edge.
   page=open_page('?stage=bay',(390,844),mobile=True);page.locator('#begin').tap();assert page.evaluate('nagi.stage')=='bay'
   page.wait_for_function("document.querySelector('#place-jp').textContent==='夕凪の突端'",timeout=15000)
   # The travel book fits the screen without scrolling, down to the button that closes it (D026).
   page.locator('#open-book').tap();page.wait_for_timeout(600)
   fits=page.evaluate("(()=>{const n=document.querySelector('#travel-book');return [n.open,n.scrollHeight,n.clientHeight];})()");assert fits[0] and fits[1]<=fits[2]+1,fits
   page.keyboard.press('Escape');page.wait_for_timeout(500)
   client,flick=far.finger(page)
   flick(70,0);settled(page,'nagi.grid.turns===1');heading=page.evaluate('nagi.grid.heading');assert heading in(0,2),heading
   flick(70 if heading==0 else -70,0);settled(page,'nagi.grid.turns===2');assert page.evaluate('nagi.grid.heading')==1
   flick(0,-70);settled(page,'nagi.grid.steps===1');assert page.evaluate('[nagi.grid.i,nagi.grid.j]')==[52,39]
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight")
   page.locator('#open-book').tap();page.wait_for_timeout(300)
   page.locator('#resume-journey').scroll_into_view_if_needed();assert page.locator('#resume-journey').is_visible();page.locator('#close-book').tap()
   # Held on, the flick walks three cells and then runs; letting go eases out on the cell being entered.
   page.evaluate('_farQA.go(24,41,0)');page.wait_for_timeout(200);start=page.evaluate('nagi.grid.steps');t=time.time()
   client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':195,'y':620,'id':1}],'timestamp':t});client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':195,'y':550,'id':1}],'timestamp':t+.08})
   page.wait_for_function(f'nagi.grid.steps>={start+6}&&nagi.actualSpeed>17',timeout=30000);client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   page.wait_for_function('!nagi.grid.busy',timeout=15000);stopped=page.evaluate('nagi.grid.steps');page.wait_for_timeout(700);assert page.evaluate('nagi.grid.steps')==stopped and page.evaluate('nagi.grid.heading')==0
   painted(page)
   page.evaluate('_farQA.go(21,21,3)');words(page,'ひとまわり');flick(0,-70)
   page.wait_for_function("nagi.crossing==='point'",timeout=15000);sail(page,'bay');page.wait_for_function('nagi.grid.i===51&&nagi.grid.j===39',timeout=30000)
   assert not page._errors,page._errors;page.context.close()

   # 7. The single file carries the bay too; free walking ignores it; a boat that cannot come leaves you on the island.
   page=open_page('?stage=bay',path='dist/nagi-standalone.html');page.locator('#begin').click();assert page.evaluate('[nagi.stage,nagi.region]')==['bay','bay-point'];assert not [u for u in page._asked if '/bay' in u];assert not page._errors,page._errors;page.context.close()
   page=open_page('?grid=0&stage=bay');page.locator('#begin').click();assert page.evaluate("[nagi.stage,document.querySelector('#take-ferry').hidden]")==['island',True];page.context.close()
   page=open_page(block=True);page.locator('#begin').click();page.keyboard.press('h');page.locator('#take-ferry').click();page.wait_for_function("nagi.crossing",timeout=10000);page.wait_for_function("!nagi.crossing",timeout=30000)
   page.wait_for_function("document.querySelector('#speaker').textContent.includes('舟が出ない')",timeout=10000);assert page.evaluate('[nagi.stage,nagi.musicTrack]')==['island','shore']
   page.unroute('**/dist/bay.js*');page.keyboard.press('w');settled(page,'nagi.grid.steps===1');assert not page._errors,page._errors
   page.context.close()
if part=='voyage':print('second island: ferry both ways, 13 districts, music, map and book passed',peaks,far.pictures)
elif part=='secrets':print('second island: three hidden places on foot, their sounds, birds, and stillness for whoever asked for it passed',far.pictures)
else:print('second island on a phone: direct entry, flicks and running, the far boat, the single file, free mode and a missing boat passed')
