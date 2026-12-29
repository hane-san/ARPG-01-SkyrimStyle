// 遊び心地の調整卓 (D032): every number that decides how grid travel feels, in one place, for all the islands together.
//
// To change the game for good, change the first number of a line here, or let `npm run tune -- "<link>"` do it.
// To try numbers while playing, open the page with ?tune=1: the panel (tune.js) moves these same values at once.
// ?tune=turn.quarter:0.8,look.fov:52 starts with those two changed, so a link carries a whole set. Nothing is stored.
//
// Not here on purpose: the size of a cell and the room around a body (they decide which ways are open, so the maps and
// their checks depend on them), and the free walking of ?grid=0, which movement.js keeps as it was.
// No DOM, WebGL or audio.
//
// Each line: id: [value, lowest, highest, step, unit, short name, what it does]
export const FEEL_TABLE=Object.freeze({
 walk:{title:'歩く',knobs:{
  flick:[.45,.2,.9,.01,'秒','一歩の長さ','はじいて進む一歩、横歩き、後ろ歩きにかける時間'],
  rest:[.1,0,.5,.01,'秒','一歩のあとの間','押したままのとき、次の一歩までの休み'],
  runAfter:[3,0,8,1,'歩','走り出すまで','遠い島で、押したまま何歩あるくと走り出すか'],
  run:[.4,.18,.8,.01,'秒','走る一歩','遠い島で走っているとき、1マスにかける時間'],
  glide:[.4,.18,.8,.01,'秒','キーで歩く一歩','キーを押し続けたとき、1マスにかける時間'],
  quick:[.29,.15,.6,.01,'秒','Shiftの一歩','Shiftを押しながら歩くとき、1マスにかける時間'],
  swing:[.62,.4,1,.01,'','向きを変えられる所','一歩が終わる前に、次の向きへ回りはじめられる位置（1で終わりまで待つ）'],
  bump:[.26,.1,.6,.01,'秒','行き止まり','壁に軽く触れて戻る動きの時間']
 }},
 turn:{title:'向きを変える',knobs:{
  quarter:[.7,.3,1.4,.01,'秒','90度の時間','左右へはじいて、向きが変わりきるまで'],
  about:[.95,.4,1.8,.01,'秒','振り返る時間','Xキーで後ろを向くまで'],
  rise:[.8,.3,2,.05,'','出だし','小さいほどすぐ動き出し、大きいほどゆっくり動き出す'],
  settle:[2.4,1,4,.1,'','止まりぎわ','大きいほど、終わりの減速が長くやわらかい'],
  pause:[.2,0,.6,.01,'秒','続けて回る間','押し続けて回るとき、90度ごとの休み'],
  chain:[.8,.4,1,.01,'','次を受けはじめる所','回り終わる前に次のはじきをつなげる位置（1で終わりまで待つ）'],
  stride:[.55,.4,1,.01,'','歩き出せる所','回り終わる前に、次の一歩を踏み出せる位置（1で終わりまで待つ）']
 }},
 look:{title:'押し込んで見る',knobs:{
  hold:[.28,.06,.6,.01,'秒','押し込みの長さ','指がこの時間止まっていると、拡大がはじまる'],
  patience:[.22,0,.6,.01,'秒','歩いた直後の用心','歩いている間と直後は、押し込みにこれだけ長くかかる'],
  fov:[48,30,66,1,'度','拡大したときの画角','小さいほど大きく拡大する（ふだんは68度）'],
  zoomIn:[4.2,1.5,12,.1,'','近づく速さ','大きいほど速く拡大する'],
  zoomOut:[5.4,1.5,12,.1,'','もどる速さ','大きいほど速くもとの大きさにもどる'],
  slide:[340,120,700,10,'px','見渡す重さ','指をこの長さすべらせると90度ぶん。大きいほどゆっくり見渡す'],
  limit:[.5,.2,.9,.05,'×90度','見渡せる幅','左右に見渡せる限界（0.5で45度）'],
  follow:[12,3,30,.5,'','目のついてくる速さ','すべらせた指に、目がついてくる速さ'],
  back:[6,2,20,.5,'','正面へもどる速さ','指をはなしたあと、正面へもどる速さ']
 }},
 touch:{title:'指の感じ方',knobs:{
  swipe:[22,8,60,1,'px','はじきと見なす長さ','これより長くすべらせると、はじいたことになる'],
  still:[10,3,24,1,'px','動いていないと見なす幅','これより小さい指のぶれは無視する'],
  calm:[4,1,12,1,'px','止まっている指のゆれ','これより大きく動くあいだは、押し込みの時間を数え直す'],
  edge:[14,0,40,1,'px','端をにぎる指','画面の左右と下の端からこの幅で触れた指は、拡大も一歩もはじめない'],
  near:[10,0,28,1,'px','ボタンの押しまちがい','ボタンからこの幅だけ外した軽いタップは、そのボタンを押したことになる'],
  stray:[1.8,1,4,.1,'倍','歩く指の横ぶれ','歩いている指は、横へ縦のこの倍すべって、はじめて見渡しになる']
 }},
 eye:{title:'目の高さ',knobs:{
  height:[1.63,1.1,2.2,.01,'m','目の高さ','地面から目までの高さ'],
  settle:[.1,.03,.4,.01,'秒','坂でのやわらかさ','坂や段で、目の高さが追いつくまで'],
  lift:[.16,0,.3,.01,'','縦画面の見上げ','大きいほど、縦画面で足もとより先の景色が広く入る']
 }},
 air:{title:'空気の移り変わり',knobs:{
  home:[.7,.1,3,.05,'','はじめの島の空','門をくぐったあと、空の色が変わる速さ'],
  far:[.42,.1,3,.02,'','遠い島の空','区域をまたいだあと、空と光が変わる速さ'],
  cliff:[90,20,300,5,'秒','崖の空が暮れるまで','雪嶺の崖に着いてから、青い空が夕暮れになりきるまで'],
  dwell:[.6,.1,2,.05,'秒','区域が変わるまで','遠い島で、隣の区域に入ってから曲と名前が変わるまで']
 }},
 words:{title:'言葉',knobs:{
  place:[3.8,1.5,8,.1,'秒','地名の長さ','区域や場所の名前が出ている時間'],
  still:[1.6,.4,4,.1,'秒','景色の言葉まで','立ち止まってから、景色の言葉が出るまで']
 }},
 sound:{title:'音',knobs:{
  music:[1,0,2,.05,'','曲','流れている曲の大きさ。0で鳴らない'],
  sea:[.32,0,1,.02,'','波と風','ずっと鳴っている波と風の大きさ'],
  steps:[.45,0,1.2,.05,'','足音','歩いたときの足音の大きさ'],
  near:[.5,0,1,.05,'','そばの音','石の回廊で返る足音と、休憩小屋の軒で鳴る器の大きさ'],
  fade:[1.6,.4,5,.1,'秒','曲の入れ替わり','前の曲から次の曲へ、重なりながら替わる時間']
 }}
});

