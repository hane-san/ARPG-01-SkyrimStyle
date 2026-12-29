// The calm lets go, further out (D050): the wide island beyond the hedges and Watari beyond its bridge. The same rules as in
// homeside.js: nothing solid, nothing in the way, nothing written down. The large things answer slowly.
const {softly}=await import('./answers.js'+new URL(import.meta.url).search);
const {clamp,mix,part,pose}=await import('./spots.js'+new URL(import.meta.url).search);
const {homeKit,shining}=await import('./homeside.js'+new URL(import.meta.url).search);
const {sin,cos,max,min,hypot,PI,atan2,floor}=Math,TAU=PI*2;
export function buildFarside(kit){
 const K=homeKit(kit),{answers,made,move,ground,hex,tri,box,cone,sphere,branch,quad,C,centre,off,spots:S,cue,P,spark,hoop,paperBird,flock,wingOf,flutter,behind,who,rod,along,ONE}=K;
 // A turn that gathers way while it is answered and loses it again; under reduced motion it never begins.
 const turning=(w,full,slow=0)=>{const s={a:0,v:slow};answers.each(dt=>{if(who.reduced)return;s.v+=(slow+(full-slow)*w.a-s.v)*(1-Math.exp(-dt*.9));s.a=(s.a+s.v*dt)%TAU;});return s;};

 // The great ring: its five beads run round it. The empty pyramid: the stone that floats in it begins to turn. The sphere: its
 // two hoops change places. The cube is another way round, if nobody looked. And light climbs the two stairs of the spiral.
 {
  const {beads,x,y,z,size}=S.ring,w=answers.answer({x,z,near:44,far:60,wait:.9,up:3,down:4,tune:[0,4,7,11,14],with:'bell',beat:.7,again:6,level:.05}),s=turning(w,.62);
  beads.forEach(([mesh],k)=>move(mesh,x,y,z,size+3,900,(t,put)=>{const a=k*TAU/5+s.a;put([x+cos(a)*size,y+sin(a)*size,z],ONE);}));
 }
 {const [mesh,x,y,z]=S.diamond,w=answers.answer({x,z,near:42,far:56,wait:.9,up:3,down:4,voice:['bell',-12,.05]}),s=turning(w,.8);move(mesh,x,y,z,10,800,(t,put)=>put([x,y+.7*softly(w.a)*sin(t*.7),z],pose(s.a)));}
 {const [[up,x,y,z],[flat]]=S.hoops,w=answers.answer({x,z,near:46,far:62,wait:.9,up:4,down:4,voice:['bell',-7,.05]}),s=turning(w,.5);move(up,x,y,z,18,1100,(t,put)=>put([x,y,z],pose(s.a)));move(flat,x,y,z,18,1100,(t,put)=>put([x,y,z],pose(0,s.a*2,0)));}
 {const [mesh,x,y,z]=S.cube,s=behind(x,z,78,16);move(mesh,x,y,z,20,900,(t,put)=>put([x,y,z],pose(s.at*.42)));}
 {
  const {x,y,z}=S.stairs,w=answers.answer({x,z,near:44,far:58,wait:.8,up:3,down:3,light:true,voice:['shimmer',-12,.04]});
  move(spark.gold,x,y+20,z,30,260,(t,put)=>{if(w.a<=0)return;for(let k=0;k<26;k++){const u=who.reduced?(k+.5)/26:(t*.035+k/26)%1,a=u*PI*3+(k%2)*PI,e=min(1,min(u,1-u)*9)*softly(clamp(w.a*1.5-u*.4));if(e>0)put([x+cos(a)*13.1,y+6.4+u*34,z+sin(a)*13.1],pose(0,0,0,.26*e));}});
 }
 // Somebody is at home after all: the windows of a house by the sea light up while one waits before it, one after the other.
 {
  const pane=made(()=>quad([-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0],shining(hex('ffd58c'))));
  for(const [x,z,w,k] of S.houses){const y=ground(x,z),h=w*.65,a=answers.answer({x,z:z+w*.5,near:21,wait:1.2+.35*(k%4),up:1.2,down:.8,light:true,voice:k%3===0?['wood',3,.03]:null});move(pane,x,y+h*.6,z,w*.6,90,(t,put)=>{for(const [e,late] of [[-.3,0],[.3,.45]])if(a.a>late)put([x+e*w,y+h*.575,z+w*.412+.05],pose(0,0,0,w*.13,h*.215*min(1,(a.a-late)*6)));});}
 }
 // Stones that are listened to lift themselves off the ground.
 if(S.listener){
  const [nx,nz]=S.listener,w=answers.answer({x:nx,z:nz,near:15,wait:1,up:3.6,down:2.4,tune:[-12,null,-7,null,-10,null,-5,null],with:'bell',beat:.8,again:3,level:.04}),stone=made(()=>sphere(0,0,0,.30,.17,.24,hex('a7a99d'),7,4)),list=[...Array(9)].map((_,k)=>{const a=k*2.4,[x,z]=off(nx+cos(a)*(2+k*.22),nz+sin(a)*(2+k*.22),.8);return [x,ground(x,z)+.10,z,k];});
  move(stone,nx,ground(nx,nz)+1,nz,5,55,(t,put)=>{for(const [x,y,z,k] of list){const s=part(w.a,k*.05,.55+k*.05);put([x,y+s*(.5+.28*(k%4)+.09*sin(t*1.2+k)),z],pose(k+s*t*.0+s*sin(t*.4+k)*.7,.1*k*s,.2*s*sin(t*.6+k),.7+.08*(k%5)));}});
 }
 // The terraces: herons stand in the water and leave; when all is still the frogs begin again.
 {const [x,z]=S.paddies,white=paperBird(P.white,hex('dfe7ec'));flock(x,ground(x,z),z,5,white,{near:15,high:9,round:9,size:2.1,up:3,beat:6,range:150,voice:['wings',-5,.06],perch:k=>{const a=k*2.4,[px,pz]=off(x+cos(a)*6,z+sin(a)*5,1);return [px,ground(px,pz)+.3,pz];}});for(const [k,b] of [0,.37].entries())answers.answer({x:x+(k?-9:7),z:z+5,near:24,wait:1.6+b,tune:[0,0,3,null,0,k?5:-2,null,null],with:'frog',beat:.36+.05*k,again:1.3+b,level:.03});}
 // Salt grows while one waits for it.
 {
  const salt=made(()=>{for(const [x,z,h,r] of [[0,0,1,.13],[.16,.05,.62,.09],[-.12,.11,.5,.08],[.02,-.15,.42,.09]])cone(x,0,z,r,.02,h,P.white,5);}),glint=spark.white;
  for(const [cx,cz] of S.salt){const w=answers.answer({x:cx,z:cz,near:24,wait:1.1,up:6,down:5,tune:[12,null,19,null,16,null,null],with:'glass',beat:.7,again:2,level:.02}),list=[...Array(16)].map((_,k)=>{const [x,z]=off(cx+7.4*sin(k*2.1),cz+5.2*cos(k*3.3),.9);return [x,ground(x,z)+.03,z,k];});
   move(salt,cx,ground(cx,cz)+.5,cz,10,90,(t,put)=>{if(w.a>0)for(const [x,y,z,k] of list){const s=part(w.a,k*.03,.5+k*.03);if(s>0)put([x,y,z],pose(k*1.3,0,0,.6+.5*s,s*(.8+.25*(k%4))));}});
   move(glint,cx,ground(cx,cz)+.5,cz,10,60,(t,put)=>{if(w.a>.5)for(const [x,y,z,k] of list){const s=max(0,sin(t*1.6+k*2.7))**9;if(s>.02)put([x,y+.8+.25*(k%4),z],pose(0,0,0,.07*s));}});}
 }
 // Small lights leave the reeds.
 {const [cx,cz]=S.reeds,w=answers.answer({x:cx,z:cz,near:26,wait:1.2,up:3,down:3,voice:['trill',0,.02]});move(spark.gold,cx,ground(cx,cz)+2,cz,14,80,(t,put)=>{if(w.a<=0)return;for(let k=0;k<26;k++){const s=clamp(w.a*1.6-(k%8)*.07),a=k*2.4,r=2+9*((k*.618)%1);if(s>0)put(answers.aside([cx+cos(a)*r+.8*sin(t*.5+k),ground(cx+cos(a)*r,cz+sin(a)*r)+.7+1.3*((k*.37)%1)+.5*sin(t*.7+k*2),cz+sin(a)*r+.8*cos(t*.43+k*1.3)],1.1),pose(0,0,0,.05*s*(.55+.45*sin(t*2.2+k*1.9))));}});}
 // There is no wind on this island. The mills turn for whoever stands and watches them.
 for(const sail of S.sails){const big=sail.r>20,w=answers.answer({x:sail.x,z:sail.z,near:big?52:19,far:big?64:24,wait:.8,up:3,down:4});sail.more=0;let v=0;answers.each(dt=>{if(who.reduced)return;v+=((big?.62:1.25)*w.a-v)*(1-Math.exp(-dt*.8));sail.more=(sail.more+v*dt)%TAU;});}
 // The lighthouse burns, and far out somebody answers it.
 {const [x,y,z]=S.light,w=answers.answer({x,z,near:52,far:66,wait:1.2,up:1.6,down:1.4,light:true});cue(w,w,[[2.2,['horn',-5,.10]]],15);move(spark.gold,x,y,z,4,600,(t,put)=>{if(w.a>0)put([x,y,z],pose(0,0,0,2.62*softly(w.a),1.25*softly(w.a)));});move(spark.white,x+260,3,z+90,3,900,(t,put)=>{const u=w.since%15;if(w.on&&(who.reduced||u>2.2&&u<5))put([x+260,4,z+90],pose(0,0,0,1.5));});}
 // The reading room: the pages fly up from both rows of books and settle again.
 {const page=paperBird(P.white,hex('d9d3e6')),[x,z]=S.room;for(const e of [-1,1])flock(x+e*25,ground(x+e*25,z),z,8,page,{near:28,high:8,round:8,size:1.5,up:2.6,beat:8,range:150,voice:['rustle',0,.09],perch:k=>{const i=k%9,bz=-779+i*6;return [x+e*25,ground(x+e*25,bz)+2.8+(i%3)*.5+.08,bz];}});}
 // In the window that has lost its walls a curtain comes down, and the sea fills it.
 {
  const [x,z]=S.curtain,y=ground(x,z),w=answers.answer({x,z,near:15,wait:1,up:2.8,down:2,voice:['rustle',-3,.06]}),strip=made(()=>{for(let k=0;k<5;k++){const a=-k*.56,b=a-.56,f=q=>.10*sin(q*2.1);quad([-.25,a,f(a)],[.25,a,f(a)],[.25,b,f(b)],[-.25,b,f(b)],k%2?P.white:P.cream);}});
  move(strip,x,y+2.5,z,3,70,(t,put)=>{if(w.a<=0)return;for(let k=0;k<7;k++)put([x-1.44+k*.48,y+3.76,z+.05],pose(.12*sin(t+k),-w.a*(.30+.20*sin(t*1.15+k*.75)),0,1,max(.04,softly(w.a))));});
 }
 // Stars lie in the sand round the shells.
 {const [x,z]=S.stars,w=answers.answer({x,z,near:13,wait:1,up:2.6,down:2,light:true,voice:['shimmer',5,.03]}),star=made(()=>{const c=shining(hex('fff3cf'));for(let k=0;k<5;k++){const a=k/5*TAU,p=(g,r)=>[cos(g)*r,0,sin(g)*r];tri(p(a,1),p(a+TAU/10,.4),p(a-TAU/10,.4),c);tri([0,0,0],p(a-TAU/10,.4),p(a+TAU/10,.4),c);}});move(star,x,ground(x,z),z,8,45,(t,put)=>{if(w.a<=0)return;for(let k=0;k<44;k++){const a=k*2.4,r=1.4+6*Math.sqrt((k*.618)%1),X=x+cos(a)*r,Z=z+sin(a)*r,s=clamp(w.a*1.7-r*.09);if(s>0)put([X,ground(X,Z)+.05,Z],pose(k,0,0,.10*s*(who.reduced?1:.65+.35*sin(t*2+k*1.7)),1));}});}
 // The waiting room by the sea: whoever really waits hears that something is on its way.
 {const [x,z]=S.waiting,y=ground(x,z),w=answers.answer({x,z,near:12,wait:2.6,up:.9,down:.6,light:true});cue(w,w,[[1.2,['horn',0,.06]]],12);move(spark.gold,x,y+3.4,z,1,90,(t,put)=>{if(w.a>0)put([x+1.7,y+3.42,z+.6],pose(0,0,0,.14*w.a));});}

 // Watari. The posts of the long bridge light up two by two, always a little ahead.
 {const {from,to,every,z,wide,top}=S.bridge;for(let x=from;x<to;x+=every){const w=answers.answer({x,z,near:20,far:27,up:.7,down:2.2,light:true,voice:['glass',[0,2,4,7,9,12][Math.round((x-from)/every)%6],.014]});move(spark.gold,x,top(x,z)+1.3,z,wide+1,110,(t,put)=>{if(w.a>0)for(const e of [-1,1])put([x,top(x,z+e*wide)+1.27,z+e*wide],pose(0,0,0,.13*softly(w.a)));});}}
 // The quay of the chalk landing has its gulls.
 {const gull=paperBird(P.white,hex('b9c6cf')),[x,z]=S.quay;flock(x,ground(x,z),z,6,gull,{near:9,high:6.5,round:6,size:1.6,range:130,voice:['wings',0,.05],bye:['squeal',0,.02],perch:k=>{const a=k*2.1+.6,[px,pz]=off(x+cos(a)*(1.9+.3*k),z+sin(a)*(1.9+.3*k),1);return [px,ground(px,pz)+.1,pz];}});}
 // The deepwood shows the way with small lamps that grow.
 {
  const stem=made(()=>cone(0,0,0,.05,.035,.26,P.cream,6)),caps=['a9e4d2','ffd9a0','c9c2f2'].map(c=>made(()=>cone(0,.22,0,.17,.02,.14,shining(hex(c)),9)));let n=0;
  for(const [i,j] of S.deepwood){const [cx,cz]=centre(i,j),k=n++,q=k%4,[x,z]=off(cx+[2.6,-2.5,2.4,-2.7][q],cz+[2.3,-2.6,-2.4,2.5][q],1.1),w=answers.answer({x,z,near:12.6,far:16,up:1.3,down:4,light:true,voice:k%3===0?['drop',[0,3,7,10][q],.016]:null}),three=[[0,0,1],[.34,.12,.7],[-.22,.27,.52]].map(([a,b,s])=>[x+a,ground(x+a,z+b)-.02,z+b,s]);
   move(stem,x,ground(x,z),z,1,34,(t,put)=>{if(w.a>0)for(const [X,Y,Z,s] of three)put([X,Y,Z],pose(0,0,0,s*(.7+1.3*softly(w.a))));});move(caps[k%3],x,ground(x,z),z,1,44,(t,put)=>{if(w.a>0)for(const [X,Y,Z,s] of three)put([X,Y,Z],pose(0,0,0,s*(.7+1.3*softly(w.a))));});}
 }
 // In the red cut every step is a key of wood, and the pebbles one is walking toward jump.
 {
  const pebble=made(()=>sphere(0,0,0,.13,.09,.11,hex('d79a6e'),7,4)),keys=S.redcut.map(([i,j],k)=>{const [x,z]=centre(i,j);return answers.answer({x,z,cells:[i+','+j],up:.1,down:.4,voice:['wood',[0,2,4,7,9,12,14,16][k%8],.09]});});
  S.redcut.forEach(([i,j],k)=>{const [cx,cz]=centre(i,j),e=k%2?1:-1,[x,z]=off(cx+e*1.8,cz+1.8,.8),by=[keys[k-1],keys[k+1]].filter(Boolean);move(pebble,x,ground(x,z)+.3,z,1.4,40,(t,put)=>{const since=min(...by.map(w=>w.go?w.since:9));for(let q=0;q<4;q++){const u=(since-.1-q*.07)/.45,X=x+.3*(q-1.5),h=u>0&&u<1?.7*sin(u*PI):0;put([X,ground(X,z)+.06+h,z+.12*(q%2)],pose(q+h*4,h*3,0,1+.2*q));}});});
 }
 // On the upland the butterflies draw a wheel in the air, as long as nobody moves.
 {const [x,z]=S.upland,y=ground(x,z),w=answers.answer({x,z,near:15,wait:1.1,up:4,down:3.5,voice:['shimmer',0,.025]});[P.rose,P.lilac,P.gold].forEach((c,m)=>move(wingOf(c),x,y+2,z,10,60,(t,put)=>{for(let k=m;k<30;k+=3){const a=k*2.4+t*.21*(k%2?1:-1),r=2.8+5*((k*.618)%1),s=softly(clamp(w.a*1.4-(k%6)*.06)),g=floor(k/6)*TAU/5+t*.5,l=.5+(k%6)*.42,p=[mix(x+cos(a)*r,x+cos(g)*l,s),mix(y+.7+.5*((k*.37)%1)+.4*sin(t*1.3+k),y+3.4+sin(g)*l,s),mix(z+sin(a)*r,z-4.5,s)];flutter(put,p,mix(-a,g,s),t*(8-4*s)+k,1.25);}}));}
 // Paper lanterns go down the old channels, and are lit one after another.
 {
  const list=S.canal,[x0,,z]=list[0],x1=list[list.length-1][0],w=answers.answer({x:(x0+x1)/2,z,near:24,wait:.8,up:3.4,down:3,light:true,voice:['drop',0,.02]}),frame=made(()=>{box(0,0,0,.44,.05,.44,P.wood);for(const a of [-1,1])for(const b of [-1,1])branch([a*.17,.04,b*.17],[a*.17,.46,b*.17],.016,P.wood);}),paper=made(()=>box(0,.05,0,.31,.36,.31,hex('efe6cf'))),lit=made(()=>box(0,.05,0,.33,.37,.33,shining(hex('ffcf8a'))));
  const at=(k,t)=>{const q=k%list.length,[x,y]=list[q],u=who.reduced?.5:((t*.045+k*.41)%1);return [x-2.5+5*u,y,z+(k<list.length?-.36:.36),min(1,min(u,1-u)*9)];};
  for(const [m,what] of [[frame,0],[paper,1],[lit,2]])move(m,(x0+x1)/2,ground(x0,z)+.6,z,(x1-x0)/2+4,90,(t,put)=>{for(let k=0;k<list.length*2;k++){const [x,y,Z,e]=at(k,t),on=w.a>k*.09;if(e<=0||what===1&&on||what===2&&!on)continue;put([x,y,Z],pose(.2*sin(t*.4+k),0,.03*sin(t*1.7+k),e*1.45));}});
 }
 // The library garden: a few books open their covers and fly once round the tower.
 {const book=paperBird(hex('e8dfc9'),hex('9e8a98')),shelves=S.shelves,[x,z]=S.garden;flock(x,ground(x,z),z,shelves.length*2,book,{near:13,wait:.6,high:6,round:7,size:1.7,up:3,beat:7,range:110,voice:['rustle',2,.07],perch:k=>{const [a,top,b]=shelves[k%shelves.length];return [a+(k<shelves.length?-.8:1.1),top+.1,b];}});}
 // The altar has lost its sun. Whoever stays sees where it hung.
 {const [x,y,z]=S.altar,w=answers.answer({x,z,near:17,wait:1.1,up:4,down:3,light:true,voice:['bell',-12,.045]});move(spark.gold,x,y,z,2,120,(t,put)=>{if(w.a>0){const s=softly(w.a);put([x,y-1.1*(1-s),z],pose(0,0,0,1.02*s*(1+.01*sin(t*1.5))));}});move(spark.rose,x,y,z,3,60,(t,put)=>{if(w.a>.6)for(let k=0;k<12;k++){const a=k/12*TAU+t*.12;put([x+cos(a)*1.85,y+sin(a)*1.85,z],pose(0,0,0,.055*clamp((w.a-.6)*2.5)));}});}
 // The star garden, by day: the stars that belong over it come down as far as one could reach.
 {
  const [x,y,z]=S.sky,stars=[[-3.1,2.1,.4],[-2.2,3.2,-.3],[-1.0,3.0,.2],[-.2,3.9,-.4],[1.1,3.5,.3],[1.9,2.5,-.2],[3.0,2.9,.4],[.6,2.2,.1],[-1.4,1.6,-.3]],lines=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[5,7],[7,8],[8,2]],w=answers.answer({x,z,near:21,wait:1,up:4,down:2.4,light:true,tune:[0,7,12,16,14,19,12],with:'glass',beat:.6,again:4,level:.03});
  const thread=rod(shining(hex('b9c6ee')));
  move(spark.white,x,y+3,z,5,120,(t,put)=>{if(w.a<=0)return;stars.forEach(([a,b,c],k)=>{const s=softly(clamp(w.a*2-k*.1));if(s>0)put([x+a*.9,y+b*1.3,z-2+c],pose(0,0,0,(k%3?.11:.17)*s*(1+.2*sin(t*2+k*2))));});});
  move(thread,x,y+3,z,5,70,(t,put)=>{lines.forEach(([m,n],k)=>{const s=clamp(w.a*4.4-1.4-k*.2);if(s<=0)return;const [a,b,c]=stars[m],[d,e,f]=stars[n],v=[(d-a)*.9*s,(e-b)*1.3*s,(f-c)*s];put([x+a*.9,y+b*1.3,z-2+c],along(v,.014));});});
 }
 // Three kites stand over the wind cliff. The longer one stays, the more line somebody gives them.
 {
  const [x,z]=S.cliff,y=ground(x,z),w=answers.answer({x,z,near:24,wait:.8,up:7,down:6,voice:['breath',0,.06]});
  [[P.red,-4,0],[P.sky,0,1],[P.gold,4,2]].forEach(([c,u,k])=>{const [ax,az]=off(x+5.2,z+u,1),kite=made(()=>{tri([0,.75,0],[-.5,.15,.05],[0,.15,-.05],c);tri([0,.75,0],[.5,.15,.05],[0,.15,-.05],P.white);tri([0,-.65,0],[-.5,.15,.05],[0,.15,-.05],P.white);tri([0,-.65,0],[.5,.15,.05],[0,.15,-.05],c);}),bow=made(()=>{tri([0,0,0],[-.13,.07,0],[-.13,-.07,0],c);tri([0,0,0],[.13,.07,0],[.13,-.07,0],c);}),line=rod(hex('c8c3b2')),peg=[ax,ground(ax,az)+.15,az];
   const at=t=>{const s=softly(w.a);return [ax+7+5*s+1.2*sin(t*.4+k*2),y+4.2+k*1.1+3.4*s+.5*sin(t*.7+k),z+(az-z)*.55+.9*sin(t*.31+k*1.7)*(1+.5*s)];};
   move(kite,ax+8,y+6,az,12,180,(t,put)=>put(at(t),pose(-PI/2,-.25,.12*sin(t*1.3+k),1.7)));
   move(bow,ax+8,y+6,az,12,110,(t,put)=>{const p=at(t);for(let q=1;q<=4;q++)put([p[0]-.12*q,p[1]-1.15-q*.62,p[2]+.22*sin(t*2.2-q*.9+k)],pose(-PI/2,0,.5*sin(t*2.4-q),1.3));});
   move(line,ax+2,y+5,az,10,60,(t,put)=>{const p=at(t);put(peg,along([p[0]-peg[0],p[1]-peg[1],p[2]-peg[2]],.012));});});
 }
 return K;
}
