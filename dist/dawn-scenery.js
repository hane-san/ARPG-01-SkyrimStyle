// Everything that stands on the island of the dawn flower (D031): the plants of a warm coast, a village of coral walls and
// red tiles, a castle for the evening sun, a hall on the sea floor. dawn-land.js lays the ground, dawn-folk.js brings what moves.
const {DAWN_CELL:C,CROWN,HEAVEN,planAt,levelAt,dawnGround,dawnHeight,dawnGoals,dawnZone,dawnRandom,dawnWays,dawnEver,dawnEverStep,isFloor}=await import('./dawn-map.js'+new URL(import.meta.url).search);
const {Mesh,hex,blend,tone,PAINT,GROUND,LEAF,SHINE,PANEL}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {createLanes}=await import('./grid.js'+new URL(import.meta.url).search);
const {bakeDawnMap,buildDawnLand,STONE,TILE,ROCK,CLOTH,CLOUD,noise,hillAt}=await import('./dawn-land.js'+new URL(import.meta.url).search);
const {buildDawnMyth}=await import('./dawn-myth.js'+new URL(import.meta.url).search);
const {buildDawnFolk}=await import('./dawn-folk.js'+new URL(import.meta.url).search);
const {createAnswers}=await import('./answers.js'+new URL(import.meta.url).search),{buildDawnWonders,dawnCleared}=await import('./dawn-wonders.js'+new URL(import.meta.url).search);
const {sin,cos,abs,min,max,hypot,round,floor,ceil,PI,sqrt,atan2}=Math,TAU=PI*2,key=(i,j)=>i+','+j;
export const DAWN_PAL=Object.freeze(Object.fromEntries(Object.entries({
 coral:'e9ddc1',white:'f8f3e4',plaster:'f4ecd9',tile:'cf6a45',tile2:'bd5638',vermilion:'dc4632',vermilion2:'b83428',gold:'eebd4f',gold2:'f6d57c',indigo:'2f4c8c',indigo2:'5a7cc0',ink:'2e2f42',
 leaf:'5da545',leaf2:'8fc455',leaf3:'3d8449',palm:'74b04a',palm2:'4d9048',palmBark:'a68e6e',banana:'86c557',banana2:'b0d564',mangrove:'57934a',adan:'719f4e',fruit:'f28c3a',moss:'7f9c4b',fern:'4f9a5c',dark:'2f6d4a',
 hibiscus:'ec3f45',bougain:'dd4f97',yellow:'f8ce45',lilac:'b18bd6',lily:'fdf8ec',deigo:'e2432f',pink:'f4a3b8',plume:'f3dfd0',straw:'dcc382',
 wood:'8d644a',wood2:'b98f60',bark:'9c866b',bark2:'7a6856',rope:'d6c290',iron:'4c5058',
 cpink:'f08f8d',corange:'f5a45f',cblue:'67b9d4',cviolet:'a272c6',cgreen:'79c79c',shell:'fcebdc',skin:'c98f68'
}).map(([k,v])=>[k,hex(v)])));
const P=DAWN_PAL;

