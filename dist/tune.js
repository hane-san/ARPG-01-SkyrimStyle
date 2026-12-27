// The tuning panel (D032). It is fetched only when the page is opened with ?tune, for the producer and whoever builds the
// game: the numbers of feel.js as sliders in the upper part of the screen, while the lower half goes on walking. The
// address always holds what has been changed, so a reload keeps it and a copied link hands it on. Nothing is stored.
const {FEEL,FEEL_TABLE,FEEL_KNOBS,setFeel,resetFeel,feelText}=await import('./feel.js'+new URL(import.meta.url).search);
const STYLE=`
#tune{position:fixed;z-index:3;top:calc(var(--safe-top) + 8px);left:max(8px,var(--safe-left));right:max(8px,var(--safe-right));max-width:430px;color:#f3f0e2;font:12px/1.5 'Hiragino Kaku Gothic ProN',system-ui,sans-serif;pointer-events:none}
#tune button{min-width:0;min-height:44px;margin:0;padding:0 12px;border:1px solid #f3f0e23d;border-radius:8px;background:#24404ad9;color:inherit;font:inherit;letter-spacing:.02em;pointer-events:auto;touch-action:manipulation}
#tune [hidden]{display:none!important}
#tune>button{display:block;margin:0 52px 0 auto}
#tune .sheet{display:flex;flex-direction:column;max-height:calc(46dvh - var(--safe-top) - 8px);border:1px solid #f3f0e233;border-radius:12px;background:#1b3038eb;box-shadow:0 6px 24px #0f1c2266;pointer-events:auto;overflow:hidden}
#tune .top{display:flex;gap:6px;padding:6px}#tune .top select{flex:1;min-width:0;min-height:44px;padding:0 10px;border:1px solid #f3f0e23d;border-radius:8px;background:#24404a;color:inherit;font-family:inherit;font-size:16px;font-weight:600}
#tune .rows{overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:0 10px;-webkit-overflow-scrolling:touch}
#tune .row{padding:7px 0 9px;border-top:1px solid #f3f0e21f}
#tune .row b{font-weight:600}#tune .row output{float:right;font-variant-numeric:tabular-nums}#tune .row.changed output{color:#ffc98a}#tune .row small{display:block;color:#f3f0e2a8;font-size:10.5px;line-height:1.5}
#tune .line{display:grid;grid-template-columns:44px 1fr 44px;gap:8px;align-items:center;margin-top:3px}#tune .line button{padding:0;font-size:18px}
#tune input{width:100%;height:44px;margin:0;accent-color:#ffbb77;touch-action:pan-y;pointer-events:auto}
#tune .foot{display:flex;gap:6px;padding:6px;border-top:1px solid #f3f0e21f}#tune .foot button{flex:1;padding:0 4px}
#tune .said{padding:0 10px 8px;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
.reading #tune,body:not(.playing) #tune{display:none}
@media(max-height:600px) and (orientation:landscape){#tune{right:auto;width:300px}#tune .sheet{max-height:calc(100dvh - var(--safe-top) - var(--safe-bottom) - 96px)}}
`;
const make=(tag,props={},...children)=>{const n=Object.assign(document.createElement(tag),props);n.append(...children);return n;};
const show=(knob,v)=>v+(knob.unit?' '+knob.unit:'');
// The address with the current values in it; the rest of it stays as it was.
export function tunedAddress(){
 const url=new URL(location.href),rest=url.search.replace(/^\?/,'').split('&').filter(p=>p&&!/^tune(=|$)/.test(p));
 url.search='?'+[...rest,'tune='+(feelText()||'1')].join('&');return url.href;
}
export function openTunePanel({canvas,changed}){
 const rows=new Map(),list=make('div',{className:'rows'}),said=make('div',{className:'said',hidden:true}),pick=make('select');
 pick.setAttribute('aria-label','調整する項目');
 for(const [group,{title}] of Object.entries(FEEL_TABLE))pick.append(make('option',{value:group,textContent:title}));
 const refresh=()=>{
  for(const [knob,row] of rows){const v=FEEL[knob.group][knob.name],own=v===knob.value;row.node.classList.toggle('changed',!own);row.range.value=v;row.out.textContent=show(knob,v)+(own?'':'（もと '+knob.value+'）');}
  for(const o of pick.options){const n=FEEL_KNOBS.filter(k=>k.group===o.value&&FEEL[k.group][k.name]!==k.value).length;o.textContent=FEEL_TABLE[o.value].title+(n?'　●'+n:'');}
 };
 // The keys go back to the walk as soon as a finger or the mouse lets go of the panel.
 let touched=false;const walkOn=()=>{if(touched&&!/^(SELECT)$/.test(document.activeElement?.tagName||''))canvas.focus({preventScroll:true});touched=false;};
 // The address follows once a slider rests: Safari refuses more than about a hundred changes of it in half a minute.
 let writing=0;const settle=()=>{said.hidden=true;refresh();changed();clearTimeout(writing);writing=setTimeout(()=>{try{history.replaceState(null,'',tunedAddress());}catch{}},150);};
 const set=(knob,v)=>{if(setFeel(knob.id,v))settle();};
 for(const knob of FEEL_KNOBS){
  const now=()=>FEEL[knob.group][knob.name],out=make('output'),range=make('input',{type:'range',min:knob.min,max:knob.max,step:knob.step});
  range.setAttribute('aria-label',knob.label+'：'+knob.note);range.addEventListener('input',()=>set(knob,range.value));
  // A finger that lands on a slider but goes up or down is scrolling the list: the browser then takes the touch over, and
  // whatever the slider made of it is put back.
  let held=null;range.addEventListener('pointerdown',()=>{held=now();},true);range.addEventListener('pointercancel',()=>{if(held!==null&&held!==now())set(knob,held);held=null;});
  const by=(sign,text,name)=>{const b=make('button',{type:'button',textContent:text});b.setAttribute('aria-label',knob.label+name);b.addEventListener('click',()=>set(knob,now()+sign*knob.step));return b;};
  const node=make('div',{className:'row'},out,make('b',{textContent:knob.label}),make('small',{textContent:knob.note}),make('div',{className:'line'},by(-1,'−','を下げる'),range,by(1,'＋','を上げる')));
  node.dataset.group=knob.group;node.dataset.knob=knob.id;rows.set(knob,{node,out,range});list.append(node);
 }
 const turnTo=group=>{for(const [knob,{node}] of rows)node.hidden=knob.group!==group;list.scrollTop=0;};
 pick.addEventListener('change',()=>{turnTo(pick.value);pick.blur();canvas.focus({preventScroll:true});});
 const button=(text,action)=>{const b=make('button',{type:'button',textContent:text});b.addEventListener('click',action);return b;};
 const sheet=make('section',{className:'sheet'}),tab=button('調整',()=>open(true));sheet.setAttribute('aria-label','遊び心地の調整');
 const open=on=>{sheet.hidden=!on;tab.hidden=on;};
 const copy=button('リンクをコピー',async()=>{
  const link=tunedAddress();let copied=false;try{await navigator.clipboard.writeText(link);copied=true;}catch{}
  said.textContent=copied?'コピーしました。このリンクを渡すと、同じ手ざわりで始まります。':link;said.hidden=false;
 });
 sheet.append(make('div',{className:'top'},pick,button('たたむ',()=>open(false))),list,said,make('div',{className:'foot'},copy,button('ぜんぶ戻す',()=>{resetFeel();settle();})));
 const root=make('div',{id:'tune'},make('style',{textContent:STYLE}),tab,sheet);
 // Nothing pressed here reaches the island underneath.
 // (the page swallows a quick second tap elsewhere, so that it never zooms; here two quick taps are two steps).
 root.addEventListener('touchend',e=>e.stopPropagation());root.addEventListener('pointerdown',()=>{touched=true;});root.addEventListener('pointerup',()=>setTimeout(walkOn));root.addEventListener('pointercancel',()=>setTimeout(walkOn));
 document.body.append(root);turnTo(pick.value);refresh();open(false);return root;
}
