"""The tuning panel (D032): never there unless asked for; with ?tune it keeps to the upper half, changes the game at once, lives in the address only, and works in the single file."""
import os,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
# The last camera matrix the game sent: the lens lift is part of it, so a changed number shows here without any test access.
camera="const set=WebGLRenderingContext.prototype.uniformMatrix4fv;WebGLRenderingContext.prototype.uniformMatrix4fv=function(l,t,v){if(v.length===16)window._vp=Array.from(v);return set.call(this,l,t,v);};"
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  def open_page(path,size=(390,844)):
   context=browser.new_context(viewport={'width':size[0],'height':size[1]},is_mobile=True,has_touch=True);page=context.new_page();page._errors=[];page._asked=[];page._cdp=context.new_cdp_session(page)
   page.on('pageerror',lambda e:page._errors.append(str(e)));page.on('request',lambda r:page._asked.append(r.url));page.add_init_script(camera)
   page.goto(base+path,wait_until='networkidle');page.wait_for_function('!!window._vp&&!document.querySelector("#begin").disabled',timeout=60000);return page
  def start(page):
   page.locator('#begin').tap();page.wait_for_function('getComputedStyle(document.querySelector("#arrival")).visibility==="hidden"')
  def touch(page,kind,x=0,y=0):page._cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y,'id':1}]})
  def lift(page):page.wait_for_timeout(120);return page.evaluate('_vp.slice()')
  def far_apart(a,b):return max(abs(x-y) for x,y in zip(a,b))
  # The game as everybody opens it: no panel, and its file is never asked for.
  plain=open_page('dist/index.html');start(plain)
  assert plain.locator('#tune').count()==0 and not any('tune.js' in url for url in plain._asked)
  assert any('/dist/feel.js' in url for url in plain._asked) and not plain._errors,plain._errors
  untouched=lift(plain);plain.close()
  # A phone held upright.
  page=open_page('dist/index.html?tune=1&probe=kept');assert not page.locator('#tune').is_visible(),'not on the title screen';start(page)
  assert far_apart(lift(page),untouched)<1e-6,'opening the panel changes nothing by itself'
  tab=page.get_by_role('button',name='調整',exact=True);box=tab.bounding_box()
  for other in ('#compass','#place-jp','#place-en'):
   b=page.locator(other).evaluate('e=>{const r=document.createRange();r.selectNodeContents(e);const b=(e.childNodes.length?r:e).getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height};}')
   assert box['x']>=b['x']+b['width'] or b['x']>=box['x']+box['width'] or box['y']>=b['y']+b['height'] or b['y']>=box['y']+box['height'],(other,box,b)
  tab.tap();sheet=page.locator('#tune .sheet');b=sheet.bounding_box();assert b['y']+b['height']<=844/2,b;assert b['x']>=0 and b['x']+b['width']<=390
  assert page.evaluate("[...document.querySelectorAll('#tune button,#tune select,#tune input')].filter(e=>e.offsetParent).every(e=>e.getBoundingClientRect().height>=44)"),'every control is big enough for a thumb'
  assert page.evaluate("document.elementFromPoint(195,560).id")=='world','the lower half still belongs to the island'
  page.locator('#tune select').select_option('eye');row=page.locator('[data-knob="eye.lift"]');row.scroll_into_view_if_needed()
  before=lift(page)
  for _ in range(4):row.get_by_role('button',name='を上げる').tap()
  assert row.locator('output').inner_text().startswith('0.2'),row.locator('output').inner_text()
  assert far_apart(lift(page),before)>.02,'the view follows the number at once'
  page.wait_for_function('location.search==="?probe=kept&tune=eye.lift:0.2"',timeout=5000)
  # The list scrolls under a finger, even one that lands on a slider, without moving that slider, and the keys are back on the island afterwards.
  page.locator('#tune select').select_option('look');a=page.locator('#tune .rows').bounding_box();touch(page,'touchStart',a['x']+60,a['y']+a['height']-20)
  for k in range(1,9):touch(page,'touchMove',a['x']+60,a['y']+a['height']-20-k*14);page.wait_for_timeout(16)
  touch(page,'touchEnd');page.wait_for_timeout(200);assert page.locator('#tune .rows').evaluate('e=>e.scrollTop')>40;assert page.locator('#tune .changed').count()==1
  assert page.evaluate('document.activeElement.id')=='world'
  # A flick in the lower half still walks one cell while the panel is open.
  here=lift(page);touch(page,'touchStart',195,640);touch(page,'touchMove',195,560);touch(page,'touchEnd');page.wait_for_timeout(2500);assert far_apart(lift(page),here)>.5,'walked on'
  # The travel book covers everything, so the panel steps aside; then all the numbers go back at once.
  page.locator('#open-book').tap();page.wait_for_timeout(200);assert not sheet.is_visible();page.locator('#resume-journey').tap();page.wait_for_timeout(200);assert sheet.is_visible()
  page.get_by_role('button',name='ぜんぶ戻す').tap();page.wait_for_function('location.search==="?probe=kept&tune=1"',timeout=5000);assert page.locator('#tune .changed').count()==0
  assert page.evaluate('Object.keys(localStorage).length+Object.keys(sessionStorage).length')==0 and not page._errors,page._errors
  page.close()
  # A link carries its numbers, also into the single file; on its side a phone keeps the panel at the edge.
  single=open_page('dist/nagi-standalone.html?tune=eye.lift:0,turn.quarter:0.9',(844,390));start(single);single.get_by_role('button',name='調整',exact=True).tap()
  single.locator('#tune select').select_option('turn');assert single.locator('[data-knob="turn.quarter"] output').inner_text()=='0.9 秒（もと 0.7）'
  b=single.locator('#tune .sheet').bounding_box();assert b['x']+b['width']<=844/2,b
  for bar in ('#side-left','#open-book','#step-back','#automap','#side-right'):
   o=single.locator(bar).bounding_box();assert o and (b['y']+b['height']<=o['y'] or b['x']+b['width']<=o['x']),(bar,o,b)
  single.set_viewport_size({'width':390,'height':844});single.wait_for_timeout(400);flat=lift(single);single.locator('#tune select').select_option('eye')
  up=single.locator('[data-knob="eye.lift"]').get_by_role('button',name='を上げる');up.scroll_into_view_if_needed();up.tap();up.tap();assert far_apart(lift(single),flat)>.01,'the single file reads the same numbers'
  assert not single._errors,single._errors
  browser.close()
 print('tuning panel: absent by default; upper half only, live values, address only, scrolling, walking on, travel book, reset, single file and landscape passed',flush=True)
finally:server.shutdown();server.server_close()
