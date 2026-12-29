// What waits where a way ends in the ruined bay (D047): machines, umbrellas and lights that have kept on with what they were
// doing, and mind a visitor. Every one of them is made up. Each is built round its own middle, x to the walker's right, y
// up, z toward the walker, `f` metres ahead of the last cell. Nothing found here is counted, listed or kept.
const {BAY_CELL:C,BAY_GROUND:G,BRIDGE,bayHeight,baySecrets,bayMarks}=await import('./bay-map.js'+new URL(import.meta.url).search);
const {Mesh,hex,tone,PAINT,LEAF,SHINE,PANEL}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {softly}=await import('./answers.js'+new URL(import.meta.url).search);
const {HEADS,clamp,mix,part,pose,disc,both,createSpots}=await import('./spots.js'+new URL(import.meta.url).search);
const {sin,cos,abs,min,max,hypot,round,floor,PI,atan2,sqrt}=Math,TAU=PI*2;

// Shapes that more than one place needs.
export function bayShapes(kit){
 const {P}=kit,made=(build,n=1024)=>{const m=new Mesh(n);build(m);return m;};
 // An open umbrella, its point up at y 0 and its handle hanging down: eight ribs, two colours, seen from both sides.
 const umbrella=(c,c2,g=0)=>made(m=>{
  const n=8,p=(k,q)=>{const a=k/n*TAU,r=[.03,.42,.76,.98][q];return [cos(a)*r,[0,-.07,-.22,-.43][q],sin(a)*r];};
  for(let k=0;k<n;k++)for(let q=0;q<3;q++){const l=[p(k,q),p(k+1,q),p(k+1,q+1),p(k,q+1)];m.mat(PAINT,10,0,k).col(tone(k%2?c:c2,1.04-.06*q),g*.7);m.quad(...[...l].reverse(),[1,1,.94,.94]);m.col(tone(k%2?c:c2,g?.92:.74),g).quad(...l);}
  m.mat(PAINT).col(P.ink);for(let k=0;k<n;k++)m.strut(p(k,1),p(k,3),.008);m.strut([0,.10,0],[0,-1.02,0],.014);m.col(P.wood).path([[0,-1.02,0],[0,-1.14,.02],[0,-1.17,.08],[0,-1.12,.12]],.022);
 });
 // A car of a better-tempered age, with fins and a glass bubble; its nose looks along +z, its wheels stand at y 0.
 const finned=(m,c,c2,wheels=true,g=0)=>{
  const L=2.25,rings=[],w=z=>.86-.20*(abs(z)/L)**4,top=z=>.74+.10*cos(z*1.1)-.05*max(0,z-1.1),low=z=>.30+.10*(abs(z)/L)**6;for(let k=0;k<=12;k++){const z=-L+2*L*k/12,q=w(z),h=top(z),b=low(z);rings.push([[-q*.94,b,z],[-q*1.05,b+(h-b)*.5,z],[-q*.90,h,z],[0,h+.05,z],[q*.90,h,z],[q*1.05,b+(h-b)*.5,z],[q*.94,b,z]]);}
  m.mat(PAINT,30,20,3).col(c,g).loft(rings,false);m.fan(rings[0]);m.fan([...rings[12]].reverse());m.col(tone(c,.5));for(let k=0;k<12;k++)m.quad(rings[k][0],rings[k][6],rings[k+1][6],rings[k+1][0]);
  m.mat(PAINT,20,0,1).col(c2);for(const e of [-1,1])for(let k=1;k<11;k++){const z=-L+2*L*k/12,z1=z+2*L/12,q=[e*(w(z)*1.06),.50,z],q1=[e*(w(z1)*1.06),.50,z1],u=[q[0],.60,z],u1=[q1[0],.60,z1];e>0?m.quad(q1,q,u,u1):m.quad(q,q1,u1,u);}
  for(const e of [-1,1]){both(m,[[e*.78,.72,-.7],[e*.80,.74,-2.2],[e*.86,1.24,-2.42]]);m.mat(SHINE,20,0,3).col(hex('ff6a4a'),1).ball(e*.80,.72,-2.24,.07,.07,.09,7,5);m.mat(PAINT,60,0,1).col(P.cream).ball(e*.58,.62,L-.06,.15,.15,.10,9,6);m.mat(PAINT,20,0,1).col(c2);}
  m.mat(PAINT,10,0,2).col(tone(c,.45)).box(0,.70,-.15,1.24,.14,1.7);for(const z of [-.55,.25])m.col(c2).box(0,.80,z,1.1,.26,.16);m.mat(PAINT,90,0,1).col(P.steel);for(const s of [-1,1])m.strut([-.7,.38,s*(L+.05)],[.7,.38,s*(L+.05)],.05);
  if(wheels)for(const [u,v] of [[-.76,-1.35],[.76,-1.35],[.76,1.35],[-.76,1.35]]){m.mat(PAINT,30,20,1).col(hex('3c3a42')).at(u,.30,v,0,1,0,PI/2).lathe(0,-.10,0,[[0,0],[.30,0],[.30,.20],[0,.20]],12);m.mat(PAINT,60,0,2).col(P.cream).lathe(0,u<0?.095:-.115,0,[[0,0],[.15,0],[.15,.02],[0,.02]],10).end();}
 };
 // The ribs of its glass dome; the glass itself is thin air.
 const dome=m=>{m.mat(PAINT,20,0,1).col(P.cream);for(const x of [-.30,.30]){let p=null;for(let k=0;k<=8;k++){const a=k/8*PI,q=[x*(1-.2*sin(a)),.80+.62*sin(a),-.15+cos(a)*.92];if(p)m.strut(p,q,.022);p=q;}}m.torus(0,.82,-.15,.70,.03,20,4);};
 const envelope=made(m=>{m.mat(PAINT,0,0,1).col(hex('fbf3df'),.42);both(m,[[-.13,-.085,0],[.13,-.085,0],[.13,.085,0],[-.13,.085,0]]);m.col(hex('d9c7a2'));m.strut([-.13,.085,.004],[0,-.01,.004],.004);m.strut([.13,.085,.004],[0,-.01,.004],.004);m.col(hex('d8564a')).ball(0,-.01,.006,.022,.022,.004,8,4);},128);
 return {made,umbrella,finned,dome,envelope};
}