export function buildDawnScenery(state){
 const rnd=dawnRandom(1713),chunks=[],buckets=new Map(),glows=[],signs=[],movers=[],people=[],casts=[],sheer=new Mesh(2048),SPAN=8*C;
 const LAYERS={solid:{range:900,mirror:130},wood:{range:900,mirror:48},stem:{range:180,mirror:false},detail:{range:125,mirror:false},trim:{range:128,mirror:false},near:{range:78,mirror:false},far:{range:4000,mirror:true},ground:{range:900,mirror:false},deep:{range:330,mirror:false},heaven:{range:4000,mirror:false}};
 // Where something waits (D046) the wood steps back: what would have grown there is drawn on a sheet nobody keeps, so that every
 // random number is still drawn and nothing else on the island moves.
 const spare=new Mesh(4096),cleared=dawnCleared();spare.sprays=true;let clearing=false;
 const mesh=(x,z,layer='solid')=>{if(clearing){spare.n=0;spare.sway=0;return spare;}const k=layer+':'+floor(x/SPAN)+','+floor(z/SPAN);let m=buckets.get(k);if(!m){m=new Mesh();m.sprays=true;m.layer=layer;buckets.set(k,m);}m.sway=0;return m;};
 const single=(layer='solid')=>{const m=new Mesh();m.sprays=true;m.layer=layer;buckets.set(layer+':own'+buckets.size,m);return m;};
 const glow=(x,y,z,size,colour,kind=0)=>clearing||glows.push(x,y,z,size,colour[0],colour[1],colour[2],kind/4);
 const sign=(text,x,y,z,w,h,yaw=0,style='plate')=>signs.push({text,x,y,z,w,h,yaw,style});
 const cast=(x,z,rx,rz,height,soft=0)=>clearing||casts.push([x,z,rx,rz,height,soft]);
 const WARM=hex('ffc27a'),COOL=hex('9fe6d8'),ROSE=hex('ff9fb4'),STAR=hex('dfe6ff'),ground=dawnGround;
 const kit={found:t=>dawnGoals.reduce((n,g)=>n+state.amount(g.id,t,2,6),0),rnd,mesh,single,glow,sign,cast,movers,people,signs,sheer,P,C,ground,WARM,COOL,ROSE,STAR,state,answers:createAnswers({cell:C}),lanes:createLanes({cell:C,open:dawnEver,step:dawnEverStep})};const {off}=kit.lanes;
 const land=buildDawnLand(kit);
 const near=(i,j,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(dawnEver(i+a,j+b))return true;return false;};
 const pick=l=>l[floor(rnd()*l.length)];

 // ---- Plants ----
 const L={broad:[P.leaf,P.leaf2,P.leaf3],deep:[P.leaf3,P.dark,P.fern],gajumaru:[P.leaf3,P.leaf,P.moss],fukugi:[P.dark,P.leaf3,hex('5b9a4d')],mangrove:[P.mangrove,P.leaf,hex('8ab558')],adan:[P.adan,P.palm,P.leaf2],bougain:[P.bougain,hex('ee77b2'),P.bougain],hibiscus:[P.leaf3,P.leaf,P.leaf3],deigo:[P.deigo,hex('f0603f'),P.leaf],plumeria:[P.lily,hex('fff0c0'),P.leaf],
  coralpink:[P.cpink,hex('f7b6a8'),P.corange],coralblue:[P.cblue,hex('9fd8df'),P.cviolet],weed:[hex('8aa65a'),hex('b7b064'),P.cgreen]};
 for(const [k,v] of [['broad',0],['deep',0],['gajumaru',0],['fukugi',7],['mangrove',0],['adan',5],['bougain',3],['hibiscus',7],['deigo',3],['plumeria',6],['coralpink',5],['coralblue',5],['weed',5]])L[k].leaf=v;
 // A cloud of leaves: large sprays that hold from afar, small ones for whoever comes near.
 const crown=(x,y,z,r,flat,colours,size=.6,dense=1)=>{mesh(x,z,'wood').mat(LEAF,0,0,rnd()*255).leaves(rnd,x,y,z,r,r*flat,r,round((r*r*1.9+7)*dense),size*1.35,colours);mesh(x,z,'trim').mat(LEAF,0,0,rnd()*255).leaves(rnd,x,y,z,r*1.05,r*flat*1.06,r*1.05,round((r*r*2.0+7)*dense),size*.92,colours);};
 const bush=(x,z,r,h,colours,y=ground(x,z))=>{mesh(x,z,'stem').mat(LEAF,0,0,rnd()*255).leaves(rnd,x,y+h*.45,z,r,h*.6,r,round(9+r*7),.42+r*.16,colours);mesh(x,z,'near').mat(LEAF,0,0,rnd()*255).leaves(rnd,x,y+h*.5,z,r*1.06,h*.62,r*1.06,round(16+r*10),.30,colours);};
 // A flower of five petals facing outward and a little up.
 const bloom=(m,x,y,z,r,c,heart,face=rnd()*TAU,up=.5)=>{const n=[sin(face)*(1-up),up,cos(face)*(1-up)],l=hypot(...n),e=[cos(face),0,-sin(face)],w=[(n[1]*e[2]-n[2]*e[1])/l,(n[2]*e[0]-n[0]*e[2])/l,(n[0]*e[1]-n[1]*e[0])/l],p=(a,q,o=0)=>[0,1,2].map(k=>[x,y,z][k]+(e[k]*cos(a)+w[k]*sin(a))*q+n[k]/l*o);m.mat(LEAF,0,0,1).col(c);for(let k=0;k<5;k++){const a=k/5*TAU;m.quad([x,y,z],p(a-.5,r*.72,r*.22),p(a,r,r*.30),p(a+.5,r*.72,r*.22),[.72,1,1.06,1]);}m.mat(PAINT).col(heart).strut([x,y,z],[x+n[0]/l*r*.8,y+n[1]/l*r*.8,z+n[2]/l*r*.8],r*.055);};
 const hibiscus=(x,z,r=.9,h=1.5,y=ground(x,z),c=P.hibiscus)=>{bush(x,z,r,h,L.hibiscus,y);const m=mesh(x,z,'near');for(let k=0;k<7;k++){const a=rnd()*TAU,q=.75+.35*rnd();bloom(m,x+cos(a)*r*q,y+h*(.35+.75*rnd()),z+sin(a)*r*q,.17,c,P.yellow,PI/2-a,.35);}};
 // One long feathered leaf: a drooping rib with pairs of leaflets.
 function frond(m,[x,y,z],g,len,rise,drop,wide,c,pairs=8){
  const cx=cos(g),cz=sin(g),at=t=>[x+cx*len*t*(1-.12*t),y+rise*t-drop*t*t,z+cz*len*t*(1-.12*t)];m.mat(LEAF,0,0,2);
  for(let k=0;k<pairs;k++){const t=.08+.90*k/pairs,a=at(t),b=at(t+.84/pairs),w=wide*sin(PI*min(1,.24+t*.80))**.8,tip=at(min(1.04,t+.26));m.col(tone(c,.82+.26*((k*7)%5)/5));for(const s of [-1,1]){const e=[tip[0]-cz*s*w,tip[1]-w*.38,tip[2]+cx*s*w];s>0?m.tri(a,b,e,[.72,.8,1.08],[.2,.3,.9]):m.tri(b,a,e,[.8,.72,1.08],[.3,.2,.9]);}}
  m.col(tone(c,.7)).strut(at(0),at(.5),.045*len/3,.02);
 }
 function palm(x,z,h=9,dir=rnd()*TAU,lean=.22,y=ground(x,z)){
  const m=mesh(x,z,'wood'),n=8,at=t=>[x+cos(dir)*h*lean*t*t,y-.3+(h+.3)*t,z+sin(dir)*h*lean*t*t];m.mat(PAINT,50,20,rnd()*99).col(P.palmBark);for(let k=0;k<n;k++){const r=k===0?.34:.23-.009*k;m.col(tone(P.palmBark,.86+.16*(k%2))).strut(at(k/n),at((k+1)/n),r,.215-.009*k);}
  const top=at(1),f=12+floor(rnd()*3);for(let k=0;k<f;k++){const e=k/f;frond(m,top,k*2.4+dir,2.9+h*.13+.4*rnd(),1.9-2.2*e,2.0+.9*rnd(),.92,blend(P.palm,P.palm2,e),8);}
  const d=mesh(x,z,'detail').mat(PAINT,0,20,1);for(let k=0;k<6;k++){const a=k*1.1+dir;d.col(k%2?hex('9a7b3e'):hex('86a24a')).ball(top[0]+cos(a)*.34,top[1]-.32,top[2]+sin(a)*.34,.17,.2,.17,7,5);}
  cast(top[0],top[2],2.6,2.6,y+h+.4,1.5);
 }
 // The fan palm that likes quiet places: round pleated leaves on long stalks.
 function kuba(x,z,h=8,y=ground(x,z)){
  const m=mesh(x,z,'wood');m.mat(PAINT,40,30,rnd()*99).col(tone(P.bark,1.05)).lathe(x,y-.3,z,[[.30,0],[.20,.8],[.17,h*.6],[.19,h]],7);
  for(let k=0;k<13;k++){const g=k*2.4,e=k/13,lift=1.15-1.75*e,l=1.5+.5*rnd(),c=[x+cos(g)*l,y+h+l*lift*.72,z+sin(g)*l],r=1.35;m.mat(PAINT,0,0,1).col(P.leaf2).strut([x,y+h-.1,z],c,.035);const out=[cos(g),lift*.5-.25,sin(g)],o=hypot(...out),u=out.map(v=>v/o),s=[-sin(g),0,cos(g)];m.mat(LEAF,0,0,3);const p=(a,q,f=0)=>[0,1,2].map(i=>c[i]+(u[i]*cos(a)+s[i]*sin(a))*q+(i===1?-q*q*.17+f:0));for(let q=0;q<9;q++){const a=-1.75+q*3.5/9,b=a+3.5/9;m.col(tone(blend(P.palm,P.dark,e*.6),q%2?1.05:.84)).tri(c,p(a,r*.92,q%2?.05:-.05),p((a+b)/2,r*1.12),[.7,1,1],[.1,.8,1]);m.tri(c,p((a+b)/2,r*1.12),p(b,r*.92,q%2?-.05:.05),[.7,1,1],[.1,1,.8]);}}
  cast(x,z,2.3,2.3,y+h+1,1);
 }
 // Prop-rooted, spiral-leaved, guarding every beach: the first thicket of the oldest story.
 function adan(x,z,s=1,y=ground(x,z)){
  const m=mesh(x,z,'stem'),h=(1.5+1.4*rnd())*s,dir=rnd()*TAU,T=[x+cos(dir)*.8*s,y+h,z+sin(dir)*.8*s];m.mat(PAINT,30,20,rnd()*99).col(P.bark);m.strut([x,y+h*.4,z],T,.15*s,.12*s);for(let k=0;k<5;k++){const a=k/5*TAU+dir;m.strut([x+cos(a)*.75*s,y-.2,z+sin(a)*.75*s],[x,y+h*.52,z],.045*s,.06*s);}
  const head=(c,q)=>{for(let k=0;k<17;k++){const g=k*2.4,e=k/17,l=(1.35+.5*rnd())*q,up=1.25-1.35*e,w=.07*q,a=c,b=[c[0]+cos(g)*l*.55,c[1]+l*up*.55,c[2]+sin(g)*l*.55],t=[c[0]+cos(g)*l,c[1]+l*(up*.62-.42),c[2]+sin(g)*l],n=[-sin(g)*w,0,cos(g)*w];m.mat(LEAF,0,0,k).col(tone(blend(P.adan,P.palm,rnd()),.8+.3*rnd()));m.quad([a[0]-n[0],a[1],a[2]-n[2]],[a[0]+n[0],a[1],a[2]+n[2]],[b[0]+n[0],b[1],b[2]+n[2]],[b[0]-n[0],b[1],b[2]-n[2]],[.65,.65,1,1]);m.tri([b[0]-n[0],b[1],b[2]-n[2]],[b[0]+n[0],b[1],b[2]+n[2]],t,1.05,[.3,.3,1]);}};
  head(T,s);const S=[x-cos(dir+.7)*.7*s,y+h*.82,z-sin(dir+.7)*.7*s];m.mat(PAINT,30,20,3).col(P.bark).strut([x,y+h*.45,z],S,.10*s);head(S,s*.86);
  if(rnd()<.7){const f=mesh(x,z,'detail').mat(PAINT,0,0,1);for(let k=0;k<2;k++){const a=rnd()*TAU,X=T[0]+cos(a)*.34*s,Z=T[2]+sin(a)*.34*s,Y=T[1]-.34*s;for(let q=0;q<3;q++)f.col(q%2?P.fruit:hex('e9b23f')).ball(X,Y+.05*(1-q),Z,.17*s-.012*q*q,.075*s,.17*s-.012*q*q,9,4);}}
 }
 function cycad(x,z,s=1,y=ground(x,z)){const m=mesh(x,z,'stem'),h=(.7+.9*rnd())*s;m.mat(PAINT,10,60,rnd()*99).col(P.bark2).lathe(x,y-.2,z,[[.30*s,0],[.34*s,h*.4],[.27*s,h],[.12*s,h+.25]],8);for(let k=0;k<13;k++)frond(m,[x,y+h,z],k*2.4,1.75*s,1.5-1.6*k/13,1.15,.34*s,blend(P.leaf3,P.palm2,rnd()),7);if(rnd()<.4)m.mat(PAINT).col(hex('e0a04a')).ball(x,y+h+.22,z,.24*s,.28*s,.24*s,9,6);}
 function fern(x,z,h=3.4,y=ground(x,z)){const m=mesh(x,z,'trim');m.mat(PAINT,0,110,rnd()*99).col(tone(P.bark2,.86)).lathe(x,y-.2,z,[[.24,0],[.13,.7],[.12,h]],7);for(let k=0;k<11;k++)frond(m,[x,y+h,z],k*2.4,2.5+.4*rnd(),1.35-.9*k/11,1.7,.80,blend(P.fern,P.leaf2,rnd()*.6),6);cast(x,z,1.9,1.9,y+h+.5,.8);}
 function tuft(x,z,n=9,colours=[P.leaf,P.leaf2,P.palm],tall=.6,wide=.5,layer='near',y=ground(x,z)){const m=mesh(x,z,layer).mat(LEAF,0,0,rnd()*255);for(let k=0;k<n;k++){const a=rnd()*TAU,l=tall*(.55+.75*rnd()),q=wide*rnd(),X=x+cos(a)*q,Z=z+sin(a)*q,b=a+(rnd()-.5)*1.4,ox=cos(b)*l*.6,oz=sin(b)*l*.6,w=.03+.03*rnd()+tall*.02,at=(f,h,v)=>[X+ox*f-v*w*sin(b),y+l*h,Z+oz*f+v*w*cos(b)];m.col(tone(pick(colours),.82+.34*rnd()));m.quad(at(0,0,.55),at(0,0,-.55),at(.24,.52,-1),at(.24,.52,1),[.62,.62,.95,.95]);m.tri(at(.24,.52,1),at(.24,.52,-1),at(1,.96,0),1.06,[.35,.35,1]);}}
 // Broad paddles that the wind tears: thread-banana on the terraces, ordinary banana by the houses.
 function banana(x,z,h=3,y=ground(x,z),flower=false){
  const m=mesh(x,z,'stem'),turn=rnd()*TAU;m.mat(PAINT,20,30,rnd()*99).col(blend(P.banana2,P.bark,.35)).lathe(x,y-.1,z,[[.20,0],[.15,h*.35],[.09,h*.62]],7);
  for(let k=0;k<7;k++){const g=turn+k*2.4,e=k/7,l=h*(.62+.2*rnd()),up=1.5-1.15*e,w=.40+.08*rnd(),b=[x,y+h*.58,z],at=(t,s)=>{const q=l*t*(1-.10*t),d=w*s*sin(PI*min(1,.10+t*.92))**.6;return [b[0]+cos(g)*q-sin(g)*d,b[1]+l*(up*t*.72-.70*t*t)-abs(s)*w*.30,b[2]+sin(g)*q+cos(g)*d];};m.mat(LEAF,0,0,k);const c=blend(P.banana,P.banana2,rnd());for(let q=0;q<4;q++){const t0=.12+q*.22,t1=t0+.22;for(const s of [-1,1]){m.col(tone(c,s>0?1:.84));const A=at(t0,0),B=at(t1,0),D=at(t1-.012,s),E=at(t0+.018,s);m.tri(A,B,D,[.9,.9,1.04],[.2,.4,.9]);m.tri(A,D,E,[.9,1.04,1],[.2,.9,.7]);}}m.col(tone(P.banana2,1.05)).strut(at(0,0),at(.8,0),.028,.012);}
  if(flower){m.mat(PAINT).col(hex('8b3a58')).ball(x+.5,y+h*.42,z+.2,.12,.22,.12,7,5);m.col(P.palm).strut([x,y+h*.6,z],[x+.5,y+h*.55,z+.2],.03);}
 }
 // The strangler of the southern woods: many trunks, curtains of roots, a crown like a low cloud.
 function gajumaru(x,z,s=1,y=ground(x,z)){
  const m=mesh(x,z,'wood'),h=6.4*s,turn=rnd()*TAU;m.mat(PAINT,10,90,rnd()*99).col(P.bark);for(let k=0;k<5;k++){const a=turn+k*1.26,b=a+.8;m.strut([x+cos(a)*.95*s,y-.3,z+sin(a)*.95*s],[x+cos(b)*.32*s,y+h*.42,z+sin(b)*.32*s],.26*s,.2*s);}m.strut([x,y,z],[x,y+h*.6,z],.42*s,.3*s);
  for(let k=0;k<5;k++){const a=turn+k*1.26+.4,q=(k?2.4+.8*rnd():0)*s,X=x+cos(a)*q,Z=z+sin(a)*q,Y=max(y+h*(k?.86+.16*rnd():1.08),dawnHeight(X,Z)+3+(k?1.27:1.49)*s);m.mat(PAINT,10,80,k).col(tone(P.bark,.95)).strut([x,y+h*.52,z],[X,Y-.4*s,Z],.19*s,.08*s);crown(X,Y,Z,(k?2.3:2.7)*s,.55,L.gajumaru,.62*s**.4);const t=mesh(x,z,'trim').mat(PAINT,0,60,k);for(let r=0;r<4;r++){const u=X+(rnd()-.5)*2.4*s,v=Z+(rnd()-.5)*2.4*s;t.col(tone(P.bark,.9+.2*rnd())).strut([u,Y-.5,v],[u+(rnd()-.5)*.5,y+(rnd()<.5?-.1:h*(.2+.3*rnd())),v+(rnd()-.5)*.5],.03,.05);}}
  cast(x,z,3.8*s,3.8*s,y+h*1.2,3);
 }
 function broad(x,z,s=1,colours=L.broad,y=ground(x,z)){const m=mesh(x,z,'wood'),h=4.6*s*(.9+.25*rnd()),turn=rnd()*TAU;m.mat(PAINT,20,50,rnd()*99).col(P.bark2).strut([x,y-.2,z],[x+.2,y+h*.6,z],.24*s,.15*s);for(let k=0;k<4;k++){const a=turn+k*1.7,q=(k?1.5:0)*s,X=x+cos(a)*q,Z=z+sin(a)*q,Y=y+h*(k?.82+.1*rnd():1.02);m.mat(PAINT,20,50,k).col(P.bark2).strut([x+.1,y+h*.5,z],[X,Y-.3,Z],.10*s,.05*s);crown(X,Y,Z,(k?1.7:2)*s,.66,colours,.56*s**.4);}cast(x,z,2.6*s,2.6*s,y+h*1.15,2);}
 const fukugi=(x,z,h=6,y=ground(x,z))=>{mesh(x,z,'wood').mat(PAINT,30,30,5).col(P.bark2).strut([x,y-.2,z],[x,y+h*.5,z],.16);for(let k=0;k<3;k++)crown(x,y+h*(.34+.27*k),z,1.15-.22*k,1.05,L.fukugi,.50,1.5);cast(x,z,1.1,1.1,y+h,1);};
 // Stilt roots in a hoop around every trunk, and seedlings hanging like green pencils.
 function mangrove(x,z,s=1,y=ground(x,z)){const m=mesh(x,z,'stem'),h=(3.6+1.6*rnd())*s,turn=rnd()*TAU;m.mat(PAINT,10,60,rnd()*99).col(tone(P.bark,.92)).strut([x,y+1.7*s,z],[x+.2,y+h,z],.12*s,.08*s);for(let k=0;k<8;k++){const a=turn+k/8*TAU,r=(1.2+.8*rnd())*s,b=(1.9+.5*(k%3))*s;let p=[x,y+b,z];for(let q=1;q<=4;q++){const t=q/4,n=[x+cos(a)*r*sin(t*PI/2),y+b*cos(t*PI/2)-.35*t,z+sin(a)*r*sin(t*PI/2)];m.strut(p,n,.05*s,.045*s);p=n;}}for(let k=0;k<3;k++){const a=turn+k*2.1;crown(x+cos(a)*1.1*s*(k?1:0),y+h+.3*k,z+sin(a)*1.1*s*(k?1:0),1.55*s,.62,L.mangrove,.5);}const d=mesh(x,z,'near').mat(LEAF,0,0,1).col(P.leaf2);for(let k=0;k<7;k++){const a=rnd()*TAU,r=1.3*rnd();d.strut([x+cos(a)*r,y+h-.7,z+sin(a)*r],[x+cos(a)*r,y+h-1.15,z+sin(a)*r],.018,.008);}cast(x,z,1.9*s,1.9*s,y+h+1,1.5);}
 // White trumpets of the spring headlands.
 function lily(x,z,h=.7,y=ground(x,z),layer='trim'){const m=mesh(x,z,layer),a=rnd()*TAU,t=[x+cos(a)*.10,y+h,z+sin(a)*.10];m.mat(LEAF,0,0,1).col(P.leaf);m.strut([x,y-.05,z],t,.014);for(let k=0;k<5;k++){const b=k*2.4,q=y+h*(.12+.14*k);m.tri([x,q,z],[x+cos(b)*.12-sin(b)*.03,q+.05,z+sin(b)*.12+cos(b)*.03],[x+cos(b)*.27,q+.02,z+sin(b)*.27],1,[.1,.4,.8]);}m.col(P.lily);const n=1+floor(rnd()*2.4);for(let q=0;q<n;q++){const g=a+q*2.2,u=[cos(g),.10,sin(g)],s=[-sin(g),0,cos(g)],p=(r,l,b)=>[t[0]+u[0]*l+s[0]*cos(b)*r,t[1]+u[1]*l+sin(b)*r,t[2]+u[2]*l+s[2]*cos(b)*r];for(let k=0;k<6;k++){const b=k/6*TAU,c=b+TAU/6;m.quad(p(.02,0,b),p(.02,0,c),p(.05,.16,c),p(.05,.16,b),[.8,.8,.95,.95]);m.tri(p(.05,.16,b),p(.05,.16,c),p(.125,.25,(b+c)/2),[.95,.95,1.08]);}}}
 function pampas(x,z,h=2.6,y=ground(x,z)){const m=mesh(x,z,'trim').mat(LEAF,0,0,rnd()*255),a=rnd()*TAU,l=h*(.86+.22*rnd()),b=[x+cos(a)*l*.16,y+l,z+sin(a)*l*.16];m.col(P.straw);m.strut([x,y,z],b,.014,.008);m.col(tone(rnd()<.5?P.plume:hex('eccbd0'),.95+.1*rnd()));for(let k=0;k<3;k++){const g=a+(k-1)*.8,o=[cos(g)*.10,0,sin(g)*.10];m.tri([b[0]-o[2]*.5,b[1]-.42,b[2]+o[0]*.5],[b[0]+o[2]*.5,b[1]-.42,b[2]-o[0]*.5],[b[0]+o[0]*2.4,b[1]+.18-.05*k,b[2]+o[2]*2.4],[.9,.9,1.08],[.3,.3,1]);}}

 // ---- What people build ----
 // A piled wall along a line, its top never quite level.
 function wall(ax,az,bx,bz,h=1.4,thick=.62,style=0,c=P.coral,y=null,moss=90){
  const l=hypot(bx-ax,bz-az)||1,n=max(1,round(l/1.9)),nx=-(bz-az)/l*thick/2,nz=(bx-ax)/l*thick/2,m=mesh((ax+bx)/2,(az+bz)/2).mat(STONE,style,moss,round(ax*3+az)).col(c),at=t=>[ax+(bx-ax)*t,az+(bz-az)*t],top=t=>{const [x,z]=at(t);return (y??ground(x,z))+h*(.94+.13*noise(x*.7,z*.7,3));};
  for(let k=0;k<n;k++){const [x0,z0]=at(k/n),[x1,z1]=at((k+1)/n),a=top(k/n),b=top((k+1)/n),d=(y??min(ground(x0,z0),ground(x1,z1)))-.3,s=1.18;
   m.quad([x0+nx*s,d,z0+nz*s],[x1+nx*s,d,z1+nz*s],[x1+nx,b,z1+nz],[x0+nx,a,z0+nz],[.78,.78,1,1]);m.quad([x1-nx*s,d,z1-nz*s],[x0-nx*s,d,z0-nz*s],[x0-nx,a,z0-nz],[x1-nx,b,z1-nz],[.78,.78,1,1]);m.quad([x0+nx,a,z0+nz],[x1+nx,b,z1+nz],[x1-nx,b,z1-nz],[x0-nx,a,z0-nz]);if(k===0)m.quad([x0-nx*s,d,z0-nz*s],[x0+nx*s,d,z0+nz*s],[x0+nx,a,z0+nz],[x0-nx,a,z0-nz],[.78,.78,1,1]);if(k===n-1)m.quad([x1+nx*s,d,z1+nz*s],[x1-nx*s,d,z1-nz*s],[x1-nx,b,z1-nz],[x1+nx,b,z1+nz],[.78,.78,1,1]);}
 }
 // The lion-dog of the roofs, all curls and eyebrows. `open` is the one that lets good luck in.
 function shisa(m,x,y,z,s=1,yaw=0,c=P.tile,open=true){m.at(x,y,z,yaw,s);m.mat(PAINT,40,20,3).col(c);m.ball(0,.42,-.12,.27,.34,.36,10,7);for(const e of [-1,1]){m.lathe(e*.17,0,.18,[[.10,0],[.075,.12],[.085,.42]],7);m.ball(e*.17,.05,.26,.11,.08,.14,7,4);m.ball(e*.24,.14,-.26,.14,.17,.2,7,5);}m.ball(0,.90,.12,.27,.25,.25,11,8);m.box(0,.72,.30,.30,.15,.18,.9);m.col(tone(c,.5)).box(0,open?.68:.74,.385,.25,open?.10:.025,.03,1);m.col(P.white);if(open)for(const e of [-1,1])m.tri([e*.10-.03,.78,.405],[e*.10+.03,.78,.405],[e*.10,.70,.41]);m.col(tone(c,1.16));for(let k=0;k<9;k++){const a=(k/8-.5)*3.7;m.ball(sin(a)*.30,.94+cos(a)*.27,-.02,.105,.105,.12,7,5);}for(let k=0;k<5;k++)m.ball(0,.40+k*.17,-.46-.05*sin(k),.12-.012*k,.12,.10,7,5);m.col(P.white);for(const e of [-1,1])m.ball(e*.11,.99,.33,.062,.062,.04,8,5);m.col(P.ink);for(const e of [-1,1])m.ball(e*.11,.985,.365,.028,.032,.02,6,4);m.col(P.gold2);for(const e of [-1,1])m.ball(e*.12,1.08,.33,.09,.035,.05,7,4);m.end();}
 // Four slopes of red tile bedded in plaster, over a wide eave.
 function roof(m,w,d,y,rise=.5,over=1.4,c=P.tile,trim=P.plaster){
  const X=w/2+over,Z=d/2+over,run=min(X,Z),top=y+run*rise,rx=max(0,X-run),rz=max(0,Z-run),A=[-X,y,Z],B=[X,y,Z],D=[X,y,-Z],E=[-X,y,-Z],R=[-rx,top,rz],S=[rx,top,rz],T=[rx,top,-rz],U=[-rx,top,-rz];m.mat(TILE,0,0,round(w*7+d)).col(c);
  for(const q of [[A,B,S,R],[B,D,T,S],[D,E,U,T],[E,A,R,U]])m.quad(...q,[.92,.92,1.04,1.04]);
  m.mat(PAINT,20,10,2).col(tone(P.wood,.9));for(const [a,b] of [[A,B],[B,D],[D,E],[E,A]]){m.quad([a[0],y-.17,a[2]],[b[0],y-.17,b[2]],[b[0],y+.02,b[2]],[a[0],y+.02,a[2]]);}m.col(tone(P.wood,.55)).quad([E[0],y-.17,E[2]],[D[0],y-.17,D[2]],[B[0],y-.17,B[2]],[A[0],y-.17,A[2]]);
  m.mat(PAINT,10,10,3).col(trim);const e=.10;m.strut([R[0],top+e,(R[2]+U[2])/2],[S[0],top+e,(S[2]+T[2])/2],.17);if(rz>.2)m.strut([0,top+e,rz],[0,top+e,-rz],.17);for(const [a,b] of [[A,R],[B,S],[D,T],[E,U]])m.strut([a[0]*.985,a[1]+.10,a[2]*.985],[b[0],b[1]+.08,b[2]],.10,.13);return top;
 }
 // A wooden house, open to the wind on its sunny side.
 function house(x,z,w,d,yaw=0,o={}){
  const m=mesh(x,z),n=mesh(x,z,'detail'),y=(o.y??ground(x,z))+.02,W=(a,b)=>[x+cos(yaw)*a+sin(yaw)*b,z-sin(yaw)*a+cos(yaw)*b];for(const q of [m,n])q.at(x,y,z,yaw);
  m.mat(STONE,1,60,3).col(P.coral).box(0,-.4,0,w+.7,.82,d+.7,.8);m.mat(PAINT,60,10,1).col(P.wood).box(0,.42,0,w+.3,.10,d+.3,.8);
  const wood=o.wood||tone(P.wood,1.05),B=2.55;m.mat(PAINT,70,0,2).col(wood);m.quad([w/2,.5,-d/2],[-w/2,.5,-d/2],[-w/2,B,-d/2],[w/2,B,-d/2],[.85,.85,1,1]);for(const e of [-1,1])m.quad([e*w/2,.5,e*(d/2-1.1)],[e*w/2,.5,-e*(d/2-(e>0?0:1.1)+(e>0?0:-0))],[e*w/2,B,-e*d/2],[e*w/2,B,e*(d/2-1.1)],[.85,.85,1,1]);
  // Rooms seen between sliding doors: straw mats, a lit alcove, a cloth.
  const F=d/2-1.1,bays=max(2,round(w/2.2));m.col(tone(P.wood,.42)).quad([-w/2,.5,F-1.5],[w/2,.5,F-1.5],[w/2,B,F-1.5],[-w/2,B,F-1.5]);m.mat(PAINT,0,0,1).col(P.straw).quad([-w/2,.54,F],[w/2,.54,F],[w/2,.54,F-1.5],[-w/2,.54,F-1.5]);
  for(let k=0;k<bays;k++){const a=-w/2+k*w/bays,b=a+w/bays,t=(k*7+round(x))%4;if(t===0||t===2){m.mat(PAINT,60,0,k).col(wood).quad([a,.5,F],[b,.5,F],[b,B,F],[a,B,F],[.86,.86,1,1]);}else if(t===1){m.mat(PAINT,0,0,k).col(P.white).quad([a+.08,.56,F-.04],[(a+b)/2,.56,F-.04],[(a+b)/2,B-.1,F-.04],[a+.08,B-.1,F-.04]);n.mat(PAINT).col(P.wood2);for(let q=0;q<4;q++)n.box(a+.08+q*(b-a)/8,.56,F-.02,.03,B-.66,.03,1);for(let q=0;q<4;q++)n.box((a+(a+b)/2)/2+.04,.8+q*.5,F-.02,(b-a)/2,.03,.03,1);}}
  m.mat(PAINT,60,10,4).col(P.wood);for(let k=0;k<=bays;k++){const a=-w/2+k*w/bays;m.box(a,.4,d/2+.55,.15,B-.1,.15,.8);}m.box(0,B-.06,d/2+.55,w+.3,.16,.16,1);m.mat(SHINE,30,0,round(x)).col(WARM,.95).ball(w*.18,1.95,F-.5,.17,.21,.17,9,6);{const [gx,gz]=W(w*.18,F-.2);glow(gx,y+1.95,gz,17,WARM,1);}
  const top=roof(m,w,d,B+.10,.52,1.35,o.tile||P.tile);shisa(n,w*.0,B+.10+1.25*.52*1.9,d/2-.55,.62,0,o.shisa||tone(P.tile,1.12),(round(x)&1)===0);
  // Jars, sandals on the step, a tray of peppers.
  m.mat(PANEL,0,0,2).col(hex('7a4a35')).lathe(w/2-.5,.0,d/2+1.05,[[.18,0],[.34,.25],[.36,.55],[.2,.8],[.23,.88]],11);n.mat(PAINT,30,0,1).col(P.straw).lathe(-w*.28,.52,d/2+.1,[[0,0],[.42,.02],[.45,.09]],13);n.col(P.hibiscus);for(let k=0;k<12;k++){const a=k*2.4,q=.09*sqrt(k);n.strut([-w*.28+cos(a)*q,.58,d/2+.1+sin(a)*q],[-w*.28+cos(a)*q+.09,.60,d/2+.12+sin(a)*q],.016,.006);}n.col(P.indigo);for(const e of [-.1,.1])n.box(-.6+e,.1,d/2+.62,.11,.03,.26,1);
  for(const q of [m,n])q.end();cast(x,z,(abs(cos(yaw))*w+abs(sin(yaw))*d)/2+1,(abs(cos(yaw))*d+abs(sin(yaw))*w)/2+1,y+top-.6);return top;
 }
 // Strips of stencil-dyed cloth on a bamboo line; the pattern runs with the cloth.
 function cloths(ax,az,bx,bz,h=3,drop=2.2,colours=[P.yellow,P.white,P.hibiscus,P.indigo2],y=null){const l=hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l,g=(x,z)=>y??ground(x,z),m=mesh(ax,az),A=[ax,g(ax,az)+h,az],B=[bx,g(bx,bz)+h,bz];m.mat(PAINT,20,0,1).col(P.wood2);for(const [q,x,z] of [[A,ax,az],[B,bx,bz]])m.strut([x,g(x,z)-.2,z],[x,q[1]+.3,z],.055);m.strut(A,B,.035);const n=max(1,floor(l/1.25));for(let k=0;k<n;k++){const s=(k+.12)/n*l,e=(k+.88)/n*l,c=colours[k%colours.length],D=drop*(.8+.35*rnd());for(let r=0;r<5;r++){const p=(d,t)=>[ax+ux*d,A[1]+(B[1]-A[1])*d/l-D*t,az+uz*d],q=[p(s,(r+1)/5),p(e,(r+1)/5),p(e,r/5),p(s,r/5)],w=[(r+1)/5,(r+1)/5,r/5,r/5],uv=[[0,(r+1)/5],[1,(r+1)/5],[1,r/5],[0,r/5]];m.k=CLOTH;m.s=(k*31+round(ax))&255;for(const i of [0,1,2,0,2,3]){m.a=uv[i][0]*96+k*32;m.b=uv[i][1]*200+20;m.put(q[i],[-uz,.15,ux],1,c,w[i]*.95);}}}}
 const lantern=(x,y,z,c=WARM,s=1)=>{const m=mesh(x,z,'detail');m.mat(SHINE,40,0,round(x*3)).col(c,.95).ball(x,y,z,.17*s,.21*s,.17*s,9,6);m.mat(PAINT).col(P.wood).lathe(x,y+.18*s,z,[[.10*s,0],[.10*s,.05*s]],7);m.lathe(x,y-.23*s,z,[[.10*s,0],[.10*s,.05*s]],7);glow(x,y,z,13*s,c,1);};
 // Planks over water, following the height one walks at.
 function planks(ax,az,bx,bz,wide=2.4,step=.42,lift=-.05){const l=hypot(bx-ax,bz-az),n=round(l/step),ux=(bx-ax)/l,uz=(bz-az)/l,m=mesh((ax+bx)/2,(az+bz)/2),h=(x,z)=>dawnHeight(x,z)+lift;for(let k=0;k<n;k++){const t=(k+.5)/n*l,x=ax+ux*t,z=az+uz*t,w=wide*(.94+.10*rnd()),y=h(x,z)+.02*rnd(),s=step*.478;m.mat(PAINT,40,14,k*3).col(tone(P.wood2,.80+.26*rnd()));const p=(a,b,q)=>[x+ux*a-uz*b,q,z+uz*a+ux*b];m.quad(p(-s,w/2,y),p(s,w/2,y),p(s,-w/2,y),p(-s,-w/2,y));m.quad(p(-s,w/2,y-.12),p(s,w/2,y-.12),p(s,w/2,y),p(-s,w/2,y),.8);m.quad(p(s,-w/2,y-.12),p(-s,-w/2,y-.12),p(-s,-w/2,y),p(s,-w/2,y),.8);}
  for(const e of [-1,1]){m.mat(PAINT,90,50,2).col(tone(P.wood,.9));const p=(t,q)=>{const x=ax+ux*t-uz*e*wide*.42,z=az+uz*t+ux*e*wide*.42;return [x,h(x,z)+q,z];};m.strut(p(0,-.16),p(l,-.16),.07);for(let t=l*.25;t<l;t+=l*.5)m.strut(p(t,-2.6),p(t,.0),.085);}}
 Object.assign(kit,{L,near,crown,bush,bloom,hibiscus,frond,palm,kuba,adan,cycad,fern,tuft,banana,gajumaru,broad,fukugi,mangrove,lily,pampas,wall,shisa,roof,house,cloths,lantern,planks,pick,noise,STONE,TILE,ROCK,CLOTH,CLOUD});

 // ---- Green country, cell by cell ----
 const spot=(i,j,r=.72)=>[(i+(rnd()-.5)*r)*C,(j+(rnd()-.5)*r)*C];
 for(let j=0;j<72;j++)for(let i=0;i<84;i++){
  const c=planAt(i,j),zone=dawnZone(i,j),x=i*C,z=j*C;clearing=cleared.has(key(i,j));if(c===' ')continue;
  if(c==='T'){
   const edge=near(i,j,1),close=edge||near(i,j,2),[a,b]=spot(i,j,.4);
   if(!edge&&!(close&&rnd()<.22)){const h={banyan:8,village:5.4,castle:4.2,stars:2.6,basho:4,cape:4.6,grove:6.4,mangrove:4.4}[zone]||5,y=ground(a,b);if(rnd()<.8||close)mesh(a,b,'wood').mat(LEAF,0,0,rnd()*255).leaves(rnd,a,y+h*.72,b,4.4,h*.42,4.4,close?34:22,1.25,zone==='banyan'?L.deep:L.broad);else if(zone==='banyan')gajumaru(a,b,1.15);else palm(a,b,h*1.5);continue;}
   if(zone==='banyan'){const q=rnd();q<.30?gajumaru(a,b,.86+.4*rnd()):q<.52?fern(a,b,2.6+2.4*rnd()):q<.80?broad(a,b,1.25,L.deep):kuba(a,b,6+4*rnd());for(let k=0;k<3;k++){const [u,v]=spot(i,j,1);k?bush(u,v,1.1,1.3,L.deep):fern(u,v,.7+.6*rnd());}}
   else if(zone==='village'){const q=rnd();q<.34?fukugi(a,b,5+2*rnd()):q<.58?banana(a,b,3.4+rnd(),undefined,true):q<.78?palm(a,b,7+4*rnd()):broad(a,b,1.05,rnd()<.4?L.deigo:L.broad);for(let k=0;k<2;k++){const [u,v]=spot(i,j,1);rnd()<.5?hibiscus(u,v):bush(u,v,1.1,1.2,L.broad);}}
   else if(zone==='castle'){const q=rnd();q<.6?cycad(a,b,1.1+.5*rnd()):q<.75?palm(a,b,5+2*rnd()):broad(a,b,.72);for(let k=0;k<2;k++){const [u,v]=spot(i,j,1);k?cycad(u,v,.7):bush(u,v,1.2,.9,L.adan);}}
   else if(zone==='stars'){for(let k=0;k<2;k++){const [u,v]=spot(i,j,.9);k?bush(u,v,1.6,1.4,L.adan):adan(u,v,.95);}if(rnd()<.3)tuft(...spot(i,j),14,[P.adan,P.palm],1.1,1,'trim');}
   else if(zone==='basho'){const q=rnd();q<.5?banana(a,b,3.3+rnd()):q<.7?palm(a,b,6+2*rnd()):broad(a,b,.85);const [u,v]=spot(i,j,1);fern(u,v,.6+.8*rnd());bush(...spot(i,j,1),1.2,1.1,L.broad);}
   else if(zone==='mangrove'){mangrove(a,b,1);bush(...spot(i,j,1),1.4,1.2,L.mangrove);}
   else if(zone==='grove'||zone==='cape'){const q=rnd();q<.5?kuba(a,b,6+3*rnd()):q<.8?broad(a,b,1.05,L.deep):adan(a,b,1.3);bush(...spot(i,j,1),1.3,1.2,L.deep);tuft(...spot(i,j,1),10,[P.leaf3,P.fern],.8,.8,'trim');}
   else{const q=rnd();q<.42?palm(a,b,8+3*rnd()):adan(a,b,1.2);adan(...spot(i,j,1),1);bush(...spot(i,j,1),1.3,1.1,L.adan);}
  }else if(c==='d'){const [a,b]=spot(i,j,.3);if((i+j)%3)adan(a,b,1.15);else{palm(a,b,8+3*rnd(),rnd()<.5?PI/2:rnd()*TAU,.34);adan(...spot(i,j,.9),.8);}rockAt(...spot(i,j,.8),.7+.5*rnd());}
  else if(c==='q'){mushroom(x,z,3.6+1.5*rnd(),2.0+.7*rnd());}
  else if(c==='m'){if(rnd()<(edgeOf(i,j)?.72:.5)){const [a,b]=spot(i,j,.5);mangrove(a,b,.9+.35*rnd());}if(rnd()<.4){const [a,b]=spot(i,j,.9),t=mesh(a,b,'near').mat(PAINT,0,60,1).col(P.bark2);for(let k=0;k<16;k++){const u=a+(rnd()-.5)*2.4,v=b+(rnd()-.5)*2.4;t.strut([u,-1.2,v],[u,.14+.3*rnd(),v],.022,.012);}}}
  else if(c==='k'){for(let k=0;k<6;k++){const u=x+((k%3)-1)*2.3+(rnd()-.5)*.6,v=z+(floor(k/3)-.5)*3.2+(rnd()-.5)*.7,h=2.7+.9*rnd();if(u<16*C||u>19*C||abs(v-38*C)>5.2)banana(u,v,h);} // the picture of the five grains stays in sight
  tuft(x,z,16,[P.leaf2,P.moss],.5,3);}
  else if(c==='p'){const m=mesh(x,z,'trim').mat(LEAF,0,0,1),y=levelAt(i,j);for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const u=x+a*.76+.1*rnd(),v=z+b*.76+.1*rnd();m.col(tone(P.banana2,.86+.24*rnd()));for(let k=0;k<3;k++){const g=k*2.1+a+b;m.tri([u-.02,y+.02,v],[u+.02,y+.02,v],[u+cos(g)*.16,y+.44+.12*rnd(),v+sin(g)*.16],[.8,.8,1.1],[0,0,1]);}}}
  else if(c==='z'){const m=mesh(x,z).mat(LEAF,0,0,rnd()*255),y=ground(x,z);for(let q=0;q<4;q++){const w=(q-1.5)*1.9+(rnd()-.5)*.4,turned=q%2;for(let k=0;k<15;k++){const u=-3.7+k*.53+(rnd()-.5)*.3,h=1.9+.75*rnd(),o=(rnd()-.5)*.7,p=(a,g,b)=>turned?[x+w+b,y+g,z+a]:[x+a,y+g,z+w+b];m.col(tone(blend(P.moss,P.straw,.25+.55*rnd()),.70+.34*rnd()));m.tri(p(u-.24,-.1,0),p(u+.24,-.1,0),p(u+o,h,(rnd()-.5)*.6),[.56,.56,1.1],[0,0,.8]);}}for(let k=0;k<15;k++)pampas(x+(rnd()-.5)*C*.98,z+(rnd()-.5)*C*.98,2.3+.8*rnd());}
  else if(c==='v'){if(zone==='cape'||zone==='grove'){for(let k=0;k<12;k++)lily(x+(rnd()-.5)*C,z+(rnd()-.5)*C,.55+.5*rnd());for(let k=0;k<3;k++)tuft(...spot(i,j,1),12,[P.leaf,P.leaf2],.5,.9);if(rnd()<.18)adan(...spot(i,j,.5),.95);else if(rnd()<.2)rockAt(...spot(i,j,.7),.6+.7*rnd());}else{bush(x,z,1.9,1.1,L.adan);for(let k=0;k<8;k++)lily(x+(rnd()-.5)*C,z+(rnd()-.5)*C,.6);}}
  else if('ge'.includes(c)){for(let k=0;k<2;k++)if(rnd()<.8)tuft(...spot(i,j,1),8,zone==='stars'?[P.moss,P.straw,P.leaf3]:[P.leaf,P.leaf2,P.palm],.34,.7);if(c==='e'&&rnd()<.5)for(let k=0;k<3;k++){const [a,b]=spot(i,j,.9);if(hypot(a-x,b-z)>1.5)lily(a,b,.5+.2*rnd());}}
  else if(c==='f'||c==='u'){if(rnd()<.75){const [a,b]=spot(i,j,1);if(hypot(a-x,b-z)>2.1){rnd()<.5?tuft(a,b,10,[P.fern,P.leaf],.5,.4):fern(a,b,.3+.2*rnd());}}}
  else if(c==='x'){if((i*7+j*3)%4===0||noise(i*.5,j*.5,2)>.62){const [a,b]=spot(i,j,.6),y=hillAt(a,b);rnd()<.6?bush(a,b,1.9,1.5,L.broad,y-.1):palm(a,b,5+2*rnd(),rnd()*TAU,.2,y-.2);}}
  else if(c==='~'&&levelAt(i,j)>-2.6&&dawnZone(i,j)==='lagoon'&&j>55&&rnd()<.62)reef(...spot(i,j,.8));
  if(c==='s'&&rnd()<.24){const [a,b]=spot(i,j,.95);if(hypot(a-x,b-z)>2.2)rnd()<.5?tuft(a,b,8,[P.adan,P.straw],.4,.4):shells(a,b);}
 }
 clearing=false;
 function edgeOf(i,j){for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(planAt(i+a,j+b)==='w')return true;return false;}
 function shells(x,z){const m=mesh(x,z,'near'),y=ground(x,z);for(let k=0;k<3;k++){const a=x+(rnd()-.5)*.8,b=z+(rnd()-.5)*.8,s=.07+.06*rnd();m.mat(PANEL,0,130,k).col(pick([P.shell,P.pink,P.gold2])).lathe(a,y,b,[[s,0],[s*.8,s*.5],[s*.3,s*1.1],[0,s*1.6]],8);}}
 function rockAt(x,z,r,y=ground(x,z)){const m=mesh(x,z).mat(ROCK,0,0,rnd()*99).col(hex('d2c7ac')),n=9,ring=(h,q)=>{const o=[];for(let k=0;k<n;k++){const a=k/n*TAU,w=r*q*(.72+.5*noise(cos(a)*1.4+x,sin(a)*1.4+z,h*2));o.push([x+cos(a)*w,y+h*r,z+sin(a)*w]);}return o;};const R=[ring(-.3,.92),ring(.25,.86),ring(.6,1.05),ring(1.0,.7),ring(1.25,.25)];for(let q=1;q<R.length;q++)for(let k=0;k<n;k++)m.quad(R[q-1][(k+1)%n],R[q-1][k],R[q][k],R[q][(k+1)%n]);m.fan(R[4].slice().reverse());}
 // Stacks of limestone that the tide has gnawed thin at the waist.
 function mushroom(x,z,r=3.6,h=2.4,y=ground(x,z)){const m=mesh(x,z).mat(ROCK,0,0,rnd()*99).col(hex('d8ceb4')),n=14,F=[[-1.6,.86],[.1,.58],[.7,.52],[1.2,.86],[1.9,1.04],[h+.4,.94],[h+1.2,.62],[h+1.5,.2]],ring=([e,q])=>{const o=[];for(let k=0;k<n;k++){const a=k/n*TAU,w=r*q*(.78+.44*noise(cos(a)*1.6+x*.3,sin(a)*1.6+z*.3,e*.5));o.push([x+cos(a)*w,(y<0?0:y)+e,z+sin(a)*w]);}return o;},R=F.map(ring);for(let q=1;q<R.length;q++)for(let k=0;k<n;k++)m.quad(R[q-1][(k+1)%n],R[q-1][k],R[q][k],R[q][(k+1)%n]);m.fan(R[R.length-1].slice().reverse());const Y=(y<0?0:y)+h+1.0;bush(x,z,r*.6,.9,L.adan,Y);if(rnd()<.6)adan(x+r*.3,z,.8,Y-.1);cast(x,z,r*.9,r*.9,Y,.8);}
 // Coral gardens under the clear water.
 function reef(x,z){const y=ground(x,z),m=mesh(x,z,'trim'),n=2+floor(rnd()*3);for(let k=0;k<n;k++){const a=x+(rnd()-.5)*4,b=z+(rnd()-.5)*4,s=.35+.5*rnd(),q=rnd();if(q<.4)m.mat(PAINT,0,0,k).col(pick([P.corange,P.cpink,P.cgreen,P.cviolet])).ball(a,y+.05,b,s,s*.62,s,8,4);else if(q<.7){m.mat(PAINT,0,0,k).col(pick([P.cblue,P.cpink,P.yellow]));for(let t=0;t<8;t++){const g=t*2.4,o=s*(.4+.6*rnd());m.strut([a,y-.05,b],[a+cos(g)*o,y+s*(.9-.4*rnd()),b+sin(g)*o],.055,.03);}}else m.mat(PAINT,0,0,k).col(pick([hex('c9a06a'),P.cgreen,P.cpink])).lathe(a,y,b,[[.10,0],[.08,s*.5],[s,s*.62],[s*1.05,s*.68],[0,s*.58]],9);}}
 kit.rockAt=rockAt;kit.mushroom=mushroom;kit.reef=reef;kit.shells=shells;

 // ---- The village ----
 {
  for(let j=43;j<=56;j++)for(let i=22;i<=42;i++){if(planAt(i,j)!=='h')continue;const x=i*C,z=j*C,I=.55,open=(a,b)=>planAt(i+a,j+b)!=='h';
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(open(a,b)){const e=C/2-I,s=C/2;a?wall(x+a*e,z-(open(0,-1)?e:s),x+a*e,z+(open(0,1)?e:s),1.45+.2*rnd()):wall(x-(open(-1,0)?e:s),z+b*e,x+(open(1,0)?e:s),z+b*e,1.45+.2*rnd());
    if(rnd()<.45){const u=x+a*(e-.5)+(a?0:(rnd()-.5)*5),v=z+b*(e-.5)+(b?0:(rnd()-.5)*5);crown(u,ground(u,v)+1.5,v,.95,.55,L.bougain,.32,1.6);}else if(rnd()<.5)hibiscus(x+a*(e-1.0)+(a?0:(rnd()-.5)*4),z+b*(e-1.0)+(b?0:(rnd()-.5)*4),.8,1.9);}}
  // Houses keep a wall's width from every lane; the yards open to the south.
  for(const [i,j,w,d,o] of [[25,45,15,5.2],[39,45,15,5.2],[30.5,45.5,9.4,8.6],[33.5,45.5,9.4,8.6],[27,47.5,13,8.4],[37,47.5,13,8.4],[25,50,14,5],[39,50,14,5],[25,52,14.6,5],[39,52,14.6,5]])house(i*C,j*C-.3,w,d,0,o);
  for(const [i,j] of [[24,46.2],[26,46.2],[38,46.2],[40,46.2],[24,53],[26,53],[38,53],[40,53],[24,47],[40,47],[25,49],[40,49]]){const [x,z]=off(i*C,j*C,2.4);rnd()<.5?banana(x+1,z,3.2,undefined,true):palm(x,z,6+2*rnd());hibiscus(x-1.4,z+1);}
  for(const i of [28,30,34,36])for(let j=50;j<=53;j++)if(planAt(i,j)==='h')fukugi(i*C+(rnd()-.5),j*C+(rnd()-.5),4.6+1.4*rnd());for(const j of [44,45,46])for(const i of [28,36])if(planAt(i,j)==='h')fukugi(i*C,j*C,5.2);for(const i of [30,31,33,34])if(planAt(i,50)==='h')hibiscus(i*C,50*C,1.3,2.1);
  for(let i=28;i<=36;i++)if(planAt(i,54)==='h')i%2?fukugi(i*C,54*C,4.8):crown(i*C,ground(i*C,54*C)+1.9,54*C,1.7,.7,i%4?L.plumeria:L.bougain,.36,1.6);hibiscus(32*C,52*C,1.5,2);
  // The hearth: three stones, one flame, a red thread rising out of it. The tree behind is in flower.
  const x=32*C,z=49*C-2.45,y=ground(x,z),m=mesh(x,z);m.mat(STONE,1,20,3).col(P.coral).box(x,y-.3,z,4.4,.62,2.0,.8);m.mat(ROCK,0,0,2).col(hex('9a8f86'));for(let k=0;k<3;k++){const a=k/3*TAU+PI/2;m.ball(x+cos(a)*.52,y+.55,z+sin(a)*.42,.27,.34,.25,9,6);}m.mat(PANEL,30,0,1).col(P.iron).lathe(x,y+.80,z,[[.10,0],[.40,.10],[.50,.32],[.46,.36],[.38,.16]],15);m.mat(SHINE,90,0,7).col(hex('ff8a3c'),1).ball(x,y+.52,z,.22,.24,.2,8,5);glow(x,y+.7,z,30,hex('ff9a4c'),1);
  for(const e of [-1,1]){m.mat(PANEL,0,0,e+2).col(hex('6d4433')).lathe(x+e*1.65,y+.3,z,[[.20,0],[.38,.3],[.40,.6],[.2,.92],[.24,1.0]],12);wall(x+e*3.0,z-1.2,x+e*3.0,z+2.4,1.1,.55);}broad(x-2.1,z-4.2,1.25,L.deigo);broad(30*C,51*C,1,L.deigo);
  // A carved stone where a lane runs into a wall: whatever only knows how to go straight stops here.
  for(const [i,j,dx,dz,yaw] of [[27,49,0,-3.55,0],[37,49,0,-3.55,0],[32,55,0,-3.5,0]]){const a=i*C+dx,b=j*C+dz,g=ground(a,b);mesh(a,b).mat(ROCK,0,0,4).col(hex('cfc6b2')).box(a,g-.2,b,.62,1.35,.24,.8);[...'石敢當'].forEach((t,k)=>sign(t,a+.0*yaw,g+.92-k*.31,b+.135,.30,.30,yaw,'plate'));}
  cloths(26.0*C,45.55*C,24.0*C,45.55*C,2.9,2.0);cloths(38.2*C,53*C,39.6*C-8,53*C+1,2.6,1.7,[P.indigo2,P.white,P.lilac]);
  for(const [i,j] of [[25,44],[32,45],[39,44],[29,49],[35,49],[32,51],[27,55],[37,55]]){const a=i*C+3.1,b=j*C+3.0;if(planAt(i,j)!=='.'&&planAt(i,j)!=='y')continue;const g=ground(a,b);mesh(a,b,'detail').mat(PAINT,40,20,1).col(P.wood).strut([a,g-.2,b],[a,g+2.1,b],.05);lantern(a,g+2.15,b,i%2?WARM:ROSE);}
 }

 // ---- The beach, the jetty, the reef ----
 {
  planks(32*C,59.6*C,32*C,61.42*C,2.6);for(const [a,b] of [[-1.4,61.4],[1.4,61.4],[-1.4,60.2],[1.4,60.2]]){const x=32*C+a,z=b*C;mesh(x,z).mat(PAINT,80,30,1).col(P.wood).strut([x,-2,z],[x,2.0,z],.11);lantern(x,2.2,z,WARM,.8);}
  // Blue: a clam as wide as a bed, mantle open to the noon.
  const clam=(x,z,s,y)=>{const m=mesh(x,z),n=11;for(const e of [-1,1])for(let k=0;k<n;k++){const p=(t,r,h)=>{const a=(t/n-.5)*PI*.98,w=1+.13*abs(sin(t/n*PI*3.5+.2));return [x+sin(a)*r*w*s,y+h*s,z+e*(cos(a)*r*.34*w+.05)*s];};m.mat(PANEL,0,60,k).col(P.shell);m.quad(p(k,.18,0),p(k+1,.18,0),p(k+1,1.2,.95),p(k,1.2,.95),[.6,.6,1,1]);m.mat(SHINE,30,0,k).col(k%2?hex('2f8fe0'):hex('28c0c8'),.45);m.quad(p(k,1.16,.92),p(k+1,1.16,.92),p(k+1,.55,.84),p(k,.55,.84));m.col(hex('5a4fd0'),.4).quad(p(k,.55,.84),p(k+1,.55,.84),p(k+1,.1,.6),p(k,.1,.6));}};
  {const x=11*C+1.6,z=67*C+2.4,y=ground(x,z)-.12;clam(x,z,1.35,y);glow(x,y+1.4,z,26,hex('6fd0ff'),1);clam(10*C-2,66*C+2.6,.6,ground(10*C-2,66*C+2.6)-.1);clam(12*C+3,68*C-2.5,.5,ground(12*C+3,68*C-2.5)-.1);}
  // The stone that holds the tide back, ringed with ropes; a basin in it is always full.
  {const x=45*C+2.2,z=59*C-2.4,y=ground(x,z),m=mesh(x,z);m.mat(ROCK,0,0,5).col(hex('ddd3ba')).lathe(x,y-.4,z,[[1.15,0],[1.0,.8],[.78,1.9],[.86,2.9],[.6,3.7],[.2,4.0],[0,4.05]],12,0,TAU,.8);m.mat(PAINT,10,0,2).col(P.rope);for(const h of [2.0,2.13,2.26])m.torus(x,y+h-.4,z,.84,.07,16,5);for(let k=0;k<5;k++){const a=k/5*TAU+.6;m.col(P.white).tri([x+cos(a)*.86-.09,y+1.72,z+sin(a)*.72],[x+cos(a)*.86+.09,y+1.72,z+sin(a)*.72],[x+cos(a)*.93,y+1.12,z+sin(a)*.78]);}m.mat(PANEL,0,150,2).col(P.shell);for(let k=0;k<7;k++){const a=k/7*TAU;m.ball(x+cos(a)*1.45,y+.04,z+sin(a)*1.2,.2,.12,.16,8,5);}glow(x,y+3.9,z,20,STAR,1);cast(x,z,1,1,y+3.4);}
  for(const [i,j,r,h] of [[24,63.4,3.2,2.2],[49,61.5,5.2,4.6],[4,62,4.4,3.0],[2.4,66.6,5.4,4.2],[27,69.6,3.4,2.6],[47,68.6,6.4,5.2],[20.6,70.4,4,2.8],[52.5,66.2,4.4,6.2]])mushroom(i*C,j*C,r,h,-1);
  for(const [i,j,h] of [[23.5,57.7,10],[29,57.4,11],[36.5,57.3,10],[41,57.6,11.5],[30.4,60.4,8.4]])if(planAt(round(i),round(j))!=='j')palm(...off(i*C,j*C+2.9*(j>60?1:-1),1.2),h,PI/2,.42);
  for(let k=0;k<26;k++){const x=(9+rnd()*37)*C,z=(62+rnd()*8)*C;if(planAt(round(x/C),round(z/C))==='~')reef(x,z);}
 }

 // ---- Boardwalks of the river mouth ----
 for(let j=0;j<72;j++)for(let i=0;i<84;i++){const c=planAt(i,j);if(c!=='w')continue;for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const d=planAt(i+a,j+b),on=dawnEver(i+a,j+b);if(!on||d==='B')continue;if(d==='w'){if(a+b>0)planks(i*C,j*C,(i+a)*C,(j+b)*C);}else planks(i*C,j*C,(i+a*.56)*C,(j+b*.56)*C);}
  if((i*5+j*3)%7===0){const x=i*C+1.35,z=j*C+1.35;mesh(x,z).mat(PAINT,60,50,2).col(P.wood).strut([x,-1.4,z],[x,2.5,z],.06);lantern(x,2.6,z,COOL,.9);}}
 for(let k=0;k<70;k++){const x=rnd()*20*C,z=(46.5+rnd()*11)*C;if('mw'.includes(planAt(round(x/C),round(z/C))))glow(x,.7+2.2*rnd(),z,7+4*rnd(),rnd()<.7?hex('d8ff8a'):COOL,3);}

 // ---- Terraces of thread ----
 for(const [ax,az,bx,bz,h,c] of [[5.1,35.4,9,35.4,4.2],[10.3,38.6,13.7,38.6,4.0,[P.yellow,P.gold2,P.white]],[14.6,34.55,18.2,34.55,4.4,[P.hibiscus,P.white,P.yellow]],[8.6,40.6,8.6,43.4,4],[13.4,42.5,13.4,44.6,3.6,[P.indigo2,P.white,P.yellow]]])cloths(ax*C,az*C+3.2,bx*C,bz*C+3.2,h,3.1,c);
 {const x=17*C+2.3,z=38*C-2.2,y=ground(x,z),m=mesh(x,z);m.mat(PAINT,60,0,1).col(P.wood);for(const a of [-1,1])for(const b of [-.6,.6])m.strut([x+a,y-.1,z+b],[x+a,y+1.7,z+b],.06);for(const h of [.5,1.65])for(const b of [-.6,.6])m.strut([x-1.1,y+h,z+b],[x+1.1,y+h,z+b],.05);m.mat(LEAF,0,0,1).col(P.yellow);for(let k=0;k<17;k++){const a=x-.9+k*.112;m.quad([a-.022,y+.52,z-.6],[a+.022,y+.52,z-.6],[a+.022,y+1.66,z+.6],[a-.022,y+1.66,z+.6]);}m.mat(PANEL,0,0,1).col(hex('7a4a35')).lathe(x-1.5,y,z+1.3,[[.3,0],[.5,.3],[.52,.62],[.44,.66],[.4,.5]],13);m.mat(PAINT).col(P.yellow).lathe(x-1.5,y+.5,z+1.3,[[0,0],[.44,.02]],13);fukugi(x+.9,z-1.2,4.4);}

 // ---- The castle ----
 {
  // An arch between two towers of fitted stone, a watch-room above it.
  const gate=(i,j,turret=true,c=P.vermilion)=>{const x=i*C,z=j*C,y=levelAt(i,j),lo=y-1.6,m=mesh(x,z),R=1.95,S=y+2.1,D=2.6,T=y+5.0;m.mat(STONE,2,60,i).col(P.coral);for(const s of [-1,1]){for(const e of [-1,1]){const p=(a,h)=>[x+e*a,h,z+s*D+(s*(T-h)*.05)];const q=(a,b,c2,d)=>s*e>0?m.quad(a,b,c2,d):m.quad(b,a,d,c2);q(p(R,lo),p(C/2+1.2,lo),p(C/2+1.2,T),p(R,T));}
    for(let k=0;k<10;k++){const a=k/10*PI,b=(k+1)/10*PI,p=(g,o)=>[x-cos(g)*R,S+sin(g)*R*1.05,z+s*D+s*.05],t=g=>[x-cos(g)*R,T,z+s*D];s>0?m.quad(p(a),p(b),t(b),t(a)):m.quad(p(b),p(a),t(a),t(b));m.mat(STONE,1,20,k).col(P.white);const o=(g,r)=>[x-cos(g)*(R+r),S+sin(g)*(R+r)*1.05,z+s*(D+.14)];s>0?m.quad(o(a,-.02),o(b,-.02),o(b,.42),o(a,.42)):m.quad(o(b,-.02),o(a,-.02),o(a,.42),o(b,.42));m.mat(STONE,2,60,i).col(P.coral);}}
   for(const e of [-1,1])m.quad([x+e*R,lo,z+D*e],[x+e*R,lo,z-D*e],[x+e*R,S+.05,z-D*e],[x+e*R,S+.05,z+D*e],[.7,.7,.9,.9]);m.col(tone(P.coral,.86));for(let k=0;k<10;k++){const p=(g,w)=>[x-cos(g)*R,S+sin(g)*R*1.05,z+w];m.quad(p(k/10*PI,-D),p(k/10*PI,D),p((k+1)/10*PI,D),p((k+1)/10*PI,-D));}m.mat(STONE,1,40,2).col(P.white).box(x,T,z,C+2.6,.4,D*2+.4,.9);
   if(turret){const w=6.4,d=3.4;m.mat(PAINT,20,0,3).col(c).box(x,T+.4,z,w,2.1,d,.85);m.mat(PAINT,0,0,1).col(P.white);for(const s of [-1,1])for(let k=-2;k<=2;k++){m.box(x+k*1.2,T+.95,z+s*(d/2+.02),.7,.95,.06,1);}m.mat(PAINT,0,0,1).col(P.gold);for(const s of [-1,1])m.box(x,T+2.25,z+s*(d/2+.04),w,.12,.06,1);m.at(x,0,z);roof(m,w,d,T+2.5,.5,1.1);m.end();const n=mesh(x,z,'detail');shisa(n,x-2.9,T+.4,z+D+.0,.9,0,P.gold2,true);shisa(n,x+2.9,T+.4,z+D+.0,.9,0,P.gold2,false);}
   lantern(x-R-.55,y+2.4,z+D+.35);lantern(x+R+.55,y+2.4,z+D+.35);lantern(x-R-.55,y+2.4,z-D-.35);lantern(x+R+.55,y+2.4,z-D-.35);};
  gate(12,32);gate(10,22);gate(15,26,false);gate(13,15,true,hex('3f6ea8'));
  // The hall that watches the sun go down. Its own shape: a wide red room, a smaller one on it, a round window for the light.
  const x=10*C,z=19.55*C,y=16,m=mesh(x,z),n=mesh(x,z,'detail'),w=19,d=10.4;m.mat(STONE,1,20,2).col(P.white).box(x,y-1,z,w+2.6,2.1,d+2.2,.85);for(let k=0;k<5;k++)m.box(x,y-1,z+d/2+1.2+k*.42,5.2,2.0-k*.36,.44,.9);for(const e of [-1,1]){m.box(x+e*2.9,y-1,z+d/2+2.1,.5,2.2,2.6,.85);shisa(n,x+e*2.9,y+1.2,z+d/2+3.0,1.25,0,P.gold2,e<0);}
  m.at(x,y+1.1,z);m.mat(PAINT,10,0,1).col(P.vermilion).box(0,0,-.8,w-1.4,4.0,d-3,.85);for(let k=0;k<8;k++){const a=(k-3.5)*(w-1)/7;m.mat(PANEL,0,0,2).col(P.vermilion).lathe(a,0,d/2-.35,[[.32,0],[.26,.2],[.25,3.9]],10);m.mat(PAINT).col(P.gold).lathe(a,3.55,d/2-.35,[[.30,0],[.42,.35]],10);}
  const F=d/2-2.28;for(let k=0;k<7;k++){const a=(k-3)*(w-1)/7;if(k===3){m.mat(SHINE,10,0,1).col(hex('ffd27a'),.95);const l=[];for(let q=0;q<22;q++)l.push([a+cos(q/22*TAU)*1.12,2.1+sin(q/22*TAU)*1.12,F+.06]);m.fan(l);m.mat(PAINT).col(P.gold);for(let q=0;q<16;q++){const g=q/16*TAU;m.tri([a+cos(g-.09)*1.2,2.1+sin(g-.09)*1.2,F+.07],[a+cos(g+.09)*1.2,2.1+sin(g+.09)*1.2,F+.07],[a+cos(g)*1.66,2.1+sin(g)*1.66,F+.07]);}}else{m.mat(PAINT).col(P.white).box(a,.7,F+.03,1.7,2.2,.05,1);n.at(x,y+1.1,z).mat(PAINT).col(P.vermilion2);for(let q=0;q<5;q++)n.box(a-.68+q*.34,.7,F+.07,.05,2.2,.05,1);for(let q=0;q<4;q++)n.box(a,.95+q*.5,F+.07,1.7,.05,.05,1);n.end();}}
  m.mat(PAINT).col(P.gold).box(0,3.95,d/2-.35,w-.4,.32,.4,1);m.mat(CLOTH,60,40,9).col(P.indigo2).box(0,3.4,d/2-.42,w-2,.5,.06,1);roof(m,w,d,4.35,.44,1.7);m.mat(PAINT,10,0,1).col(P.vermilion).box(0,6.4,-.4,w*.56,2.5,d*.42,.85);m.mat(PAINT).col(P.white);for(let k=-3;k<=3;k++)m.box(k*1.4,7.15,-.4+d*.21+.03,.9,1.15,.05,1);const top=roof(m,w*.56,d*.42,8.9,.5,1.5);m.mat(PANEL,150,0,2).col(P.gold);m.torus(0,top+1.0,-.4+.4,.62,.09,20,5,'z');m.ball(0,top+1.0,0,.34);for(const e of [-1,1])m.path([[e*4.2,top-.1,0],[e*4.9,top+.6,0],[e*4.5,top+1.2,0],[e*3.9,top+.9,0]],.11);m.end();
  glow(x,y+3.2,z+d/2-1.6,52,hex('ffc36a'),1);for(const e of [-3,-1,1,3])lantern(x+e*2.7,y+4.3,z+d/2+.5,WARM,1.25);cast(x,z,w/2+1,d/2+1,y+9);
  // The terrace where the last colour of the day is kept.
  {const a=3*C-2.1,b=20*C,g=16,q=mesh(a,b);for(let k=-2;k<=2;k++){q.mat(STONE,1,20,k+3).col(P.white).box(a-1.0,g-.4,b+k*1.55,.4,1.35,.4,.85);}q.box(a-1.0,g+.95,b,.55,.2,7.2,1);q.mat(STONE,1,20,1).col(P.coral).lathe(a+.9,g-.1,b-2.4,[[.36,0],[.26,.5],[.7,.72],[.72,.86],[0,.88]],14);q.mat(SHINE,30,0,2).col(hex('ff9a4a'),.9).ball(a+.9,g+1.0,b-2.4,.2);glow(a+.9,g+1.05,b-2.4,24,hex('ff9a4a'),1);}
  // Courts: stone lanterns, cycads in rings, long flags for the evening.
  for(const [i,j] of [[6,23.4],[17,23.4],[6,27],[17,28.6],[11,30.6],[14,30.6],[6,18.7],[16.4,20.6]]){const u=i*C+2.6,v=j*C+2.4,ci=round(u/C),cj=round(v/C);if(planAt(ci,cj)!=='c'||hypot(u-ci*C,v-cj*C)<2)continue;const [a,b]=off(u,v,2.3);const g=ground(a,b);wallRing(a,b,1.0,g);cycad(a,b,.95,g+.2);}
  for(const [i,j,c] of [[7.5,23.5,P.hibiscus],[12.5,23.5,P.yellow],[7.5,29.6,P.indigo2],[13.6,29.6,P.hibiscus],[9.45,30.4,P.yellow],[16.5,17.6,P.lilac]]){const a=i*C,b=j*C,g=ground(a,b),q=mesh(a,b);q.mat(PAINT,20,0,1).col(P.wood2).strut([a,g-.3,b],[a,g+8.4,b],.09,.05);for(let r=0;r<7;r++){q.k=CLOTH;q.s=i*8&255;const A=[a+.06,g+8.2-r*.95,b],B=[a+1.05,g+8.2-r*.95,b],D=[a+1.05,g+7.25-r*.95,b],E=[a+.06,g+7.25-r*.95,b],put=(p,u,v,s)=>{q.a=u*48+16;q.b=v*225+10;q.put(p,[0,.1,1],1,c,s);};for(const [p,u,v,s] of [[E,0,(r+1)/7,.1],[D,1,(r+1)/7,.8],[B,1,r/7,.8],[E,0,(r+1)/7,.1],[B,1,r/7,.8],[A,0,r/7,.1]])put(p,u,v,s);}}
 }
 function wallRing(x,z,r,y){mesh(x,z).mat(STONE,0,80,3).col(P.coral).lathe(x,y-.2,z,[[r*1.08,0],[r,.55],[r*.72,.56],[r*.7,.3]],12);}

 // ---- Where the star children sleep ----
 {
  const x=17*C+1.9,z=4*C-2.4,y=ground(x,z),m=mesh(x,z);m.mat(ROCK,0,0,3).col(hex('cfc8bb')).lathe(x,y-.2,z,[[.95,0],[.8,.6],[.62,.9],[.66,1.05],[0,1.07]],11);m.mat(PANEL,20,30,2).col(hex('8fa3a0')).lathe(x,y+.86,z,[[.16,0],[.30,.12],[.32,.28],[.25,.30],[.2,.2]],13);m.mat(SHINE,120,0,1).col(hex('ffb070'),1).ball(x,y+1.14,z,.05);glow(x,y+1.2,z,18,hex('ffc49a'),1);
  const s=sheer;s.mat(PAINT).col(hex('aebbe8'),.16);for(let k=0;k<12;k++){const p=(t,e)=>[x+sin(t*3.1)*t*1.1+e*(.10+t*.42),y+1.2+t*9,z+cos(t*2.3)*t*.7];s.quad(p(k/12,-1),p(k/12,1),p((k+1)/12,1),p((k+1)/12,-1));}
  for(let k=0;k<46;k++){const a=(12+rnd()*16)*C,b=(2.4+rnd()*9)*C,g=ground(a,b),q=mesh(a,b,'near'),r=.10+.08*rnd();q.mat(SHINE,120,0,k*5).col(k%3?hex('fff0c8'):hex('ffd0b0'),.8);const pts=[];for(let e=0;e<10;e++){const w=e%2?r*.42:r,t=e/10*TAU+k;pts.push([a+cos(t)*w,g+.05,b+sin(t)*w]);}q.fan(pts.reverse());glow(a,g+.2,b,3+2*rnd(),STAR,1);}
  for(let k=0;k<54;k++)glow((10+rnd()*26)*C,ground((10+rnd()*26)*C,8*C)+1+rnd()*9,(1.5+rnd()*12)*C,5+5*rnd(),rnd()<.6?STAR:hex('ffe2a8'),3);
  // Standing stones that farmers once sighted the cluster over.
  for(const [i,j,h] of [[15.5,8.5,2.3],[19.5,8.5,2.9],[23.5,8.5,2.1],[26.4,4.6,1.7]]){const a=i*C,b=j*C,g=ground(a,b);mesh(a,b).mat(ROCK,0,0,i).col(hex('c9c2b2')).lathe(a,g-.3,b,[[.55,0],[.48,h*.5],[.40,h],[0,h+.12]],7,0,TAU,.55);}
 }

 // ---- Under the hill ----
 for(let j=10;j<=24;j++)for(let i=39;i<=54;i++){const c=planAt(i,j),x=i*C,z=j*C;if(c==='l'){const y=levelAt(i,j);glow(x,y+.5,z,34,hex('3fb6b4'),1);glow(x+1.6,y+1.8,z-1,9,hex('a8fff0'),3);const s=sheer;s.mat(PAINT).col(hex('3fbfc0'),.20);for(let k=0;k<4;k++){const a=k/4*PI;s.quad([x-cos(a)*2.6,y+.1,z-sin(a)*2.6],[x+cos(a)*2.6,y+.1,z+sin(a)*2.6],[x+cos(a)*1.4,y+3.8,z+sin(a)*1.4],[x-cos(a)*1.4,y+3.8,z-sin(a)*1.4]);}const m=mesh(x,z);for(let k=0;k<20;k++){const a=k/20*TAU,r=3.0+.4*rnd();m.mat(ROCK,240,0,k).col(hex('cdbb9b')).ball(x+cos(a)*r,y+.05,z+sin(a)*r,.55,.28,.5,7,4);}m.mat(SHINE,60,0,1).col(hex('1f97a6'),.34);const l=[];for(let k=0;k<18;k++){const a=-k/18*TAU;l.push([x+cos(a)*2.95,y+.12,z+sin(a)*2.95]);}m.fan(l);}
  else if(c==='o'&&(i*3+j*5)%4===0){const y=levelAt(i,j),a=x+2.7*(i%2?1:-1),b=z+2.5*(j%2?1:-1),m=mesh(a,b);for(let k=0;k<6;k++){const g=k*1.1+i,h=.5+1.0*rnd();m.mat(PANEL,40,170,k).col(k%2?hex('bfe8ff'):hex('ffe3b0'));m.lathe(a+cos(g)*.28,y-.1,b+sin(g)*.28,[[.10,0],[.11,h*.7],[0,h]],5);}glow(a,y+.8,b,14,i%2?hex('9fd8ff'):hex('ffd9a0'),1);}}
 // Handprints of light mark the way the sun takes home.
 for(const [i,j] of [[41,11.6],[45,15.6],[46,16.6],[50,14.6],[43,19.6],[50,21.6],[52,22.6]]){const x=i*C+.4,z=j*C;glow(x,dawnHeight(i*C,round(j)*C)+2.6,z,16,hex('ffbd70'),1);}

 // ---- The hall on the sea floor ----
 {
  for(let j=18;j<=41;j++)for(let i=53;i<=71;i++){const c=planAt(i,j),x=i*C,z=j*C;
   if(c==='A'&&near(i,j,1)){for(let k=0;k<4;k++){const a=x+(rnd()-.5)*6,b=z+(rnd()-.5)*6,y=-8.6+5.4*noise(a*.055,b*.055,4)+2.2*noise(a*.19,b*.19,1),q=rnd();if(q<.45)crown(a,y+.8,b,1.1+.5*rnd(),1.1,rnd()<.5?L.coralpink:L.coralblue,.5,.8);else if(q<.7){const m=mesh(a,b);m.mat(PAINT,0,0,k).col(pick([P.cviolet,P.corange,P.cpink]));for(let t=0;t<9;t++){const g=t*2.4,h=1+1.4*rnd();m.strut([a,y-.4,b],[a+cos(g)*h*.6,y+h,b+sin(g)*h*.6],.12,.05);}}else mesh(a,b).mat(PAINT,0,0,k).col(pick([P.cgreen,P.corange,P.yellow])).lathe(a,y-.3,b,[[.2,0],[.16,.7],[1.2,1.0],[1.26,1.1],[0,.95]],12);}}
   if('a'===c&&rnd()<.55){const a=x+(rnd()<.5?-1:1)*(2.7+.5*rnd()),b=z+(rnd()-.5)*5,y=ground(a,b),m=mesh(a,b,'trim');m.mat(LEAF,0,0,1);for(let k=0;k<7;k++){const [u,v]=off(a+(rnd()-.5)*.9,b+(rnd()-.5)*.9,.6),h=1.0+2.4*rnd();m.col(tone(pick(L.weed),.9+.2*rnd()));for(let q=0;q<4;q++)m.quad([u-.07,y+h*q/4,v],[u+.07,y+h*q/4,v],[u+.07+.12*sin(q+1),y+h*(q+1)/4,v],[u-.07+.12*sin(q+1),y+h*(q+1)/4,v]);}}}
  // Walls of living coral, roofs of blue shell: a court open to the south, with a bed at its end.
  const hall=(i0,i1,j0,j1,h,rise,c)=>{const x=(i0+i1)/2*C,z=(j0+j1)/2*C,w=(i1-i0+1)*C-1.0,d=(j1-j0+1)*C-1.0,y=-15.8,m=mesh(x,z);m.at(x,y,z);m.mat(ROCK,120,0,2).col(hex('e7b3a6')).box(0,-.6,0,w+.8,1.4,d+.8,.8);m.mat(PANEL,0,120,1).col(c).box(0,.8,0,w-1.6,h,d-1.6,.8);const n=max(2,round(w/3)),k2=max(2,round(d/3));m.mat(PAINT,0,0,3).col(P.cpink);const col=(a,b)=>{m.lathe(a,.6,b,[[.42,0],[.28,.5],[.25,h*.6],[.42,h+.2]],9);m.ball(a,h+.7,b,.3,.24,.3,8,5);};for(let k=0;k<=n;k++){col(-w/2+.3+k*(w-.6)/n,d/2-.3);col(-w/2+.3+k*(w-.6)/n,-d/2+.3);}for(let k=1;k<k2;k++){col(-w/2+.3,-d/2+.3+k*(d-.6)/k2);col(w/2-.3,-d/2+.3+k*(d-.6)/k2);}
    m.mat(SHINE,60,0,4).col(hex('ffd9a8'),.9);for(let k=0;k<n;k++){const a=-w/2+(k+.5)*w/n;for(const s of [-1,1])m.ball(a,h*.55+.6,s*(d/2-.75),.34,.5,.12,9,6);}const R=roof(m,w,d,h+1.0,rise,1.5,hex('3fa7b5'),P.shell);m.mat(PANEL,60,220,1).col(P.shell);m.ball(0,R+.6,0,.6);for(const e of [-1,1])m.path([[e*(w/2+1.2),h+1.0,d/2+1.2],[e*(w/2+2.0),h+1.7,d/2+2.0],[e*(w/2+1.8),h+2.5,d/2+1.8]],.13);m.end();glow(x,y+h*.6,z+d/2+.6,40,hex('ffd9b0'),1);};
  hall(58,62,25,25,4.6,.5,hex('bfe6ee'));hall(58,58,26,27,3.6,.55,hex('f0c6d6'));hall(62,62,26,27,3.6,.55,hex('f0c6d6'));for(const i of [59,61]){const x=i*C,z=28*C,y=-15.8,m=mesh(x,z);m.mat(PAINT,0,0,3).col(P.vermilion);for(const e of [-1,1])m.lathe(x+e*1.6,y,z,[[.5,0],[.34,.6],[.3,5.2]],10);m.at(x,y,z);roof(m,3.6,1.6,5.2,.6,1.2,hex('3fa7b5'),P.shell);m.end();lantern(x,y+4.3,z,hex('ffe0a8'),1.7);}
  for(const [i,j] of [[59,26],[61,26]]){const x=i*C,z=j*C,m=mesh(x,z);m.mat(PANEL,0,200,2).col(P.shell).lathe(x,-15.9,z,[[2.4,0],[2.2,.5],[1.0,.8],[.8,1.8],[1.5,2.4],[1.6,2.6],[0,2.5]],16);m.mat(SHINE,40,0,1).col(hex('ffe9c8'),.9).ball(x,-12.6,z,.75);glow(x,-12.6,z,34,hex('ffe2b8'),1);}
  for(let k=0;k<60;k++)glow((54+rnd()*17)*C,-15+rnd()*9,(18+rnd()*22)*C,6+7*rnd(),pick([COOL,hex('a8f0ff'),hex('ffd0e0')]),3);
 }

 // ---- The headland, the grove, the crown of the great tree, heaven ----
 for(const [i,j] of [[57,46.6],[60,50.6],[63,46.5],[55,50.6]]){const x=i*C+2.6,z=j*C;rockAt(x,z,.9+.5*rnd());rockAt(x+1.1,z+.6,.5);}
 {// A loom at the edge of the land, wide enough to walk through: low beams, a leaning breast, seven bobbins, warps hung to either side.
  const x=66*C+3.1,z=48*C,y=ground(x,z),m=mesh(x,z),H=4.5,dyes=[P.vermilion,P.fruit,P.yellow,P.leaf,P.cblue,P.indigo2,P.lilac];m.mat(PAINT,50,20,2).col(P.wood2);
  for(const e of [-1,1]){const w=z+e*3.9;m.strut([x+1.5,y-.4,w],[x+.9,y+H+.5,w],.16);m.strut([x-1.9,y-.4,w],[x-1.5,y+2.3,w],.14);m.strut([x+1.2,y+H-.2,w],[x-1.55,y+2.15,w],.10);m.strut([x+1.4,y+.35,w],[x-1.8,y+.35,w],.10);m.strut([x-.3,y+.3,w],[x-.2,y+3.1,w],.08);
   // Warps come down over the beam and are gathered on a cloth roller, leaving the middle open.
   for(let k=0;k<13;k++){const v=z+e*(3.65-k*.115);m.mat(CLOTH,0,0,k).col(k%2?P.white:tone(P.straw,1.05));m.strut([x+1.0,y+H+.18,v],[x-1.5,y+2.2,v],.014);m.strut([x-1.5,y+2.2,v],[x-1.62,y+.75,v],.014);}
   m.mat(CLOTH,64,120,3).col(e<0?P.indigo2:P.hibiscus);m.quad([x-1.50,y+2.2,z+e*3.7],[x-1.50,y+2.2,z+e*2.2],[x-1.66,y+.72,z+e*2.2],[x-1.66,y+.72,z+e*3.7]);m.mat(PAINT,50,20,2).col(P.wood2).strut([x-1.68,y+.7,z+e*4.05],[x-1.68,y+.7,z+e*2.05],.15);m.strut([x-1.5,y+2.2,z+e*4.05],[x-1.5,y+2.2,z+e*2.05],.09);}
  m.mat(PAINT,40,10,2).col(tone(P.wood2,.92)).strut([x+.95,y+H+.12,z-4.2],[x+.95,y+H+.12,z+4.2],.15);m.strut([x-.2,y+3.05,z-4.0],[x-.2,y+3.05,z-2.1],.07);m.strut([x-.2,y+3.05,z+4.0],[x-.2,y+3.05,z+2.1],.07);
  dyes.forEach((c,k)=>{const v=z+(k-3)*.92;m.mat(PAINT,20,0,1).col(P.wood);m.strut([x+.95,y+H+.2,v],[x+.95,y+H+1.02,v],.05);m.mat(CLOTH,0,0,k).col(c).lathe(x+.95,y+H+.34,v,[[.07,0],[.21,.10],[.24,.28],[.20,.46],[.07,.56]],10);});}
 {// Nobody goes in: a low ring of coral stone, old palms, one shaft of light.
  const x=47*C,z=48*C,R=1.5*C;for(const [ax,az,bx,bz] of [[-R,-R,R,-R],[R,-R,R,R],[R,R,-R,R],[-R,R,-R,-R]])wall(x+ax*.93,z+az*.93,x+bx*.93,z+bz*.93,.72,.6,0,P.coral,null,170);for(let k=0;k<15;k++){const a=k*2.4,q=2.6+k*.42,u=x+cos(a)*q,v=z+sin(a)*q;k%3===0?kuba(u,v,7.5+3.5*rnd()):k%3===1?gajumaru(u,v,.7+.25*rnd()):fern(u,v,1.0+1.4*rnd());}for(let k=0;k<3;k++)rockAt(x+cos(k*2.1+.3)*1.0,z+sin(k*2.1+.3)*.9,.42+.12*k);
  sheer.mat(PAINT).col(hex('ffeebc'),.13);for(let k=0;k<5;k++){const a=k/5*PI;sheer.quad([x-cos(a)*2.6,ground(x,z),z-sin(a)*2.6],[x+cos(a)*2.6,ground(x,z),z+sin(a)*2.6],[x+9+cos(a)*1.2,ground(x,z)+26,z+sin(a)*1.2],[x+9-cos(a)*1.2,ground(x,z)+26,z-sin(a)*1.2]);}glow(x,ground(x,z)+1.4,z,30,hex('fff0b8'),1);for(const [i,j] of [[45,46.6],[49,46.6],[45,50.5],[49,50.5]]){const a=i*C-(i<47?2.8:-2.8);kuba(a,j*C,6.5+2*rnd());}}
 {// A thousand roots, one tree. Its crown carries a deck of living wood.
  const cx=33*C,cz=32*C,y0=2.6,m=single('solid'),t=single('detail'),n=30,prof=[[-.6,12.6],[1.2,10.6],[3.6,8.8],[7,8.0],[10.4,8.6],[12.6,11.4],[13.55,15.0]],ring=([h,r],q)=>{const o=[];for(let k=0;k<n;k++){const a=k/n*TAU,w=r*(1+.13*sin(a*7+h*.16)+.07*sin(a*13-h*.3+1)+(q===0?.16*max(0,sin(a*5)):0));o.push([cx+cos(a)*w,y0+h*((CROWN-.7-y0)/12.95)+(h<0?0:.0),cz+sin(a)*w]);}return o;},R=prof.map(ring);
  m.mat(PAINT,0,110,3).col(P.bark);for(let q=1;q<R.length;q++)for(let k=0;k<n;k++)m.quad(R[q-1][(k+1)%n],R[q-1][k],R[q][k],R[q][(k+1)%n],[.8,.8,1,1]);
  for(let k=0;k<64;k++){const a=k/64*TAU+.05*sin(k*3),pt=(h,o)=>{const u=h*12.95;let q=1;while(q<prof.length-1&&prof[q][0]<u)q++;const f=(u-prof[q-1][0])/(prof[q][0]-prof[q-1][0]),r=prof[q-1][1]+(prof[q][1]-prof[q-1][1])*f;return [cx+cos(a+h*.35*sin(k))*(r*1.05+o),y0+h*(CROWN-1.2-y0),cz+sin(a+h*.35*sin(k))*(r*1.05+o)];};t.mat(PAINT,0,80,k).col(tone(P.bark,.86+.28*rnd()));const l=[];for(let e=0;e<=6;e++)l.push(pt(e/6,.18+.25*noise(k,e,2)));for(let e=1;e<l.length;e++)t.strut(l[e-1],l[e],.13+.05*sin(k),.12);}
  // The deck: long planks grown rather than laid, held in a rim of plaited roots.
  const S=2.5*C+.9;for(let k=0;k<28;k++){const a=-S+(k+.5)*S*2/28;m.mat(PAINT,60,70,k*7).col(tone(P.wood2,.80+.26*rnd())).box(cx+a,CROWN-.42,cz,S*2/28-.05,.40,S*2,.8);}
  m.mat(PAINT,0,90,2).col(P.bark);for(let q=0;q<4;q++)for(let e=0;e<16;e++){const s=[[-1,-1],[1,-1],[1,1],[-1,1]],[ax,az]=s[q],[bx,bz]=s[(q+1)%4],p=(f,w)=>[cx+(ax+(bx-ax)*f)*(S+.1)+.22*sin(f*34+w)*(q%2),CROWN+.02+.26*cos(f*34+w),cz+(az+(bz-az)*f)*(S+.1)+.22*sin(f*34+w)*((q+1)%2)];for(const w of [0,PI]){const u=(p(e/16,w)[0]/C),v=(p(e/16,w)[2]/C);if(abs(u-30.4)<1&&abs(v-30)<.62||abs(u-32)<.62&&v>34)continue;m.strut(p(e/16,w),p((e+1)/16,w),.17);}}
  // Limbs rise from the four sides and hold the leaves far overhead, so that the deck stays bright. To the east the
  // boards of the way up go round: there they pass low beneath the boards and rise outside of them.
  for(let k=0;k<11;k++){const a=k/11*TAU+.2,r=S*1.32,e=r+3+4*rnd(),h=CROWN+11+6*rnd(),b=[cx+cos(a)*r*.96,CROWN-(cos(a)>.85?7:3.4),cz+sin(a)*r*.96],c=[cx+cos(a)*(r+2.4),CROWN+5,cz+sin(a)*(r+2.4)],d=[cx+cos(a)*e*.95,h-1,cz+sin(a)*e*.95];m.mat(PAINT,0,90,k).col(tone(P.bark,.96));m.strut([cx+cos(a)*8.6,CROWN-7,cz+sin(a)*8.6],b,1.0,.9);m.strut(b,c,.9,.66);m.strut(c,d,.66,.36);for(let q=0;q<4;q++){const g=a+(q-1.5)*.42,u=e*(.62+.24*q),X=cx+cos(g)*u,Z=cz+sin(g)*u,Y=h+2.2*sin(q*2+k)-.05*u;m.mat(PAINT,0,90,q).strut(d,[X,Y-1.2,Z],.30,.12);m.mat(LEAF,0,0,k*9+q).leaves(rnd,X,Y,Z,5.2,2.1,5.2,44,1.35,L.gajumaru);t.mat(LEAF,0,0,k*7+q).leaves(rnd,X,Y,Z,5.4,2.3,5.4,46,.8,L.broad);
    for(let v=0;v<4;v++){const [ux,uz]=off(X+(rnd()-.5)*7,Z+(rnd()-.5)*7,1.5),o=hypot(ux-cx,uz-cz);if(o<S*1.24)continue;const i=round(ux/C),j=round(uz/C);if(dawnEver(i,j)&&hypot(ux-i*C,uz-j*C)<2.4)continue;const long=rnd()<.5;m.mat(PAINT,0,70,v).col(tone(P.bark,.9+.2*rnd())).strut([ux,Y-1.4,uz],[ux+(rnd()-.5)*1.4,long?ground(ux,uz)-.2:Y-6-6*rnd(),uz+(rnd()-.5)*1.4],.07+.09*rnd(),long?.2:.03);}}cast(cx+cos(a)*e,cz+sin(a)*e,6,6,h+1,4);}
  cast(cx,cz,S,S,CROWN);for(let k=0;k<26;k++){const a=k*2.4,r=6+rnd()*22;glow(cx+cos(a)*r,CROWN+2+rnd()*9,cz+sin(a)*r,8,rnd()<.6?hex('ffe08a'):hex('b8ff9a'),3);}for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])lantern(cx+a*(S-1),CROWN+1.7,cz+b*(S-1),hex('ffb35c'),1.3);
  // The spiral way: steps cut into the roots that hug the trunk.
  const w=dawnWays.find(v=>v.id==='spiral');for(let k=1;k<w.cells.length;k++){const [ai,aj]=w.cells[k-1],[bi,bj]=w.cells[k];for(let q=0;q<9;q++){const f=(q+.5)/9;if(k===1&&f<.5)continue;const x=(ai+(bi-ai)*f)*C,z=(aj+(bj-aj)*f)*C,y=dawnHeight(x,z),dx=bi-ai,dz=bj-aj;m.at(x,y,z,dx?0:PI/2);m.mat(PAINT,50,70,k*9+q).col(tone(P.wood2,.82+.2*rnd())).box(0,-.36,0,.80,.34,4.4,.8);m.end();if(q%3===1)for(const e of [-1,1]){const u=x+dz*2.15*e,v=z+dx*2.15*e;m.mat(PAINT,0,80,1).col(P.bark).strut([u,y-.4,v],[u,y+1.05,v],.07);if(q===1&&k<w.cells.length){const f2=(q+3.5)/9,x2=(ai+(bi-ai)*f2)*C+dz*2.15*e,z2=(aj+(bj-aj)*f2)*C+dx*2.15*e;m.strut([u,y+1.0,v],[x2,dawnHeight(x2-dz*2.15*e,z2-dx*2.15*e)+1.0,z2],.05);}}}m.mat(PAINT,0,90,k).col(tone(P.bark,.9));for(const e of [-1,1]){const p=f=>{const x=(ai+(bi-ai)*f)*C,z=(aj+(bj-aj)*f)*C;return [x+(bj-aj)*1.7*e,dawnHeight(x,z)-.62,z+(bi-ai)*1.7*e];};m.strut(p(k===1?.5:0),p(1),.30);if(k%2===0){const [x,y,z]=p(.5),g=ground(x,z);if(y-g>1.4)m.strut([x,g-.3,z],[x,y,z],.34,.2);}}}
  {const x=cx+2.4,z=cz+2.3;m.mat(PAINT,0,40,1).col(P.wood).strut([x,CROWN,z],[x+.1,CROWN+2.2,z],.05,.03);m.mat(LEAF,0,0,1);for(let k=0;k<7;k++){const a=k*2.4;m.col(tone(P.banana2,1.05)).quad([x+.1,CROWN+1+k*.18,z],[x+.1+cos(a)*.3-sin(a)*.1,CROWN+1.16+k*.18,z+sin(a)*.3+cos(a)*.1],[x+.1+cos(a)*.62,CROWN+1.1+k*.18,z+sin(a)*.62],[x+.1+cos(a)*.3+sin(a)*.1,CROWN+1.16+k*.18,z+sin(a)*.3-cos(a)*.1]);}m.mat(SHINE,60,0,2).col(hex('c8ff8a'),1).ball(x+.1,CROWN+2.35,z,.10,.17,.10,7,5);glow(x,CROWN+2.35,z,24,hex('b8ff8a'),1);}
 }
 buildDawnFolk(kit);buildDawnMyth(kit);buildDawnWonders(kit);
 for(const m of buckets.values()){if(!m.n)continue;const K=LAYERS[m.layer],b=m.done();chunks.push({...b,layer:m.layer,range:K.range,mirror:K.mirror});}
 const map=bakeDawnMap(casts);
 return {chunks,glows:new Float32Array(glows),sheer:sheer.done(),waters:land.water,signs,movers,people,answers:kit.answers,embers:kit.answers.embers,map,lightDirection:new Float32Array([-.81,.57,.15])};
}
