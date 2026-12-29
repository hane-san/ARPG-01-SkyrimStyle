"""One upright picture on every screen (D034): a wide window keeps it in the middle, a phone on its side is asked to stand up while the walk and the music rest, and standing up carries on."""
from kit import ONCE,add_code,launch,serve,sync_playwright
base=serve()
with sync_playwright() as pw:
 browser=launch(pw,'--autoplay-policy=no-user-gesture-required')
 def open_page(query='',size=(390,844),mobile=True):
  context=browser.new_context(viewport={'width':size[0],'height':size[1]},is_mobile=mobile,has_touch=mobile);page=context.new_page();page._errors=[];page.on('pageerror',lambda e:page._errors.append(str(e)))
  add_code(page,ONCE);page.goto(base+query);page.wait_for_function('!document.querySelector("#begin").disabled',timeout=60000);return page
 # The window has its new size before anything is laid out in it. What counts is the first picture painted after that: turn()
 # waits for it, and gives back where the unfolded map stood in it.
 def turn(page,width,height):
  page.evaluate("""([w,h])=>{window._first=null;const look=()=>{if(innerWidth!==w||innerHeight!==h)return;removeEventListener('resize',look);requestAnimationFrame(()=>setTimeout(()=>{window._first=[nagi.grid.unfolded];}));};addEventListener('resize',look);look();}""",[width,height])
  page.set_viewport_size({'width':width,'height':height});page.wait_for_function('!!window._first');return page.evaluate('_first[0]')
 # The page that asks for the phone to stand is one still picture; whatever lies behind it, not a pixel may show through.
 cover=lambda page:page.screenshot(animations='disabled')
 def started(page):page.locator('#begin').click();page.wait_for_function("nagi.audioState==='running'&&getComputedStyle(document.querySelector('#arrival')).visibility==='hidden'")

 # 1. On the title: nothing to press until the phone stands.
 page=open_page(size=(844,390));asks=cover(page);assert page.locator('#upright').bounding_box()=={'x':0,'y':0,'width':844,'height':390} and page.locator('#upright').inner_text().startswith('縦の景色です') and not page.locator('#begin').is_visible()
 page.keyboard.press('Tab');page.keyboard.press('Enter');assert not page.evaluate('nagi.started')
 turn(page,390,844);assert not page.locator('#upright').is_visible();started(page)
 # 2. Mid-walk: the walk ends on a cell, then neither time, touch nor keys move anything, and the music rests.
 cdp=page.context.new_cdp_session(page);touch=lambda kind,*points:cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in points]})
 touch('touchStart',(195,700));touch('touchMove',(195,630));page.wait_for_function('nagi.grid.steps+nagi.grid.bumps>=1')
 turn(page,844,390);page.wait_for_function("nagi.audioState==='suspended'");assert cover(page)==asks
 state='[nagi.position,nagi.grid.steps,nagi.grid.turns,nagi.grid.bumps,nagi.footsteps]';rest=page.evaluate(state)
 touch('touchEnd');touch('touchStart',(420,300));touch('touchMove',(420,230));touch('touchEnd');page.keyboard.press('w');page.keyboard.press('e');page.keyboard.press('h');page.keyboard.press('Escape');page.wait_for_timeout(700)
 assert page.evaluate(state)==rest and page.evaluate("nagi.audioState==='suspended'&&!document.querySelector('#travel-book').open")
 turn(page,390,844);page.wait_for_function("nagi.audioState==='running'&&!nagi.grid.busy");page.wait_for_timeout(400)
 steps=page.evaluate('nagi.grid.steps+nagi.grid.bumps');assert steps<=rest[1]+rest[3]+1,'a flick from before the rest walked on after it'
 page.keyboard.press('s');page.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps==={steps+1}&&!nagi.grid.busy')
 # 3. With the travel book open: it waits behind the page, and closing it there still leaves the walk resting.
 page.locator('#open-book').tap();turn(page,844,390);assert cover(page)==asks and not page.locator('#travel-book').is_visible()
 turn(page,390,844);page.wait_for_function("nagi.audioState==='suspended'");assert page.locator('#travel-book').is_visible()
 turn(page,844,390);page.keyboard.press('Escape');page.wait_for_timeout(400);assert page.evaluate("nagi.audioState")=='suspended' and cover(page)==asks
 turn(page,390,844);page.wait_for_function("nagi.audioState==='running'");assert not page.locator('#travel-book').is_visible()
 # The unfolded map waits in the same way, and shows the same spot when the phone stands again (D049).
 page.locator('#automap').tap();page.wait_for_function('!!nagi.grid.unfolded');seen=page.evaluate('nagi.grid.unfolded');turn(page,844,390);assert cover(page)==asks and not page.locator('#chart-sheet').is_visible()
 first=turn(page,390,844);assert first==seen,(first,seen);assert page.locator('#chart-sheet').is_visible() and page.evaluate('nagi.grid.unfolded')==seen and page.evaluate("nagi.audioState")=='suspended'
 page.locator('#fold-chart').tap();page.wait_for_function("nagi.audioState==='running'")
 # 4. On the water: the crossing arrives, and the far shore waits for the phone to stand.
 page.locator('#open-book').tap();page.locator('#take-ferry').tap();page.wait_for_function('nagi.crossing');turn(page,844,390)
 page.wait_for_function("nagi.stage==='bay'&&!nagi.crossing&&nagi.audioState==='suspended'",timeout=60000);assert cover(page)==asks
 turn(page,390,844);page.wait_for_function("nagi.audioState==='running'");assert not page._errors,page._errors;page.context.close()
 print('a phone on its side: title, walk, travel book and crossing rest, and carry on upright',flush=True)

 # 5. Wide windows: three to four, in the middle, everything inside it, and nothing outside it can be pressed. The window
 # changes its shape while the walk goes on.
 for mobile,sizes in ((False,((1440,900),(1920,1080),(800,480))),(True,((1024,768),(768,1024),(390,844)))):
  page=open_page(size=sizes[0],mobile=mobile);started(page)
  for size in sizes:
   turn(page,*size);width=min(size[0],size[1]*.75);left=(size[0]-width)/2;page.wait_for_function('([w,h])=>{const n=document.querySelector("#world");return Math.abs(n.width-w)<=1&&n.height===h;}',arg=[width,size[1]])
   box=page.locator('#world').bounding_box();assert abs(box['x']-left)<1 and box['y']==0 and abs(box['width']-width)<1 and box['height']==size[1],(size,box)
   for part in ('#open-book','#automap','#compass','#place',*(('#side-left','#step-back','#side-right') if mobile else ())):
    b=page.locator(part).bounding_box();assert b and b['x']>=left-1 and b['x']+b['width']<=left+width+1 and b['y']>=0 and b['y']+b['height']<=size[1],(size,part,b)
   if left>20 and not mobile:
    still='[nagi.position,nagi.grid.steps,nagi.grid.turns,nagi.grid.bumps]';before=page.evaluate(still);page.mouse.click(left/2,size[1]*.8);page.mouse.click(size[0]-left/2,size[1]*.8);page.wait_for_timeout(500);assert page.evaluate(still)==before,size
    page.mouse.click(size[0]/2,size[1]*.8);page.wait_for_function(f'nagi.grid.steps+nagi.grid.bumps>{before[1]+before[3]}&&!nagi.grid.busy')
   page.keyboard.press('h');b=page.locator('#travel-book').bounding_box();assert b and b['x']>=left-1 and b['x']+b['width']<=left+width+1 and b['height']<=size[1],(size,b)
   # The unfolded map keeps to the picture too, and its land takes most of the sheet (D049).
   page.keyboard.press('m');b=page.locator('#chart-sheet').bounding_box();land=page.locator('#chart').bounding_box();assert b and b['x']>=left-1 and b['x']+b['width']<=left+width+1 and b['y']>=0 and b['y']+b['height']<=size[1] and land['height']>.38*b['height'] and land['width']>.9*b['width'],(size,b,land)
   for part in ('#close-chart','#chart-whole','#chart-here','#fold-chart'):n=page.locator(part).bounding_box();assert n['height']>=44 and n['x']>=b['x'] and n['x']+n['width']<=b['x']+b['width'] and n['y']+n['height']<=b['y']+b['height'],(size,part,n,b)
   page.keyboard.press('m');assert not page.locator('#chart-sheet').is_visible();page.keyboard.press('h')
   page.keyboard.press('h');assert not page.locator('#travel-book').is_visible() and page.evaluate('document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight')
  assert not page._errors,page._errors;page.context.close()
 browser.close()
print('one upright picture in every window, with everything inside it, passed')
