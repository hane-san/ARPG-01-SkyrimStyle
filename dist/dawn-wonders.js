// What answers whoever walks the island of the dawn flower (D046): a small place where every way ends, and beasts, flowers and
// stones along the roads that mind being passed. The creatures live on the southern islands; what they do here is made up.
// Each is built round its own middle, x to the walker's right, y up, z toward the walker, `f` metres ahead of the last cell.
const {DAWN_CELL:C,planAt,standAt,dawnGround,dawnSecrets,dawnMarks,dawnEver,dawnZone}=await import('./dawn-map.js'+new URL(import.meta.url).search);
const {Mesh,hex,blend,tone,PAINT,LEAF,SHINE,PANEL}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {softly}=await import('./answers.js'+new URL(import.meta.url).search);
const {sin,cos,abs,min,max,hypot,round,floor,PI,atan2,sqrt}=Math,TAU=PI*2,ROCK=7,CLOTH=8,HEADS=[[0,-1],[1,0],[0,1],[-1,0]],clamp=(v,a=0,b=1)=>max(a,min(b,v)),part=(v,a,b)=>softly((v-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
// A turn about the upright, then a nod, then a lean, and a size.
export const pose=(yaw,nod=0,lean=0,s=1,h=s)=>{const c=cos(yaw),d=sin(yaw),cp=cos(nod),sp=sin(nod),cr=cos(lean),sr=sin(lean);return [(c*cr+d*sr*sp)*s,sr*cp*s,(-d*cr+c*sr*sp)*s,(-c*sr+d*cr*sp)*h,cr*cp*h,(d*sr+c*cr*sp)*h,d*cp*s,-sp*s,c*cp*s];};
// The cells where something waits and the wood has to step back.
export const dawnCleared=()=>new Set(dawnSecrets.map(s=>[s.i+HEADS[s.heading][0],s.j+HEADS[s.heading][1]]).filter(([i,j])=>'Tzkv'.includes(planAt(i,j))&&planAt(i,j)!==' ').map(c=>c.join()));

export function buildDawnWonders(kit){
 const {answers,mesh,glow,cast,P,L,ground,WARM,COOL,ROSE,STAR,move,new1,star,wing,shisa,kuba,adan,tuft,bush,rockAt,rnd}=kit,{who,trail}=answers;
 const disc=(m,x,y,z,a,b=a,n=20)=>{const l=[];for(let k=0;k<n;k++){const t=-k/n*TAU;l.push([x+cos(t)*a,y,z+sin(t)*b]);}m.fan(l);return m;};
 const both=(m,l)=>{m.fan(l);m.fan([...l].reverse());return m;};
 const made=(build,n=1024)=>{const m=new1(n);build(m);return m;};
 // A place: its middle, its height, and everything given by how far to the right, how high, how far ahead.
 const spot=(i,j,h,f=0,s=0,y=null)=>{
  const [fx,fz]=HEADS[h],rx=-fz,rz=fx,X=i*C+fx*f+rx*s,Z=j*C+fz*f+rz*s,Y=y??ground(X,Z),yaw=-h*PI/2;
  const S={i,j,h,x:X,y:Y,z:Z,yaw,to:(u,v,w=0)=>[X+rx*u-fx*w,Y+v,Z+rz*u-fz*w],floor:(u,w)=>ground(X+rx*u-fx*w,Z+rz*u-fz*w)-Y,
   // Stands still, in with everything else that does.
   stand(build,layer='detail'){const m=mesh(X,Z,layer);m.at(X,Y,Z,yaw);build(m);m.end();return S;},
   // Moves: draw(time,put) with put(right,up,toward,turn,nod,lean,size).
   act(m,r,draw,range=95,shy=false){move(m,X,Y+1,Z,r,range,(t,dr)=>draw(t,(u,v,w,a=0,b=0,c=0,s=1,k=s)=>dr(shy?answers.aside(S.to(u,v,w)):S.to(u,v,w),pose(yaw+a,b,c,s,k))));return S;},
   ember(r,light,range=95){answers.ember(X,Z,r,(t,put)=>light(t,(u,v,w,size,c,k)=>{const [a,b,d]=S.to(u,v,w);put(a,b,d,size,c,k);}),range);return S;},
   answer:o=>answers.answer({x:X,z:Z,y:Y,place:S.id,...o}),
   // Which way the walker is, seen from a point of the place, as a turn of something that faces the walker's cell.
   toward(u=0,w=0){const [a,,b]=S.to(u,0,w);return who.x>1e5?0:((atan2(who.x-a,who.z-b)-yaw+PI*3)%TAU+TAU)%TAU-PI;},
   away(u=0,w=0){const [a,,b]=S.to(u,0,w);return hypot(who.x-a,who.z-b);}};
  return S;
 };
 const at=(id,f,s=0,y=null)=>{const q=dawnSecrets.find(v=>v.id===id);return Object.assign(spot(q.i,q.j,q.heading,f,s,y),{id});};
 const floorOf=id=>{const q=dawnSecrets.find(v=>v.id===id);return standAt(q.i,q.j);};
 const GOLD=hex('ffd98a'),MOON=hex('fff1c4'),LEAFY=hex('c9ff9a'),SEA=hex('8fe6ff');

 // ==== Under the stars ====
 {// A well where stars have settled. Whoever stands still sees them climb out and gather, as they do in the sky.
  const S=at('well',4.9),n=26,w=S.answer({near:9,wait:1,up:8,down:4,light:true,tune:[7,11,14,19,16,14,11,7],beat:.72,again:3,with:'glass',level:.035});
  S.stand(m=>{m.mat(ROCK,0,0,4).col(hex('d9cfb6'));for(let k=0;k<11;k++){const a=k/11*TAU;for(let r=0;r<2;r++){const b=a+r*.28;m.ball(cos(b)*.98,.16+r*.34,sin(b)*.98,.32,.21,.25,8,5);}}m.mat(SHINE,30,0,3).col(hex('3d56b8'),.55);disc(m,0,.36,0,.86);
   m.mat(PAINT,40,20,1).col(P.wood);for(const e of [-1,1])m.strut([e*1.25,-.2,-.5],[e*1.12,2.5,-.5],.07);m.strut([-1.3,2.42,-.5],[1.3,2.42,-.5],.06);m.mat(CLOTH,0,0,1).col(P.rope).path([[.5,2.42,-.5],[.52,1.5,-.44],[.5,1.2,-.4]],.014);m.mat(PAINT,30,10,2).col(P.wood2).lathe(.5,.86,-.4,[[.13,0],[.17,.30],[.15,.31],[.11,.06]],9);});
  const C7=[[0,0],[.9,.5],[-.8,.7],[.3,1.3],[-.5,-.6],[1.2,-.5],[-1.3,.1]];
  S.ember(9,(t,put)=>{for(let k=0;k<n;k++){const q=who.reduced?1:part(w.a*1.25,k/n*.7,k/n*.7+.5),a=k*2.4+t*(.25+.1*(k%3)),near=C7[k%7],r=(k%7===k?0:.35)*(1+k%4*.3),h=.45+q*(5.3+near[1]+(k%5)*.16),s=q<1?sin(q*PI)*1.7+.42*(1-q):0,u=mix(cos(a)*s,near[0]*1.1+cos(a)*r,q*q),v=mix(sin(a)*s,sin(a)*r-1,q*q);put(u,h,v,(k%7===k?17:9)*(.7+.3*sin(t*2+k*1.7)),k%4===1?GOLD:STAR,who.reduced?w.a:.5+.5*q);}});
  glow(...S.to(0,.6,0),24,hex('7f9cff'),1);cast(S.x,S.z,1.2,1.2,S.y+.6);
 }
 {// The young moon sleeps in a hammock and gets up, a little, when somebody comes.
  const S=at('moon',2.75),G=.64,w=S.answer({near:12,up:2.6,down:4.5,voice:['bell',-5,.06],bye:['breath',0,.03]}),l=S.answer({near:12,up:2.6,down:4.5,light:true});
  const net=q=>[mix(-2.15,2.15,q),1.95-1.15*sin(q*PI),0];
  S.stand(m=>{m.at(0,0,0,0,G);m.mat(PAINT,60,20,2).col(P.palmBark);for(const e of [-1,1]){const y=S.floor(e*2.25*G,0)/G;m.strut([e*2.3,y-.4,0],[e*2.2,3.0,0],.13,.10);m.mat(CLOTH,0,0,2).col(P.rope).torus(e*2.2,1.96,0,.15,.028,12,5);m.mat(PAINT,60,20,2).col(P.palmBark);}
   m.mat(CLOTH,0,0,5).col(P.white);for(let k=0;k<14;k++)for(const b of [-.36,-.12,.12,.36]){const a=net(k/14),c=net((k+1)/14),o=q=>b*sin(q*PI)**.6;m.strut([a[0],a[1],o(k/14)],[c[0],c[1],o((k+1)/14)],.022);}for(let k=1;k<14;k++){const a=net(k/14),o=sin(k/14*PI)**.6*.36;m.strut([a[0],a[1],-o],[a[0],a[1],o],.016);}m.end();});
  for(const e of [-1,1]){const [x,,z]=S.to(e*2.2*G,0,0);for(let k=0;k<3;k++)tuft(x+(k-1)*.3,z+.2*k,6,[P.straw,P.moss],.7,.4);}
  const moon=made(m=>{const n=22,R=.92,out=k=>{const a=-PI*.5-PI*.86+PI*1.72*k/n;return [cos(a)*R,sin(a)*R];},inn=k=>{const [x,y]=out(k),t=k/n*2-1;return [x*.80,mix(y,out(k)[1]*.0+.18,1)*0+y*.62+.33-.0*t];};m.mat(SHINE,30,0,3);for(let k=0;k<n;k++){const a=out(k),b=out(k+1),c=inn(k+1),d=inn(k),D=(k/n*2-1),th=.16*sqrt(max(0,1-D*D))+.01,E=((k+1)/n*2-1),t2=.16*sqrt(max(0,1-E*E))+.01,M=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],e=M(a,d),f=M(b,c);m.col(blend(MOON,GOLD,.25*abs(D)),1);m.quad([a[0],a[1],0],[b[0],b[1],0],[f[0],f[1],t2],[e[0],e[1],th]);m.quad([e[0],e[1],th],[f[0],f[1],t2],[c[0],c[1],0],[d[0],d[1],0]);m.quad([b[0],b[1],0],[a[0],a[1],0],[e[0],e[1],-th],[f[0],f[1],-t2]);m.quad([f[0],f[1],-t2],[e[0],e[1],-th],[d[0],d[1],0],[c[0],c[1],0]);}
   m.mat(PAINT).col(hex('8a6a3e'));for(const e of [-1,1])m.path([[e*.16-.055,-.60,.165],[e*.16,-.635,.168],[e*.16+.055,-.60,.165]],.011);m.path([[-.05,-.74,.14],[0,-.755,.14],[.05,-.74,.14]],.009);});
  S.act(moon,3,(t,put)=>{const u=softly(w.a);put(0,(1.72+u*1.35+.05*sin(t*.8)*u)*G,.03+.22*u,.22*sin(t*.35)*u,-.95*(1-u),.10*sin(t*.5),G);});
  S.ember(3,(t,put)=>{put(0,.7+1.0*softly(w.a),.3,22+22*l.a,MOON,.32+.34*l.a);});
  glow(...S.to(0,.8,0),12,MOON,1);
 }
 {// A robe that only waits for a little company before it starts for home.
  const S=at('robe',6.6),w=S.answer({near:13,up:6,down:7,voice:['shimmer',-5,.035]});
  S.stand(m=>{m.mat(PAINT,10,60,3).col(P.bark2);m.path([[-2.7,-.4,-.3],[-2.55,1.5,-.2],[-2.2,2.9,-.1],[-1.2,3.7,0],[.4,3.86,0],[1.8,3.7,.1]],.15);m.strut([-2.2,2.9,-.1],[-2.7,4.6,-.3],.11,.04);m.strut([-1.2,3.7,0],[-.9,4.9,-.4],.09,.03);m.strut([.4,3.86,0],[1.0,4.7,.2],.07,.02);
   m.mat(LEAF,0,0,7);for(const [a,b,c,r] of [[-2.7,4.7,-.3,1.1],[-.9,5.0,-.4,1.0],[1.0,4.8,.2,.85],[1.9,3.95,.1,.6]])m.leaves(rnd,a,b,c,r,r*.36,r*.8,round(26*r),.34,L.fukugi);},'detail');
  // Two sheets, the robe and its long sleeves, each already caught in a small wave.
  const sheet=(m,a,b,y0,y1,z,c0,c1,wave=.10)=>{const n=6,h=9,p=(u,v)=>{const x=mix(a,b,u)*(1+.16*v),y=mix(y0,y1,v);return [x,y,z+wave*v*sin(u*9+v*4.2)];};for(let q=0;q<h;q++)for(let k=0;k<n;k++){m.col(tone(blend(c0,c1,(q+.5)/h),.94+.1*sin(k*2.1)),.30);const l=[p(k/n,q/h),p((k+1)/n,q/h),p((k+1)/n,(q+1)/h),p(k/n,(q+1)/h)];m.quad(l[3],l[2],l[1],l[0]);m.quad(l[0],l[1],l[2],l[3]);}};
  const robe=made(m=>{m.mat(CLOTH,30,90,6);sheet(m,-.62,.62,0,-2.15,0,hex('fff6ea'),hex('f2a9c4'),.13);m.col(P.vermilion,.3).box(0,-.98,.03,1.42,.10,.10,1);}),sleeve=made(m=>{m.mat(CLOTH,30,90,6);sheet(m,0,.95,0,-1.15,0,hex('fff6ea'),hex('b9a8ec'),.09);}),band=made(m=>{m.mat(CLOTH,0,0,2);const n=16;for(let k=0;k<n;k++){const p=(q,e)=>[.42*sin(q*5.2)*q,-.2-q*2.9,.30*cos(q*4.1)*q+e*.10];m.col(blend(hex('ffe2a0'),hex('8fd6e8'),k/n),.5);const l=[p(k/n,-1),p(k/n,1),p((k+1)/n,1),p((k+1)/n,-1)];m.quad(...l);m.quad(...[...l].reverse());}});
  const where=t=>{const u=softly(w.a);return [.1+.6*sin(t*.37)*u,3.72+u*1.15+.22*sin(t*.6)*u,.10-u*1.4,u];};
  S.act(robe,6,(t,put)=>{const [x,y,z,u]=where(t);put(x,y,z,.5*sin(t*.31)*u,.05*sin(t*.9)+.12*u*sin(t*.7),.05*sin(t*.8)+.10*u*sin(t*.5));});
  S.act(sleeve,6,(t,put)=>{const [x,y,z,u]=where(t),a=.5*sin(t*.31)*u;for(const e of [1,-1])put(x+e*.52*cos(a),y-.05,z-e*.52*sin(a),a+(e<0?PI:0),0,.18*u+.16*u*sin(t*1.1+e)-.95*(1-u));});
  S.act(band,6,(t,put)=>{const [x,y,z,u]=where(t);for(const e of [-1,1])put(x+e*.5,y-.05,z-.1,t*.12*e+e,.14*u*sin(t*.8+e),.10*sin(t*.6+e*2)*(.4+u));});
  S.ember(5,(t,put)=>{const [x,y,z,u]=where(t);for(let k=0;k<12;k++){const a=k*2.4+t*.4,f=(t*.13+k/12)%1;put(x+cos(a)*.9,y-.4-f*2.6,z+sin(a)*.7,6,k%3?hex('ffe6f2'):GOLD,(.15+.8*u)*sin(f*PI));}});
 }
 {// A star that has found out how to play: down the run, from bell to bell, and up again through the air.
  const S=at('run',5.1),tune=[0,4,7,12,11,7,9,4,2,4,7,2,0,-5,0],w=S.answer({near:12,tune:tune.map(n=>n-5),beat:.34,again:2.6,with:'glass',level:.045,light:true}),N=5,H=k=>3.25-k*.56,X=1.35;
  const run=q=>{const k=min(N-1,floor(q)),f=q-k,d=k%2?-1:1;return [d*mix(-X,X,f),H(k)-.40*f+.13,0];};
  S.stand(m=>{m.mat(PAINT,50,30,3).col(P.wood);for(const e of [-1,1])m.strut([e*1.72,S.floor(e*1.72,-.1)-.3,-.12],[e*1.72,3.75,-.12],.075);m.strut([-1.8,3.72,-.12],[1.8,3.72,-.12],.06);
   for(let k=0;k<N;k++){const d=k%2?-1:1,a=[-X*d-.12*d,H(k),0],b=[X*d+.05*d,H(k)-.42,0];m.mat(PAINT,60,20,k).col(P.wood2);for(const z of [-.13,.13])m.strut([a[0],a[1]+.05,z],[b[0],b[1]+.05,z],.028);m.strut([a[0],a[1]-.02,0],[b[0],b[1]-.02,0],.075,.075);m.mat(PAINT,50,30,1).col(P.wood).strut([1.72*d,b[1]-.02,-.12],[b[0],b[1],0],.04);m.strut([-1.72*d,a[1],-.12],[a[0],a[1],0],.04);
    for(let q=0;q<3;q++){const [x,y]=run(k+q/3+.10);m.mat(PANEL,0,170,1).col([P.cblue,P.gold2,P.cpink][(k+q)%3]).lathe(x,y+.26,-.16,[[.115,0],[.10,.10],[.05,.19],[0,.20]],9);}}
   m.mat(PANEL,0,120,1).col(P.indigo2).lathe(-X-.1,.30,.02,[[.10,0],[.30,.10],[.36,.24],[.30,.22],[0,.10]],12);});
  const now=()=>{const q=(w.since-(w.rest||0))/w.beat;if(!w.go)return [-X-.1,.62,0,0];if(q<0){const u=clamp(1+q*w.beat/w.again);return [mix(-X-.1,-X,u)-.9*sin(u*PI),mix(.62,H(0)+.13,softly(u)),.4*sin(u*PI),u];}if(q>=15)return [-X-.1,.62,0,1];const p=run(q/3),f=q%3;return [p[0],p[1]+.10*abs(sin(f/3*PI*3)),0,1];};
  S.act(star,4,(t,put)=>{const [x,y,z,u]=now();put(x,y,z,.5*sin(t*.9),0,-w.since*5*(u>0?1:0),.62);});
  S.ember(3,(t,put)=>{const [x,y,z]=now();put(x,y,z+.1,17,MOON,.9);if(w.k>=0&&w.k<15&&w.hit<.8){const p=run(w.k/3+.1);put(p[0],p[1]+.3,.05,22,[SEA,GOLD,ROSE][(floor(w.k/3)+w.k)%3],1-w.hit/.8);}});
 }

 // ==== Under the hill ====
 {// Stone icicles in the order of a scale. Water has been tuning them since before there was anybody to listen.
  const S=at('harp',3.0,0,floorOf('harp')),notes=[-13,-8,-6,-4,-1,4,6],w=S.answer({near:10,tune:[0,2,4,6,5,4,2,null,1,3,5,3,1,0].map(k=>k===null?null:notes[k]),beat:.52,again:3.5,with:'drop',level:.055,light:true}),order=[0,2,4,6,5,4,2,-1,1,3,5,3,1,0],x=k=>-1.26+k*.42,tip=k=>1.95+.15*k+(k%2)*.08;
  S.stand(m=>{for(let k=0;k<7;k++){const y=tip(k),r=.19-.012*k;m.mat(ROCK,235,0,k).col(tone(hex('e3d3b6'),.92+.05*(k%3))).lathe(x(k),y,(k%2)*-.22,[[0,0],[.045,.05],[.075,.35],[r*.55,1.1],[r*.9,2.1],[r*1.5,3.2],[r*2.3,4.2-.19*k]],9);m.mat(ROCK,235,0,k+3).lathe(x(k),S.floor(x(k),(k%2)*-.22)-.1,(k%2)*-.22,[[.20,0],[.13,.12],[.07,.28+.03*k],[0,.34+.03*k]],9);}});
  S.ember(4,(t,put)=>{for(let k=0;k<7;k++){const hit=w.k>=0&&order[w.k]===k?max(0,1-w.hit/1.1):0,z=(k%2)*-.22;put(x(k),tip(k)+.25,z+.15,11+16*hit,k%2?SEA:hex('a8fff0'),.30+.7*hit);if(w.go&&hit>0){const f=w.hit/.5;if(f<1)put(x(k),mix(tip(k),.35,f*f),z,6,SEA,1);}}});
 }
 {// Hands on the wall: a large one, one a little smaller, and all who came after. They warm up one by one.
  const S=at('hands',2.45,0,floorOf('hands')),w=S.answer({near:7.5,wait:.5,up:5,down:5,light:true,tune:[-1,3,6,11,15,18],beat:.62,level:.045}),hands=[[-.42,1.72,1.75,-.10,GOLD],[.42,1.62,1.45,.10,ROSE]];
  for(let k=0;k<17;k++){const a=k/17*TAU+.2,r=1.02+.24*((k*5)%4)/3;hands.push([cos(a)*r*1.18,1.62+sin(a)*r*.86,.62+.16*((k*3)%4),.5*sin(k*2.3),[hex('f0b083'),hex('e78f7a'),hex('f6d9a6'),hex('d99ab0')][k%4]]);}
  S.stand(m=>{const n=18,l=[];for(let k=0;k<n;k++){const a=k/n*TAU,q=1+.07*sin(k*2.7)+.05*sin(k*5.1);l.push([cos(a)*1.86*q,1.60+sin(a)*1.55*q,-.02+.03*sin(k*1.9)]);}m.mat(ROCK,245,0,2).col(hex('efe2c8')).fan(l);const b=l.map(([x,y,z])=>[x*1.10,(y-1.6)*1.10+1.6,z-1.3]);m.col(hex('cdbd9d'));for(let k=0;k<n;k++)m.quad(b[k],b[(k+1)%n],l[(k+1)%n],l[k]);});
  const palm=(m,x,y,s,a,c,g)=>{const p=(u,v)=>[x+(u*cos(a)-v*sin(a))*s,y+(u*sin(a)+v*cos(a))*s,.055];m.col(c,g);const o=[];for(let k=0;k<12;k++){const b=k/12*TAU;o.push(p(cos(b)*.115,sin(b)*.125));}m.fan(o);for(const [u0,v0,u1,v1,r] of [[-.075,.09,-.115,.25,.026],[-.025,.11,-.035,.30,.027],[.028,.11,.04,.29,.027],[.078,.085,.115,.23,.024],[-.10,-.02,-.20,.075,.028]]){const q=[],d=hypot(u1-u0,v1-v0),e=(v1-v0)/d*r,f=(u1-u0)/d*r;q.push(p(u0+e,v0-f),p(u1+e*.85,v1-f*.85),p(u1+f*.8,v1+e*.8),p(u1-e*.85,v1+f*.85),p(u0-e,v0+f));m.fan(q);}};
  S.stand(m=>{m.mat(PAINT);for(const [x,y,s,a,c] of hands)palm(m,x,y,s,a,tone(c,.72),.10);});
  S.ember(3,(t,put)=>{hands.forEach(([x,y,s,,c],k)=>{const q=part(w.a,k/hands.length*.78,k/hands.length*.78+.22);if(q>0)put(x,y+.06*s,.16,9+13*s,c,q*(.62+.12*sin(t*1.4+k)));});});
 }
 {// Great fruit bats, asleep on the ceiling. One of them opens an eye.
  const S=at('bats',2.2,0,floorOf('bats')),w=S.answer({near:9.5,far:14,up:1.4,down:3,voice:['squeal',0,.05],bye:['rustle',0,.04]}),bats=[[-1.55,3.95,.2,1.35],[-.62,3.8,-.3,1.55],[.25,4.02,.5,1.3],[1.05,3.78,-.1,1.6],[1.95,3.98,.3,1.35]];
  S.stand(m=>{m.mat(PAINT,0,90,2).col(P.bark).path([[-3.4,5.2,-.4],[-2.2,4.18,-.1],[-.6,4.05,.05],[.8,4.10,.1],[2.3,4.22,0],[3.4,5.3,.3]],.11);});
  const body=made(m=>{m.mat(PAINT,0,30,1).col(hex('6b5248'),.08).ball(0,-.52,0,.16,.30,.15,10,7);m.col(P.ink);for(const e of [-1,1])m.strut([e*.05,-.24,0],[e*.045,.02,0],.016);m.mat(PAINT,0,40,2).col(hex('f0b45a'),.16).lathe(0,-.86,0,[[.10,0],[.155,.08],[.14,.17]],10);}),head=made(m=>{m.mat(PAINT,0,30,1).col(hex('7d6250')).ball(0,-.02,.02,.105,.11,.115,9,6);m.ball(0,-.04,.13,.05,.05,.075,8,5);m.col(P.ink).ball(0,-.04,.20,.022,.02,.018,6,4);for(const e of [-1,1]){m.col(hex('7d6250')).ball(e*.075,-.115,-.01,.035,.055,.02,6,4);m.mat(SHINE,40,0,1).col(hex('ffcf7a'),.8).ball(e*.052,.0,.105,.022,.022,.012,7,5);m.mat(PAINT).col(P.ink).ball(e*.052,.0,.115,.010,.012,.008,5,3);m.mat(PAINT,0,30,1);}}),fold=made(m=>{m.mat(PAINT,0,60,1);
   // One wing: half of a cloak drawn round the body, its fingers showing through.
   const n=6,rows=[[.05,-.96],[.15,-.86],[.215,-.62],[.20,-.36],[.10,-.16],[.03,-.10]],p=(u,k)=>{const a=-.5+u*2.15;return [cos(a)*rows[k][0]*1.02,rows[k][1],sin(a)*rows[k][0]*.98];};for(let k=0;k<n;k++)for(let q=0;q<5;q++){m.col(tone(hex('93705f'),(k%2?.84:1.04)-.05*q*.5),.06);const l=[p(k/n,q),p((k+1)/n,q),p((k+1)/n,q+1),p(k/n,q+1)];m.quad(...l);m.quad(...[...l].reverse());}m.mat(PAINT).col(hex('4d3a34'));for(const u of [0,.34,.67,1])m.path(rows.map((_,q)=>p(u,q)),.010);});
  const wake=(k,t)=>w.a*(k%2?1:.55)*(1+.0*t);
  S.act(body,4,(t,put)=>bats.forEach(([x,y,z,s],k)=>put(x,y,z,.3*sin(k*2),0,.05*sin(t*.7+k)*(1+w.a),s)));
  S.act(head,4,(t,put)=>bats.forEach(([x,y,z,s],k)=>{const a=wake(k,t),sway=.05*sin(t*.7+k)*(1+w.a);put(x+sin(sway)*.88*s,y-.88*s*cos(sway),z,mix(.9*(k%2?1:-1),clamp(S.toward(x,z),-1.2,1.2),a),.5*(1-a),0,s);}));
  move(fold,S.x,S.y+3,S.z,4,95,(t,dr)=>bats.forEach(([x,y,z,s],k)=>{const a=k===1||k===3?part(w.a,.2,1):0,f=.15*sin(t*1.7+k)*a;for(const e of [1,-1]){const g=S.yaw+.3*sin(k*2)-e*(.95*a+f),w1=s*(1+1.1*a),[X,Y,Z]=S.to(x,y,z);dr([X,Y,Z],[e*cos(g)*w1,0,-e*sin(g)*w1,0,s,0,sin(g)*s,0,cos(g)*s]);}}));
 }
 {// Basins that the drip has built. Lights drift about in them, and draw together over whoever keeps still.
  const S=at('pools',2.35,0,floorOf('pools')),w=S.answer({near:8,wait:1,up:4,down:3,light:true,tune:[-1,2,6,9,11,14,18],beat:.55,again:4,with:'glass',level:.035}),n=30;
  S.stand(m=>{for(const [x,z,r,h] of [[0,0,1.15,.30],[-1.55,.55,.72,.18],[1.5,.42,.80,.22],[.55,-.95,.7,.46]]){m.mat(ROCK,250,0,round(r*9)).col(hex('eadcc0')).lathe(x,-.12,z,[[r*1.12,0],[r*1.06,h*.6],[r,h+.12],[r*.90,h+.12],[r*.86,h+.02]],18);m.mat(PANEL,0,90,1).col(hex('3aa9ae'),.35);disc(m,x,h-.06,z,r*.9,r*.9,18);}});
  S.ember(4,(t,put)=>{const u=who.reduced?1:softly(w.a);for(let k=0;k<n;k++){const a=k*2.4+t*(.10+.03*(k%4)),r=.3+1.9*((k*7)%n)/n,b=k/n*TAU+t*.5,R=.62+.06*sin(t*.9);put(mix(cos(a)*r,cos(b)*R,u),mix(.35+.35*(k%3)+.12*sin(t+k),1.78+sin(b)*R,u),mix(sin(a)*r*.6,-.2+.06*sin(b*3+t),u),mix(6,6.5,u),k%5?hex('a8fff0'):GOLD,who.reduced?.62*w.a:mix(.5,.62,u));}});
  glow(...S.to(0,.5,0),20,hex('3fb6b4'),1);
 }

 // ==== On the floor of the sea ====
 {// Garden eels: a meadow that is always talking, until somebody comes.
  const S=at('eels',1.75,0,floorOf('eels')),eels=[];for(let k=0;k<34;k++){const a=k*2.4,r=.35+1.9*sqrt((k+.5)/34);eels.push({x:cos(a)*r*1.05,z:sin(a)*r*.72,s:.8+.45*((k*7)%5)/4,k,up:1});}
  const eel=(c,d)=>made(m=>{let p=[0,-.1,0];const n=9,at=q=>[.05*sin(q*5),q*.66,q>.72?(q-.72)*.55:.02*sin(q*7)];for(let q=1;q<=n;q++){const e=at(q/n);m.mat(PAINT,20,20,q).col(q%2?c:d,.10).strut(p,e,.034-.006*(q/n),.034-.006*((q+1)/n));p=e;}m.mat(PAINT).col(c,.1).ball(p[0],p[1]+.01,p[2]+.03,.034,.034,.055,7,5);m.col(P.ink);for(const e of [-1,1])m.ball(p[0]+e*.027,p[1]+.02,p[2]+.05,.013,.013,.013,5,4);});
  const kinds=[eel(hex('f7f1e4'),hex('6e6a72')),eel(hex('fdf4e0'),hex('f2963c'))];
  let calm=0,last=0;answers.each((dt,q)=>{if(S.away()>40)return;let hid=0;for(const e of eels){const d=S.away(e.x,e.z),here=q.reduced||q.still>1.4+(e.k*7%11)*.16||d>5.6+(e.k%5)*.35;e.up=clamp(e.up+(here?dt/.7:-dt/.16));hid+=e.up<.5?1:0;}if(hid>20&&last<=20)answers.say(['rustle',5,.05],S);last=hid;calm=q.still;});
  kinds.forEach((m,o)=>S.act(m,5,(t,put)=>{for(const e of eels){if(e.k%3===0!==(o===1))continue;const gossip=calm>3&&!who.reduced?.5*sin(t*1.9+e.k*1.3):0;put(e.x,(softly(e.up)-1)*.82*e.s,e.z,mix(.9+.5*sin(t*.4),S.toward(e.x,e.z)+gossip,.75),.16*sin(t*.8+e.x),.13*sin(t*.7+e.z*2+e.k*.2),e.s);}}));
  S.stand(m=>{m.mat(PAINT,0,40,3);for(const e of eels)m.col(hex('d8c9a2')).ball(e.x,.0,e.z,.10,.035,.10,7,3);});
 }
 {// A shell as wide as a bed. For whoever is in a hurry, a rock.
  const S=at('clam',2.7,0,floorOf('clam')),w=S.answer({near:8,wait:1.2,up:3.2,down:.7,voice:['bell',-9,.06],bye:['wood',-8,.12]}),l=S.answer({near:8,wait:1.2,up:3.2,down:.7,light:true,tune:[3,7,10,15],beat:.7,level:.04});
  const half=(m,up)=>{const n=30,R=1.32,rib=a=>1+.10*cos(a*7),p=(q,a)=>{const r=R*q*(q>.6?rib(a):1+(rib(a)-1)*q),h=.52*sqrt(max(0,1-q*q*.94));return [cos(a)*r,(up?1:-1)*h+(q>.98?.10*cos(a*7):0),sin(a)*r*.80];};for(let q=0;q<5;q++)for(let k=0;k<n;k++){const a=-k/n*TAU,b=-(k+1)/n*TAU,l=[p(q/5,a),p(q/5,b),p((q+1)/5,b),p((q+1)/5,a)];m.mat(ROCK,0,0,2).col(tone(hex('c9bfae'),.80+.24*(.5+.5*cos(a*7))));m.quad(...(up?[l[3],l[2],l[1],l[0]].reverse():[l[3],l[2],l[1],l[0]]));const i=l.map(([x,y,z])=>[x*.95,y*.86,z*.95]);m.mat(PANEL,0,170,1).col(hex('f6ecf2'),.12);m.quad(...(up?[i[3],i[2],i[1],i[0]]:[i[3],i[2],i[1],i[0]].reverse()));}};
  const low=made(m=>{half(m,false);const n=44;for(let k=0;k<n;k++){const p=(q,j)=>{const a=-j/n*TAU,r=1.24*q*(1+.10*cos(a*7));return [cos(a)*r,.02+.10*q*sin(a*14)*(q>.7?1:0),sin(a)*r*.80];};m.mat(SHINE,60,0,k).col(blend(hex('1f6fd0'),hex('4fd6c0'),.5+.5*sin(k*1.4)),.42);m.quad(p(.55,k),p(.55,k+1),p(1,k+1),p(1,k));}m.mat(PAINT,0,40,2).col(hex('e9c9d8'));disc(m,0,.0,0,.75,.6,18);m.mat(SHINE,10,0,1).col(hex('fff4ea'),1).ball(0,.20,.05,.24,.24,.24,14,10);}),top=made(m=>{m.at(0,0,.98);half(m,true);m.end();});
  S.act(low,3,(t,put)=>put(0,.42,0,.0,-.06,0));S.act(top,3,(t,put)=>{const u=softly(w.a);put(0,.46,-.98,0,-.02-.80*u-.02*sin(t*.8)*u,0);});
  S.ember(3,(t,put)=>{const u=l.a*(w.a>0||who.reduced?1:0);put(0,.72,.3,20+44*u,hex('ffeef4'),.9*u);for(let k=0;k<9;k++){const f=(t*.16+k/9)%1;put(cos(k*2.4)*.5,.8+f*3.4,sin(k*2.4)*.4,5,SEA,u*sin(f*PI));}});
 }

 // ==== Fields of thread ====
 {// Golden rooms on a twig. In one of them the packing is finished.
  const S=at('gold',4.2),w=S.answer({near:9,wait:1.4,up:3,down:6,voice:['shimmer',4,.03]}),g=S.answer({near:11,light:true,up:1.5}),hang=[[-1.35,2.32],[-.85,2.02],[-.35,2.40],[.15,1.90],[.68,2.28],[1.15,2.02],[1.6,2.36]];
  S.stand(m=>{const twig=x=>2.78-.10*x*x+.05*sin(x*5);m.mat(PAINT,10,60,3).col(P.bark);m.path([[2.6,-.3,-.7],[2.5,1.4,-.5],[2.0,2.45,-.2],[1.2,2.66,0],[0,2.80,.02],[-1.2,2.62,0],[-2.0,2.36,.05]],.06);for(const [x,y] of hang)m.strut([x,twig(x),0],[x,y+.30,0],.009);m.mat(LEAF,0,0,5);m.leaves(rnd,2.2,2.9,-.5,1.0,.6,.7,24,.42,L.broad);for(let k=0;k<12;k++){const x=-2+k*.36;m.col(k%2?P.leaf:P.leaf2);const y=twig(x)+.03,a=k*2.4;both(m,[[x,y,0],[x+cos(a)*.16-.05,y+.12,sin(a)*.16],[x+cos(a)*.38,y+.06,sin(a)*.38],[x+cos(a)*.18+.05,y-.02,sin(a)*.18]]);}});
  const room=made(m=>{m.mat(SHINE,14,0,2).col(hex('ffcf4a'),.62).lathe(0,0,0,[[0,-.21],[.045,-.18],[.085,-.05],[.075,.05],[.095,.13],[.05,.24],[.012,.31]],10);m.mat(PAINT).col(hex('8a5a1e'));for(let k=0;k<5;k++)m.ball(cos(k*1.3)*.085,-.02+.02*k,sin(k*1.3)*.085,.010,.012,.010,4,3);});
  S.act(room,3,(t,put)=>hang.forEach(([x,y],k)=>put(x,y,0,k+t*.2,0,(.04+.16*w.a*(k===3?1.6:1))*sin(t*(k===3?7:2.2)+k*2),1.12)));
  const fly=(t,q)=>{const u=softly(w.a),a=t*.55+q*3.1,x=1.9*sin(a),y=2.1+.55*sin(a*1.7+q)+.12*sin(t*6),z=1.0+1.1*cos(a*1.3);return [mix(hang[3][0],x,u),mix(hang[3][1],y,u),mix(.05,z,u),u,a];};
  // A wing on either side needs a mirror, which a turn cannot give: these are laid by hand.
  move(wing,S.x,S.y+2,S.z,4,95,(t,dr)=>{for(let q=0;q<2;q++){const [x,y,z,u,a]=fly(t,q);if(u<.03)continue;const f=.35+.85*abs(sin(t*3.1+q)),yaw=S.yaw+a+PI/2,s=u*1.3,c=cos(yaw)*s,d=sin(yaw)*s;const o=answers.aside(S.to(x,y,z));for(const e of [1,-1])dr(o,[e*c*cos(f),s*sin(f),-e*d*cos(f),0,s,0,d,0,c]);}});
  S.ember(3,(t,put)=>{hang.forEach(([x,y],k)=>put(x,y+.02,.12,7+9*g.a*(.6+.4*sin(t*2.2+k*1.9)),GOLD,.25+.6*g.a));for(let q=0;q<2;q++){const [x,y,z,u]=fly(t,q);if(u>.05)put(x,y,z,9,hex('fff6d8'),.4*u);}});
 }
 {// A pond of frogs. They stop for footsteps, and begin again, one at a time, once they have forgotten.
  const S=at('frogs',4.1),frogs=[[-1.75,.4,.95],[-.95,-.55,1.05],[-.2,.55,.85],[.55,-.35,1.15],[1.25,.62,.9],[1.95,-.2,1.0]].map(([x,z,s],k)=>({x,z,s,k,y:.34+.10*(k%3),up:1,sing:9})),song=[0,3,1,4,2,5,3,1],notes=[-5,-1,2,4,7,9];
  S.stand(m=>{m.mat(PANEL,0,36,2).col(hex('5b9a86'),.16);disc(m,0,.05,0,3.1,1.75,26);m.mat(ROCK,0,0,3).col(hex('b9ab8c'));for(let k=0;k<24;k++){const a=k/24*TAU;m.ball(cos(a)*3.15,.04,sin(a)*1.8,.28+.08*sin(k*3),.16,.24,7,4);}
   for(const f of frogs){const n=12,l=[];for(let k=0;k<n;k++){const a=-k/n*TAU,r=.58*(1+.16*cos(a-1.2))*(k===3?.72:1);l.push([f.x+cos(a)*r,f.y+.05*cos(a*2),f.z+sin(a)*r]);}m.mat(LEAF,0,0,1).col(f.k%2?P.leaf:P.leaf2);for(let k=0;k<n;k++){const a=l[k],b=l[(k+1)%n],c=[f.x,f.y-.05,f.z];m.tri(c,a,b,[.75,1.05,1.05]);m.tri(c,b,a,[.6,.8,.8]);}m.col(P.leaf3).strut([f.x,.02,f.z],[f.x+.02,f.y-.05,f.z],.022);}
   for(const [x,z] of [[-2.4,-.9],[2.5,.9],[.1,-1.2]]){m.col(P.leaf).strut([x,.02,z],[x,.92,z],.018);m.mat(LEAF,0,0,1).col(P.pink);for(let k=0;k<7;k++){const a=k/7*TAU;both(m,[[x,.88,z],[x+cos(a-.3)*.13,.99,z+sin(a-.3)*.13],[x+cos(a)*.20,1.12,z+sin(a)*.20],[x+cos(a+.3)*.13,.99,z+sin(a+.3)*.13]]);}m.mat(LEAF,0,0,1);}});
  const frog=made(m=>{const g=hex('7fc04a');m.mat(PANEL,0,60,1).col(g).ball(0,.13,-.02,.15,.12,.19,10,7);m.ball(0,.20,.13,.125,.085,.12,10,6);m.col(P.white).ball(0,.11,.09,.115,.07,.13,9,5);for(const e of [-1,1]){m.col(g).ball(e*.075,.285,.13,.043,.043,.043,7,5);m.col(P.gold2).ball(e*.080,.292,.158,.030,.032,.022,7,5);m.col(P.ink).ball(e*.081,.292,.176,.016,.020,.010,5,4);m.col(tone(g,.9)).ball(e*.15,.07,-.08,.06,.05,.13,7,5);m.strut([e*.10,.09,.12],[e*.14,.01,.19],.022,.028);}}),throat=made(m=>m.mat(PANEL,0,120,1).col(hex('fbf6dc')).ball(0,0,0,.10,.09,.10,10,7));
  let next=0,step=0,loud=true;answers.each((dt,q)=>{const d=S.away();if(d>34)return;const quiet=!q.reduced&&d<11&&q.still<1.8;if(quiet&&loud){loud=false;answers.say(['splash',4,.045],S);}for(const f of frogs){f.sing+=dt;f.up=clamp(f.up+(quiet?-dt/.12:dt/.5));}if(quiet){next=.6;step=0;return;}loud=true;next-=dt;if(next>0)return;const f=frogs[song[step%song.length]];f.sing=0;const [x,,z]=S.to(f.x,0,f.z);answers.say(['frog',notes[f.k],.06],{x,z});step++;next=step<6?.75-.07*step:step%8===0?1.5:.36;});
  S.act(frog,4,(t,put)=>{for(const f of frogs){const hop=!who.reduced&&f.sing<.3?sin(f.sing/.3*PI):0;put(f.x,f.y+.03+hop*.05-(1-softly(f.up))*.06,f.z,mix(.5*sin(f.k*2.2),S.toward(f.x,f.z),.6),-.12*hop,0,f.s*1.35,f.s*1.35*(.62+.38*f.up));}});
  S.act(throat,4,(t,put)=>{for(const f of frogs){const p=!who.reduced&&f.sing<.34?sin(f.sing/.34*PI):0;if(p<=0)continue;const a=mix(.5*sin(f.k*2.2),S.toward(f.x,f.z),.6),s=f.s*1.35;put(f.x+sin(a)*.17*s,f.y+.17*s,f.z+cos(a)*.17*s,a,0,0,(.5+1.0*p)*s);}});
 }
 {// One drop takes the long way down a flight of taro leaves; every leaf bows as it goes by.
  const S=at('drops',4.0),w=S.answer({near:11,tune:[16,14,11,9,7,4,2],beat:.62,again:1.7,with:'drop',level:.05}),n=7,leaf=k=>[-1.75+k*.56,3.0-k*.36,.35*sin(k*1.7)];
  S.stand(m=>{m.mat(PAINT,0,30,1).col(P.leaf3);for(let k=0;k<n;k++){const [x,y,z]=leaf(k),b=[.5*sin(k*2.4)+x*.35,-.2,-.9+.25*cos(k*2)];m.path([b,[mix(b[0],x,.5)-.1,y*.62,mix(b[2],z,.45)-.18],[x-.05,y-.02,z-.12]],.035);}m.mat(PANEL,0,36,1).col(hex('5fa89c'),.16);disc(m,1.95,.05,.1,.75,.6,18);m.mat(ROCK,0,0,1).col(hex('b9ab8c'));for(let k=0;k<13;k++){const a=k/13*TAU;m.ball(1.95+cos(a)*.8,.05,.1+sin(a)*.66,.15,.11,.13,6,4);}});
  const blade=made(m=>{m.mat(LEAF,0,0,1);const o=[[0,.02,-.16],[-.30,.05,-.26],[-.46,.06,.02],[-.34,.02,.34],[0,-.05,.66],[.34,.02,.34],[.46,.06,.02],[.30,.05,-.26]],c=[0,-.03,.10];for(let k=0;k<8;k++){const a=o[k],b=o[(k+1)%8];m.col(tone(P.leaf2,.86+.05*(k%3)));m.tri(c,a,b,[.8,1.06,1.06]);m.tri(c,b,a,[.6,.8,.8]);}m.col(P.white,.1);for(const q of o)m.strut([0,-.01,.08],[q[0]*.86,q[1]+.0,q[2]*.86],.007);});
  const pos=()=>{const q=(w.since-(w.rest||0))/w.beat;if(!w.go||q<0||q>n+.6)return null;const k=floor(q),f=q-k;if(k>=n){return [1.95,mix(leaf(n-1)[1],.1,min(1,f/.45)**2),.1,1];}const [x,y,z]=leaf(k),[a,b,c]=k+1<n?leaf(k+1):[1.75,.1,.1];return f<.62?[mix(x-.22,x+.36,f/.62),y+.09-.10*f,mix(z-.05,z+.12,f/.62),0]:[mix(x+.36,a-.22,(f-.62)/.38),mix(y+.03,b+.12,((f-.62)/.38)**2),mix(z+.12,c-.05,(f-.62)/.38),1];};
  S.act(blade,4,(t,put)=>{for(let k=0;k<n;k++){const [x,y,z]=leaf(k),q=(w.since-(w.rest||0))/w.beat-k,b=w.go&&q>0&&q<2.4?(q<.62?q/.62:sin((q-.62)*7)*.5*(2.4-q)/1.8+.5*(2.4-q)/1.8):0;put(x,y,z,PI/2+.35*sin(k*2.1),.18+.46*b+.03*sin(t*1.2+k),.62,1.0);}});
  S.act(made(m=>m.mat(PANEL,0,255,1).col(hex('dff6ff'),.5).ball(0,0,0,.095,.085,.095,10,7)),4,(t,put)=>{const p=pos();if(p)put(p[0],p[1],p[2]);});
  S.ember(3,(t,put)=>{const p=pos();if(p)put(p[0],p[1]+.02,p[2],12,hex('d9f4ff'),.8);if(w.go&&w.k>=6){const h=(w.since-(w.rest||0))-7.4*w.beat;if(h>0&&h<.6)for(let k=0;k<6;k++)put(1.95+cos(k*1.05)*h*.9,.1+h*1.5-3*h*h,.1+sin(k*1.05)*h*.7,6,hex('d9f4ff'),1-h/.6);}});
 }
 {// A water buffalo in its wallow, and the white bird that has decided to live on it.
  const S=at('ox',6.4),w=S.answer({near:13,up:1.6,down:4}),b=S.answer({near:7.5,far:12,up:.8,down:2.6,voice:['wings',0,.07]}),hide=hex('5f5a62');
  S.stand(m=>{m.mat(PANEL,0,24,2).col(hex('8a7654'),.10);disc(m,0,.05,0,3.2,1.7,24);m.mat(PAINT,0,60,3).col(hex('9a8560'));for(let k=0;k<18;k++){const a=k/18*TAU;m.ball(cos(a)*3.2,.0,sin(a)*1.7,.42,.13,.34,7,4);}
   m.mat(PAINT,0,50,2).col(hide);m.ball(.35,.62,-.1,1.28,.62,.66,16,10);m.ball(-.72,.74,-.05,.58,.56,.54,12,8);m.ball(1.35,.62,-.12,.46,.50,.50,11,8);m.path([[1.75,.8,-.1],[1.95,.5,0],[1.92,.2,.05]],.035);for(const [x,z] of [[-.95,.42],[1.15,.42]])m.ball(x,.18,z,.26,.18,.22,8,5);});
  const head=made(m=>{m.mat(PAINT,0,50,2).col(hide).ball(0,.06,.16,.27,.27,.34,12,8);m.ball(0,-.10,.48,.19,.17,.24,11,7);m.col(tone(hide,1.35)).ball(0,-.13,.66,.17,.12,.10,10,6);m.col(P.ink);for(const e of [-1,1]){m.ball(e*.07,-.09,.75,.026,.022,.014,5,4);m.ball(e*.22,.12,.38,.034,.038,.026,7,5);m.col(P.white).ball(e*.232,.135,.402,.010,.010,.008,4,3);m.mat(PAINT,0,50,2).col(hide).ball(e*.38,.12,.02,.17,.07,.10,7,5);m.mat(PANEL,0,60,1).col(hex('4d4647'));m.path([[e*.17,.27,.06],[e*.52,.40,-.06],[e*.80,.62,-.22],[e*.86,.86,-.40]],.065);m.mat(PAINT).col(P.ink);}}),jaw=made(m=>m.mat(PAINT,0,40,2).col(tone(hide,1.2)).ball(0,0,0,.15,.06,.20,9,5));
  const look=t=>mix(-.5+.25*sin(t*.2),clamp(S.toward(-1.2,0),-1.3,1.3),softly(w.a));
  S.act(head,4,(t,put)=>put(-1.22,1.02+.03*sin(t*.9),.12,look(t),.12*(1-w.a),.05*sin(t*.5)));
  S.act(jaw,4,(t,put)=>{const a=look(t);put(-1.22+sin(a)*.46+cos(a)*.035*sin(t*4),.80+.02*sin(t*4+1.5)+.03*sin(t*.9),.12+cos(a)*.46,a);});
  const bird=made(m=>{m.mat(PAINT,0,10,1).col(P.white).ball(0,.42,0,.13,.15,.25,10,7);m.path([[0,.50,.16],[0,.66,.27],[0,.84,.22],[0,.94,.28]],.038);m.ball(0,.95,.30,.058,.052,.075,8,6);m.col(P.gold).strut([0,.94,.36],[0,.92,.54],.018,.005);m.col(P.ink);for(const e of [-1,1]){m.ball(e*.044,.965,.33,.011,.011,.011,4,3);m.strut([e*.05,.30,0],[e*.055,.02,.02],.011);}m.col(P.white);both(m,[[-.07,.40,-.20],[.07,.40,-.20],[0,.33,-.44]]);}),plume=made(m=>{m.mat(LEAF,0,0,1).col(P.white);both(m,[[0,0,.12],[.36,.03,.10],[.70,.0,-.06],[.44,-.02,-.20],[0,0,-.16]]);});
  const sit=t=>{const u=b.a,h=part(u,0,.4),y=1.24+h*1.15+.10*sin(t*2)*h,a=u*TAU*(b.on?1:0);return [.35+1.5*sin(a)*h,y,-.1-.6*(1-cos(a))*h,u];};
  S.act(bird,5,(t,put)=>{const [x,y,z,u]=sit(t);put(x,y,z,.9+.4*sin(t*.4)+u*2,.12*sin(t*.7)*(1-u),0,1.05);});
  move(plume,S.x,S.y+2,S.z,5,95,(t,dr)=>{const [x,y,z,u]=sit(t),yaw=S.yaw+.9+.4*sin(t*.4)+u*2,f=u>.02&&u<.99||u>=.99&&b.on?.9*sin(t*11):-1.25,s=u>.02?1.05:.55;for(const e of [1,-1])dr(S.to(x,y+.46,z),[e*cos(yaw)*cos(f)*s,sin(f)*s,-e*sin(yaw)*cos(f)*s,0,1,0,sin(yaw)*1.05,0,cos(yaw)*1.05]);});
 }

 // ==== The wood of a thousand roots ====
 {// Fireflies. Left alone long enough they remember two who went by here, hand in hand; no faces, only light.
  const S=at('pair',5.6),w=S.answer({near:12,wait:1.3,up:5,down:2.6,light:true,tune:[-7,0,5,9,12],beat:.95,level:.04}),shape=[];
  for(const [x0,h,e] of [[-.62,2.55,1],[.60,2.28,-1]]){for(let k=0;k<11;k++){const a=k/11*TAU;shape.push([x0+cos(a)*.20,h-.20+sin(a)*.23]);}for(let k=0;k<9;k++){const q=k/8;for(const s of [-1,1])shape.push([x0+s*(.15+.33*q**1.3),h-.50-q*(h-.72)]);}for(let k=0;k<5;k++){const q=(k+1)/5;shape.push([x0+e*(.20+.42*q),h-.66-.52*q+(e<0?.20*q:0)]);}for(let k=0;k<5;k++)shape.push([x0-.32+k*.16,.20]);}
  // Sparks with a body of their own: light alone runs together into a mist by day.
  const fly=(k,t)=>{const [x,y]=shape[k],late=(k*13%shape.length)/shape.length,q=who.reduced?1:part(w.a,late*.55,late*.55+.45),a=t*(.22+.05*(k%5))+k*2.4,r=1.4+3.2*((k*5)%11)/11,step=.05*sin(t*1.1+(x>0?1.2:0));return [mix(cos(a)*r,x+step*(y<1?1:.3),q),mix(.6+2.6*((k*7)%9)/9+.4*sin(t*.7+k),y+.03*sin(t*1.1+x),q),mix(sin(a*1.2)*r*.7,0,q),mix(max(0,sin(t*(1.1+.1*(k%4))+k*1.9)),.80+.20*sin(t*3+k),q),x<0];};
  for(const left of [true,false])S.act(made(m=>m.mat(SHINE,0,0,1).col(hex(left?'f4ffb0':'fff0b0'),1).ball(0,0,0,.034,.034,.034,6,4),256),6,(t,put)=>{for(let k=0;k<shape.length;k++){const [x,y,z,b,l]=fly(k,t);if(l===left&&b>.04)put(x,y,z,0,0,0,.35+.75*b);}},60,true);
  S.ember(9,(t,put)=>{for(let k=0;k<shape.length;k+=3){const [x,y,z,b,l]=fly(k,t);if(y>.4)put(x,y,z,5,l?LEAFY:hex('ffe9a0'),b*.30*(who.reduced?w.a:1));}});
 }
 {// A foot as long as a boat. Every so often, very far away, the other one comes down.
  const S=at('giant',5.0),w=S.answer({near:22,far:26,tune:[-5],beat:.1,again:6.4,with:'drum',level:.16}),toes=[[-.98,-2.05,.44],[-.36,-2.42,.36],[.18,-2.44,.31],[.64,-2.26,.27],[1.02,-1.94,.23]],sole=k=>{const a=-k/30*TAU,s=sin(a),c=cos(a);return [c*(s<0?1.12:.78)*(1-.10*c*max(0,-s))-.02+(s>0?-.05:0),s*(s<0?1.75:1.85)+.15];};
  const water=(m,dy)=>{m.mat(PANEL,0,40,2).col(hex('58ab9c'),.18);const l=[];for(let k=0;k<30;k++){const [x,z]=sole(k);l.push([x,dy,z]);}m.fan(l);for(const [x,z,r] of toes)disc(m,x,dy,z,r,r*1.15,14);};
  S.stand(m=>{water(m,.07);m.mat(PAINT,0,120,3).col(hex('7d6a4c'));for(let k=0;k<30;k++){const [x,z]=sole(k),[a,b]=sole(k+1);m.strut([x*1.08,-.03,z*1.05],[a*1.08,-.03,b*1.05],.15);}for(const [x,z,r] of toes)m.torus(x,.03,z,r*1.13,.09,14,5);m.mat(LEAF,0,0,1);for(let k=0;k<14;k++){const [x,z]=sole(k*2+1);m.leaves(rnd,x*1.28,.1,z*1.18,.24,.12,.24,3,.16,L.deep);}});
  const ring=made(m=>{m.mat(SHINE,0,0,1).col(hex('c8fff0'),.75).torus(0,0,0,1,.022,34,4);});
  S.act(ring,4,(t,put)=>{if(!w.go||w.k<0)return;for(let k=0;k<3;k++){const f=(w.hit-k*.35)/2.2;if(f<=0||f>=1)continue;put(-.05,.10-.05*f,-.5,0,0,0,.15+.70*f,.5);}});
  S.ember(3,(t,put)=>{if(w.on&&w.hit<1.6)toes.forEach(([x,z],k)=>put(x,.25,z,10,hex('c8fff0'),max(0,1-abs(w.hit-.25-k*.12)*2.2)));});
 }
 {// The fire-coloured kingfisher sings before rain. It sings only to a silence.
  const S=at('fisher',4.3),w=S.answer({near:9,wait:1.3,up:.6,down:1.5,voice:['trill',0,.07]}),red=hex('e8622c');
  S.stand(m=>{m.mat(PANEL,0,36,2).col(hex('4f9a92'),.16);disc(m,.1,.06,.2,2.1,1.25,24);m.mat(ROCK,0,0,2).col(hex('8f8a78'));for(let k=0;k<19;k++){const a=k/19*TAU;m.ball(.1+cos(a)*2.2,.05,.2+sin(a)*1.32,.25+.07*sin(k*2.6),.16,.22,7,4);}m.mat(PAINT,0,100,2).col(P.bark2).path([[-2.9,-.2,-.6],[-2.7,1.2,-.4],[-1.8,2.05,-.1],[-.4,2.22,.1],[.9,2.12,.15]],.075);m.strut([-1.8,2.05,-.1],[-1.5,3.1,-.4],.05,.02);m.mat(LEAF,0,0,2);m.leaves(rnd,-1.6,3.2,-.4,.8,.45,.6,16,.34,L.deep);m.leaves(rnd,1.0,2.25,.1,.3,.2,.3,5,.24,L.deep);});
  const bird=made(m=>{m.mat(PAINT,0,20,1).col(red).ball(0,.16,0,.115,.15,.15,10,7);m.ball(0,.33,.06,.10,.095,.11,10,7);m.col(hex('f6b06a')).ball(0,.13,.06,.085,.12,.11,9,6);m.mat(PANEL,0,60,1).col(hex('e2321f')).strut([0,.325,.13],[0,.31,.40],.034,.008);m.mat(PAINT).col(P.ink);for(const e of [-1,1]){m.ball(e*.075,.355,.115,.017,.017,.014,6,4);m.col(tone(red,.8)).ball(e*.095,.17,-.03,.03,.10,.14,7,5);m.col(P.ink);}m.col(tone(red,.75)).box(0,.03,-.20,.08,.03,.16,1);m.col(hex('8fc8e8')).ball(0,.13,-.12,.05,.05,.05,6,4);});
  const dive=()=>{const s=w.go?w.since:0;if(s<2.6||s>5.4)return [.2,2.20,.13,0,s<2.6&&w.go?1:0];const f=(s-2.6)/2.8;if(f<.28){const q=f/.28;return [mix(.2,.5,q),mix(2.2,-.1,q*q),mix(.13,.3,q),1.2*q,0];}if(f<.42)return [.5,-.5,.3,1.2,0];const q=softly((f-.42)/.58);return [mix(.5,.2,q),mix(-.1,2.2,q)+.35*sin(q*PI),mix(.3,.13,q)+.5*sin(q*PI),-.5*(1-q),0];};
  let wet=false;answers.each(()=>{const s=w.go?w.since:0,now=s>3.4&&s<5;if(now&&!wet)answers.say(['splash',2,.09],S);wet=now;});
  S.act(bird,4,(t,put)=>{const [x,y,z,nod,sing]=dive();put(x,y,z,mix(.8+.4*sin(t*.5),S.toward(x,z),.5),nod-(sing?.14*abs(sin(t*9)):0),0,1.35);});
  S.ember(3,(t,put)=>{const s=w.go?w.since-3.4:-1;if(s>0&&s<.8)for(let k=0;k<9;k++)put(.5+cos(k*.7)*s*1.1,.1+s*2.4-4*s*s,.3+sin(k*.7)*s*.8,6,hex('e6fbff'),1-s/.8);});
 }
 {// Somebody looks out from behind the roots, and is gone when one looks back. Patience brings them out, with a present.
  const S=at('peek',5.4),holes=[[-1.95,1.15,.1,-1],[1.35,1.75,-.5,1],[-.55,.55,.4,1],[2.1,.75,.2,1],[-1.35,2.05,-.4,-1]],trunks=[[-1.35,0,.42],[.95,-.5,.46],[2.75,-.2,.36],[-2.9,-.4,.30]];
  S.stand(m=>{m.mat(PAINT,0,110,2);for(const [x,z,r] of trunks){m.col(tone(P.bark,.95+.1*sin(x)));m.lathe(x,-.3,z,[[r*1.9,0],[r*1.25,.55],[r*.95,1.4],[r*.88,2.6],[r*1.02,3.9],[r*1.25,5.0]],11);for(let k=0;k<5;k++){const a=k/5*TAU+x;m.strut([x+cos(a)*r*.6,1.0,z+sin(a)*r*.5],[x+cos(a)*r*2.6,-.15,z+sin(a)*r*2.0],r*.34,r*.16);m.strut([x+cos(a)*r*1.1,4.4,z+sin(a)*r*.9],[x+cos(a+.4)*r*1.5,-.1,z+sin(a+.4)*r*1.3],.03);}}m.path([[-1.35,2.3,-.1],[-.75,2.72,-.15],[-.2,2.85,-.2],[.4,2.76,-.35],[.95,2.4,-.5]],.12);});
  const skin=hex('c7734c'),red=hex('e23a2a'),face=made(m=>{m.mat(PAINT).col(skin).ball(0,0,0,.24,.22,.21,13,9);m.col(P.white);for(const e of [-1,1])m.ball(e*.095,.02,.175,.075,.082,.04,10,7);m.col(P.ink);for(const e of [-1,1])m.ball(e*.09,.02,.212,.036,.044,.015,8,5);m.col(tone(skin,.6)).ball(0,-.11,.195,.07,.022,.02,8,4);m.mat(LEAF,0,0,1);for(let k=0;k<26;k++){const a=k*2.4,r=.10+.17*sqrt(k/26);m.col(tone(red,.85+.05*(k%5))).tri([cos(a)*r-.04,.10+.12*(1-r*3),sin(a)*r*.8-.05],[cos(a)*r+.04,.10+.12*(1-r*3),sin(a)*r*.8-.05],[cos(a)*r*1.7,.34-.5*r,sin(a)*r*1.5-.08],[.8,.8,1.15],[0,0,.6]);m.tri([cos(a)*r+.04,.10+.12*(1-r*3),sin(a)*r*.8-.05],[cos(a)*r-.04,.10+.12*(1-r*3),sin(a)*r*.8-.05],[cos(a)*r*1.7,.34-.5*r,sin(a)*r*1.5-.08],[.7,.7,1],[0,0,.6]);}m.mat(PAINT).col(skin);for(const e of [-1,1])m.ball(e*.17,-.20,.10,.055,.05,.05,6,4);}),body=made(m=>{m.mat(PAINT).col(skin).ball(0,-.42,-.02,.19,.25,.16,10,7);for(const e of [-1,1]){m.strut([e*.09,-.58,0],[e*.12,-.94,.02],.06,.05);m.ball(e*.12,-.95,.08,.07,.05,.12,7,5);m.path([[e*.17,-.28,0],[e*.26,-.36,.18],[e*.10,-.30,.34]],.042);}m.mat(LEAF);for(let k=0;k<11;k++){const a=k/11*TAU;m.col(k%2?P.leaf:P.leaf3);both(m,[[cos(a-.28)*.18,-.48,sin(a-.28)*.15],[cos(a+.28)*.18,-.48,sin(a+.28)*.15],[cos(a)*.29,-.76,sin(a)*.25]]);}
   // The fish is a present. Its left eye is missing.
   m.mat(PANEL,0,150,1).col(hex('5fb8d8')).ball(0,-.26,.42,.26,.10,.06,11,7);both(m,[[-.24,-.26,.42],[-.40,-.14,.42],[-.40,-.38,.42]]);m.col(P.fruit);both(m,[[-.05,-.17,.42],[.10,-.17,.42],[-.02,-.08,.42]]);m.mat(PAINT).col(P.ink);m.strut([.15,-.21,.485],[.20,-.26,.485],.007);m.strut([.20,-.21,.485],[.15,-.26,.485],.007);});
  let hole=0,out=0,on=true,wait=1,friend=0,yaw=0;answers.each((dt,q)=>{const d=S.away();if(q.reduced){friend=d<30?1:0;out=0;return;}if(d>30){friend=0;return;}const turned=abs(q.yaw-yaw)>.02;yaw=q.yaw;if(q.still>7&&d<9){if(friend===0&&out<=0)answers.say(['mew',-5,.06],S);on=false;out=max(0,out-dt/.2);if(out===0)friend=min(1,friend+dt/1.4);return;}if(friend>0){friend=max(0,friend-dt/.35);if(friend===0)answers.say(['rustle',0,.06],S);return;}wait-=dt;if(on&&(turned||q.still<.05&&d<12&&out>.6||wait<0)){on=false;wait=.9+.5*sin(hole*2)+.4;if(d<12)answers.say(['wood',7+hole*2,.05],S);}else if(!on&&out===0&&wait<0){on=true;hole=(hole+2+(hole%2))%holes.length;wait=2.6;}out=clamp(out+(on?dt/.35:-dt/.13));});
  S.act(face,5,(t,put)=>{if(friend>0){const u=softly(friend);put(.15,1.02+.05*abs(sin(t*3))*(friend===1?1:0)-(1-u)*1.6,1.0,S.toward(.15,1),0,.10*sin(t*1.5),1.05);return;}if(out<=0)return;const [x,y,z,e]=holes[hole],u=softly(out);put(x+e*(.55*u-.35),y,z-.12,S.toward(x,z),0,-e*.42*u,1.05);});
  S.act(body,5,(t,put)=>{if(friend<=0)return;const u=softly(friend);put(.15,1.02+.05*abs(sin(t*3))*(friend===1?1:0)-(1-u)*1.6,1.0,S.toward(.15,1),0,.0,1.05);});
  S.ember(3,(t,put)=>{if(out<.3||friend>0)return;const [x,y,z,e]=holes[hole];for(const s of [-1,1])put(x+e*(.55*softly(out)-.35)+s*.095,y+.02,z+.16,4,GOLD,.55*out);});
 }
 {// Mushrooms that cannot sleep once one of them has a light on.
  const S=at('mushrooms',4.2),caps=[[-2.0,.5,.55,.34],[-1.45,-.5,.95,.46],[-.8,.4,.42,.30],[-.25,-.65,1.35,.60],[.45,.35,.70,.40],[1.0,-.45,1.05,.50],[1.5,.55,.48,.32],[2.15,-.2,.82,.42]],w=S.answer({near:10,tune:[5,9,12,14,17,14,12,9],beat:.30,again:5,with:'glass',level:.04,light:true,up:1.6,down:5});
  S.stand(m=>{m.mat(PAINT,0,130,2).col(P.bark2);m.strut([-3.1,.16,-.2],[3.0,.22,-.3],.36,.30);m.mat(LEAF,0,0,2);for(let k=0;k<9;k++)m.leaves(rnd,-2.8+k*.7,.42,-.2,.34,.16,.3,4,.18,L.deep);caps.forEach(([x,z,h,r],k)=>{const y=abs(z)<.6?.30:.05;m.mat(PAINT,0,10,1).col(hex('f2ead8')).path([[x+.05,y-.1,z],[x-.03,y+h*.5,z],[x,y+h,z]],.045+.03*r);m.mat(SHINE,60,0,k*9).col(blend(hex('7fe0c0'),hex('b9a4ff'),k/8),.34).lathe(x,y+h-.06,z,[[r*.96,0],[r,.05],[r*.80,.20],[r*.42,.31],[0,.35]],13);m.mat(PAINT,0,0,1).col(hex('f7f0dc'),.12).lathe(x,y+h-.10,z,[[.03,.05],[r*.95,.04]],13);});});
  S.ember(4,(t,put)=>{caps.forEach(([x,z,h,r],k)=>{const y=abs(z)<.6?.30:.05,lit=clamp((w.on?(w.k>=k||w.rest>0?1:0):w.a)),hit=w.k===k?max(0,1-w.hit/.6):0;put(x,y+h+.1,z+.1,(10+r*30)*(.5+.5*lit)+10*hit,blend(hex('7fffd4'),hex('c4b0ff'),k/8),.22+.42*lit+.36*hit);for(let q=0;q<2;q++){const f=(t*.22+k*.13+q*.5)%1;put(x+.25*sin(t+k+q*3),y+h+.2+f*1.5,z,4,LEAFY,lit*sin(f*PI)*.7);}});});
 }

 // ==== The village and the shallows ====
 {// A sanshin leaning on a wall, practising by itself.
  const S=at('sanshin',3.35,.35),w=S.answer({near:13,tune:[-2,2,3,5,null,9,10,9,5,null,3,2,-2,null,2,3,-2],beat:.36,again:3.4,with:'pluck',level:.08}),face=.62;
  S.stand(m=>{m.mat(PAINT,50,30,2).col(P.wood2).box(0,.40,-.05,2.5,.09,.62,.9);m.col(P.wood);for(const e of [-1.05,1.05])m.box(e,-.1,-.05,.12,.52,.5,.8);m.mat(PANEL,0,110,1).col(P.white).lathe(.78,.49,.02,[[.05,0],[.075,.10],[.07,.12],[.05,.03]],10);m.mat(PANEL,0,110,1).col(P.indigo2).lathe(1.0,.49,-.12,[[.09,0],[.13,.05],[.125,.16],[.04,.24],[.045,.30]],11);m.mat(PAINT,20,10,1).col(P.straw).lathe(-.92,.49,-.05,[[.30,0],[.18,.09],[.03,.17],[0,.17]],14);});
  const body=made(m=>{m.mat(PAINT).col(P.wood).ball(0,.15,0,.17,.155,.055,14,8);m.col(P.white,.05).ball(0,.15,.02,.15,.135,.045,14,7);m.col(P.ink);for(let k=0;k<9;k++)m.ball(-.07+k%3*.07,.08+floor(k/3)*.07,.055,.020,.026,.010,5,3);m.mat(PANEL,0,60,1).col(P.ink).strut([0,.28,-.01],[0,1.10,-.03],.022,.017);m.col(P.vermilion).box(0,.22,.01,.10,.03,.05,1);m.mat(PAINT).col(P.gold);for(let k=0;k<3;k++)m.strut([-.07,1.0+k*.045,-.03],[.07,1.0+k*.045,-.03],.009);}),strings=made(m=>{m.mat(SHINE,0,0,1).col(P.white,.6);for(const e of [-.018,0,.018])m.strut([e,.07,.075],[e*.6,1.02,.0],.0035);});
  S.act(body,2,(t,put)=>put(-.15,.49,.02,.12,-.14,face*.32+.006*sin(t*40)*max(0,1-w.hit*4),1.15));
  S.act(strings,2,(t,put)=>put(-.15+.010*sin(t*70)*max(0,1-w.hit*2.2),.49,.02,.12,-.14,face*.32,1.15));
  S.ember(2,(t,put)=>{if(w.hit<.7&&w.k>=0){const h=.35+.05*(w.tune[w.k]??0)*.6;put(-.15-sin(face*.32)*h*1.15,.49+h*1.15,.22,14,GOLD,.8*(1-w.hit/.7));if(w.go)put(.3+.3*sin(w.k*2),.9+w.hit*1.2,.3,6,ROSE,1-w.hit/.7);}});
 }
 {// Glass floats, each with a breath of another sea in it.
  const S=at('floats',3.3),balls=[[-1.75,1.35,.24],[-1.25,2.15,.17],[-.78,1.02,.28],[-.25,1.78,.21],[.28,1.18,.25],[.75,2.22,.16],[1.2,1.52,.27],[1.72,2.0,.19]],w=S.answer({near:11,tune:[7,9,11,14,16,19,21,23],beat:.24,again:6,with:'glass',level:.045,light:true,up:1.5,down:5}),tint=[hex('7fd6c8'),hex('8fc8f0'),hex('b7e08a'),hex('7fb8e8'),hex('9fe6d8'),hex('f0c88a'),hex('86d0e0'),hex('d8a8e0')];
  S.stand(m=>{m.mat(PAINT,60,20,2).col(P.palmBark);for(const e of [-1,1])m.strut([e*2.25,-.4,-.1],[e*2.15,2.95,-.1],.08);m.strut([-2.35,2.85,-.1],[2.35,2.92,-.1],.055);m.mat(CLOTH,0,0,2).col(P.rope);for(let k=0;k<12;k++){const a=-2.1+k*.36;m.path([[a,2.86,-.12],[a+.36,2.4-.1*sin(k),-.16],[a,1.95,-.14]],.008);m.path([[a+.36,2.86,-.12],[a,2.4-.1*sin(k),-.16],[a+.36,1.95,-.14]],.008);}});
  const ball=balls.map(([,,r],k)=>made(m=>{m.mat(PANEL,0,56,1).col(tint[k],.42).ball(0,0,0,r,r,r,16,11);m.mat(CLOTH,0,0,1).col(P.rope);for(const e of [0,PI/3,PI*2/3])m.at(0,0,0,e).torus(0,0,0,r*1.03,.009,18,4,'z').end();m.torus(0,0,0,r*1.03,.009,18,4);m.strut([0,r,0],[0,r+.12,0],.012);}));
  ball.forEach((b,k)=>{const [x,y,r]=balls[k],l=2.88-y;S.act(b,3,(t,put)=>{const ring=w.go&&w.k===k?max(0,1-w.hit/1.6):0,a=.035*sin(t*1.1+k)+.16*ring*sin(w.hit*9);put(x+sin(a)*l,2.88-cos(a)*l,0,k,0,a);},70);});
  S.stand(m=>{m.mat(CLOTH,0,0,1).col(P.rope);for(const [x,y,r] of balls)m.strut([x,2.88,-.03],[x,y+r+.1,0],.008);},'near');
  S.ember(3,(t,put)=>{balls.forEach(([x,y,r],k)=>{const lit=w.on?w.k>=k||w.rest>0?1:0:w.a,hit=w.k===k?max(0,1-w.hit/.8):0;put(x,y,.1,r*46*(.6+.4*lit)+12*hit,tint[k],.22+.38*lit+.4*hit);});});
 }
 {// Great shells in a row, waiting for the wind to the north. When somebody comes the way they mean to take lights up.
  const S=at('conches',2.7,0,.12),n=6,x=k=>-2.3+k*.92,w=S.answer({near:9,up:7,down:4,light:true,voice:['horn',-3,.05],tune:[null,null,null,-1,null,null,4],beat:.7,again:7,with:'horn',level:.035});
  S.stand(m=>{for(let k=0;k<n;k++){m.mat(PAINT,0,60,k).col(hex('ead9b2')).ball(x(k),-.02,0,.44,.18,.36,9,5);const s=.9+.16*(k%3);m.at(x(k),.24,.04,.4+.3*sin(k*2),s,0,-1.25);let y=-.34,r=.25;const whorls=[];for(let q=0;q<6;q++){const h=.20*.80**q;whorls.push([r*.80,y],[r,y+h*.42],[r*.94,y+h*.7]);y+=h;r*=.70;}whorls.push([0,y+.04]);for(let q=0;q+1<whorls.length;q++){m.mat(PANEL,0,34,2).col([hex('f3dcb6'),hex('d99a6a'),hex('fbf0da')][q%3]);m.lathe(0,0,0,[whorls[q],whorls[q+1]],14);}m.col(hex('e8b98e')).lathe(0,-.52,0,[[.03,0],[.12,.08],[.20,.19]],12);m.mat(PANEL,0,60,1).col(hex('f0988a'),.14).ball(.0,-.30,.17,.12,.19,.09,10,7);m.end();}});
  S.ember(70,(t,put)=>{for(let k=0;k<n;k++)put(x(k),.34,.2,10,hex('fff0d0'),.25+.6*w.a);for(let k=0;k<30;k++){const q=part(w.a,k/30*.85,k/30*.85+.15);if(q<=0)continue;const d=2+k*k*.075+k*1.1;put(1.6*sin(d*.09)*d*.05,.22+.08*sin(t*1.6+k),-d,9+k*.35,k%3?hex('ffe9b8'):SEA,q*(.6+.4*sin(t*2.4-k*.6)));}});
 }
 {// Two of the quiet ones come up to breathe. Long ago people said they could call the waves.
  const S=at('dugong',7.5,0,0),w=S.answer({near:10,wait:1.6,up:2,down:3}),grey=hex('9c8d80');
  const beast=made(m=>{m.mat(PAINT,0,40,2).col(grey);m.lathe(0,0,0,[[0,-1.25],[.20,-1.15],[.42,-.75],[.52,-.15],[.46,.45],[.33,.85],[.24,1.05],[.15,1.22],[0,1.25]].map(([r,y])=>[r,y]),14);},2048),nose=made(m=>{m.mat(PAINT,0,40,2).col(tone(grey,.98)).ball(0,.02,-.06,.29,.25,.40,13,9);m.col(tone(grey,1.10)).ball(0,-.07,.30,.235,.17,.13,12,8);m.col(tone(grey,.80)).ball(0,-.17,.36,.20,.07,.07,10,5);m.col(P.ink);for(const e of [-1,1]){m.ball(e*.065,.085,.375,.030,.020,.022,6,4);m.ball(e*.235,.11,.10,.020,.024,.022,6,4);}m.col(hex('e9e0d4'));for(let k=0;k<10;k++)m.strut([-.15+k*.033,-.14-.01*(k%2),.42],[-.16+k*.036,-.20,.47],.004);}),tail=made(m=>{m.mat(PAINT,0,40,1).col(tone(grey,.96));both(m,[[0,0,.1],[.30,.02,-.05],[.66,.03,-.34],[.30,.01,-.30],[0,0,-.18]]);both(m,[[0,0,.1],[0,0,-.18],[-.30,.01,-.30],[-.66,.03,-.34],[-.30,.02,-.05]]);});
  // Each rides an arc: nose first, a breath, the back, the tail. `at` is where on the round it is.
  const ride=(k)=>{const s=w.go?w.since-k*1.3:-1,T=9;if(s<0)return null;const f=(s%T)/T;return f;},[...pair]=[[-1.0,0,1],[1.35,1.1,.62]];
  const lift=f=>f<.12?mix(-1.2,0,softly(f/.12)):f<.52?.0:f<.78?mix(0,-.45,softly((f-.52)/.26)):-1.4;
  S.act(nose,6,(t,put)=>pair.forEach(([x,z,s],k)=>{const f=ride(k);if(f===null||f>.62)return;const u=f>.5?softly((f-.5)/.12):0;put(x,(lift(f)*.6+.10-u*.55)*s+.04*sin(t*1.3+k),z+.0,S.toward(x,z)*.6,-.34+u*.9,0,s);}),80);
  S.act(beast,6,(t,put)=>pair.forEach(([x,z,s],k)=>{const f=ride(k);if(f===null||f>.86)return;const u=f>.5?softly((f-.5)/.3):0,h=lift(f);put(x,(h*.7-.36+.30*sin(u*PI))*s+.04*sin(t*1.3+k),z-(1.0-u*1.3)*s,0,PI/2-.10+u*.75,0,s);}),80);
  S.act(tail,6,(t,put)=>pair.forEach(([x,z,s],k)=>{const f=ride(k);if(f===null||f<.70||f>.95)return;const q=(f-.70)/.25;put(x,(.52*sin(q*PI)-.12)*s,z-.3*s,0,-1.1+q*1.0,0,s*1.2);}),80);
  let gasp=[9,9];answers.each(()=>pair.forEach(([x,z],k)=>{const f=ride(k)??9;if(f>.13&&f<.5&&!(gasp[k]>.13&&gasp[k]<.5)){const [a,,b]=S.to(x,0,z);answers.say(['breath',k*5,.11-.03*k],{x:a,z:b});}gasp[k]=f;}));
  S.ember(5,(t,put)=>pair.forEach(([x,z,s],k)=>{const f=ride(k);if(f===null)return;const q=(f-.13)*9;if(q>0&&q<1.3)for(let e=0;e<8;e++)put(x+(e%4-1.5)*.10*(1+q*2)*s,.25+q*1.1*s-.4*q*q,z+.35*s,7,hex('f2fdff'),(1-q/1.3)*.8);}),80);
 }

 roadside({...kit,spot,made,both});
 // ---- Three white shells in a row where the way turns off ----
 for(const s of dawnMarks){
  const [fx,fz]=HEADS[s.heading],[bx,bz]=HEADS[(s.seen+2)%4],X=s.i*C+fx*1.9+(s.heading%2===s.seen%2?0:bx*.9),Z=s.j*C+fz*1.9+(s.heading%2===s.seen%2?0:bz*.9),m=mesh(X,Z,'detail');
  for(let k=0;k<3;k++){const x=X+fx*k*.55,z=Z+fz*k*.55,y=ground(x,z),r=.17-.028*k;m.at(x,y+.03,z,atan2(fx,fz));m.mat(PANEL,0,30,1).col(hex('fffaf0'),.34);const n=7;for(let q=0;q<n;q++){const p=(e,l)=>{const a=(e/n-.5)*2.3;return [sin(a)*r*l,.05*l*(1.5-l),cos(a)*r*l*1.15];};m.tri([0,.02,-r*.3],p(q,1),p(q+1,1),[.86,1.05,1.05]);m.tri([0,.02,-r*.3],p(q+1,1),p(q,1),[.7,.9,.9]);}m.end();}
 }
}

// ---- Along the roads ----
function roadside(kit){
 const {answers,mesh,P,L,ground,move,shisa,rnd,spot,made,both,COOL,GOLD=hex('ffd98a'),MOON=hex('fff1c4')}=kit,{who,trail}=answers;
 {// Geckos, the keepers of houses. They run a little way up the coral wall and scold.
  const gecko=made(m=>{const c=hex('d9b48c');m.mat(PAINT,0,40,2).col(c).ball(0,0,.02,.045,.022,.10,9,6);m.ball(0,.004,.145,.036,.022,.045,8,5);m.path([[0,0,-.06],[.02,0,-.14],[-.01,0,-.23]],.014);for(const e of [-1,1])for(const [z,d] of [[.075,.05],[-.045,-.04]]){m.strut([e*.03,0,z],[e*.085,-.006,z+d],.009);m.ball(e*.09,-.008,z+d,.018,.006,.018,5,3);}m.col(P.ink);for(const e of [-1,1])m.ball(e*.026,.018,.160,.010,.010,.010,5,4);});
  // [cell of the yard, which side of it, how far along, which way it runs]
  for(const [i,j,a,b,s,d] of [[35,54,0,-1,-.9,1],[28,44,1,0,.9,-1],[27,48,0,1,-.8,1],[36,47,-1,0,.7,-1],[30,49,1,0,-.6,1],[37,47,0,-1,.8,-1]]){
   if(planAt(i,j)!=='h'||planAt(i+a,j+b)==='h')continue;const x=i*C+a*3.57+(a?0:s),z=j*C+b*3.57+(b?0:s),y=ground(x,z)+.98,face=atan2(a,b),w=answers.answer({x,z,near:5.4,far:8.5,up:.55,down:1.6,voice:['gecko',0,.075]});
   // On a wall its belly is to the stone: its back looks out, its head up and along.
   move(gecko,x,y,z,1.4,46,(t,dr)=>{const u=softly(w.a),fast=u>0&&u<1,run=.95*u*d,k=d*(fast?1.15:.55)+(fast?.25*sin(t*30):.06*sin(t*.9+i)),c=cos(k),q=sin(k),g=2.1,up=[a?0:q*g,c*g,b?0:q*g],out=[a*g,0,b*g],side=[(out[1]*up[2]-out[2]*up[1])/g,(out[2]*up[0]-out[0]*up[2])/g,(out[0]*up[1]-out[1]*up[0])/g].map(v=>-v);dr([x+(a?0:run),y+.34*u,z+(b?0:run)],[...side,...out,...up]);});
  }
 }
 {// Cats on the walls. They do not come down; they only turn their heads, all of them, all the way along.
  const coats=[[hex('f4efe4'),hex('e59a4a')],[hex('4a4650'),hex('4a4650')],[hex('e8b06a'),hex('c98a44')],[hex('f7f3ea'),hex('5a5058')]];
  const cats=[[29,54,0,-1,-1.1],[29,54,0,-1,.8],[36,44,-1,0,.6],[37,48,0,1,-.9],[28,47,1,0,.9]].filter(([i,j,a,b])=>planAt(i,j)==='h'&&planAt(i+a,j+b)!=='h');
  coats.forEach(([c,d],k)=>{
   const body=made(m=>{m.mat(PAINT,0,20,1).col(c).ball(0,.17,-.03,.13,.17,.16,10,7);m.col(d).ball(.03,.24,-.09,.10,.10,.09,8,5);m.col(c).ball(0,.29,.05,.09,.11,.09,8,6);for(const e of [-1,1]){m.strut([e*.05,.2,.10],[e*.05,.0,.13],.028);m.ball(e*.05,.015,.15,.032,.02,.045,6,4);m.ball(e*.11,.07,-.05,.06,.08,.11,7,5);}}),head=made(m=>{m.mat(PAINT,0,20,1).col(c).ball(0,0,0,.115,.10,.10,11,8);m.col(d).ball(.045,.045,.0,.07,.06,.08,8,5);for(const e of [-1,1]){m.col(e>0?d:c);both(m,[[e*.10,.05,0],[e*.03,.085,.01],[e*.085,.175,0]]);m.mat(SHINE,20,0,1).col(k%2?hex('ffd66a'):hex('a8e86a'),.6).ball(e*.045,.012,.088,.024,.022,.014,7,5);m.mat(PAINT).col(P.ink).ball(e*.045,.012,.099,.007,.018,.007,5,4);m.mat(PAINT,0,20,1);}m.col(P.white).ball(0,-.038,.09,.035,.024,.022,7,4);m.col(P.pink).ball(0,-.018,.110,.011,.008,.008,5,3);}),tail=made(m=>{m.mat(PAINT,0,20,1).col(d).path([[0,0,0],[.03,-.10,-.05],[.0,-.24,-.07],[-.06,-.36,-.05]],.026);});
   cats.forEach(([i,j,a,b,s],n)=>{if(n%4!==k)return;const x=i*C+a*3.2+(a?0:s),z=j*C+b*3.2+(b?0:s),y=ground(x,z)+1.60,yaw=atan2(a,b)+.25*sin(n*3),w=answers.answer({x,z,near:15,far:18,up:.5,down:1.5});answers.answer({x,z,near:4.6,far:9,voice:['mew',n*2,.07]});
    move(body,x,y,z,.7,60,(t,dr)=>dr([x,y,z],pose(yaw,0,0,1.15,1.15*(1+.012*sin(t*2+n)))));
    move(head,x,y,z,.7,60,(t,dr)=>{let q=atan2(who.x-x,who.z-z)-yaw;q=((q+PI)%TAU+TAU)%TAU-PI;const u=softly(w.a);dr([x+sin(yaw)*.11,y+.50+.006*sin(t*2+n),z+cos(yaw)*.11],pose(yaw+mix(.5*sin(t*.3+n),clamp(q,-1.7,1.7),u),.12*u,.0,1.15));});
    move(tail,x,y,z,.7,60,(t,dr)=>dr([x-sin(yaw)*.17,y+.06,z-cos(yaw)*.17],pose(yaw,0,.35*sin(t*.9+n),1.15)));});
  });
 }
 {// The rail that cannot fly crosses the road on foot, at the last moment, legs everywhere.
  const body=made(m=>{const o=hex('6a5a3e');m.mat(PAINT,0,20,1).col(o).ball(0,.27,-.03,.13,.13,.20,11,7);m.col(P.ink).ball(0,.25,.06,.115,.115,.13,9,6);m.col(P.white);for(let k=0;k<4;k++)m.torus(0,.25-.0*k,.02+k*.040,.118-.012*k,.006,12,3,'z');m.col(o).ball(0,.42,.14,.065,.065,.08,9,6);m.col(P.ink).ball(0,.415,.17,.055,.055,.06,8,5);m.col(P.white).strut([-.055,.44,.13],[-.05,.42,.21],.010);m.strut([.055,.44,.13],[.05,.42,.21],.010);m.mat(PANEL,0,40,1).col(hex('e8402c')).strut([0,.42,.21],[0,.405,.34],.022,.007);for(const e of [-1,1])m.ball(e*.050,.445,.185,.013,.013,.010,5,4);m.mat(PAINT).col(o);both(m,[[-.06,.28,-.20],[.06,.28,-.20],[0,.36,-.34]]);}),leg=made(m=>{m.mat(PANEL,0,40,1).col(hex('e8402c')).strut([0,0,0],[0,-.17,0],.013);m.strut([0,-.17,0],[0,-.175,.07],.011);});
  for(const [i,j,side] of [[33,24,1],[33,18,-1],[9,45,1]]){const J=round(j),x=i*C,z=j*C;if(!dawnEver(i,J))continue;const wide=3.15,w=answers.answer({x,z,near:12.5,far:21,up:1.05,down:99,voice:['rustle',4,.05]});let at=-side,from=-side,going=0;
   // It keeps to the side it has reached, and crosses again for the next walker.
   answers.each(dt=>{if(who.reduced)return;if(w.on&&!going&&w.since<.1){going=1e-6;from=at;}if(going){going+=dt/1.15;if(going>=1){going=0;at=-from;}}if(!w.on)w.a=0;});
   const pos=()=>going?mix(from,-from,going)*wide:at*wide;
   move(body,x,ground(x,z)+.3,z,4,70,(t,dr)=>{const p=pos(),f=going?1:0,y=ground(x+p,z);dr([x+p,y+.02+.03*abs(sin(t*26))*f,z],pose(going?(from<0?PI/2:-PI/2):at>0?-PI/2+.4*sin(t*.7):PI/2+.4*sin(t*.7),f?.18:.05*sin(t*1.3),0,1.9));});
   move(leg,x,ground(x,z)+.3,z,4,70,(t,dr)=>{const p=pos(),f=going?1:0,yaw=going?(from<0?PI/2:-PI/2):at>0?-PI/2+.4*sin(t*.7):PI/2+.4*sin(t*.7),y=ground(x+p,z);for(const e of [-1,1])dr([x+p+cos(yaw)*e*.09,y+.34,z-sin(yaw)*e*.07],pose(yaw,f*1.0*sin(t*26+(e>0?0:PI)),0,1.9));});}
 }
 {// Star sand remembers feet for a while. In heaven flowers do.
  const at=(p,k)=>{const o=trail[k+1]||p,dx=p.x-o.x,dz=p.z-o.z,l=hypot(dx,dz)||1;return [dx/l,dz/l];};
  answers.ember(0,0,1e5,(t,put)=>{for(let k=0;k<trail.length-1;k++){const p=trail[k],old=who.time-p.at,on=planAt(p.i,p.j),high=p.y>55;if(on!=='S'&&!high||old>11)continue;const [ux,uz]=at(p,k),y=high?p.y-1.55:ground(p.x,p.z)+.06,fade=min(1,old/.25)*(1-old/11);for(let q=0;q<6;q++){const b=(q-5)*1.25,e=q%2?.24:-.24,x=p.x+ux*b-uz*e,z=p.z+uz*b+ux*e;put(x,(high?y:ground(x,z)+.06),z,9,high?[hex('ffc8e0'),MOON,COOL][(q+k)%3]:q%3?hex('9fd0ff'):GOLD,fade*.85);if(old<1.6&&q%2)put(x,y+old*.7,z,5,GOLD,fade*(1-old/1.6));}}},1e6);
 }
 {// Soldier crabs by the hundred. The whole patch screws itself into the sand.
  const patch=n=>made(m=>{for(let k=0;k<26;k++){const a=k*2.4+n,r=.95*sqrt((k+.4)/26),x=cos(a)*r*1.3,z=sin(a)*r,s=.8+.4*((k*3)%4)/3;m.mat(PANEL,0,100,1).col(blend(hex('7f9fd8'),hex('b0a4d8'),(k%5)/5)).ball(x,.085*s,z,.055*s,.055*s,.055*s,7,5);m.mat(PAINT).col(hex('f3e6d0'));for(const e of [-1,1]){m.strut([x+e*.04*s,.07*s,z],[x+e*.10*s,.0,z+.02],.009*s);m.strut([x+e*.03*s,.07*s,z+.03],[x+e*.07*s,.0,z+.07],.009*s);}}},4096),kinds=[patch(0),patch(1.1)];
  let n=0;for(const [i,j,u,v] of [[18,59,1.9,1.8],[19,59,-1.7,-2.1],[20,59,2.0,1.6],[17,59,-1.8,2.2],[19,59,2.4,2.0],[21,60,-1.6,2.1],[18,59,-2.2,-1.9]]){if(!dawnEver(i,j))continue;const x=i*C+u,z=j*C+v,y=ground(x,z),k=n++,w=answers.answer({x,z,near:6.5+1.2*(k%3),far:11.5,up:.4,down:4,voice:['click',k%5,.04]});
   move(kinds[k%2],x,y,z,1.8,58,(t,dr)=>{const u=softly(w.a);dr([x+.10*sin(t*.5+k)*(1-u),y-.22*u,z],pose(k*1.3+.8*u+.06*sin(t*.8+k),0,0,1.25));});}
 }
 {// Mudskippers, who have not decided. They skip off the boards.
  const fish=made(m=>{m.mat(PANEL,0,60,2).col(hex('8a7d5c')).ball(0,.05,0,.045,.045,.15,9,6);m.ball(0,.075,.12,.05,.05,.055,8,5);m.col(P.white);for(const e of [-1,1]){m.ball(e*.024,.135,.125,.022,.022,.022,6,4);m.col(P.ink).ball(e*.028,.140,.142,.010,.010,.008,4,3);m.col(hex('a8976e')).ball(e*.06,.025,.06,.045,.012,.030,6,4);m.col(P.white);}m.col(hex('5f88b8'));both(m,[[0,.09,.02],[0,.09,-.09],[0,.19,-.04]]);both(m,[[0,.05,-.13],[0,.10,-.24],[0,.0,-.24]]);});
  let n=0;for(const [i,j,h] of [[9,46,2],[8,48,1],[13,50,1],[17,50,2],[12,49,2],[16,48,3],[6,50,0],[11,52,1],[14,55,1],[18,54,0]]){if(!dawnEver(i,j))continue;const k=n++,s=k%2?1:-1,S=spot(i,j,h,1.2,s*.75,standAt(i,j)),w=S.answer({near:8.5,far:14,up:.7,down:.01,voice:['drop',-5+k%4*2,.05]});let back=0;answers.each(dt=>{back=w.go?0:min(1,back+dt/.8);});
   S.act(fish,3,(t,put)=>{const u=w.go?w.a:0;if(u>=1)return;const hop=u>0?sin(u*PI)*.75:0;put(s*u*2.4,.03+hop-u*u*.9+(w.go?0:(1-softly(back))*-.3),0,-s*PI/2*u+(1-u)*(S.toward(0,0)),u>0?-.5+u*1.3:.0,0,2.3);},48);}
 }
 {// Lilies shut for the night, on the road to the cape. They light one's way.
  const flower=made(m=>{m.mat(LEAF,0,0,1);for(let k=0;k<6;k++){const a=k/6*TAU,p=(b,r,h)=>[cos(b)*r,h,sin(b)*r];m.col(k%2?P.lily:hex('fff6e0'),.16);both(m,[p(a-.42,.03,0),p(a-.38,.075,.20),p(a,.20,.34),p(a+.38,.075,.20),p(a+.42,.03,0)]);}m.mat(PAINT).col(P.gold);for(let k=0;k<4;k++)m.strut([0,.05,0],[cos(k*1.6)*.05,.30,sin(k*1.6)*.05],.007);}),stem=made(m=>{m.mat(LEAF,0,0,1).col(P.leaf);m.strut([0,-.05,0],[0,.62,0],.016);for(let k=0;k<4;k++){const a=k*2.4;both(m,[[0,.08+k*.1,0],[cos(a-.2)*.18,.2+k*.1,sin(a-.2)*.18],[cos(a)*.36,.14+k*.1,sin(a)*.36],[cos(a+.2)*.18,.2+k*.1,sin(a+.2)*.18]]);}});
  let n=0;for(let i=50;i<=63;i++)for(const e of [-1,1]){const j=48;if(!dawnEver(i,j)||n>=22)continue;const x=i*C+(e>0?1.4:-1.6),z=j*C+e*2.75,y=ground(x,z),k=n++,w=answers.answer({x,z,near:15,far:24,up:1.3,down:5,voice:k%2?null:['bell',[-3,0,2,4,7,9,12][(k>>1)%7],.028]}),l=answers.answer({x,z,near:15,far:24,up:1.3,down:5,light:true});
   move(stem,x,y,z,1,52,(t,dr)=>dr([x,y,z],pose(k,0,.04*sin(t*.9+k))));move(flower,x,y+.7,z,1,52,(t,dr)=>{const u=softly(w.a);dr([x-.04*sin(t*.9+k)*.6,y+.60,z],pose(k,.75*(1-u)*.6,.04*sin(t*.9+k),0.55+1.35*u,1.0+.35*u));});
   answers.ember(x,z,1,(t,put)=>{if(l.a>0)put(x,y+.85,z,13,hex('fff2cc'),.6*l.a);},60);}
 }
 {// The tree that flowers for one night. Its strings of blossom let go over whoever passes below.
  const bloom=made(m=>{m.mat(LEAF,0,0,1);for(let k=0;k<26;k++){const a=k*2.4,h=.03+.10*((k*5)%7)/7,r=.15+.03*(k%3);m.col(blend(P.white,hex('f29cc0'),(k%4)/4),.22);m.tri([cos(a+.12)*.012,.0,sin(a+.12)*.012],[cos(a-.12)*.012,.0,sin(a-.12)*.012],[cos(a)*r,h,sin(a)*r],[.9,.9,1.1]);m.tri([cos(a-.12)*.012,.0,sin(a-.12)*.012],[cos(a+.12)*.012,.0,sin(a+.12)*.012],[cos(a)*r,h,sin(a)*r],[.9,.9,1.1]);}m.mat(PAINT).col(P.cgreen).ball(0,-.01,0,.028,.03,.028,6,4);});
  let n=0;for(const [i,j,h,s] of [[52,48,1,-1],[53,45,0,1]]){if(!dawnEver(i,j))continue;const S=spot(i,j,h,.6,s*3.0,null),k0=n++*3,w=S.answer({near:10,far:16,up:1,voice:['shimmer',-3+k0,.022]}),strings=[];
   S.stand(m=>{m.mat(PAINT,0,80,2).col(P.bark2).path([[s*.9,-.3,-.3],[s*.75,1.6,-.2],[s*.3,3.3,0],[-s*.4,4.3,.1],[-s*1.4,4.7,0]],.16);m.strut([s*.3,3.3,0],[s*.6,4.9,-.9],.10,.04);m.strut([-s*.4,4.3,.1],[-s*.2,5.3,1.0],.08,.03);m.mat(LEAF,0,0,2);for(const [a,b,c,r] of [[s*.6,5.1,-.9,1.2],[-s*.2,5.5,1.0,1.1],[-s*1.4,5.0,0,1.0],[s*.2,4.9,.1,1.2]])m.leaves(rnd,a,b,c,r,r*.45,r,round(22*r),.40,L.deep);},'detail');
   for(let k=0;k<6;k++)strings.push([(-.5-.30*k)*s*.62+s*.35,4.35+.12*(k%2),(k%3-1)*.85,1.25+.3*(k%3)]);
   S.stand(m=>{m.mat(PAINT).col(P.leaf3);for(const [x,y,z,l] of strings)m.strut([x,y,z],[x,y-l,z],.010);},'near');
   S.act(bloom,6,(t,put)=>{strings.forEach(([x,y,z,l],a)=>{for(let b=0;b<4;b++)put(x,y-.3-b*l*.23,z,a+b,PI*.5*.6,.06*sin(t+a),1.05);});if(w.a>0)for(let k=0;k<11;k++){const T=5.5,q=((w.since+k*T/11)%T)/T,[x,y,z]=strings[k%6];if(w.since<k*.35)continue;const f=min(1,q*1.35),gx=x+.35*sin(f*7+k),gz=z+.3*cos(f*6+k),g=S.floor(gx,gz)+.05;put(gx,mix(y-1.2,g,f),gz,f*9+k,0,f<1?.3*sin(f*9):0,1.25*(q>.86?(1-q)/.14:1));}},70,true);
   S.ember(5,(t,put)=>{strings.forEach(([x,y,z,l],a)=>put(x,y-l*.7,z,15,hex('ffc4dc'),.34+.2*sin(t*1.3+a)));if(w.a>0)for(let k=0;k<11;k++){const T=5.5,q=((w.since+k*T/11)%T)/T,[x,,z]=strings[k%6];if(w.since<k*.35||q*1.35<1)continue;put(x+.35*sin(7+k),S.floor(x,z)+.2,z+.3*cos(6+k),10,hex('ffc4dc'),.6*(q>.86?(1-q)/.14:1));}},80);}
 }
 {// A small stone lion of the castle walks behind, but only while nobody looks. It means well: it guards from behind.
  const small=made(m=>{shisa(m,0,0,0,.62,0,hex('cfc4ac'),false);},2048),home=[13*C+2.35,17*C+2.35],me={x:home[0],z:home[1],yaw:PI,rest:0,hop:0};
  answers.each((dt,q)=>{me.rest+=dt;me.hop=max(0,me.hop-dt/.3);const zone=dawnZone(q.i,q.j)==='castle'&&q.y>12,to=zone&&trail.length>2?trail[2]:null,near=hypot(q.x-me.x,q.z-me.z);if(q.x>1e5){Object.assign(me,{x:home[0],z:home[1],yaw:PI});return;}if(me.rest<.8||q.reduced||answers.seen(me.x,me.z,3.2))return;
   // It stands in a corner of a cell, well beside the line one walks on, and never where one could see it arrive.
   let goal=home;if(to){const [ax,az]=[trail[1].x-to.x,trail[1].z-to.z];goal=[to.x+(ax?-Math.sign(ax)*.4:2.3),to.z+(az?-Math.sign(az)*.4:2.3)];if(ax&&az)goal=[to.x+2.3,to.z+2.3];}
   if(hypot(goal[0]-me.x,goal[1]-me.z)<.5||answers.seen(goal[0],goal[1],3.2))return;Object.assign(me,{x:goal[0],z:goal[1],rest:0,hop:1,yaw:to?atan2(q.x-goal[0],q.z-goal[1]):PI});if(to&&near<30)for(let k=0;k<2;k++)answers.say(['step',k*2,.10],me);});
  move(small,home[0],17,home[1],160,900,(t,dr)=>{if(hypot(who.x-me.x,who.z-me.z)>70)return;dr([me.x,ground(me.x,me.z),me.z],pose(me.yaw));});
 }
 {// Flying fish off the end of the jetty: the first thing the island does for anyone who has just come ashore.
  const fish=made(m=>{m.mat(PANEL,0,170,1).col(hex('4f86c8')).ball(0,.02,0,.05,.05,.24,9,6);m.col(P.white).ball(0,-.012,.01,.045,.036,.21,8,5);both(m,[[0,.02,-.22],[0,.13,-.36],[0,-.12,-.36]]);m.mat(LEAF,0,0,1).col(hex('cfe8f6'),.10);for(const e of [-1,1]){both(m,[[e*.04,.03,.10],[e*.36,.09,.02],[e*.30,.07,-.12],[e*.04,.03,-.02]]);}m.mat(PAINT).col(P.ink);for(const e of [-1,1])m.ball(e*.036,.035,.17,.013,.013,.010,5,4);});
  const x=32*C,z=62*C,w=answers.answer({x,z:z+8,near:26,far:32,up:.5,down:.5}),n=5,T=7.5;let was=[];
  const arc=k=>{const s=(w.since-k*.55+T)%T;if(w.since<k*.55||s>1.7)return null;const f=s/1.7;return [x-11+k*1.1+f*17,2.6*sin(f*PI)*(1-.1*k),z+5.5+k*1.0+f*2,f];};
  answers.each(()=>{if(!w.go)return;for(let k=0;k<n;k++){const a=arc(k),up=!!a;if(was[k]&&!up)answers.say(['splash',k*2,.05],{x:x+6+k*1.1,z:z+7.5+k});was[k]=up;}});
  move(fish,x,1,z+11,14,110,(t,dr)=>{if(!w.go)return;for(let k=0;k<n;k++){const a=arc(k);if(!a)continue;dr([a[0],a[1]-.15,a[2]],pose(PI/2-.17,-(cos(a[3]*PI)*.75),.12*sin(t*22+k),2.7));}});
  answers.ember(x,z+11,14,(t,put)=>{if(!w.go)return;for(let k=0;k<n;k++){const a=arc(k);if(!a)continue;for(let q=1;q<4;q++)put(a[0]-q*.35,a[1]-.15-q*.22*cos(a[3]*PI),a[2]-q*.06,5,hex('dff6ff'),.7-q*.18);}},120);
 }
 {// Small turtles, hatched under the star sand. They wait for a quiet beach.
  const baby=made(m=>{m.mat(PANEL,0,50,2).col(hex('5a6658')).ball(0,.05,0,.085,.045,.11,9,6);m.mat(PAINT).col(hex('8a927a')).ball(0,.045,.13,.032,.030,.040,7,5);m.col(P.ink);for(const e of [-1,1])m.ball(e*.022,.058,.152,.008,.008,.006,4,3);}),fin=made(m=>{m.mat(PAINT).col(hex('7a846e'));both(m,[[0,0,.03],[.13,-.01,.02],[.16,-.02,-.05],[.05,0,-.03]]);});
  const x=15*C,z=3*C-1.2,w=answers.answer({x,z,near:16,far:22,wait:1.2,up:.8,down:30,voice:['rustle',6,.035]}),n=11,go=answers.answer({x,z,near:16,far:22});let far=0,on=false;
  // Once they have set out they go, whether one stands still or not.
  answers.each(dt=>{if(!go.on){if(go.a===0){far=0;on=false;}return;}if(w.on)on=true;if(on&&!who.reduced)far+=dt;});
  const at=(k,t)=>{const s=max(0,far-k*.45),q=min(1,s*.085*(1+.25*sin(k*2))),X=x+(k-5)*.42*(1+q*1.6)+.12*sin(s*1.7+k),Z=z+1.0-.25*(k%3)-q*8.5;return [X,ground(X,Z),Z,q,s>0&&q<1];};
  for(const e of [0,1])move(e?fin:baby,x,ground(x,z),z-3,8,60,(t,dr)=>{for(let k=0;k<n;k++){const [X,Y,Z,q,run]=at(k,t);if(far<k*.45&&on||!on||q>=1)continue;const sink=q>.86?(q-.86)*2.2:0,yaw=PI+.22*sin(t*3+k);if(!e){dr([X,max(Y,-.05)-sink,Z],pose(yaw,-.05,.07*sin(t*7+k),1.9));continue;}for(const s of [0,PI])for(const b of [.06,-.07])dr([X+sin(yaw)*b*1.4+cos(yaw)*(s?-.085:.085),max(Y,-.05)-sink+.07,Z+cos(yaw)*b*1.4-sin(yaw)*(s?-.085:.085)],pose(yaw+s+(run?.7*sin(t*7+k+(s?PI:0)+(b>0?0:PI)):0),0,.0,b>0?1.7:1.1));}});
  const nest=mesh(x,z,'near');nest.mat(PAINT,0,40,1).col(hex('f0dfba')).ball(x,ground(x,z+1),z+1.0,.7,.10,.5,10,4);nest.mat(PANEL,0,90,1).col(P.white);for(let k=0;k<7;k++)nest.ball(x+cos(k*2.4)*.32,ground(x,z+1)+.09,z+1+sin(k*2.4)*.22,.055,.05,.055,7,5);
 }
}