export function buildBaySecrets(kit){
 const {answers,mesh,glow,sheer,sign,P,LEAVES:L,ground,WARM,COOL,ROSE,move,rnd,cable}=kit,{who}=answers,calm=w=>who.reduced?+(w.a>.5):w.a,{made,umbrella,finned,dome,envelope}=kit.shapes=bayShapes(kit);
 const {spot,at,place}=createSpots({cell:C,ground,answers,mesh,move,places:baySecrets});Object.assign(kit,{spot,place,made});
 const floorOf=id=>{const q=baySecrets.find(v=>v.id===id);return bayHeight(q.i*C,q.j*C);};
 const GOLD=hex('ffd98a'),MOON=hex('fff1c4'),MINT=hex('b6ffdc'),SKY=hex('a9dcff'),PINK=hex('ffb7cf'),RAINBOW=[hex('ff8f7a'),hex('ffc56b'),hex('fff2b8'),hex('9fe6b8'),hex('8fc9ff'),hex('c9a0ff')];
 // Where a tune is: seconds since its first note, and below nothing while it rests before it begins again.
 const beatOf=w=>w.since-(w.rest||0);

 // ==== The loop, the bridge and the battery ====
 {// A tree of retired traffic lights. Whatever is ripe turns green, one after another, for whoever has time to wait.
  const S=at('signals',6.0),w=S.answer({near:17,wait:.9,up:5.2,down:3,light:true,tune:[0,4,7,9,12,16,19],beat:.72,with:'glass',level:.05}),lamps=[[-1.62,2.45,.15,.28],[-.88,3.28,-.1,.12],[.18,3.92,.1,-.05],[1.24,3.30,0,-.25],[1.72,2.38,.15,-.34],[.62,2.62,.42,-.06],[-.52,1.98,.45,.14]];
  S.stand(m=>{m.mat(PAINT,60,90,2).col(P.teal).path([[.05,-.3,-.25],[-.04,1.2,-.3],[.08,2.4,-.25],[.05,3.3,-.2]],.12);for(const [x,y,z] of lamps)m.path([[.02,min(3.1,y-.75),-.24],[x*.55,y-.30,-.18],[x,y-.16,z-.14]],.045);
   m.mat(LEAF,0,0,3);for(const [x,y,z,r] of [[-1.1,3.7,-.5,.7],[.5,4.45,-.4,.8],[1.7,3.75,-.4,.6],[-1.9,2.95,-.3,.45],[2.1,2.85,-.3,.4]])m.leaves(rnd,x,y,z,r,r*.6,r*.7,20,.22,L.tree);
   for(const [x,y,z,a] of lamps){m.at(x,y,z,a);m.mat(PAINT,20,30,1).col(hex('4d5a55')).box(0,-.17,-.07,.98,.34,.14,.9);m.mat(PAINT).col(hex('20262a'));for(let q=-1;q<=1;q++){m.fan([...Array(12)].map((_,k)=>[q*.31+cos(k/12*TAU)*.118,sin(k/12*TAU)*.118,.074]));m.mat(PAINT,10,0,1).col(hex('3c4743'));for(let k=0;k<5;k++){const a0=PI*(.05+k*.18),a1=PI*(.05+(k+1)*.18),p=(b,z)=>[q*.31+cos(b)*.135,sin(b)*.135,z];both(m,[p(a0,.07),p(a1,.07),p(a1,.22),p(a0,.22)]);}m.mat(PAINT).col(hex('20262a'));}m.end();}
   for(let k=0;k<4;k++)m.mat(PAINT,40,160,k).col(tone(P.concrete,.85)).ball(-1.2+k*.8,.05,.2+.3*(k%2),.35,.18,.28,7,4);});
  const colour=(k,t)=>w.a*7>k+.4?-1:!who.reduced&&(floor(t*.28+k*.61))%5===3?0:1,INK=[[-1,hex('54f0b4')],[0,hex('ffc04a')],[1,hex('ff5a48')]];
  for(const [q,c] of INK)S.act(made(m=>m.mat(SHINE,0,0,1).col(c,1).ball(0,0,0,.108,.108,.035,12,6)),4,(t,put)=>lamps.forEach(([x,y,z,a],k)=>{if(colour(k,t)===q)put(x+cos(a)*q*.31+sin(a)*.075,y,z-sin(a)*q*.31+cos(a)*.075,a);}));
  S.ember(4,(t,put)=>lamps.forEach(([x,y,z,a],k)=>{const q=colour(k,t);put(x+cos(a)*q*.31,y,z+.2,5.5+(q<0?3:0),INK[q+1][1],.42);}));
 }
 {// The great bridge is a harp as well. A light goes along its cables from one end to the other, and plucks them.
  const S=at('harp',4.0),notes=[-12,-5,0,2,4,7,9,12,14,16,14,12,9,7,4,2],w=S.answer({near:9,wait:1,up:1.5,down:2,light:true,tune:notes,beat:.42,again:2.4,with:'pluck',level:.055}),n=notes.length,near=25.5,end=45;
  S.stand(m=>{// A bench for listening, and a tuning fork as tall as a child.
   m.mat(PAINT,20,40,1).col(P.wood).box(1.35,.40,.2,1.5,.07,.46);for(const e of [-.6,.6])m.mat(PAINT,60,30,2).col(P.teal).box(1.35+e,-.1,.2,.09,.5,.40);
   m.mat(PAINT,30,60,1).col(P.concrete).box(-.75,-.2,0,.7,.42,.6);m.mat(PANEL,0,90,1).col(P.steel).strut([-.75,.2,0],[-.75,.75,0],.045);for(const e of [-1,1])m.path([[-.75,.75,0],[-.75+e*.16,.86,0],[-.75+e*.17,1.02,0],[-.75+e*.17,1.85,0]],.042);});
  const x0=BRIDGE.x*C,wide=C*1.02+1.22,along=q=>{const j=near+(end-near)*q;return [cable(j)+.5,j*C];};
  // Every hanger it passes sounds, and shows its colour from the cable down to the road.
  const strings=[hex('ff4f7e'),hex('ff9d1f'),hex('ffd23a'),hex('2fd08a'),hex('2aa8ff'),hex('9a62ff')];
  strings.forEach((c,o)=>move(made(m=>m.mat(SHINE,0,0,1).col(c,1).strut([0,0,0],[0,1,0],.46),64),x0,25,35*C,90,900,(t,dr)=>{if(w.a<=0)return;for(let k=o;k<n;k+=6){const s=beatOf(w)-(k+.5)*w.beat,f=who.reduced?.55*w.a:s>0?max(0,1-s/2.6):0;if(f<=.02)continue;const j=near+(end-near)*(k+.5)/n,b=bayHeight(x0,j*C)+.4,h=cable(j)-b;for(const e of [-1,1])dr([x0+e*wide,b,j*C],pose(0,0,0,f,h));}}));
  answers.ember(x0,35*C,90,(t,put)=>{const s=beatOf(w);if(w.a<=0)return;const head=who.reduced?.5:s/(n*w.beat);for(const e of [-1,1])for(let k=0;k<22;k++){const q=who.reduced?k/21:head-k*.013;if(q<0||q>1)continue;const [y,z]=along(q);put(x0+e*wide,y,z,(who.reduced?17:42-k*1.1)*(.6+.4*(z/C-near)/(end-near)),RAINBOW[floor(q*17.9)%6],w.a*(who.reduced?.6:.95*(1-k/22)));}},900);
  S.ember(2,(t,put)=>{if(w.k>=0&&w.k<n&&w.hit<.4)for(const e of [-1,1])put(-.75+e*.17,1.9,0,5,MOON,.8*(1-w.hit/.4));});
 }
 {// A gun that never fired. When somebody stands beside it, it fires once: a flower.
  const S=at('cannon',4.3,0,floorOf('cannon')-.55),w=S.answer({near:8.5,wait:1.2,up:.8,down:1.2,tune:[-2],beat:.1,again:7.4,with:'drum',level:.11}),petals=[];
  for(let k=0;k<44;k++){const a=k*2.39996,r=(.45+.55*abs(cos(a*2.5)))*sqrt((k+4)/48);petals.push([cos(a)*r,sin(a)*r,k]);}
  S.stand(m=>{m.mat(PAINT,20,150,1).col(P.concrete).box(0,-3.6,0,2.7,3.7,2.2,.6);m.mat(PAINT,30,90,2).col(P.wood);for(const e of [-1,1]){m.box(e*.42,.35,.1,.16,.42,1.5);m.at(e*.62,.45,-.25,0,1,0,PI/2);m.lathe(0,-.05,0,[[0,0],[.42,0],[.42,.10],[0,.10]],14);m.end();m.at(e*.62,.38,.62,0,1,0,PI/2);m.lathe(0,-.05,0,[[0,0],[.28,0],[.28,.10],[0,.10]],12);m.end();}
   m.at(0,.95,.1,0,1,-1.02);m.mat(PAINT,70,50,2).col(hex('4a4d52')).lathe(0,-.75,0,[[0,0],[.12,.02],[.30,.14],[.32,.5],[.27,.9],[.24,1.6],[.30,1.68],[.30,1.8],[.18,1.8],[.16,1.4]],14);m.torus(0,.15,0,.29,.03,14,5);m.end();
   m.mat(LEAF,0,0,1);m.leaves(rnd,-.95,.25,.6,.45,.25,.4,16,.14,L.cherry);m.leaves(rnd,1.05,.2,-.2,.4,.2,.4,12,.14,L.cherry);m.mat(PAINT,30,40,1).col(hex('4a4d52'));for(const [x,z] of [[-.95,-.6],[-.72,-.75],[-.82,-.50]])m.ball(x,.22,z,.13,.13,.13,8,6);m.ball(-.84,.43,-.62,.13,.13,.13,8,6);});
  const petal=c=>made(m=>{m.mat(LEAF,0,0,1).col(c,.22);both(m,[[0,-.30,0],[.20,-.05,.03],[.12,.26,0],[0,.18,-.02],[-.12,.26,0],[-.20,-.05,.03]]);},64);
  // Up from the mouth, open at the top, and down again as petals do.
  const top=[0,6.9,-12.5],fly=(k,s)=>{const up=clamp(s/.75),q=s-.75;if(q<0)return [mix(0,top[0],up),mix(1.7,top[1],1-(1-up)**2),mix(-.9,top[2],up),.35];const [x,y]=petals[k],r=3.9*(1-Math.exp(-q*2.6)),f=max(0,q-.9);return [top[0]+x*r+.5*sin(q*1.3+k)*min(1,f),top[1]+y*r-.55*f*f*.5-.5*f,top[2]+.6*sin(k*3)*min(1,q),min(1,q*4)*max(0,1-max(0,q-3.4)/1.6)];};
  [hex('ff9db6'),hex('ffd1dc'),hex('fff0c4')].forEach((c,o)=>S.act(petal(c),16,(t,put)=>{if(!w.go||w.k<0&&!w.rest)return;const s=w.hit;if(s>5.9)return;for(let k=o;k<44;k+=3){const [x,y,z,g]=fly(k,s);if(g>.02)put(x,y,z,s>1.6?s*1.4+k:.2*k,s>1.6?s*1.1+k*2:0,k,1.35*g);}},200));
  S.ember(16,(t,put)=>{if(!w.go)return;const s=w.hit;if(s<.9)put(...fly(0,s).slice(0,3),16,GOLD,.9);if(s<.35)put(0,1.75,-.95,26*(1-s/.35),GOLD,1-s/.35);if(s>.75&&s<2)for(let k=0;k<9;k++){const [x,y,z]=fly(k*4+2,s);put(x,y,z,9,PINK,.7*(2-s)/1.25);}},200);
 }

 // ==== The market and the slipway ====
 {// A window with a lamp behind the cloth. The one who moved the shadows has moved away; the shadows rehearse.
  const S=at('puppets',4.25),w=S.answer({near:10,wait:.6,up:1.8,down:2,light:true,tune:[0,3,5,7,null,5,3,0,-2,0,3,null],beat:.62,again:1.5,with:'pluck',level:.035}),dark=hex('3a2230');
  S.stand(m=>{m.mat(PAINT,30,50,1).col(P.wood).box(0,.78,.08,3.0,.12,.42);for(const e of [-1,1])m.box(e*1.38,.88,.04,.16,1.86,.26);m.box(0,2.74,.04,3.0,.16,.30);m.mat(PAINT,10,0,1);for(const e of [-1,1])for(let k=0;k<4;k++){const x=e*(1.28-k*.095);m.col(k%2?hex('a8433f'):hex('c2574c')).box(x,.90,.10+.02*(k%2),.10,1.84,.05,.8);}m.col(hex('b84d45'));for(let k=0;k<13;k++)m.box(-1.26+k*.21,2.42,.13+.02*(k%2),.21,.32-.10*(k%3===1),.04);
   m.mat(LEAF,0,0,2);m.leaves(rnd,-1.15,1.0,.32,.28,.16,.14,12,.10,L.cherry);m.leaves(rnd,1.12,1.0,.32,.28,.16,.14,12,.10,L.tree);});
  const up=()=>calm(w);
  const cloth=(c,g)=>made(m=>{m.mat(SHINE,30,0,1).col(c,g);const n=6;for(let k=0;k<n;k++){const a=-1.3+2.6*k/n,b=-1.3+2.6*(k+1)/n;m.quad([a,.90,0],[b,.90,0],[b,2.74,0],[a,2.74,0],[.80-.05*abs(k-2.5),.80-.05*abs(k-2.5),1,1]);}},64);
  S.act(cloth(hex('8a5a44'),.35),2,(t,put)=>{if(up()<1)put(0,0,0);});S.act(cloth(hex('ffd092'),1),2,(t,put)=>{if(up()>.02)put(0,0,.012);});
  const cut=build=>made(m=>{m.mat(PAINT).col(dark);build(m);}),flat=(m,l)=>m.fan(l.map(([x,y])=>[x,y,0]));
  const boat=cut(m=>{flat(m,[[-.30,0],[-.20,-.13],[.20,-.13],[.32,.02]]);m.strut([0,0,0],[0,.46,0],.010);flat(m,[[.02,.06],[.27,.08],[.02,.44]]);flat(m,[[-.02,.10],[-.02,.36],[-.20,.10]]);}),bird=cut(m=>{flat(m,[[-.16,.0],[.0,-.05],[.14,.0],[.22,.03],[.12,.06],[-.04,.05]]);}),flap=cut(m=>{flat(m,[[-.05,0],[.07,0],[.02,.24]]);flat(m,[[-.05,0],[.02,.24],[-.06,.20]]);flat(m,[[.07,0],[-.05,0],[.02,-.24]]);}),moon=cut(m=>{const l=[];for(let k=0;k<=10;k++){const a=-1.9+k/10*3.8;l.push([cos(a)*.17,sin(a)*.17]);}for(let k=10;k>=0;k--){const a=-1.35+k/10*2.7;l.push([cos(a)*.17-.075,sin(a)*.155]);}for(let k=0;k<10;k++)flat(m,[l[k],l[k+1],l[20-k],l[21-k]]);}),wave=cut(m=>{for(let k=0;k<18;k++){const x=k*.15,y=u=>.05*sin(u*7.2);flat(m,[[x-1.27,-.35],[x-1.12,-.35],[x-1.12,y(x-1.12)],[x-1.27,y(x-1.27)]]);}});
  const turn=t=>who.reduced?0:t;
  S.act(moon,2,(t,put)=>{if(up()>.02)put(-.45,1.55+.72*softly(up()),.03,0,0,.10*sin(turn(t)*.7)-.35);});S.act(wave,2,(t,put)=>{if(up()>.02){put(0,1.10-.25*(1-up()),.045);}});
  const run=(t,v,from)=>((turn(t)*v+from)%1+1)%1*2.6-1.3;
  S.act(boat,2,(t,put)=>{if(up()<=.02)return;const x=run(t,.055,.5);put(x,1.26+.05*sin(x*7.2)-.3*(1-up()),.032,0,0,.12*cos(x*7.2),.86);});
  S.act(bird,2,(t,put)=>{if(up()>.02)for(let k=0;k<3;k++){const x=run(t,.10,.35+k*.13);put(x,2.02+.10*sin(turn(t)*1.1+k*2)-.10*k,.03,0,0,.08*sin(turn(t)+k),.9);}});
  S.act(flap,2,(t,put)=>{if(up()>.02)for(let k=0;k<3;k++){const x=run(t,.10,.35+k*.13);put(x,2.04+.10*sin(turn(t)*1.1+k*2)-.10*k,.034,0,0,0,.9,.9*(.35+.65*abs(cos(turn(t)*4+k))));}});
  S.ember(2,(t,put)=>put(0,1.85,.5,9+7*w.a,WARM,.16+.34*w.a));
 }
 {// Scales for weighing light. The dish on the left fills with evening; there is nothing to put on the other one.
  const S=at('scales',5.2),w=S.answer({near:13,wait:.8,up:1,down:1.6,light:true,tune:[-5,-3,0,2,4,7,9,12,14,16,19,21],beat:.5,again:3.6,with:'glass',level:.034}),n=w.tune.length;
  const full=()=>{if(!w.on)return w.a*.3;if(who.reduced)return 1;const s=beatOf(w);return s<0?(w.rest?max(0,1-(w.again+s)/1.4):0):clamp(s/(n*w.beat));},tilt=()=>-.24+.46*softly(who.reduced?1:full()),arm=1.28;
  S.stand(m=>{m.mat(PAINT,30,70,1).col(P.concrete).box(0,-.2,0,1.5,.42,1.0);m.mat(PAINT,30,10,2).col(hex('d8b069'),.10).lathe(0,.2,0,[[.42,0],[.30,.10],[.10,.24],[.075,1.0],[.10,1.3],[.07,2.35],[.13,2.44],[.05,2.62],[0,2.7]],14);m.mat(PAINT,30,10,1).col(P.cream);m.fan([...Array(18)].map((_,k)=>[cos(k/18*TAU)*.30,1.62+sin(k/18*TAU)*.30,.13]));m.col(P.ink);for(let k=0;k<9;k++){const a=.5+k/8*(PI-1);m.strut([cos(a)*.22,1.62+sin(a)*.22,.14],[cos(a)*.275,1.62+sin(a)*.275,.14],.007);}
   for(let k=0;k<5;k++)m.mat(PANEL,0,40,1).col(hex('b98d4c')).lathe(1.55+.22*(k%3),-.02,.5+.25*floor(k/3),[[.08-.008*k,0],[.08-.008*k,.13],[.03,.15],[.03,.18],[0,.20]],9);});
  const brass=hex('e2bd74');
  S.act(made(m=>{m.mat(PAINT,20,0,1).col(brass,.34).strut([-arm,0,0],[0,.06,0],.032,.055);m.strut([0,.06,0],[arm,0,0],.055,.032);for(const e of [-1,1])m.torus(e*arm,-.03,0,.045,.012,10,4,'z');m.mat(PAINT).col(P.red).strut([0,-.05,.16],[0,-.66,.16],.009,.004);}),3,(t,put)=>put(0,2.38,0,0,0,tilt()));
  S.act(made(m=>{m.mat(PAINT,20,0,1).col(brass,.34);for(let k=0;k<3;k++){const a=k/3*TAU+.5;m.strut([0,0,0],[cos(a)*.42,-.86,sin(a)*.42],.007);}m.lathe(0,-1.0,0,[[0,0],[.26,.02],[.44,.12],[.46,.15],[.42,.13],[.24,.05],[0,.04]],16);}),3,(t,put)=>{const a=tilt();for(const e of [-1,1])put(e*arm*cos(a),2.36+e*arm*sin(a),0,.2*sin(t*.5+e),.02*sin(t*1.1+e),0);});
  const pan=()=>{const a=tilt();return [-arm*cos(a),2.36-arm*sin(a)-.92];};
  // Drops of light come down to it one at a time, and all of them go home at the end.
  S.act(made(m=>m.mat(SHINE,30,0,1).col(hex('ffe2a0'),1).ball(0,0,0,.055,.055,.055,7,5),256),4,(t,put)=>{const [px,py]=pan(),f=full(),s=beatOf(w),home=!who.reduced&&w.on&&s<0&&w.rest?w.again+s:-1;for(let k=0;k<n;k++){const a=k*2.4,r=.09*sqrt(k),x=px+cos(a)*r,y=py+.05+.05*(k%3),z=sin(a)*r;if(home>=0){const u=home*.9-k*.05;if(u<1.6)put(x+.5*sin(u*2+k)*u,y+max(0,u)**2*2.2,z,0,0,0,max(0,1-u/1.6));continue;}const q=f*n-k;if(who.reduced?f===1:q>=1)put(x,y,z);else if(q>0&&!who.reduced)put(x+.16*(1-q)*sin(k),mix(4.4,y,q*q),z);}});
  S.ember(3,(t,put)=>{const [px,py]=pan(),f=full();put(px,py+.12,.1,5+17*f,GOLD,.25+.5*f);});
 }
 {// The smallest crane of the yard practises on whales. It never lets one fall on purpose.
  const S=at('claw',5.2),w=S.answer({near:13,far:17,up:1.2,down:2,light:true,tune:[0,4,7,4,9,7,4,2,0,4,7,12,11,7,9,null],beat:.3,again:4,with:'glass',level:.022}),TIME=9,W=1.12;
  let clock=0,was=0;answers.each(dt=>{if(!w.go&&clock===0)return;const before=clock;clock+=dt;if(clock>=TIME)clock=w.go?clock-TIME:0;for(const [at,v] of [[1.7,['click',0,.035]],[3.1,['wood',7,.05]],[6.6,['click',0,.03]],[7.0,['wood',-3,.07]]])if(before<at&&clock>=at)answers.say(v,S);});
  S.stand(m=>{m.mat(PAINT,40,20,1).col(P.red).box(0,-.1,0,2.5,1.02,1.7,.8);m.col(P.cream).box(0,.90,0,2.56,.07,1.76);m.col(P.red).box(0,2.72,0,2.56,.46,1.76);for(const [x,z] of [[-1.2,.8],[1.2,.8],[-1.2,-.8],[1.2,-.8]])m.col(P.cream).box(x,.95,z,.09,1.8,.09);m.mat(SHINE,20,0,1).col(hex('fbe9c0'),.62);m.quad([-1.18,.97,-.80],[1.18,.97,-.80],[1.18,2.72,-.80],[-1.18,2.72,-.80],[.55,.55,1,1]);m.mat(PAINT,30,0,1).col(P.steel);for(const z of [-.45,.45])m.strut([-1.16,2.62,z],[1.16,2.62,z],.025);m.col(P.ink).box(.62,.18,.86,.62,.42,.04);m.col(P.steel).box(-.4,.66,.93,.5,.07,.20);m.col(P.mustard).strut([-.5,.7,.95],[-.5,.92,.99],.018);m.mat(SHINE,60,0,1).col(hex('ff7a6a'),1).ball(-.5,.94,.99,.045,.045,.045,7,5);
   // Whales, of course: every one of them out of the same cloth as the big one in the market.
   for(let k=0;k<13;k++)whale(m,-1.0+.33*(k%7)+.1*(k%2),1.10+.16*floor(k/7),-.45+.42*((k*3)%4)/2,k*1.7,[P.turquoise,P.pink,P.mustard,hex('8fa8d8'),P.cream][k%5],.92);});
  function whale(m,x,y,z,a,c,s){m.at(x,y,z,a,s,.1*sin(a*3),.3*sin(a*5));m.mat(PAINT,0,0,1).col(c,.12).ball(0,0,.02,.13,.11,.19,9,6);m.col(P.cream,.12).ball(0,-.03,.03,.115,.09,.17,8,5);m.col(c,.12);m.strut([0,.01,-.14],[0,.07,-.25],.045,.02);for(const e of [-1,1])m.tri([0,.06,-.24],[e*.11,.11,-.31],[e*.02,.10,-.22]);m.col(P.ink);for(const e of [-1,1])m.ball(e*.10,.02,.13,.014,.014,.010,5,4);m.end();}
  const where=()=>{const s=clock,x=s<1.7?mix(-.8,.45,softly(s/1.7)):s<5?.45:s<6.6?mix(.45,-.62,softly((s-5)/1.6)):mix(-.62,-.8,clamp((s-6.6)/2)),low=s<1.9?0:s<3?softly((s-1.9)/1.1):s<3.5?1:s<4.8?1-softly((s-3.5)/1.3):0,shut=s<3?0:s<3.3?(s-3)/.3:s<6.6?1:max(0,1-(s-6.6)/.2);return [x,2.48-1.12*low,shut,s];};
  S.act(made(m=>{m.mat(PAINT,20,0,1).col(P.steel).box(0,0,0,.26,.12,1.0);}),2,(t,put)=>put(where()[0],2.56,0));
  S.act(made(m=>{m.mat(PAINT,20,0,1).col(P.ink).strut([0,0,0],[0,1,0],.012);},64),2,(t,put)=>{const [x,y]=where();put(x,y,0,0,0,0,1,2.6-y);});
  S.act(made(m=>{m.mat(PANEL,0,60,1).col(P.steel).lathe(0,-.06,0,[[0,0],[.10,.0],[.10,.10],[.03,.14],[0,.14]],10);}),2,(t,put)=>{const [x,y]=where();put(x,y,0);});
  S.act(made(m=>{m.mat(PANEL,0,60,1).col(P.steel).path([[.05,0,0],[.21,-.14,0],[.19,-.30,0],[.07,-.36,0]],.020);},128),2,(t,put)=>{const [x,y,c]=where();for(let k=0;k<3;k++)put(x,y-.03,0,k/3*TAU+.5,0,.34*(1-c));});
  S.act(made(m=>whale(m,0,0,0,.6,hex('8fa8d8'),1.05)),2,(t,put)=>{const [x,y,c,s]=where();if(s<3.2){put(.45,1.40,0);return;}if(s<6.6){put(x,y-.34,0,.2*sin(s*5)*(c),0,.10*sin(s*4));return;}const f=s-6.6;if(f<.42){put(-.62,2.12-4.2*f*f,0,0,f*3,0);return;}if(f<1.0)put(-.62,1.40+.10*abs(sin((f-.42)*9))*(1-f),0,.5,0,0);else put(mix(-.62,.45,softly((f-1)/1.3)),1.40+.5*sin(clamp((f-1)/1.3)*PI),0,f*3,0,0);});
  S.ember(3,(t,put)=>{for(let k=0;k<12;k++){const x=-W+2*W*k/11;put(x,2.95,.95,6,k%2?GOLD:ROSE,.30+(who.reduced?.35*w.a:.55*w.a*((k+floor(t*5))%3===0)));}put(0,1.8,.9,14,WARM,.18+.16*w.a);});
  S.stand(m=>{m.mat(SHINE,20,0,3);for(let k=0;k<12;k++)m.col(k%2?hex('ffd98a'):hex('ff9d9a'),.9).ball(-W+2*W*k/11,2.95,.90,.045,.045,.03,6,4);});
 }
 {// The launching of a ship, in a bottle. Its big sister outside is still waiting for the last letter of her name.
  const S=at('bottle',5.0),y=1.52,R=.86,w=S.answer({near:10,wait:.8,up:3,down:3.4,voice:['horn',10,.045],light:true});
  S.stand(m=>{m.mat(PAINT,30,60,1).col(P.wood);for(const x of [-1.0,.75]){m.box(x,-.1,0,.16,.72,1.5);for(const e of [-1,1])m.strut([x,.5,e*.45],[x,.98,e*.74],.07);}m.mat(PANEL,0,40,1).col(hex('a9843f')).at(2.02,y,0,0,1,0,-PI/2).lathe(0,-.02,0,[[0,0],[.17,0],[.19,.32],[0,.34]],12).end();m.mat(PAINT,30,0,1).col(P.cream).box(-.1,.26,.80,1.1,.22,.03);
   m.mat(PAINT,20,0,1).col(P.ink);m.strut([-.55,.36,.82],[.35,.38,.82],.010);
   // The rims of the glass, where it takes the light.
   m.mat(PAINT,0,0,1).col(hex('cfeee8'),.5);m.torus(1.06,y,0,.41,.006,20,4,'x');m.torus(-1.52,y,0,.62,.006,24,4,'x');m.torus(1.72,y,0,.21,.013,16,4,'x');for(const [a,b] of [[.9,.008],[2.3,.006],[-.5,.006]]){let p=null;for(let k=0;k<=9;k++){const u=k/9,x=-1.55+2.6*u,r=R*min(1,sqrt(max(0,1-(max(0,.25-u)/.25)**2)*.5+.5))*(u>.82?1-.55*softly((u-.82)/.18):1),q=[x,y+sin(a)*r,cos(a)*r];if(p)m.strut(p,q,b);p=q;}}});
  {const p=[[-1.58,.40],[-1.48,.68],[-1.2,.84],[-.6,R],[.45,R],[.85,.70],[1.06,.42],[1.3,.24],[1.72,.21]],n=16,v=(k,q)=>S.to(p[q][0],y+sin(k/n*TAU)*p[q][1],cos(k/n*TAU)*p[q][1]);sheer.col(hex('bfe9e2'),.10);for(let k=0;k<n;k++)for(let q=0;q+1<p.length;q++)sheer.quad(v(k,q),v(k,q+1),v(k+1,q+1),v(k+1,q));}
  const sea=made(m=>{m.mat(PAINT,0,0,2).col(hex('3fa9b4'),.45);const n=16,x=u=>-1.42+2.3*u,h=(u,z)=>.045*sin(u*13+z*3),d=u=>.80*min(1,sqrt(u*5+.12))*(u>.86?1-(u-.86)*2.4:1);for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n;for(let q=0;q<4;q++){const z=(u,e)=>(e/4*2-1)*d(u);m.quad([x(a),h(a,z(a,q+1)),z(a,q+1)],[x(b),h(b,z(b,q+1)),z(b,q+1)],[x(b),h(b,z(b,q)),z(b,q)],[x(a),h(a,z(a,q)),z(a,q)]);}for(const e of [-1,1]){const l=[[x(a),h(a,e*d(a)),e*d(a)],[x(b),h(b,e*d(b)),e*d(b)],[x(b),-.42,e*d(b)*.80],[x(a),-.42,e*d(a)*.80]];m.col(hex('2b8494'),.42);m.quad(...(e>0?[l[3],l[2],l[1],l[0]]:l));m.col(hex('3fa9b4'),.45);}}});
  const swell=()=>who.reduced?0:w.a;S.act(sea,3,(t,put)=>put(0,y-.10+.02*sin(t*1.1)*w.a,0,0,0,.05*sin(t*1.3)*w.a));
  const ship=made(m=>{const n=8,ring=t=>{const q=.17*sin(min(1,t*1.7+.05)*PI/2)*min(1,(1.03-t)*3.6)**.6+.004;return [[-.46+.92*t,.13+.07*(1-t)**3+.06*t**3,q],[-.46+.92*t,-.02,q*.8],[-.46+.92*t,-.08,0],[-.46+.92*t,-.02,-q*.8],[-.46+.92*t,.13+.07*(1-t)**3+.06*t**3,-q]];},r=[];for(let k=0;k<=n;k++)r.push(ring(k/n));m.mat(PAINT,0,0,1).col(P.red).loft(r,false);m.mat(PAINT).col(hex('f4ead2'));for(let k=0;k<n;k++)m.quad([r[k][0][0],.12,r[k][0][2]],[r[k+1][0][0],.12,r[k+1][0][2]],[r[k+1][4][0],.12,r[k+1][4][2]],[r[k][4][0],.12,r[k][4][2]]);m.box(-.12,.12,0,.34,.12,.18);m.box(-.12,.24,0,.24,.09,.14);m.col(P.mustard).strut([-.10,.32,0],[-.12,.50,0],.045);m.col(P.ink).strut([-.12,.49,0],[-.123,.52,0],.047);m.strut([.22,.12,0],[.22,.52,0],.008);m.col(P.turquoise);both(m,[[.22,.50,0],[.22,.42,0],[.06,.46,0]]);});
  const sail=t=>{const u=who.reduced?.5:softly(w.a),x=mix(-1.02,.52,u);return [x,.05*sin(t*1.3+x*2)*swell()];};
  S.act(ship,3,(t,put)=>{const [x,h]=sail(t);put(x,y-.03+h,0,.04*sin(t*.5),.04*sin(t*.9)*swell(),.12*sin(t*1.3+.7)*swell(),1.12);});
  S.ember(3,(t,put)=>{const [x,h]=sail(t);put(x-.1,y+.32+h,.1,7+5*w.a,WARM,.3+.4*w.a);if(w.go&&w.since<5)for(let k=0;k<16;k++){const s=w.since-k*.12;if(s<=0||s>2.6)continue;put(x+.75*sin(k*2.4)*min(1,s*1.6),y+.62-.20*s*s*.6+.06*sin(s*5+k),.55*cos(k*2.4)*min(1,s*1.6),4,RAINBOW[k%6],.9*(1-s/2.6));}});
  glow(...S.to(-.2,y,0),9,COOL,1);
 }
 {// Lost property. When the shutter goes up, the umbrellas look whether it is their own one, and open out of politeness.
  const S=at('lost',3.05,0,floorOf('lost')),w=S.answer({near:9,wait:.7,up:3.6,down:2.6,voice:['rustle',-6,.07],bye:['rustle',-8,.06]}),g=S.answer({near:9,light:true,wait:.4,up:1.5}),H=2.55,rows=[[-.72,1.92,.95],[.02,2.12,1.0],[.74,1.86,.95],[-.42,1.06,.92],[.40,1.10,.92]],cols=[[P.red,P.cream],[P.turquoise,P.ink],[P.mustard,P.cream],[P.pink,P.plum],[P.teal,P.straw]];
  S.stand(m=>{m.mat(PAINT,50,40,1).col(P.teal);for(const e of [-1,1])m.box(e*1.26,-.1,-.38,.18,H+.25,1.0);m.box(0,H,-.38,2.7,.46,1.0);m.mat(PAINT,20,10,1).col(P.wood).quad([-1.18,0,-.86],[1.18,0,-.86],[1.18,H,-.86],[-1.18,H,-.86],[.6,.6,1,1]);m.box(0,-.08,-.4,2.4,.10,.98);m.box(0,.62,-.62,2.36,.05,.46);
   for(const [x,c,a,b] of [[-.92,P.coral,.42,.30],[-.40,P.wood,.52,.36],[.18,P.ink,.38,.28]]){m.mat(PAINT,20,0,1).col(c).box(x,.02,-.55,a,b,.22);m.col(P.cream).box(x,.02+b*.45,-.435,.10,.05,.02);m.strut([x-.07,b+.02,-.55],[x+.07,b+.02,-.55],.012);}m.mat(PAINT,10,0,1).col(P.mustard).lathe(.72,.02,-.5,[[.20,0],[.20,.05],[.12,.08],[.12,.20],[0,.22]],14);m.mat(LEAF,0,0,1);m.leaves(rnd,1.05,.12,.05,.16,.12,.14,9,.10,L.tree);});
  S.act(made(m=>{const n=7;for(let k=0;k<n;k++){m.mat(PAINT,120,20,k).col(tone(P.steel,.82+.10*(k%2))).box(0,k*H/n,0,2.36,H/n-.02,.05,.9);}m.mat(PAINT,20,0,1).col(P.ink).box(0,.10,.04,.5,.05,.03);}),3,(t,put)=>{const u=softly(part(w.a,0,.55));put(0,u*(H-.02),.02,0,0,0,1,max(.06,1-u*.94));});
  rows.forEach(([x,y,s],k)=>S.act(umbrella(...cols[k]),3,(t,put)=>{const u=part(w.a,.42+.09*k,.62+.09*k),v=u+.10*sin(u*PI);put(x,y,mix(-.70,-.38,u),.3*sin(k*2)+S.toward(x,0)*u*.6,mix(0,1.12,u),.06*sin(t*1.3+k)*u,s*mix(.16,.46,v),s*mix(.62,.46,u));}));
  S.ember(3,(t,put)=>{put(0,2.38,.0,5,WARM,.5*g.a);if(g.a>0){put(0,2.0,.1,24*g.a,WARM,.30*g.a);put(0,1.1,.1,24*g.a,WARM,.18*g.a);}});
 }

 // ==== Between the blocks of flats ====
 {// An open-air cinema. The horse has been galloping since the last show, and has not arrived anywhere yet.
  const S=at('cinema',12.0),w=S.answer({near:14,wait:.7,up:1.4,down:1.4,light:true,tune:[...Array(24)].map((_,k)=>k%2?-4:0),beat:.27,with:'step',level:.03}),m0=S.answer({near:14,wait:3.4,light:true,tune:[0,4,7,4,9,7,4,0,2,5,9,5,7,4,2,-1],beat:.36,again:.8,with:'pluck',level:.032}),X=2.5,Y0=2.0,Y1=5.4;
  S.stand(m=>{m.mat(PAINT,60,50,1).col(P.teal);for(const e of [-1,1]){m.strut([e*(X+.22),-.3,-.08],[e*(X+.22),6.0,-.08],.075);m.strut([e*(X+.22),3.8,-.08],[e*(X+.95),-.2,-1.2],.035);}m.strut([-X-.3,5.75,-.08],[X+.3,5.75,-.08],.05);m.mat(PAINT,0,20,1).col(hex('e9e0cc'));const n=8;for(let k=0;k<n;k++){const a=-X+2*X*k/n,b=-X+2*X*(k+1)/n,z=u=>.05*sin(u*2.2);both(m,[[a,Y0,z(a)-.05],[b,Y0,z(b)-.05],[b,Y1,z(b)-.05],[a,Y1,z(a)-.05]]);}m.mat(PAINT).col(P.ink);for(let k=0;k<9;k++){const x=-X+2*X*k/8;m.strut([x,Y1,-.02],[x,5.75,-.06],.012);}
   // Chairs for whoever comes, no two alike.
   const chair=(x,z,c,a)=>{m.at(x,S.floor(x,z),z,a);m.mat(PAINT,30,10,1).col(c).box(0,.42,0,.44,.05,.42);m.box(0,.62,.20,.44,.36,.04);m.mat(PAINT,60,0,1).col(P.steel);for(const [u,v] of [[-.19,-.18],[.19,-.18],[.19,.18],[-.19,.18]])m.strut([u,0,v],[u,v>0?.95:.42,v+(v>0?.02:0)],.014);m.end();};
   [[-1.5,4.6,P.coral,.1],[-.75,4.8,P.turquoise,-.08],[.85,4.7,P.mustard,.12],[1.6,4.5,P.cream,-.15],[-1.9,3.2,P.pink,.2],[1.95,3.1,P.teal,-.2]].forEach(q=>chair(...q));});
  // The projector stands beside the walker, and its light goes past them.
  const B=S.floor(-1.55,7.6);S.stand(m=>{m.mat(PAINT,30,40,1).col(P.wood).box(-1.55,B-.05,7.6,.62,.62,.62);m.mat(PAINT,40,10,1).col(P.ink).box(-1.55,B+.60,7.6,.26,.34,.46);m.mat(PANEL,0,60,1).col(P.steel).at(-1.55,B+.80,7.36,0,1,PI/2).lathe(0,-.16,0,[[0,0],[.075,0],[.085,.16],[.05,.18]],10).end();m.mat(PAINT).col(P.steel);m.strut([-1.55,B+.9,7.5],[-1.55,B+1.12,7.40],.02);m.strut([-1.55,B+.9,7.7],[-1.55,B+1.12,7.80],.02);});
  S.act(made(m=>{m.mat(PAINT,40,0,1).col(P.ink);m.torus(0,0,0,.17,.022,16,4,'x');for(let k=0;k<3;k++){const a=k/3*TAU;m.strut([0,0,0],[0,cos(a)*.16,sin(a)*.16],.018);}},256),2,(t,put)=>{const a=who.reduced?0:w.a>0?t*4:0;put(-1.55,B+1.12,7.40,0,a);put(-1.55,B+1.12,7.80,0,a);});
  const paper=(c,g)=>made(m=>{m.mat(SHINE,16,0,1).col(c,g).quad([-X+.12,Y0+.12,.03],[X-.12,Y0+.12,.03],[X-.12,Y1-.12,.03],[-X+.12,Y1-.12,.03]);},64);S.act(paper(hex('fff3d2'),1),3,(t,put)=>{const u=calm(w);if(u>.02)put(0,3.7*(1-u),.01,0,0,0,1,max(.02,u));});
  const ink=hex('4a3a44'),cut=build=>made(m=>{m.mat(PAINT).col(ink);build(m);},256),flat=(m,l)=>m.fan(l.map(([x,y])=>[x,y,0]));
  // Three, two, one.
  const bars=[[[-.3,.5],[.3,.5]],[[.3,.5],[.3,0]],[[.3,0],[.3,-.5]],[[-.3,-.5],[.3,-.5]],[[-.3,0],[-.3,-.5]],[[-.3,0],[-.3,.5]],[[-.3,0],[.3,0]]],figure=l=>cut(m=>{for(const k of l)m.strut([...bars[k][0],0],[...bars[k][1],0],.055);m.torus(0,0,0,.95,.02,36,4,'z');m.torus(0,0,0,.82,.012,36,4,'z');});
  const show=()=>who.reduced?9:w.a>=1?m0.on?9:w.since-1.4:-1;
  [[0,1,6,2,3],[0,1,6,4,3],[1,2]].forEach((l,k)=>S.act(figure(l),3,(t,put)=>{const s=show();if(s>=0&&s<2.1&&floor(s/.7)===k)put(0,3.7,.07);}));
  S.act(cut(m=>{m.strut([0,0,0],[0,.88,0],.014);}),3,(t,put)=>{const s=show();if(s>=0&&s<2.1)put(0,3.7,.075,0,0,-(s/.7%1)*TAU);});
  const body=cut(m=>{flat(m,[[-.62,.02],[-.30,-.12],[.28,-.10],[.60,.04],[.62,.24],[.30,.26],[-.20,.22],[-.56,.27],[-.70,.18]]);flat(m,[[.42,.02],[.66,.10],[.98,.58],[.86,.72],[.66,.56],[.46,.27]]);flat(m,[[.80,.72],[.90,.74],[1.22,.50],[1.16,.40],[.92,.50]]);flat(m,[[.84,.70],[.90,.72],[.88,.84]]);flat(m,[[.40,.26],[.66,.55],[.80,.74],[.62,.70],[.34,.42]]);}),thigh=cut(m=>flat(m,[[-.05,-.36],[.05,-.36],[.11,.05],[-.11,.05]])),shin=cut(m=>{flat(m,[[-.035,-.40],[.045,-.40],[.05,.03],[-.05,.03]]);flat(m,[[-.04,-.46],[.10,-.46],[.045,-.38],[-.035,-.38]]);}),tail=cut(m=>flat(m,[[0,.05],[0,-.07],[-.34,-.22],[-.62,-.12],[-.50,.0],[-.28,.02]]));
  const H=1.02,on=()=>show()>=2.1,gait=t=>who.reduced?1.1:t*8.2,by=t=>3.62+.10*sin(gait(t)*1+.4);
  S.act(body,3,(t,put)=>{if(on())put(0,by(t),.07,0,0,.06*sin(gait(t)),H);});S.act(tail,3,(t,put)=>{if(on())put(-.64*H,by(t)+.18,.07,0,0,.25*sin(gait(t)+1),H);});
  const limbs=t=>[[-.48,.05,0],[-.36,0,.9],[.40,-.02,2.6],[.52,.02,3.3]].map(([x,y,f],k)=>{const a=gait(t)+f,h=.62*sin(a),b=(k<2?-1:1)*(.45+.55*max(0,cos(a)))*(k<2?1:.9);return [x*H,by(t)+y,h,h+b];});
  S.act(thigh,3,(t,put)=>{if(on())for(const [x,y,h] of limbs(t))put(x,y,.068,0,0,h,H);});S.act(shin,3,(t,put)=>{if(on())for(const [x,y,h,k] of limbs(t))put(x+sin(h)*.35*H,y-cos(h)*.35*H,.066,0,0,k,H);});
  // The country goes by: fences, a tree, a star, always the same ones.
  S.act(cut(m=>{m.strut([-.05,0,0],[-.05,.34,0],.014);m.strut([-.40,.24,0],[.40,.24,0],.010);}),3,(t,put)=>{if(on())for(let k=0;k<5;k++){const x=1.75-((who.reduced?0:t*1.9)+k*.8)%4;if(x>-1.9)put(x,2.44,.062);}});
  S.act(cut(m=>{m.strut([0,0,0],[0,.42,0],.03);m.fan([...Array(12)].map((_,k)=>[cos(k/12*TAU)*.30,.66+sin(k/12*TAU)*.34,0]));}),3,(t,put)=>{if(on())for(let k=0;k<2;k++){const x=1.85-((who.reduced?.6:t*.8)+k*2.2)%4.4;if(x>-1.85)put(x,2.44,.058,0,0,0,.9);}});
  S.act(cut(m=>m.strut([-2.2,0,0],[2.2,0,0],.014),64),3,(t,put)=>{if(on())put(0,2.43,.06);});
  S.ember(9,(t,put)=>{if(w.a<=0)return;const f=who.reduced?.8:.8+.2*sin(t*23)*sin(t*7);put(-1.55,B+.80,7.10,7,MOON,.7*w.a*f);for(let k=1;k<7;k++)put(mix(-1.55,0,k/8),mix(B+.8,3.7,k/8),mix(7.1,0,k/8),3+1.7*k,hex('fff0c8'),.045*w.a*f);});
 }
 {// Washing that nobody took in. It has learnt a dance, for the day somebody comes back to wear it.
  const S=at('laundry',8.2),w=S.answer({near:13,wait:.6,up:1.6,down:2.2,tune:[0,4,7,9,7,4,2,4,0,-3,0,2,4,2,0,null],beat:.26,again:.52,with:'pluck',level:.045}),line=[[3.75,0],[3.15,2.1]],hung=[];
  const shirt=(c,c2)=>made(m=>{m.mat(PAINT,0,0,1).col(c);const f=(z,o)=>{const l=[[-.27,0,z],[-.29,-.72,z*1.6],[.29,-.72,z*1.6],[.27,0,z],[.10,.045,z],[-.10,.045,z]];m.fan(o?[...l].reverse():l);};f(.05,false);f(-.05,true);for(const e of [-1,1])both(m,[[e*.27,0,-.05],[e*.27,0,.05],[e*.29,-.72,.08],[e*.29,-.72,-.08]]);m.col(c2).box(0,-.70,.085,.56,.07,.01);for(let k=0;k<3;k++)m.ball(0,-.14-.17*k,.068,.016,.016,.008,5,3);m.col(P.wood);for(const e of [-.2,.2])m.box(e,-.02,.01,.03,.11,.05);}),sleeve=c=>made(m=>{m.mat(PAINT,0,0,1).col(tone(c,.94));m.strut([0,0,0],[0,-.44,0],.062,.052);m.col(P.cream).strut([0,-.42,0],[0,-.46,0],.056);},128),leg=c=>made(m=>{m.mat(PAINT,0,0,1).col(c).strut([0,0,0],[0,-.70,0],.095,.080);},64),hips=c=>made(m=>{m.mat(PAINT,0,0,1).col(tone(c,1.05)).box(0,-.16,0,.40,.18,.16,.94);m.col(P.wood);for(const e of [-.14,.14])m.box(e,-.03,0,.03,.10,.19);},128);
  S.stand(m=>{m.mat(PAINT,0,0,1).col(P.ink);for(const [y,z] of line){let p=null;for(let k=0;k<=12;k++){const x=-3.7+7.4*k/12,q=[x,y+.05-.12*(1-(x/3.7)**2),-z];if(p)m.strut(p,q,.010);p=q;}m.mat(PAINT,70,20,1).col(P.steel);for(const e of [-1,1])m.strut([e*3.7,y+.05,-z],[e*3.7,-.2,-z],.045);m.mat(PAINT,0,0,1).col(P.ink);}m.mat(PAINT,10,20,1).col(P.wood).lathe(1.35,S.floor(1.35,1.6),1.6,[[.30,0],[.38,.34],[.35,.34],[.28,.06]],12);m.col(hex('f3ecdc')).ball(1.35,S.floor(1.35,1.6)+.30,1.6,.30,.14,.30,9,5);});
  const COLS=[[hex('f4ecdb'),P.red],[P.turquoise,P.cream],[hex('f0b7bd'),P.plum]];
  [[-2.55,0,0,0],[-1.45,0,1,1],[-.35,0,0,2],[.75,0,1,0],[1.80,0,0,1],[2.75,0,0,2],[-2.0,1,0,1],[-.95,1,1,2],[.15,1,0,0],[1.2,1,0,2],[2.25,1,1,1]].forEach(([x,l,kind,c],k)=>hung.push({x,y:line[l][0]-.12*(1-(x/3.7)**2),z:-line[l][1],kind,c,k}));
  const beat=t=>who.reduced?0:t*TAU/1.04,lean=(h,t)=>who.reduced?0:mix(.05*sin(t*1.1+h.k),.30*sin(beat(t)*.5+(h.z?PI:0)),softly(w.a)),nod=(h,t)=>who.reduced?0:.10*sin(t*.9+h.k*1.7)*(1-w.a*.6);
  COLS.forEach(([c,c2],o)=>{const mine=hung.filter(h=>h.c===o);
   S.act(shirt(c,c2),5,(t,put)=>{for(const h of mine)if(!h.kind)put(h.x,h.y,h.z,0,nod(h,t),lean(h,t));});
   // Arms: down along the sides, and up in turn when it dances.
   S.act(sleeve(c),5,(t,put)=>{for(const h of mine){if(h.kind)continue;const a=lean(h,t);for(const e of [-1,1]){const u=softly(w.a)*(.5+.5*sin(beat(t)+(e>0?0:PI)+h.k%2*PI)),q=e*(.16+2.5*u);put(h.x+e*.25*cos(a),h.y-.05+e*.25*sin(a),h.z,0,nod(h,t),a+q);}}});
   S.act(hips(tone(c,.8)),5,(t,put)=>{for(const h of mine)if(h.kind)put(h.x,h.y,h.z,0,0,lean(h,t)*.5);});
   S.act(leg(tone(c,.8)),5,(t,put)=>{for(const h of mine){if(!h.kind)continue;const a=lean(h,t)*.5;for(const e of [-1,1]){const u=softly(w.a)*max(0,sin(beat(t)+(e>0?0:PI)));put(h.x+e*.10+sin(a)*.15,h.y-.15,h.z,0,-.9*u+nod(h,t),a+e*(.04+.35*u));}}});});
 }
 {// A wall of letter boxes. The letters still go out from time to time, to stay in practice.
  const S=at('letters',4.5),w=S.answer({near:9,wait:.9,up:6.5,down:3.4,voice:['wood',4,.05]}),cols=7,rows=5,W=.40,H=.30,x=c=>(c-(cols-1)/2)*W,y=r=>1.02+r*H,letters=[];
  S.stand(m=>{m.mat(PAINT,50,60,1).col(P.concrete).box(0,-.2,-.24,cols*W+.34,.98,.42);m.mat(PAINT,60,40,2).col(P.teal).box(0,.78,-.24,cols*W+.16,rows*H+.16,.36);m.mat(PAINT,30,20,1).col(P.cream).box(0,.78+rows*H+.16,-.18,cols*W+.5,.09,.62);m.mat(PAINT).col(hex('2d3a3f'));for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)m.quad([x(c)-.17,y(r)-.12,-.055],[x(c)+.17,y(r)-.12,-.055],[x(c)+.17,y(r)+.12,-.055],[x(c)-.17,y(r)+.12,-.055]);m.mat(LEAF,0,0,1);m.leaves(rnd,-1.5,.9,-.05,.35,.5,.2,18,.15,L.tree);m.leaves(rnd,1.45,2.45,-.1,.45,.2,.25,14,.15,L.tree);});
  const lid=(c)=>made(m=>{m.mat(PAINT,40,0,2).col(c).box(0,-.235,0,.35,.235,.018,.9);m.mat(PAINT).col(P.ink).box(0,-.075,.010,.22,.025,.006);m.col(hex('f4ecdb')).box(-.09,-.18,.010,.10,.05,.006);},128);
  const order=(r,c)=>((r*3+c*5)%11)/11,openness=(r,c)=>{const u=part(w.a,order(r,c)*.28,order(r,c)*.28+.10),d=part(w.a,.45+order(r,c)*.3,.55+order(r,c)*.3);return u*(1-d*.85);};
  [P.turquoise,P.coral,P.mustard,P.cream].forEach((c,o)=>S.act(lid(c),2,(t,put)=>{for(let r=0;r<rows;r++)for(let q=0;q<cols;q++)if((r*2+q*3)%4===o)put(x(q),y(r)+.118,-.045,0,-1.25*openness(r,q),0);}));
  let slot=0;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if((r*5+c*3)%5<2)letters.push({r,c,k:slot++});
  // They flap round once in a loose flock, and every one finds its own slot again.
  const n=letters.length,fly=(l,t)=>{const u=part(w.a,order(l.r,l.c)*.28+.06,order(l.r,l.c)*.28+.36),a=t*.85+l.k/n*TAU*1.0,R=1.45+.35*sin(l.k*2.2),up=2.72+.32*sin(a*2+l.k)+.30*(l.k%3-1);return [mix(x(l.c),cos(a)*R*1.05,u),mix(y(l.r)-.01,up,u)+.4*sin(u*PI),mix(-.10,-.15+sin(a)*R*.8,u)+.75*sin(u*PI)*(1-u),u,a];};
  S.act(envelope,5,(t,put)=>{for(const l of letters){const [X,Y,Z,u,a]=fly(l,t);if(u<=0)continue;const f=1.1*sin(t*9+l.k)*u;put(X,Y,Z,-a*u,-1.1*u,f*.35,1.25);}},95,true);
  // Two folded wings on every one of them.
  const wing=made(m=>{m.mat(PAINT,0,0,1).col(hex('fffaf0'),.42);both(m,[[0,0,.10],[.26,.02,.02],[.30,.0,-.09],[0,0,-.10]]);},64);
  move(wing,S.x,S.y+2.5,S.z,5,95,(t,dr)=>{for(const l of letters){const [X,Y,Z,u,a]=fly(l,t);if(u<.08)continue;const yaw=S.yaw-a*u,f=.35+.75*sin(t*9+l.k),s=1.15*min(1,u*3),o=answers.aside(S.to(X,Y,Z));for(const e of [1,-1])dr(o,[e*cos(yaw)*cos(f)*s,sin(f)*s,-e*sin(yaw)*cos(f)*s,0,s,0,sin(yaw)*s,0,cos(yaw)*s]);}});
 }
 {// A room as it was when the sea stood three storeys high. All the water has been given back but this.
  const S=at('aquarium',3.02,0,G),w=S.answer({near:9,wait:.6,up:2.4,down:3,light:true,tune:[0,7,12,16,14,7,9,4],beat:.8,again:4,with:'glass',level:.03}),X=1.42,Y0=1.10,Y1=2.72,D=.95;
  S.stand(m=>{m.mat(PAINT,60,60,1).col(P.concrete).box(0,Y0-.14,-D/2,2*X+.3,.14,D+.16);m.box(0,Y1,-D/2,2*X+.3,.16,D+.16);for(const e of [-1,1])m.box(e*(X+.07),Y0,-D/2,.13,Y1-Y0,D+.12);
   m.mat(SHINE,30,0,2);m.col(hex('2a7f9c'),.66).quad([-X,Y0,-D],[X,Y0,-D],[X,Y1,-D],[-X,Y1,-D],[.62,.62,1.25,1.25]);m.col(hex('2a7f9c'),.5);m.quad([-X,Y0,0],[-X,Y0,-D],[-X,Y1,-D],[-X,Y1,0],[.5,.62,1.2,.9]);m.quad([X,Y0,-D],[X,Y0,0],[X,Y1,0],[X,Y1,-D],[.62,.5,.9,1.2]);m.col(hex('d9c596'),.42).quad([-X,Y0+.05,0],[X,Y0+.05,0],[X,Y0+.10,-D],[-X,Y0+.10,-D],[.8,.8,.95,.95]);
   // The furniture has stayed: an armchair, a standard lamp that is still on, a picture that has slipped.
   m.mat(PAINT,0,60,1).col(P.coral,.22);m.box(-.72,Y0+.06,-.58,.52,.24,.44);m.box(-.72,Y0+.28,-.76,.52,.34,.12);for(const e of [-1,1])m.box(-.72+e*.27,Y0+.10,-.56,.10,.32,.42);m.mat(PAINT).col(P.wood).strut([.86,Y0+.08,-.66],[.86,Y0+.95,-.66],.016);m.mat(SHINE,10,0,1).col(hex('ffe2a0'),1).lathe(.86,Y0+.92,-.66,[[.17,0],[.09,.22]],12);m.at(.10,Y1-.62,-D+.03,0,1,0,.16);m.mat(PAINT).col(P.wood).box(0,0,0,.44,.34,.02);m.col(hex('9fd0d8'),.4).box(0,.04,.012,.36,.26,.01);m.end();
   m.mat(LEAF,0,0,1);for(let k=0;k<9;k++){const x=-1.3+k*.32+.08*sin(k*5),h=.35+.55*((k*3)%4)/3;let p=[x,Y0+.06,-.30-.45*((k*7)%5)/5];for(let q=1;q<=5;q++){const n=[x+.07*sin(q*1.4+k),Y0+.06+h*q/5,p[2]];m.col(k%3?hex('5fae7f'):hex('9fc46a'),.25);both(m,[[p[0]-.035,p[1],p[2]],[p[0]+.035,p[1],p[2]],[n[0]+.03*(1-q/6),n[1],n[2]],[n[0]-.03*(1-q/6),n[1],n[2]]]);p=n;}}});
  {const v=(x,y)=>S.to(x,y,.02);sheer.col(hex('bfe9ee'),.07).quad(v(-X,Y0),v(X,Y0),v(X,Y1),v(-X,Y1));sheer.col(hex('ffffff'),.10);sheer.quad(v(-1.1,Y0),v(-.8,Y0),v(.0,Y1),v(-.3,Y1));sheer.quad(v(-.6,Y0),v(-.52,Y0),v(.28,Y1),v(.20,Y1));}
  const fish=(c,c2,tall)=>made(m=>{m.mat(PANEL,0,70,1).col(c,.30).ball(0,0,0,.035,.062*tall,.12,8,6);m.col(c2,.30);for(const z of [.03,-.04])m.ball(0,0,z,.0365,.058*tall,.014,8,5);m.mat(LEAF,0,0,1).col(c2,.30);both(m,[[0,0,-.10],[0,.07*tall,-.20],[0,.0,-.165],[0,-.07*tall,-.20]]);both(m,[[0,.05*tall,.03],[0,.105*tall,-.05],[0,.04*tall,-.08]]);m.mat(PAINT).col(P.ink);for(const e of [-1,1])m.ball(e*.028,.014,.075,.012,.012,.010,5,4);},512);
  const shoal=[...Array(14)].map((_,k)=>({k,x:sin(k*2.4)*1.05,y:Y0+.35+1.05*((k*5)%14)/14,z:-.22-.5*((k*3)%7)/7,v:.25+.13*(k%3)}));
  // At home they swim their rounds; for a visitor they come to the glass, all of them, and look.
  const swim=(f,t)=>{const a=t*f.v+f.k*1.7,u=who.reduced?0:softly(w.a),X0=1.08*sin(a),d=cos(a)>0?1:-1,gx=-.55+1.1*((f.k*4)%14)/13,gy=1.45+.62*((f.k*9)%14)/13;return [mix(X0,gx+.04*sin(t*.9+f.k),u),mix(f.y+.05*sin(t*.8+f.k),gy+.03*sin(t*1.3+f.k),u),mix(f.z,-.12-.05*(f.k%2),u),mix(d*PI/2*clamp(abs(cos(a))*3),S.toward(gx,0),u)];};
  [[hex('ff9a4a'),hex('fff3dc'),1.0],[hex('ffd84f'),hex('5a78c8'),1.35],[hex('ef7fa0'),hex('ffe0ea'),1.1]].forEach((c,o)=>S.act(fish(...c),2,(t,put)=>{for(const f of shoal){if(f.k%3!==o)continue;const [x,y,z,a]=swim(f,t);put(x,y,z,a+.18*sin(t*6*f.v*3+f.k)*(who.reduced?0:1),0,0,1.05);}}));
  S.ember(3,(t,put)=>{put(.86,Y0+1.02,-.4,6+4*w.a,WARM,.5+.3*w.a);for(let k=0;k<7;k++){const f=(t*.22+k/7)%1;put(.35+.05*sin(t*2+k*2),Y0+.12+f*1.45,-.5,1.6+1.2*f,hex('d8fbff'),.55*sin(f*PI));}put(0,1.9,.3,20,hex('63cfe0'),.10+.10*w.a);});
 }
 {// A lift that nobody has called. It comes down from the top, rings, and opens; there is a piece of the sea in it.
  const S=at('lift',3.42,0,G),w=S.answer({near:8.5,wait:.7,up:5.4,down:1.8,light:true}),X=.80,H=2.42,OPEN=.78,floors=8;
  S.stand(m=>{m.mat(PAINT,40,50,1).col(tone(P.pale,.95));for(const e of [-1,1])m.box(e*(X+.23),-.2,-.42,.42,H+1.0,.94,.9);m.box(0,H,-.42,2*X+.06,.78,.94);m.mat(PANEL,0,60,1).col(hex('c9a25e'));for(const e of [-1,1])m.box(e*(X+.02),0,.06,.06,H,.05);m.box(0,H-.02,.06,2*X+.1,.07,.05);m.mat(PAINT).col(P.ink).box(0,H+.24,.06,1.62,.30,.03);m.mat(PAINT,20,20,1).col(P.concrete).box(0,-.2,.30,2.3,.25,.9);m.mat(PANEL,0,40,1).col(P.steel).box(X+.27,1.05,.06,.14,.24,.02);
   // Inside, up to the sky: water, a strip of sand, one palm.
   m.mat(SHINE,16,0,2);m.col(hex('bfe9f2'),1).quad([-X,.95,-.92],[X,.95,-.92],[X,H,-.92],[-X,H,-.92],[1,1,.80,.80]);m.col(hex('3fb0c4'),.95).quad([-X,.42,-.90],[X,.42,-.90],[X,.96,-.90],[-X,.96,-.90],[1.1,1.1,.86,.86]);for(const e of [-1,1]){m.col(hex('9fdbe6'),.9);e<0?m.quad([-X,0,0],[-X,0,-.92],[-X,H,-.92],[-X,H,0]):m.quad([X,0,-.92],[X,0,0],[X,H,0],[X,H,-.92]);}m.mat(PAINT,0,0,1).col(hex('f3dfb0'),.45).quad([-X,.02,.0],[X,.02,.0],[X,.45,-.90],[-X,.45,-.90],[1,1,.92,.92]);
   m.mat(PAINT,0,0,1).col(P.wood,.3).path([[.50,.14,-.55],[.46,.62,-.60],[.36,1.10,-.60],[.24,1.50,-.58]],.040);m.mat(LEAF,0,0,1);for(let k=0;k<8;k++){const a=k/8*TAU+.3,q=f=>[.24+cos(a)*f*.52,1.52+.16*sin(f*PI*.8)-f*f*.26,-.55+sin(a)*f*.30],p=q(.05),r=q(.55),e=q(1),s=.07;m.col(k%2?hex('5f9a55'):hex('82b45f'),.35);both(m,[p,[r[0]-sin(a)*s,r[1],r[2]+cos(a)*s],e,[r[0]+sin(a)*s,r[1],r[2]-cos(a)*s]]);}m.mat(PAINT).col(hex('8a5a3a'),.3);for(const [a,b] of [[.22,1.46],[.29,1.45]])m.ball(a,b,-.52,.04,.045,.04,7,5);m.col(hex('f6c9b0'),.35).ball(-.42,.15,-.42,.07,.045,.06,8,5);});
  const leaf=made(m=>{m.mat(PANEL,0,50,1).col(hex('b9a88a')).box(X/2,0,0,X,H-.02,.05,.92);m.mat(PAINT).col(hex('8a7a62'));for(const [x,h] of [[.18,1.9],[.74,1.9]])m.box(x,.25,.028,.014,h,.006);m.box(.46,.25,.028,.57,.014,.006);m.box(.46,2.14,.028,.57,.014,.006);m.torus(.46,1.2,.03,.20,.010,18,4,'z');});
  // Each leaf slides behind its own post and grows narrow there.
  const open=()=>who.reduced?1:softly(part(w.a,OPEN,1));move(leaf,S.x,S.y+1,S.z,3,95,(t,dr)=>{const u=open(),c=cos(S.yaw),d=sin(S.yaw);for(const e of [-1,1]){const k=max(.05,1-u);dr(S.to(e*X*(1-k),0,.015),[e*c*k,0,-e*d*k,0,1,0,d*e,0,c*e]);}});
  const at0=()=>who.reduced?floors-1:w.on||w.a>0?min(floors-1,floor(w.a/OPEN*floors)):-1;
  S.act(made(m=>m.mat(SHINE,0,0,1).col(hex('ffcf7a'),1).ball(0,0,0,.055,.055,.02,8,5),128),2,(t,put)=>{const k=at0();if(k>=0)put(-.66+1.32*k/(floors-1),H+.39,.085);});S.stand(m=>{m.mat(PAINT).col(hex('6a5a48'));for(let k=0;k<floors;k++)m.ball(-.66+1.32*k/(floors-1),H+.39,.076,.045,.045,.012,7,4);});
  let last=-1,rung=false;answers.each(()=>{const k=w.on&&w.go?at0():-1;if(k!==last&&k>=0&&k<floors-1)answers.say(['click',0,.012],S);last=k;const now=w.on&&w.a>OPEN;if(now&&!rung){answers.say(['bell',9,.08],S);answers.say(['splash',-5,.035],S);}rung=now;});
  S.act(made(m=>{m.mat(PAINT).col(hex('ffffff'),.5);for(const e of [-1,1])both(m,[[0,0,.02],[e*.10,.035,.0],[e*.20,.0,-.03],[e*.09,.012,-.02]]);m.ball(0,0,.0,.02,.018,.05,6,4);},128),2,(t,put)=>{if(open()>.05)for(let k=0;k<2;k++)put(-.30+.42*sin(t*.35+k*2.6),1.78+.16*sin(t*.6+k*3)+.12*k,-.62+.1*k,.5*cos(t*.35+k),0,.12*sin(t*1.5+k));});
  S.act(made(m=>{m.mat(SHINE,60,0,2).col(hex('f4fffb'),.9);for(let k=0;k<7;k++){const a=-X+2*X*k/7;m.quad([a,0,0],[a+.26,0,0],[a+.23,.025,-.02],[a+.03,.025,-.02]);}},128),2,(t,put)=>{if(open()>.05){const u=.5+.5*sin(t*1.1);put(0,.10+.13*u,-.18-.36*u);}});
  S.ember(3,(t,put)=>{const k=at0();if(k>=0)put(-.66+1.32*k/(floors-1),H+.39,.16,5,GOLD,.8);const u=open();if(u>0){put(0,1.3,.1,17*u,hex('c8f6ff'),.28*u);put(0,.2,.7,12*u,hex('fff0c0'),.18*u);}});
 }
 {// Somebody over there puts the lights on, one window after another, and it is a greeting.
  const S=at('greeting',72.0,0,G),w=S.answer({x:80*C,z:54*C,near:9,wait:.7,up:1.2,down:2.5,light:true,tune:[0,4,7,12,null,7,9,4,null,5,9,12,16,null,12,7,4,0,null,null],beat:.8,with:'glass',level:.03,again:1}),cards=[
   ['.xx..xx.','xxxxxxxx','xxxxxxxx','xxxxxxxx','.xxxxxx.','..xxxx..','...xx...','........'],['..xxxx..','.x....x.','x.x..x.x','x......x','x.x..x.x','x..xx..x','.x....x.','..xxxx..'],['........','.xxxx..x','xxxxxxxx','x.xxxxx.','xxxxxxxx','.xxxx..x','........','........'],['...x....','...xx...','...xxx..','...xxxx.','...x....','xxxxxxxx','.xxxxxx.','..xxxx..']];
  const lit=(card,c,r,s)=>card[r][c]==='x'&&s>((c*3+r*5)%13)*.07;
  S.act(made(m=>{m.mat(SHINE,20,0,1).col(hex('ffd58a'),1).quad([-.62,-.80,0],[.62,-.80,0],[.62,.80,0],[-.62,.80,0]);},64),16,(t,put)=>{if(w.a<=0)return;const s=who.reduced?2:w.since%4,k=who.reduced?0:floor(w.since/4)%cards.length,card=cards[k],out=who.reduced?0:s>3.4?(s-3.4)/.6:0;for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(lit(card,c,r,s)&&!(out&&((c*7+r*3)%13)/13<out)&&(w.on||w.a>((c*5+r*3)%13)/13))put((c-3.5)*1.55,27.5-r*2.05,0);},400);
  S.ember(16,(t,put)=>{if(w.a>0)for(let k=0;k<4;k++)put(-3+k%2*6,24-floor(k/2)*7,1.5,26,WARM,.16*w.a);},400);
 }

 // ==== The square of the climbing tower ====
 {// According to the brochure it would fly from next year. It still tries, whenever there is somebody to show it to.
  const S=at('flyer',6.6),w=S.answer({near:12,wait:.8,up:3.4,down:2.2,voice:['shimmer',-12,.04],bye:['breath',-4,.05]}),l=S.answer({near:14,light:true,up:.8}),yaw=.62;
  S.stand(m=>{m.mat(PAINT,40,170,1).col(tone(P.concrete,.9)).lathe(0,-.16,0,[[2.7,0],[2.7,.20],[2.5,.24],[0,.24]],20);m.mat(PAINT,0,40,2).col(P.mustard);for(let k=0;k<20;k++)if(k%2){const a=k/20*TAU,b=(k+.8)/20*TAU,p=(q,r)=>[cos(q)*r,.095,sin(q)*r];m.quad(p(b,2.15),p(a,2.15),p(a,2.35),p(b,2.35));}
   m.mat(PAINT,60,0,1).col(P.steel).strut([-1.2,-.1,1.75],[-1.2,1.2,1.75],.045);m.mat(PAINT,20,10,1).col(P.cream).box(-1.2,.72,1.78,.86,.46,.05);m.mat(LEAF,0,0,1);for(let k=0;k<5;k++){const a=k*1.4;m.leaves(rnd,cos(a)*2.5,.12,sin(a)*2.4,.4,.16,.4,10,.15,k%2?L.cherry:L.tree);}});
  sign('来年、空へ',...S.to(-1.2,.95,1.82),.80,.34,S.yaw,'board');
  const lift=t=>{const u=w.a<.18?0:softly((w.a-.18)/.82);return [.10+1.25*u+.07*sin(t*1.5)*u,w.a>0&&w.a<.3&&w.on?.018*sin(t*43):0,u];},body=made(m=>{finned(m,P.turquoise,P.cream);dome(m);},4096);
  S.act(body,5,(t,put)=>{const [y,x,u]=lift(t);put(x,y,0,yaw+.12*sin(t*.45)*u,-.05*u+.02*sin(t*1.1)*u,.05*sin(t*.8)*u);});
  // It lets go of everything that has settled on it.
  S.act(made(m=>{m.mat(LEAF,0,0,1);m.leaves(rnd,0,1.02,.95,.5,.10,.6,22,.12,L.cherry);m.leaves(rnd,-.1,.98,-1.4,.55,.10,.4,18,.12,L.tree);},512),5,(t,put)=>{const [y,x,u]=lift(t);if(u<=0)put(x,y,0,yaw);});
  S.act(made(m=>{m.mat(LEAF,0,0,1).col(P.blossom);both(m,[[-.07,0,0],[0,.03,.09],[.07,0,0],[0,-.03,-.09]]);},64),5,(t,put)=>{const u=lift(t)[2];if(u<=0||!w.on)return;const s=max(0,w.since-.7);for(let k=0;k<18;k++){const q=s-k*.10;if(q<=0||q>3.4)continue;const a=k*2.4,r=.5+q*.75;put(cos(a)*r,max(.12,1.35+.35*q-.42*q*q+.15*sin(q*4+k)),sin(a)*r*1.2,q*2+k,q*1.7,0,1.1*(1-q/3.6));}});
  const ring=made(m=>m.mat(SHINE,40,0,1).col(hex('9ff0ff'),.95).torus(0,0,0,1,.022,34,4));
  S.act(ring,4,(t,put)=>{const u=lift(t)[2];if(w.a<=0)return;for(let k=0;k<3;k++){const f=who.reduced?k/3+.2:(t*.9+k/3)%1;put(0,mix(.12+1.25*u,.12,f),0,0,0,0,(.55+.95*f)*min(1,w.a*5),.5);}});
  S.ember(4,(t,put)=>{const [y,x,u]=lift(t),c=cos(yaw),d=sin(yaw);for(const e of [-1,1])put(x+e*.58*c+2.3*d,y+.64,-e*.58*d+2.3*c,7+7*l.a,hex('fff0c0'),.22+.55*l.a);if(w.a>0)for(let k=0;k<3;k++)put((k-1)*.8*d,.35+.5*u,(k-1)*.8*c,15,hex('8fe6ff'),.34*w.a);});
 }
 {// A star projector, left out in the open. It shows its stars beside the real ones, and draws the lines that they lack.
  const S=at('stars',5.0),w=S.answer({near:10,wait:.8,up:4,down:3,light:true,tune:[0,7,12,16,null,14,9,5,12,null,11,7,2,-1,null,null],beat:.62,with:'glass',level:.034,again:1.5}),n=78;
  S.stand(m=>{m.mat(PAINT,40,130,1).col(P.concrete).lathe(0,-.2,0,[[1.45,0],[1.45,.34],[1.25,.40],[.55,.46],[.42,.8],[0,.8]],20);m.mat(PAINT,30,10,1).col(P.ink);for(const e of [-1,1])m.path([[e*.40,.55,0],[e*.82,1.0,0],[e*.86,1.75,0]],.055);m.mat(PANEL,0,40,1).col(P.steel);for(const e of [-1,1])m.ball(e*.86,1.78,0,.10,.10,.10,8,6);m.mat(LEAF,0,0,1);for(let k=0;k<7;k++){const a=k*.9;m.leaves(rnd,cos(a)*1.35,.16,sin(a)*1.35,.30,.16,.30,9,.13,L.tree);}
   m.mat(PAINT,30,20,1);for(const [x,z,a] of [[-2.0,1.3,.5],[2.0,1.2,-.5]]){m.at(x,0,z,a);m.col(P.plum).box(0,.38,0,.52,.10,.50);m.at(0,.46,-.26,0,1,-.45).box(0,0,0,.52,.62,.09).end();m.col(P.ink).box(0,-.05,0,.10,.45,.10);m.end();}});
  const machine=made(m=>{m.mat(PAINT,20,10,1).col(P.ink);for(const e of [-1,1]){m.ball(0,e*.62,0,.40,.40,.40,16,10);for(let k=0;k<26;k++){const a=k*2.4,v=(k/25*2-1)*.92,r=sqrt(1-v*v)*.402;m.mat(SHINE,60,0,k*9).col(k%5?hex('fff2c4'):hex('a8dcff'),1).ball(cos(a)*r,e*.62+v*.402,sin(a)*r,.030,.030,.030,5,3);}m.mat(PAINT,20,10,1).col(P.ink);}m.mat(PANEL,0,60,1).col(P.steel).lathe(0,-.30,0,[[.17,0],[.20,.08],[.13,.18],[.13,.42],[.20,.52],[.17,.60]],14);m.torus(0,.62,0,.415,.022,24,4);m.torus(0,-.62,0,.415,.022,24,4);m.strut([-.86,0,0],[.86,0,0],.045);},4096);
  S.act(machine,3,(t,put)=>put(0,1.78,0,0,.45+.06*sin(t*.2)+t*.10*(who.reduced?0:1),0));
  const stars=[];for(let k=0;k<n;k++){const v=.10+.88*((k*37)%n)/n,a=k*2.39996;stars.push([cos(a)*sqrt(1-v*v),v,sin(a)*sqrt(1-v*v),.6+.8*((k*13)%7)/7,k%6?0:1]);}
  const R=7.4,turned=t=>who.reduced?0:t*.045,sky=(x,y,z,t,q)=>{const a=turned(t),r=R*q;return [(x*cos(a)+z*sin(a))*r,1.8+y*r*.95,(-x*sin(a)+z*cos(a))*r];};
  for(const o of [0,1])S.act(made(m=>m.mat(SHINE,110,0,7).col(o?hex('a8dcff'):hex('fff2c4'),1).ball(0,0,0,.062,.062,.062,6,4),128),9,(t,put)=>{if(w.a<=0||who.reduced&&!calm(w))return;for(let k=0;k<n;k++){const [x,y,z,s,c]=stars[k];if(c!==o)continue;const q=who.reduced?1:part(w.a,k/n*.5,k/n*.5+.5);if(q>0)put(...sky(x,y,z,t,.08+.92*q),0,0,0,s*min(1,q*2)*(who.reduced?calm(w):1));}},95,true);
  // Three figures that are on no other map: a whale, an umbrella, a ferris wheel.
  const figures=[[[-.62,.02],[-.34,.20],[.02,.24],[.34,.10],[.58,.22],[.70,.42],null,[.58,.22],[.82,.18],null,[-.62,.02],[-.40,-.10],[.04,-.10],[.34,.10]],[[-.55,.0],[-.38,.30],[0,.44],[.38,.30],[.55,.0],[-.55,.0],null,[0,.44],[0,-.46],[.10,-.56],[.20,-.46]],[[0,.52],[.45,.26],[.45,-.26],[0,-.52],[-.45,-.26],[-.45,.26],[0,.52],null,[-.36,-.80],[0,0],[.36,-.80],null,[-.45,.26],[.45,-.26],null,[.45,.26],[-.45,-.26]]];
  figures.forEach((line,k)=>S.act(made(m=>{let p=null;for(const q of line){if(q&&p)m.mat(SHINE,20,0,1).col(hex('9fc6ff'),.8).strut([p[0],p[1],0],[q[0],q[1],0],.012);if(q)m.mat(SHINE,60,0,3).col(hex('fff7dc'),1).ball(q[0],q[1],0,.040,.040,.040,6,4);p=q;}},1024),9,(t,put)=>{const u=who.reduced?calm(w):part(w.a,.8+.05*k,.9+.05*k);if(u<=0)return;const [x,y,z]=[[-1.9,4.5,-5.6],[1.0,6.4,-6.2],[2.1,3.9,-6.6]][k];put(x,y,z,-.10*(k-1),.1,.05*sin((who.reduced?0:t)*.3+k),1.7*u);}));
  S.ember(9,(t,put)=>{put(0,1.8,.2,12+6*w.a,hex('fff0c0'),.18+.26*w.a);if(w.a>0)for(let k=0;k<n;k+=6){const [x,y,z]=stars[k];put(...sky(x,y,z,t,w.a),4.5,SKY,.32*w.a);}});
 }

 // ==== The inverted hall ====
 {// The band of the closing ceremony. The closing speech has not been given, so they may not stop.
  const S=at('band',5.7),w=S.answer({near:15,up:1.2,down:1.6}),who4=[[-1.62,-.2,1.06,'drum',P.red],[-.56,.30,1.0,'xylo',P.mustard],[.56,.20,1.04,'horn',P.turquoise],[1.60,-.25,1.02,'bells',P.pink]],BEAT=.235;
  // One bar of eight and its answer: the drum keeps time, the others take turns with the tune.
  const tune=[0,4,7,4,9,7,4,2,0,4,7,12,11,7,9,7,5,9,12,9,14,12,9,7,4,7,11,7,9,7,4,2],base=[0,null,-5,null,0,null,-5,null];let step=-1,clock=0;const hits=[9,9,9,9];
  answers.each(dt=>{for(let k=0;k<4;k++)hits[k]+=dt;if(!w.go){step=-1;clock=0;return;}clock+=dt;const s=floor(clock/BEAT);if(s===step)return;step=s;const b=s%64,bar=b>>3,say=(k,v,note,level)=>{hits[k]=0;const [x,,z]=S.to(who4[k][0],0,who4[k][1]);answers.say([v,note,level],{x,z});};
   if(b%4===0)say(0,'drum',b%8?5:0,.055);if(b%4===2)say(0,'step',6,.045);const n=tune[b%32];if(bar%4<2)say(1,'wood',n+12,.06);else if(b%2===0)say(2,'horn',n+5,.020);if(b%8===7||b%16===3)say(3,'bell',tune[(b+1)%32]-5,.022);if(base[b%8]!==null&&bar%2)say(2,'horn',base[b%8]-7,.012);});
  const face=(m,c)=>{m.mat(PAINT,40,10,1).col(c,.22).lathe(0,.30,0,[[.20,0],[.26,.08],[.26,.42],[.18,.52],[0,.55]],14);m.col(P.steel).lathe(0,.84,0,[[.07,0],[.07,.10]],8);m.mat(PAINT).col(P.cream).box(0,.44,.262,.22,.10,.012);for(const s of [-1,1]){m.mat(PAINT,30,0,1).col(P.steel).strut([s*.12,.30,0],[s*.12,.05,0],.035);m.box(s*.12,-.02,.04,.14,.07,.22);}m.mat(SHINE,60,0,2).col(WARM,1).box(0,.62,.262,.14,.07,.012);};
  who4.forEach(([x,z,s,kind,c],k)=>{const bob=t=>who.reduced?0:w.a*.055*abs(sin(clock/BEAT/4*PI+k*.4)),turn=t=>-x*.13+.10*w.a*(who.reduced?0:sin(clock/BEAT/8*PI+k));
   S.act(made(m=>face(m,c)),3,(t,put)=>put(x,S.floor(x,z)+bob(t),z,turn(t),0,0,s));
   S.act(made(m=>{m.mat(PAINT,20,0,3).col(P.cream,.24).ball(0,.10,0,.22,.18,.20,12,8);m.mat(SHINE,30,0,k*40).col(COOL,1);for(const e of [-1,1])m.ball(e*.08,.12,.182,.040,.045,.022,7,5);m.mat(PAINT,30,0,1).col(P.red).strut([0,.27,0],[0,.42,0],.010);m.ball(0,.43,0,.030,.030,.030,6,4);m.mat(PAINT,10,0,1).col(P.ink).lathe(0,.235,0,[[.17,0],[.15,.05],[0,.06]],12);m.mat(PANEL,0,60,1).col(hex('d8b264')).torus(0,.25,0,.165,.012,16,4);}),3,(t,put)=>put(x,S.floor(x,z)+bob(t)+.92*s,z,turn(t),.10*w.a*(who.reduced?0:sin(clock/BEAT/2*PI+k)),.10*(who.reduced?0:sin(clock/BEAT/4*PI+k))*w.a,s));
   const arm=made(m=>{m.mat(PAINT,30,0,1).col(P.steel).strut([0,0,0],[0,-.02,.20],.026);m.ball(0,-.02,.21,.040,.040,.040,6,4);if(kind==='drum'||kind==='xylo'){m.mat(PAINT).col(P.wood).strut([0,-.02,.18],[0,.02,.46],.011);m.col(P.cream).ball(0,.02,.47,.030,.030,.030,6,4);}if(kind==='bells'){m.mat(PANEL,0,60,1).col(hex('d8b264')).lathe(0,-.16,.24,[[.075,0],[.05,.05],[.035,.12],[0,.14]],9);}},512);
   S.act(arm,3,(t,put)=>{const h=hits[k],f=who.reduced?0:max(0,1-h/.16),a=turn(t);for(const e of [-1,1]){const mine=kind==='horn'?-.75-.35*w.a:kind==='bells'?-.7*w.a+((step+e+9)%2?.5:-.35)*f-.15:.10-(((step+(e>0?1:0))%2)?.55:.10)*w.a*(1-f);put(x+e*.27*s*cos(a),S.floor(x,z)+bob(t)+.74*s,z-e*.27*s*sin(a)+.02,a-e*(kind==='horn'?.75:.25),mine,0,s);}});
   if(kind==='horn')S.act(made(m=>{m.mat(PANEL,0,60,1).col(hex('d8b264')).at(0,0,0,0,1,PI/2).lathe(0,0,0,[[.022,0],[.022,.34],[.05,.44],[.15,.56],[.13,.55],[.04,.43]],12).end();m.torus(0,-.06,.18,.055,.014,12,4,'x');}),3,(t,put)=>{const h=hits[2],a=turn(t);put(x+.24*sin(a),S.floor(x,z)+bob(t)+(.95-.18*(1-w.a))*s,z+.24*cos(a),a,-.25*w.a+.35*(1-w.a)-.12*max(0,1-h/.2)*w.a,0,1.05);});});
  S.stand(m=>{const y0=S.floor(-1.62,.35);m.mat(PAINT,20,0,1).col(P.cream,.16).lathe(-1.62,y0+.12,.36,[[.27,0],[.27,.36]],16);m.col(P.red,.2);for(const h of [.10,.46])m.torus(-1.62,y0+h+.02,.36,.275,.022,18,4);m.mat(PAINT).col(hex('f6efdc'),.2);disc(m,-1.62,y0+.485,.36,.265,.265,16);const y1=S.floor(-.56,.85);m.mat(PAINT,20,10,1).col(P.wood);for(const e of [-1,1]){m.strut([-.56+e*.42,y1,.95],[-.56+e*.36,y1+.56,.90],.02);m.strut([-.98,y1+.56,.83+e*.12],[-.14,y1+.56,.83+e*.07],.016);}[P.red,P.coral,P.mustard,P.leaf2,P.turquoise,hex('8fa8d8'),P.plum].forEach((c,k)=>m.mat(PAINT,10,0,1).col(c,.3).box(-.94+k*.127,y1+.58,.83,.095,.022,.40-.025*k));
   m.mat(PAINT,30,40,1).col(P.wood).box(0,-.10,-.3,5.4,.16,2.9);m.mat(PAINT,0,0,1);for(let k=0;k<18;k++){const x=-2.7+5.4*k/17,y=2.75+.30*(x/2.7)**2;m.col([P.red,P.cream,P.turquoise,P.mustard][k%4]);both(m,[[x-.12,y,-1.5],[x+.12,y,-1.5],[x,y-.27,-1.48]]);}for(const e of [-1,1])m.col(P.teal).strut([e*2.75,-.1,-1.5],[e*2.75,3.1,-1.5],.045);});
  S.ember(4,(t,put)=>{for(let k=0;k<4;k++){put(-1.9+k*1.27,2.75,-1.1,6,[ROSE,GOLD,SKY,GOLD][k],.25+.4*w.a);put(who4[k][0],1.0,.2,13,[ROSE,GOLD,SKY,PINK][k],.05+.13*w.a);}});
 }
 {// Umbrellas that have learnt to swim: they close, and rise; they open, and drift.
  const S=at('jelly',9.5),w=S.answer({near:12,wait:1,up:5,down:4,light:true,tune:[-1,4,7,11,14,11,7,2],beat:1.1,again:2,with:'glass',level:.03}),sorts=[[hex('9fd8e6'),hex('dff4f2')],[hex('f3b6cc'),hex('fbe6ea')],[hex('c3b2ea'),hex('ece4f8')]],n=11;
  const swim=(k,t)=>{const T=6.2+.7*(k%3),q=((t/T+k*.37)%1+1)%1,push=q<.22?softly(q/.22):1-softly((q-.22)/.78),u=who.reduced?1:softly(w.a),a=k*2.39996,r=2.6+3.6*((k*4)%n)/n,x=cos(a)*r*mix(1.5,.92,u)+.5*sin(t*.23+k),z=sin(a)*r*mix(1.6,.8,u)-mix(9,0,u)+.4*cos(t*.19+k*2),y=mix(8.4,3.4,u)+.62*((k*5)%n)+1.15*(q<.22?softly(q/.22):1-softly((q-.22)/.78))-.5;return [x,max(2.5,y),z,push,.16*sin(t*.4+k*1.3)];};
  sorts.forEach((c,o)=>{const m=umbrella(...c,.62);S.act(m,16,(t,put)=>{for(let k=o;k<n;k+=3){const [x,y,z,push,tip]=swim(k,t),s=1.25+.3*(k%4)/3;put(x,y,z,k+t*.1,tip,tip*.7,s*(1-.46*push),s*(1+.50*push));}},160,true);});
  // Long ribbons trail behind each of them.
  const ribbon=made(m=>{for(let k=0;k<5;k++){const a=k/5*TAU;let p=[cos(a)*.46,-.34,sin(a)*.46];for(let q=1;q<=9;q++){const e=[cos(a)*(.46-.035*q)+.075*sin(q*.75+k*2),-.34-(.17+.03*(k%3))*q,sin(a)*(.46-.035*q)+.075*cos(q*.8+k)];m.mat(PAINT,0,0,k).col([hex('f2a9cd'),hex('8fd4ea'),hex('d9b8f2')][k%3],.5).strut(p,e,.013*(1.15-q/10));p=e;}}});
  S.act(ribbon,16,(t,put)=>{for(let k=0;k<n;k++){const [x,y,z,push,tip]=swim(k,t),s=1.25+.3*(k%4)/3;put(x,y,z,k*.7+t*.05,tip*1.3,tip,s*(1-.35*push),s*(.85+.35*push));}},160,true);
  S.ember(16,(t,put)=>{for(let k=0;k<n;k++){const [x,y,z,push]=swim(k,t);put(x,y-.35,z,8+6*push,[SKY,PINK,hex('d8c8ff')][k%3],(.16+.26*push)*(.4+.6*w.a));}},160);
 }
 {// A machine fishing through a manhole. It is not after anything large.
  const S=at('angler',5.0),hx=-.62,hz=.55,w=S.answer({near:12,wait:1.6,up:.7,down:.8}),l=S.answer({near:14,light:true}),TIP=[hx,2.55,hz],CYCLE=8.6;
  let clock=0;answers.each(dt=>{if(S.away()>40)return;const before=clock;if(!w.go&&(clock===0||clock>CYCLE-.1)){clock=0;return;}clock+=dt;const [a,b]=[before,clock];for(const [at,v] of [[1.2,['drop',2,.05]],[1.9,['splash',7,.03]],[2.2,['shimmer',0,.035]],[5.6,['pluck',12,.03]]])if(a<at&&b>=at)answers.say(v,S);if(clock>=CYCLE)clock=w.go?.001:0;});
  S.stand(m=>{m.mat(PAINT,60,50,1).col(P.ink).torus(hx,.03,hz,.52,.055,24,5);m.mat(SHINE,30,0,2).col(hex('3f66c8'),.75);disc(m,hx,.045,hz,.49,.49,20);m.mat(PAINT,90,20,1).col(P.rust);m.at(hx-.95,.12,hz+.35,0,1,.14,.2).lathe(0,-.04,0,[[.50,0],[.50,.07],[0,.07]],20).end();m.mat(PAINT,20,10,1).col(P.wood).box(.98,-.05,.05,.62,.44,.58);
   m.mat(PAINT,60,10,1).col(P.mustard).lathe(1.62,0,.62,[[.20,0],[.23,.36],[.21,.36],[.18,.05]],12);m.mat(SHINE,60,0,2).col(hex('ffe9a0'),.9);disc(m,1.62,.30,.62,.19,.19,10);
   // It sits, with its feet on the rim.
   const c=P.coral;m.at(.92,.38,.05,-1.05);m.mat(PAINT,70,30,1).col(c).lathe(0,0,0,[[.26,0],[.32,.1],[.32,.60],[.22,.72],[0,.76]],14);m.mat(PAINT).col(P.cream).box(0,.20,.33,.28,.14,.02);m.mat(SHINE,60,0,2).col(WARM,1).box(0,.46,.325,.2,.10,.02);m.mat(PAINT,30,0,1).col(P.steel);for(const s of [-1,1])m.path([[s*.15,.06,.22],[s*.17,.10,.58],[s*.17,-.28,.74]],.045);for(const s of [-1,1])m.box(s*.17,-.36,.80,.16,.08,.28);m.end();
   m.mat(PAINT,30,0,1).col(P.steel);m.path([[.66,.98,.22],[.44,.86,.42],[.30,1.02,.44]],.035);m.mat(PAINT).col(P.wood).path([[.52,.78,.40],[.30,1.05,.44],[-.02,1.72,.49],[-.34,2.26,.53],TIP],.022);m.col(P.red).ball(.30,1.03,.44,.045,.045,.045,6,4);});
  const deep=()=>{const s=clock;if(s<1.2)return [2.6,0];if(s<1.9)return [2.6+.16*sin((s-1.2)*26),0];if(s<3.2)return [mix(2.6,.95,softly((s-1.9)/1.3)),1];if(s<5.4)return [.95+.04*sin(s*4),1];if(s<7)return [.95,2];return [mix(.95,2.6,softly((s-7)/1.5)),0];};
  S.act(made(m=>m.mat(PAINT).col(hex('f7f3e6')).strut([0,-1,0],[0,0,0],.006),64),3,(t,put)=>put(...TIP,0,0,0,1,deep()[0]));
  const star=made(m=>{m.mat(SHINE,40,0,2).col(hex('ffeaa0'),1);const p=[];for(let e=0;e<10;e++){const r=e%2?.10:.23,a=e/10*TAU+PI/2;p.push([cos(a)*r,sin(a)*r]);}for(let e=0;e<10;e++){const a=p[e],b=p[(e+1)%10];m.tri([a[0],a[1],0],[b[0],b[1],0],[0,0,.08]);m.tri([b[0],b[1],0],[a[0],a[1],0],[0,0,-.08]);}},256);kit.star=star;
  const catchAt=()=>{const [d,k]=deep(),s=clock;return k===1?[TIP[0],TIP[1]-d-.24,TIP[2],1]:k===2?[TIP[0]+.6*sin((s-5.4)*1.6),TIP[1]-d-.24+5.2*(s-5.4)**1.7*.8,TIP[2]-1.2*(s-5.4),max(0,1-(s-5.4)/2.1)]:null;};
  S.act(star,5,(t,put)=>{const c=catchAt();if(c&&c[1]>.05)put(c[0],c[1],c[2],.7*sin(t*2.1),0,.2*sin(t*3),.4+.6*c[3]);for(let k=0;k<5;k++){const a=k*1.26+t*.22;put(hx+cos(a)*.28,.07,hz+sin(a)*.26,a,-PI/2,0,.24);}});
  S.act(made(m=>{m.mat(PANEL,0,1,3).col(P.cream).ball(0,.16,0,.27,.22,.25,14,10);m.mat(SHINE,40,0,9).col(COOL,1);for(const s of [-1,1])m.ball(s*.1,.18,.225,.055,.055,.03,8,5);m.mat(PAINT,20,0,1).col(P.straw).lathe(0,.29,0,[[.40,0],[.24,.05],[.19,.16],[0,.18]],16);m.col(P.red).lathe(0,.335,0,[[.225,0],[.205,.05]],16);}),3,(t,put)=>{const c=catchAt(),up=clock>1.9&&clock<7?1:0,a=c?atan2(c[0]-.92,c[2]-.05):atan2(hx-.92,hz-.05),b=c?-clamp((c[1]-1.25)*.5,-.35,.75):.32;put(.92,1.13,.05,mix(-1.05,a,.8),up?b:.30+.03*sin(t*.8),clock>5.4&&clock<7?.14*sin(t*5):0);});
  S.ember(5,(t,put)=>{put(hx,.25,hz,10+5*l.a,hex('9fc0ff'),.25+.25*l.a);const c=catchAt();if(c)put(c[0],c[1],c[2],9,GOLD,.75*c[3]);});
 }

 // ==== The slow wheel ====
 {// One light more than there ought to be. It gets off the wheel, comes over the water to look, and goes back up.
  const S=at('visitor',4.2),w=S.answer({near:9,wait:1.1,up:7.5,down:5.5,light:true}),wheel=[37*C,36.3,82.5*C];
  S.answer({near:9,wait:7.2,light:true,tune:[7,11,14,19,16,14,11,7,2,7],beat:.55,again:3,with:'glass',level:.04});
  const path=(q,t)=>{const u=softly(q),a=t*.8,x0=wheel[0]+3,y0=wheel[1]+24.6*cos(1.9),z0=wheel[2]+24.6*sin(1.9),[x1,y1,z1]=S.to(.75*sin(a),1.95+.28*sin(a*1.7),.15+.55*cos(a));return [mix(x0,x1,u),mix(y0,y1,u)+9*sin(u*PI)*(1-u),mix(z0,z1,u)+16*sin(u*PI)*(1-u)];};
  const body=made(m=>{m.mat(SHINE,20,0,1).col(hex('fff1c0'),1).ball(0,0,0,.085,.085,.085,10,7);m.col(hex('ffd27a'),.9).torus(0,0,0,.155,.010,20,4);},512);
  move(body,S.x-52,12,S.z-8,75,300,(t,dr)=>{if(who.reduced||w.a<=0)return;dr(answers.aside(path(w.a,t),.8),pose(t*1.3,.4*sin(t),.3,1));});
  answers.ember(S.x-52,S.z-8,75,(t,put)=>{if(who.reduced){put(...S.to(0,1.9,0),10,GOLD,.7*w.a);return;}for(let k=0;k<9;k++){const q=w.a-k*(w.a>=1?0:.0075),tt=t-(w.a>=1?k*.10:0);if(w.a<=0||q<=0)break;const [x,y,z]=answers.aside(path(q,tt),.8);put(x,y,z,mix(26,9,softly(q))*(1-k*.09),k%2?GOLD:hex('fff3c8'),.85*(1-k/9)**1.6);}},420);
  let there=false;answers.each(()=>{const n=w.on&&w.a>.02;if(n&&!there)answers.say(['shimmer',0,.03],S);there=n;});
  S.stand(m=>{m.mat(PAINT,30,40,1).col(P.wood);const y=S.floor(1.5,.2);m.box(1.6,y+.40,.2,1.3,.07,.42);for(const e of [-.5,.5])m.box(1.6+e,y-.1,.2,.09,.5,.38);m.mat(PAINT,20,0,1).col(P.teal).lathe(1.55,y+.47,.2,[[.07,0],[.08,.18],[.05,.20],[.05,.23],[0,.23]],10);m.col(P.cream).lathe(1.85,y+.47,.22,[[.035,0],[.045,.08],[.040,.08],[.03,.02]],9);});
 }
 {// The whale of the market, out for the night. By day it is bones; by night it is only the light that was between them.
  const S=at('bones',30.0,0,0),w=S.answer({x:35*C,z:84*C,y:G,near:9,wait:1,up:2,down:3,light:true,tune:[-9],beat:1.2,again:8.4,with:'horn',level:.03}),CYCLE=9.6,line=hex('a8ecff');
  const front=made(m=>{m.sprays=false;m.mat(SHINE,40,0,1).col(line,1);const top=u=>1.25*sin(min(1,u*1.25)*PI*.62)+.05,low=u=>-1.05*sin(min(1,u*1.18)*PI*.86)-.05,X=u=>5.2-9.0*u,p=(u,h)=>[X(u),h,0];for(const f of [top,low])for(let k=0;k<14;k++)m.strut(p(k/14,f(k/14)),p((k+1)/14,f((k+1)/14)),.055);for(let k=3;k<13;k++){const u=k/14;for(const e of [-1,1]){let q=p(u,top(u));for(let a=1;a<=5;a++){const v=a/5,n=[X(u)-.25*sin(v*PI),mix(top(u),low(u)*.72,v),e*1.05*sin(v*PI)*sin(min(1,u*1.3)*PI*.8+.2)];m.strut(q,n,.026);q=n;}}}m.strut([4.4,-.18,.1],[1.9,-.35,.55],.03);m.strut([4.4,-.18,-.1],[1.9,-.35,-.55],.03);m.col(hex('fff6d0'),1);for(const e of [-1,1])m.ball(2.35,.02,e*.72,.13,.13,.13,8,6);m.col(line,1);for(const e of [-1,1]){m.path([[1.2,-.6,e*.8],[.2,-1.3,e*2.0],[-.9,-1.55,e*2.5],[-.4,-1.0,e*1.5],[.2,-.6,e*.8]],.040);}for(let k=0;k<=14;k+=2)for(const f of [top,low])m.mat(SHINE,80,0,k*9).col(hex('f0fcff'),1).ball(...p(k/14,f(k/14)),.12,.12,.12,6,4);},8192),
   back=made(m=>{m.mat(SHINE,40,0,1).col(line,1);m.strut([0,.55,0],[-2.6,.12,0],.055);m.strut([0,-.45,0],[-2.6,-.08,0],.055);for(let k=1;k<6;k++)m.strut([-k*.44,.55-.075*k,0],[-k*.44,-.45+.065*k,0],.026);for(const e of [-1,1])m.path([[-2.6,0,0],[-3.3,.05,e*.9],[-4.0,.15,e*1.85],[-3.6,.05,e*.8],[-3.45,.02,0]],.050);for(const p of [[-2.6,0,0],[-4.0,.15,1.85],[-4.0,.15,-1.85],[-3.45,.02,0]])m.mat(SHINE,80,0,5).col(hex('f0fcff'),1).ball(...p,.13,.13,.13,6,4);},2048);
  // Up out of the water, over, and in again; from the right to the left and the next time from the left to the right.
  let at0=99;answers.each(()=>{at0=w.go?w.hit:99;});
  const leap=()=>{if(who.reduced)return w.a>0?[0,1.6,0,.0,1]:null;const s=at0;if(s>7.4)return null;const p=s/7.4;return [mix(-17,17,p),-4.4+9.6*sin(p*PI),-3*sin(p*PI),1.05*cos(p*PI)*.62,1];};
  S.act(front,30,(t,put)=>{const q=leap();if(q)put(q[0],q[1],q[2],0,0,q[3]);},420);
  S.act(back,30,(t,put)=>{const q=leap();if(!q)return;const a=q[3],b=a+(who.reduced?.2:.30*sin(t*2.6));put(q[0]-3.6*cos(a),q[1]-3.6*sin(a),q[2],0,0,b);},420);
  S.ember(30,(t,put)=>{const q=leap();if(!q)return;const a=q[3],on=(u,v)=>[q[0]+u*cos(a)-v*sin(a),q[1]+u*sin(a)+v*cos(a),q[2]];if(q[1]>-1.5)for(let k=0;k<6;k++)put(...on(4.6-k*1.6,.1),16,hex('6fc8ff'),.30);if(who.reduced)return;const s=at0;for(let k=0;k<14;k++){const u=s-2.6-k*.05;if(u>0&&u<1.7)put(...on(2.6+(k%5-2)*.22*u*2,1.3+3.4*u-1.7*u*u),7+5*u,hex('d8f8ff'),.6*(1-u/1.7));}for(const [x,s0] of [[-11.4,1.05],[11.4,6.1]])for(let k=0;k<14;k++){const u=s-s0-k*.02;if(u>0&&u<1.5)put(x+(k%7-3)*.75*u,.2+(3.2+(k%3))*u-3.6*u*u,-1+(k%4)*.5,9,hex('bfeeff'),.7*(1-u/1.5));}},420);
 }

 // ==== The cape and the beach ====
 {// It blows "here I am" into the mist, and after a while something out there blows "here I am" as well.
  const S=at('horn',4.6),w=S.answer({near:9,wait:1,up:1,down:1.5,light:true,tune:[0],beat:1.0,again:8.2,with:'horn',level:.11}),far=170;
  let said=true;answers.each(()=>{if(!w.on){said=true;return;}if(w.hit<.5)said=false;if(!said&&w.hit>3.7){said=true;answers.say(['horn',-7,.05],S);}});
  S.stand(m=>{m.mat(PAINT,40,120,1).col(P.concrete).box(0,-.3,.1,1.5,.75,1.3);m.mat(PAINT,50,20,1).col(P.teal).lathe(0,.42,.1,[[.34,0],[.30,.10],[.16,.22],[.13,.9],[.17,.98]],14);m.mat(PANEL,0,60,1).col(hex('c9a25e'));m.path([[0,1.40,.42],[0,1.42,.1],[0,1.62,-.18]],.075);
   const n=16,R=[[.09,-.10],[.13,-.42],[.21,-.74],[.36,-1.02],[.62,-1.24],[.98,-1.38]],p=(k,q,o=0)=>{const a=k/n*TAU,[r,z]=R[q],f=q>3?1+.05*cos(a*8):1;return [cos(a)*(r*f+o),1.70+(-z)*.42+sin(a)*(r*f+o),z+sin(a)*(r)*.38];};for(let q=0;q+1<R.length;q++)for(let k=0;k<n;k++){const l=[p(k,q),p(k+1,q),p(k+1,q+1),p(k,q+1)];m.mat(PAINT,20,10,1).col(k%2?P.coral:hex('eeb397'));m.quad(...l);m.col(k%2?P.cream:hex('f0d6b0')).quad(...[...l].reverse());}m.mat(PANEL,0,60,1).col(hex('c9a25e'));for(let k=0;k<n;k++)m.strut(p(k,5),p(k+1,5),.03);
   m.mat(PAINT,20,0,1).col(P.wood).path([[.17,.95,.25],[.42,.95,.32],[.42,1.12,.32]],.025);m.col(P.ink).ball(.42,1.16,.32,.05,.05,.05,7,5);});
  // Rings of sound, going out.
  S.act(made(m=>m.mat(SHINE,0,0,1).col(hex('ffffff'),.55).torus(0,0,0,1,.012,30,4,'z')),6,(t,put)=>{if(!w.go)return;for(let k=0;k<4;k++){const f=(w.hit-k*.42)/2.6;if(f>0&&f<1)put(0,2.30+2.2*f,-1.4-13*f,0,.38,0,.95+3.2*f,.95+3.2*f);}},160);
  // The one who answers: a hull, two masts, and a lamp that says it again.
  S.act(made(m=>{m.mat(PAINT,20,0,1).col(hex('6f8296'));m.box(0,0,0,26,3.4,5);m.box(-5,3.4,0,8,4,4);m.box(-5,7.4,0,5,2.4,3);m.strut([6,3,0],[6,14,0],.35);m.strut([-5,9,0],[-5,17,0],.35);m.strut([-1,3.4,0],[-1.6,9.5,0],1.2);}),30,(t,put)=>put(-14,-.6+.25*sin(t*.5),-far,.10),900);
  S.ember(30,(t,put)=>{const u=w.on?w.hit-3.7:9,on=who.reduced?.7*w.a:u>0&&u<2.6?min(1,u*3)*(1-max(0,u-1.7)/.9):0;put(-19,17.2,-far+3,34,hex('ffe6b0'),.12+.85*on);if(on>0)put(-19,-.4,-far+22,26,hex('ffe6b0'),.30*on);},900);
 }
 {// A whole shore of paper windmills. They turn one after another, as if somebody ran along them.
  const S=at('pinwheels',7.0),w=S.answer({near:10,wait:.5,up:4.2,down:5,voice:['rustle',4,.045]}),mills=[],hues=[[P.red,P.cream],[P.turquoise,hex('fff0c4')],[P.mustard,P.pink],[hex('8fa8e0'),P.cream]];
  for(let k=0;k<46;k++){const row=floor(k/8),x=((k%8)-3.5)*(.62+.10*row)+.22*sin(k*2.7),z=3.3-row*1.35+.35*sin(k*1.9);mills.push({x,z,y:S.floor(x,z)+.85+.55*((k*5)%7)/7+.10*row,s:.20+.06*((k*3)%4)/3,k,f:clamp((3.6-z)/8.5),a:0,v:0});}
  S.stand(m=>{for(const q of mills){const b=S.floor(q.x,q.z);m.mat(PAINT,0,0,1).col(q.k%3?hex('f0e6cc'):P.wood).strut([q.x,b-.1,q.z-.05],[q.x+.02*sin(q.k),q.y,q.z-.05],.013);}});
  // How fast each turns is kept in itself: it takes time to begin and longer to stop.
  answers.each((dt,h)=>{if(S.away()>70||h.reduced)return;for(const q of mills){const want=w.go?9*part(w.a,q.f*.75,q.f*.75+.25)*(.8+.2*sin(h.time*.8+q.x)):.5+.5*sin(h.time*.31+q.x*.8+q.z*.5);q.v+=(want-q.v)*min(1,dt*(want>q.v?2.2:.5));q.a+=q.v*dt;}});
  const mill=(c,c2)=>made(m=>{for(let k=0;k<4;k++){const a=k/4*TAU,R=(x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];const v=([x,y],z)=>{const p=R(x,y);return [p[0],p[1],z];};m.mat(LEAF,0,0,1).col(k%2?c:c2);both(m,[v([0,0],.02),v([1,0],.03),v([.98,.98],.16),v([.36,.42],.24)]);m.col(tone(k%2?c:c2,.8));both(m,[v([0,0],.02),v([1,0],.03),v([.36,.10],.02)]);}m.mat(PAINT).col(P.red).ball(0,0,.20,.09,.09,.07,7,5);},256);
  hues.forEach((c,o)=>S.act(mill(...c),7,(t,put)=>{for(const q of mills)if(q.k%4===o)put(q.x,q.y,q.z,.25*sin(q.k*1.3),0,who.reduced?q.k:q.a+q.k,q.s);},140));
 }
 {// Every clock is sure of itself. For a visitor they agree, strike five, and go their own ways again.
  const S=at('clocks',4.12,0,G),w=S.answer({near:9,wait:.6,up:2.6,down:4}),r=S.answer({near:9,wait:3.6,tune:[0,0,0,0,0],beat:.62,again:7,with:'bell',level:.045}),faces=[[0,2.02,.46,P.teal],[-.95,2.42,.30,P.coral],[.98,2.36,.32,P.mustard],[-1.02,1.62,.27,P.turquoise],[.94,1.58,.25,P.ink],[-.36,1.16,.23,P.pink],[.42,1.14,.26,P.wood],[-.42,2.86,.22,P.plum],[.44,2.90,.24,P.red],[-1.34,2.02,.15,P.steel],[1.40,1.98,.16,P.teal],[1.10,1.02,.17,P.coral],[-1.05,1.02,.18,P.mustard]];
  S.stand(m=>{for(const [x,y,s,c] of faces){const k=round(x*50+y*30)&255;m.at(x,y,0);m.mat(PAINT,30,10,k).col(c).at(0,0,-.12,0,1,PI/2).lathe(0,0,0,[[s*1.02,0],[s*1.14,.03],[s*1.14,.14],[s*1.02,.17]],20).end();m.mat(SHINE,8,0,k).col(hex('fff3d6'),.78).fan([...Array(20)].map((_,q)=>[cos(q/20*TAU)*s,sin(q/20*TAU)*s,.02]));m.mat(PAINT).col(P.ink);for(let q=0;q<12;q++){const a=q/12*TAU,f=q%3?.88:.80;m.strut([sin(a)*s*f,cos(a)*s*f,.026],[sin(a)*s*.95,cos(a)*s*.95,.026],s*(q%3?.018:.034));}if(s>.29){m.mat(PANEL,0,60,1).col(hex('d8b264'));for(const e of [-1,1])m.ball(e*s*.55,s*1.22,-.02,s*.24,s*.20,s*.20,9,6);m.mat(PAINT).col(P.ink).strut([0,s*1.10,-.02],[0,s*1.45,-.02],s*.03);}m.end();}});
  // Five o'clock. Each hand goes there by the shorter way.
  const own=faces.map((_,k)=>[(k*2.7+1.1)%TAU,(k*4.3+.6)%TAU,.05+.11*((k*5)%7)/7]),wrap=a=>((a+PI)%TAU+TAU)%TAU-PI,GOAL=[-5/12*TAU,0],hand=(k,o,t)=>{const a=-(own[k][o]+(who.reduced?0:t*own[k][2]*(o?1:.0833)));return a+wrap(GOAL[o]-a)*softly(clamp(w.a*1.25-.25*((k*3)%13)/13));};
  for(const o of [0,1])S.act(made(m=>{m.mat(PAINT).col(P.ink);const l=o?.80:.52,q=o?.030:.048;m.quad([-q,-.14,0],[q,-.14,0],[q*.5,l,0],[-q*.5,l,0]);if(!o){m.col(P.red).ball(0,0,.01,.06,.06,.02,8,4);}},128),3,(t,put)=>faces.forEach(([x,y,s],k)=>put(x,y,.032+.008*o,0,0,hand(k,o,t),s)));
  S.act(made(m=>{m.mat(PAINT,20,0,1).col(P.ink).strut([0,0,0],[0,.34,0],.018);m.ball(0,.36,0,.075,.05,.05,7,5);},128),3,(t,put)=>faces.forEach(([x,y,s],k)=>{if(s>.29)put(x,y+s*1.18,.02,0,0,w.on&&r.on&&!who.reduced&&r.hit<.45?.5*sin(r.hit*46):0,s);}));
  S.ember(3,(t,put)=>{put(0,2.0,.4,18,MOON,.10+.22*w.a);});
 }
 {// The line ends on the roof of this car. A very small train is content with that.
  const S=at('train',7.4),w=S.answer({near:12,wait:.3,up:1.5,down:1.5,voice:['horn',17,.035]}),yaw=PI/2-.18,pts=[[-2.7,.12,1.35],[-1.2,.16,2.0],[.8,.20,2.05],[2.5,.34,1.5],[3.05,.62,.1],[2.65,.98,-1.0],[1.6,1.36,-.75],[.70,1.50,-.18],[-.35,1.50,.05],[-1.35,1.30,-.35],[-2.5,.92,-.95],[-3.05,.50,-.1]],n=pts.length;
  const cr=(a,b,c,d,f)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f),spline=u=>{const q=((u%1+1)%1)*n,k=floor(q),f=q-k;return [0,1,2].map(o=>cr(pts[(k+n-1)%n][o],pts[k%n][o],pts[(k+1)%n][o],pts[(k+2)%n][o],f));};
  // Measured once, so that the train keeps its pace.
  const N=240,len=[0],fine=[];for(let k=0;k<=N;k++){fine.push(spline(k/N));if(k)len.push(len[k-1]+hypot(...fine[k].map((v,o)=>v-fine[k-1][o])));}const LEN=len[N],on=s=>{s=(s%LEN+LEN)%LEN;let a=0,b=N;while(b-a>1){const c=(a+b)>>1;if(len[c]<=s)a=c;else b=c;}const f=(s-len[a])/(len[b]-len[a]);return fine[a].map((v,o)=>mix(v,fine[b][o],f));};
  S.stand(m=>{m.at(0,-.10,0,yaw);finned(m,hex('f08a6c'),P.cream,true,.16);m.end();
   for(let k=0,s=0;s<LEN;s+=.155,k++){const p=on(s),q=on(s+.06),a=atan2(q[0]-p[0],q[2]-p[2]);m.at(p[0],p[1]-.035,p[2],a);m.mat(PAINT,10,10,1).col(P.wood).box(0,0,0,.30,.022,.055);m.end();if(k%6===0&&p[1]>.3&&abs(p[0])>1.75){const b=S.floor(p[0],p[2])-.1;m.mat(PAINT,20,10,1).col(P.wood);for(const e of [-1,1])m.strut([p[0]+e*.10*cos(a),p[1]-.03,p[2]-e*.10*sin(a)],[p[0]+e*.20*cos(a),b,p[2]-e*.20*sin(a)],.018);}}
   for(const e of [-.08,.08]){let p=null;for(let s=0;s<=LEN+.01;s+=.20){const a=on(s),b=on(s+.05),y=atan2(b[0]-a[0],b[2]-a[2]),q=[a[0]+e*cos(y),a[1],a[2]-e*sin(y)];if(p)m.mat(PAINT,60,0,1).col(P.steel).strut(p,q,.010);p=q;}}
   // The terminus: a platform, a lamp, a bench for one.
   m.mat(PAINT,20,20,1).col(P.cream).box(.05,1.38,.34,1.15,.10,.26);m.col(P.red).box(.05,1.92,.36,1.20,.03,.34);for(const e of [-.45,.45])m.mat(PAINT,30,0,1).col(P.teal).strut([.05+e,1.45,.42],[.05+e,1.93,.42],.014);m.mat(PAINT).col(P.wood).box(-.12,1.52,.40,.26,.02,.07);m.mat(SHINE,20,0,1).col(WARM,1).ball(.52,1.86,.28,.028,.028,.028,6,4);m.mat(LEAF,0,0,1);m.leaves(rnd,-1.7,.15,.9,.6,.22,.5,20,.16,L.tree);m.leaves(rnd,1.7,.12,-.5,.7,.22,.5,20,.16,L.cherry);});
  sign('終点',...S.to(.05,2.04,.52),.46,.20,S.yaw,'board');
  const HOME=(()=>{let best=0,d=9;for(let s=0;s<LEN;s+=.05){const p=on(s),q=hypot(p[0]-.35,p[1]-1.5,p[2]);if(q<d){d=q;best=s;}}return best+.55;})();
  // It sets out when somebody comes, and does not stop between stations: it always goes on as far as the terminus.
  let run=0,v=0,puff=0;answers.each((dt,h)=>{if(h.reduced){run=0;v=0;return;}const left=LEN-run%LEN,go=w.go||run%LEN>.05;const want=go?min(1.35,w.go?1.35:.25+left*.9):0;v+=clamp(want-v,-dt*1.1,dt*.8);const before=run;run+=v*dt;if(!w.go&&floor(run/LEN)>floor(before/LEN)){run=0;v=0;}puff+=v*dt;if(puff>.46){puff=0;if(S.away()<24)answers.say(['step',10,.018],S);}});
  const engine=made(m=>{m.mat(PAINT,10,0,1).col(P.teal).box(0,.05,-.02,.15,.055,.34);m.at(0,.155,-.10,0,1,PI/2).lathe(0,0,0,[[0,0],[.062,0],[.062,.24],[0,.25]],12).end();m.col(P.red).box(0,.10,-.13,.16,.17,.13);m.col(P.ink).box(0,.27,-.13,.19,.018,.17);m.mat(PANEL,0,60,1).col(hex('d8b264')).lathe(0,.20,.10,[[.022,0],[.018,.05],[.034,.10]],9);m.ball(0,.215,.01,.024,.024,.024,6,4);m.mat(SHINE,20,0,1).col(MOON,1).ball(0,.155,.155,.022,.022,.012,6,4);m.mat(PAINT).col(P.ink);for(const e of [-1,1])for(const z of [-.12,0,.11]){m.at(e*.078,.045,z,0,1,0,PI/2).lathe(0,-.01,0,[[0,0],[.042,0],[.042,.02],[0,.02]],10).end();}},2048),wagon=c=>made(m=>{m.mat(PAINT,10,0,1).col(c).box(0,.05,0,.15,.13,.27);m.col(P.cream).box(0,.18,0,.17,.018,.29);m.mat(SHINE,16,0,2).col(hex('ffe0a0'),.95);for(const e of [-1,1])for(const z of [-.08,0,.08])m.box(e*.0755,.10,z,.004,.045,.045);m.mat(PAINT).col(P.ink);for(const e of [-1,1])for(const z of [-.08,.08])m.at(e*.074,.038,z,0,1,0,PI/2).lathe(0,-.01,0,[[0,0],[.034,0],[.034,.02],[0,.02]],9).end();},1024);
  const ride=(put,back,s=1.7)=>{const p=on(HOME+run-back),q=on(HOME+run-back+.10),d=hypot(q[0]-p[0],q[2]-p[2]);put(p[0],p[1]-.005,p[2],atan2(q[0]-p[0],q[2]-p[2]),-atan2(q[1]-p[1],d),0,s);};
  S.act(engine,5,(t,put)=>ride(put,0));[P.coral,P.mustard,P.turquoise].forEach((c,k)=>S.act(wagon(c),5,(t,put)=>ride(put,.58+k*.50)));
  S.ember(4,(t,put)=>{put(.52,1.86,.32,4,WARM,.55);const p=on(HOME+run+.2);put(p[0],p[1]+.18,p[2],4.5,MOON,.35+.3*w.a);if(!who.reduced&&v>.2)for(let k=0;k<6;k++){const f=(t*1.1+k/6)%1,q=on(HOME+run-f*v*.9+.10);put(q[0],q[1]+.40+f*.55,q[2],2+4*f,hex('e8eef0'),.32*(1-f));}});
 }

 // ==== Where to turn ====
 // Three little lamps in the ground, one after another toward the place. They light up, and run that way, when one is near.
 {
  const rows=bayMarks.map(s=>{const [fx,fz]=HEADS[s.heading],[bx,bz]=HEADS[(s.seen+2)%4],same=s.heading%2===s.seen%2,X=s.i*C+fx*1.7+(same?0:bx*.9),Z=s.j*C+fz*1.7+(same?0:bz*.9),w=answers.answer({x:X,z:Z,y:bayHeight(s.i*C,s.j*C),near:15,light:true,up:.6,down:1.6});return {w,p:[0,1,2].map(k=>{const x=X+fx*k*.85,z=Z+fz*k*.85;return [x,bayHeight(x,z),z];})};});
  for(const {p} of rows)p.forEach(([x,y,z],k)=>{const m=mesh(x,z,'detail'),r=.13-.014*k;m.mat(PANEL,0,50,1).col(hex('c9a25e')).lathe(x,y-.03,z,[[r*1.35,0],[r*1.35,.05],[r,.08]],10);m.mat(SHINE,20,0,k*9).col(hex('ffd48a'),.9).ball(x,y+.055,z,r*.92,r*.62,r*.92,9,5);});
  for(const {w,p} of rows)answers.ember(p[1][0],p[1][2],3,(t,put)=>p.forEach(([x,y,z],k)=>{const f=who.reduced?1:.35+.65*max(0,1-abs(((t*1.1-k*.24)%1+1)%1-.12)*4.2);put(x,y+.12,z,3.4+2.6*w.a*f,GOLD,.30+.55*w.a*f);}),70);
 }
}