// The values the game reads, as FEEL.turn.quarter. Read them when they are used, never into a constant, so a change
// made while playing is felt at once.
export const FEEL={};
export const FEEL_KNOBS=[];
for(const [group,{title,knobs}] of Object.entries(FEEL_TABLE)){
 FEEL[group]={};
 for(const [name,[value,min,max,step,unit,label,note]] of Object.entries(knobs)){
  FEEL[group][name]=value;FEEL_KNOBS.push(Object.freeze({id:group+'.'+name,group,name,title,value,min,max,step,unit,label,note}));
 }
}
const byId=new Map(FEEL_KNOBS.map(k=>[k.id,k]));
// A value on its own step and inside its range, without the tails of binary fractions.
export function feelRound(knob,value){
 const n=Math.round((value-knob.min)/knob.step),v=Math.min(knob.max,Math.max(knob.min,knob.min+n*knob.step));
 return Number(v.toFixed(4));
}
export function setFeel(id,value){
 const knob=byId.get(id),v=Number(value);if(!knob||!Number.isFinite(v)||value==='')return false;
 FEEL[knob.group][knob.name]=feelRound(knob,v);return true;
}
export function resetFeel(){for(const k of FEEL_KNOBS)FEEL[k.group][k.name]=k.value;}
// "turn.quarter:0.8,look.fov:52" — only what differs from the shipped values, in the order of the table.
export const feelText=()=>FEEL_KNOBS.filter(k=>FEEL[k.group][k.name]!==k.value).map(k=>k.id+':'+FEEL[k.group][k.name]).join(',');
// Anything unknown or unreadable is left out; the rest still applies. Returns how many values were taken.
export function readFeel(text){
 let taken=0;for(const part of String(text||'').split(',')){const at=part.indexOf(':');if(at>0&&setFeel(part.slice(0,at).trim(),part.slice(at+1).trim()))taken++;}
 return taken;
}
