// The monuments, forgotten things and residents of the bay. All shapes are original: a place remembered, not a copy.
const {BAY_CELL:C,BAY_GROUND:G,BRIDGE,bayDecks,bayRoads,baySolid,bayFloors,bayLots,bayHalls,bayProps,bayResidents,bayArcade,bayRandom,shoreDistance,groundHeight,deckAt,deckHeight,bayHeight}=await import('./bay-map.js'+new URL(import.meta.url).search);
const {Mesh,hex,blend,tone,PAINT,WINDOWS,LEAF,SHINE,PANEL,MOSAIC}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {sin,cos,hypot,PI,max,min,abs,floor,round,atan2,sqrt}=Math;
const key=(i,j)=>i+','+j;
export function buildBayLandmarks({rnd,mesh,single,glow,sign,movers,people,sheer,P,ground,WARM,COOL,ROSE,LEAVES,spread,tree,clump,roofThings,lanes:{off}}){
 const WHITE=hex('efe9dc'),BRASS=hex('c9a25e'),VERDIGRIS=hex('77ab9b'),GLASS=hex('b8dcd4'),lot=id=>bayLots.find(l=>l.id===id),kindOf=k=>bayLots.filter(l=>l.kind===k);
 const lattice=(m,a,b,wa,wb,n,r)=>{ // a square lattice mast between two heights
  const [x,y,z]=a,H=b[1]-y,at=(t,sx,sz)=>{const w=wa+(wb-wa)*t;return [x+(b[0]-x)*t+sx*w,y+H*t,z+(b[2]-z)*t+sz*w];},S=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(const s of S)m.strut(at(0,...s),at(1,...s),r,r*.7);for(let k=0;k<n;k++)for(let e=0;e<4;e++){const p=S[e],q=S[(e+1)%4],t0=k/n,t1=(k+1)/n;m.strut(at(t0,...p),at(t1,...q),r*.45);m.strut(at(t0,...q),at(t1,...p),r*.45);m.strut(at(t1,...p),at(t1,...q),r*.5);}
 };

 // ---- The suspension bridge ----
 {
  const X=BRIDGE.x*C,[a0,a1]=BRIDGE.anchors,[t0,t1]=BRIDGE.towers,deck=bayDecks.find(d=>d.id==='rainbow'),half=C*1.02+.5,level=j=>bayHeight(X,j*C);
  for(const j of [t0,t1]){
   const m=single(),z=j*C,top=BRIDGE.towerTop,D=level(j);m.mat(PAINT,46,70,j).col(WHITE);
   for(const s of [-1,1]){const x=y=>X+s*(half+1.6-(y/top)*1.1);
    m.mat(PAINT,30,170,3).col(P.concrete).box(X+s*(half+1.7),-2,z,7,5.2,9,.7);m.mat(PAINT,46,70,j).col(WHITE);
    let y=3;for(const [h,w,d] of [[13,3.0,4.4],[14,2.7,4.0],[13,2.4,3.6],[13,2.15,3.3]]){m.box((x(y)+x(y+h))/2,y,z,w,h,d,.92);y+=h;}
    m.col(tone(WHITE,.9)).box(x(top),top,z,2.9,1.5,4.1);m.mat(SHINE,0,0,j).col(hex('ff6a55'),1).ball(x(top),top+2.1,z,.35);glow(x(top),top+2.1,z,13,hex('ff5a48'),2);m.mat(PAINT,46,70,j).col(WHITE);
    // Vines have climbed one leg of the southern tower.
    if(j===t0&&s<0)for(let k=0;k<70;k++){const h=rnd()**1.3*34,a=rnd()*PI*2;m.mat(LEAF,0,0,k).col(tone(LEAVES.tree[k%3],.8+.3*rnd()));const px=x(h)+cos(a)*1.7,pz=z+sin(a)*2.3;m.sway=.12;m.quad([px-.7,h,pz-.4],[px,h-.7,pz],[px+.7,h,pz+.4],[px,h+.7,pz]);m.sway=0;}
   }
   m.mat(PAINT,46,70,j).col(WHITE);
   // Portals: round-shouldered openings, as the real towers have.
   for(const [y,h] of [[D-5.4,2.6],[D+12.5,3],[top-4.6,4.2]]){m.box(X,y,z,half*2+1.2,h,2.7,.8);for(const s of [-1,1])for(let k=0;k<4;k++){const w=2.4-k*.62,yy=y-(k+1)*.62;m.box(X+s*(half+.55-w/2),yy,z,w,.62,2.5,.9);}}
  }
  const cable=j=>{const z=j;if(z>t0){const t=(z-t0)/(a0-t0);return BRIDGE.towerTop+1+(level(a0)+2-BRIDGE.towerTop-1)*t-sin(t*PI)*4.6;}if(z<t1){const t=(t1-z)/(t1-a1);return BRIDGE.towerTop+1+(level(a1)+2-BRIDGE.towerTop-1)*t-sin(t*PI)*4;}const t=(z-t1)/(t0-t1)*2-1;return 21.6+(BRIDGE.towerTop+1-21.6)*t*t;};
  const CABLE=[hex('ff8f7a'),hex('ffc56b'),hex('fff2b8'),hex('9fe6b8'),hex('8fc9ff'),hex('c9a0ff')];
  for(const s of [-1,1]){
   const x=X+s*(half+.72),n=96;
   for(let k=0;k<n;k++){const j0=a0+(a1-a0)*k/n,j1=a0+(a1-a0)*(k+1)/n,m=mesh(x,j0*C),gone=s>0&&k>33&&k<38;if(!gone){m.mat(PAINT,30,40,k).col(WHITE).strut([x,cable(j0),j0*C],[x,cable(j1),j1*C],.24);}
    if(k%3===1&&!gone){const lost=(k*7+s)%11===3,y=cable(j0),b=level(j0)+.4;if(y-b>1.4){m.mat(PAINT,90,0,k).col(tone(WHITE,.85));if(lost)m.strut([x,y,j0*C],[x+.8,y-min(9,(y-b)*.5),j0*C+.5],.05);else{const [,z]=off(x,j0*C,.6);m.strut([x,y,z],[x,b,z],.06);}}
     // The bridge still lights itself, all the colours of its name.
     if((k*5+s)%7!==2){const c=CABLE[floor(k/n*17.9)%6];m.mat(SHINE,20,0,k*7).col(c,1).ball(x,y+.35,j0*C,.27,.27,.27,6,4);glow(x,y+.35,j0*C,7.5,c,1);}}}
   for(const j of [a0,a1]){const z=j*C,D=level(j),m=mesh(x,z);m.mat(PAINT,50,180,j).col(P.concrete).box(X+s*(half+4.6),-1.6,z,9,D+1.2,11,.62);}
   if(s>0){const m=mesh(x,31*C),j=a0+(a1-a0)*34/n;m.mat(PAINT,120,0,1).col(WHITE);let p=[x,cable(j),j*C];for(let k=0;k<7;k++){const q=[p[0]+.3*sin(k),p[1]-2.3,p[2]-.7+.4*k*.3];m.strut(p,q,.17-.015*k);p=q;}}
  }
  // A stiffening truss below the deck, and birds' gardens on it.
  for(let k=0;k<72;k++){const j0=a0+(a1-a0)*k/72,j1=a0+(a1-a0)*(k+1)/72,m=mesh(X,j0*C),y0=level(j0)-1.2,y1=level(j1)-1.2;for(const s of [-1,1]){const x=X+s*(half-.7);m.mat(PAINT,110,30,k).col(tone(WHITE,.86));m.strut([x,y0-2.9,j0*C],[x,y1-2.9,j1*C],.2);m.strut([x,k%2?y0-2.9:y0,j0*C],[x,k%2?y1:y1-2.9,j1*C],.13);}m.strut([X-half+.7,y0-2.9,j0*C],[X+half-.7,y0-2.9,j0*C],.15);}
  void deck;
 }

 // ---- The ring that the evening sun passes through ----
 {
  const m=single(),x=57*C,z=39.5*C,r=14.2,cy=ground(x,z)+8.6;
  m.mat(PANEL,30,0,17).col(hex('d7a184'));const seg=54;m.torus(x,cy,z,r,1.15,seg,8,'x',k=>!(k>=31&&k<34)&&!(k===21));
  m.mat(PAINT,150,20,2).col(P.rust);for(let k=28;k<37;k++){const a=k/seg*PI*2,b=(k+1)/seg*PI*2;m.strut([x,cy+sin(a)*r,z+cos(a)*r],[x,cy+sin(b)*r,z+cos(b)*r],.16);}
  for(const j of [38,41]){m.mat(PAINT,40,160,j).col(P.pale).box(x,1.4,j*C,5.2,ground(x,j*C)-1.4+.9,5.2,.7);m.mat(LEAF,0,0,1).leaves(rnd,x,ground(x,j*C)+1.1,j*C,3.2,.8,3.2,20,.6,LEAVES.tree);}
  for(let k=0;k<12;k++){const a=k/12*PI*2;if(sin(a)*r+cy>4.5){m.mat(SHINE,60,0,k*20).col(WARM,1).ball(x-1.2,cy+sin(a)*r,z+cos(a)*r,.16,.16,.16,5,3);glow(x-1.2,cy+sin(a)*r,z+cos(a)*r,3.4,WARM,1);}}
 }

 // ---- Market halls: barrel roofs with panes missing, light falling through ----
 for(const h of bayHalls){
  const x0=(h.i0-.5)*C,x1=(h.i1+.5)*C,z0=(h.j0-.5)*C,z1=(h.j1+.5)*C,cz=(z0+z1)/2,R=(z1-z0)/2,foot=G+h.h*.5,rise=h.h*.5,m=single(),big=h.id==='marketWest';
  const door=(i,j,ni,nj)=>h.doors.some(([a,b,c,d])=>a===i&&b===j&&c===ni&&d===nj);
  const wall=(xa,za,xb,zb,open)=>{const nx=xa===xb?1:0,cx=(xa+xb)/2,z=(za+zb)/2,w=nx?.55:abs(xb-xa),d=nx?abs(zb-za):.55;
   if(open){m.mat(PAINT,90,40,5).col(P.teal);m.box(cx,G+5.2,z,nx?1.1:w,h.h*.5-5.2,nx?d:1.1);for(const s of [-1,1])m.box(cx+(nx?0:s*(w/2-.35)),G-.3,z+(nx?s*(d/2-.35):0),.9,5.6,.9);return;}
   m.mat(PAINT,70,120,round(cx+z)&255).col(P.cream).box(cx,G-.5,z,w,3.4,d,.75);
   m.mat(WINDOWS,3,46,round(cx*3+z)&255).col(hex('c9bfae')).box(cx,G+2.9,z,w*(nx?.7:1),h.h*.5-2.9,d*(nx?1:.7),.95);
   m.mat(PAINT,120,40,3).col(P.teal).box(cx,G+2.7,z,nx?.8:w,.3,nx?d:.8);};
  for(let i=h.i0;i<=h.i1;i++){wall((i-.5)*C,z0,(i+.5)*C,z0,door(i,h.j0,i,h.j0-1));wall((i-.5)*C,z1,(i+.5)*C,z1,door(i,h.j1,i,h.j1+1));}
  for(let j=h.j0;j<=h.j1;j++){wall(x0,(j-.5)*C,x0,(j+.5)*C,door(h.i0,j,h.i0-1,j));wall(x1,(j-.5)*C,x1,(j+.5)*C,door(h.i1,j,h.i1+1,j));}
  const arc=t=>[foot+sin(t*PI)*rise,cz-cos(t*PI)*(R+.4)],bays=round((x1-x0)/C*2),panes=12;
  for(let b=0;b<=bays;b++){const x=x0+(x1-x0)*b/bays,main=b%2===0;m.mat(PAINT,150,20,b).col(P.teal);for(let k=0;k<panes;k++){const [ya,za]=arc(k/panes),[yb,zb]=arc((k+1)/panes);m.strut([x,ya,za],[x,yb,zb],main?.22:.1);if(main&&k>0&&k<panes-1){const drop=.9;m.strut([x,ya-drop,za*.96+cz*.04],[x,yb-drop,zb*.96+cz*.04],.09);m.strut([x,ya-drop,za*.96+cz*.04],[x,yb,zb],.06);}}
   if(main&&b>0&&b<bays&&b%4===2){for(const s of [-1,1]){m.mat(PAINT,120,30,b).col(P.teal).box(x,G-.4,cz+s*C*1.5,.7,foot+rise*.86-G,.7,.8);}}}
  for(let b=0;b<bays;b++)for(let k=0;k<panes;k++){const r=rnd(),xa=x0+(x1-x0)*b/bays,xb=x0+(x1-x0)*(b+1)/bays,[ya,za]=arc(k/panes),[yb,zb]=arc((k+1)/panes),hole=big&&abs(b-10.5)<2.5&&k>5&&k<10;if(r<.24||hole)continue;
   if(k>1&&k<panes-2&&r<.62){m.mat(PANEL,0,0,b*7+k).col(GLASS);}else m.mat(PAINT,150,90,b+k).col(blend(P.rust,P.teal,rnd()*.7));m.quad([xa+.06,ya,za],[xb-.06,ya,za],[xb-.06,yb,zb],[xa+.06,yb,zb]);}
  for(const x of [x0,x1])for(let k=0;k<panes;k++){const [ya,za]=arc(k/panes),[yb,zb]=arc((k+1)/panes);m.mat(WINDOWS,3,46,k).col(P.cream).quad([x,foot,za],[x,foot,zb],[x,yb,zb],[x,ya,za]);}
  // Shafts of evening light through the broken panes.
  for(let k=0;k<(big?9:4);k++){const x=x0+(x1-x0)*(.12+.8*rnd()),z=cz+(rnd()-.5)*R*.9,w=1.4+rnd()*2.4,y=foot+rise*.82,dx=(y-G)*.95;for(const [ox,oz] of [[0,w/2],[w/2,0]]){sheer.col(hex('ffd9a0'),.17);const A=[x+ox,y,z+oz],B=[x-ox,y,z-oz],D=[x-ox*1.5+dx,G+.1,z-oz*1.5+dx*.12],E=[x+ox*1.5+dx,G+.1,z+oz*1.5+dx*.12];const at=sheer.n;sheer.quad(A,B,D,E);for(const q of [2,4,5])sheer.bytes[(at+q)*24+19]=6;}}
  // Stalls along the walls: boxes of light bulbs, shells, clocks.
  for(let b=1;b<bays;b++){for(const s of [-1,1]){if(rnd()<.35)continue;const x=x0+(x1-x0)*b/bays,z=s<0?z0+1.35:z1-1.35;if(abs(x-67*C)<4&&s>0)continue;const c=[P.red,P.mustard,P.turquoise,P.pink,P.coral][floor(rnd()*5)];m.mat(PAINT,70,10,b).col(P.wood).box(x,G,z,2.9,.86,1.3);m.mat(PAINT,10,0,1);for(let q=0;q<7;q++){m.col([P.cream,P.gold,P.coral,P.teal,P.pink][floor(rnd()*5)]).ball(x-1.1+rnd()*2.2,G+.98,z+(rnd()-.5)*.8,.13+.08*rnd(),.12,.14,6,4);}
    if(rnd()<.6){for(let q=0;q<4;q++)m.col(q%2?c:P.cream).quad([x-1.5+q*.75,G+2.7,z-s*.1],[x-.75+q*.75,G+2.7,z-s*.1],[x-.75+q*.75,G+2.25,z-s*1.3],[x-1.5+q*.75,G+2.25,z-s*1.3]);m.col(P.wood).strut([x-1.45,G,z],[x-1.45,G+2.7,z],.05);m.strut([x+1.45,G,z],[x+1.45,G+2.7,z],.05);}
    if(rnd()<.5){m.mat(SHINE,20,0,b*9).col(WARM,1).ball(x,G+2.0,z-s*.8,.17,.2,.17,6,4);glow(x,G+2,z-s*.8,5,WARM,1);}}}
  const front=h.doors[0],dx=front[0]*C;sign(big?'見るだけの市場':'乾いた魚・海の音',dx,G+6.6,z1+.62,big?11:8,1.9,0,'neon');
 }
 // The whale: a real skeleton's order of bones, hung with lamps between the ribs.
 {
  const m=single(),x=67*C,z=36*C,y=G+7.4,B=hex('f1e7d2');m.mat(PAINT,14,20,8).col(B);const spine=t=>[x-15+30*t,y+1.5*sin(t*PI*1.1+.1)-.9*t,z+1.1*sin(t*2.6)];
  let p=spine(.16);for(let k=1;k<=34;k++){const t=.16+.84*k/34,q=spine(t),r=.34*(1.15-t);m.strut(p,q,r*.62);m.strut([q[0],q[1],q[2]],[q[0]+.18,q[1]+.95*(1.1-t),q[2]],r*.5,.03);if(k%2)m.strut([q[0],q[1],q[2]-r*2.4],[q[0],q[1],q[2]+r*2.4],r*.4);p=q;}
  for(let k=0;k<13;k++){const t=.2+k*.029,c=spine(t),w=2.35*sin((k+2.6)/15.6*PI);for(const s of [-1,1]){let a=c;for(let q=1;q<=7;q++){const u=q/7*2.5,b=[c[0]+q*.09,c[1]+.25-(1-cos(u))*w*.98,c[2]+s*sin(u)*w];m.strut(a,b,.095-.008*q,.088-.008*q);a=b;}}}
  const h=spine(.15);for(const s of [-1,1]){m.path([[h[0]+.5,h[1]+.5,z+s*.5+.4],[h[0]-1.4,h[1]+.2,z+s*1.25+.3],[h[0]-4.2,h[1]-.35,z+s*.8+.1],[h[0]-7,h[1]-1.15,z+.05]],.2);m.path([[h[0]+.2,h[1]-1.3,z+s*1.3+.4],[h[0]-3,h[1]-2.2,z+s*1.6+.2],[h[0]-6.8,h[1]-1.9,z+s*.15]],.15);}
  m.ball(h[0]-.2,h[1]+.2,z+.35,1.5,.95,1.15,10,6);const tail=spine(1);for(const s of [-1,1])m.path([tail,[tail[0]+1.3,tail[1]-.2,tail[2]+s*1.6],[tail[0]+2.1,tail[1]-.4,tail[2]+s*2.7]],.09);
  const f=spine(.24);for(const s of [-1,1])m.path([[f[0],f[1]-1.4,f[2]+s*2],[f[0]+1.3,f[1]-2.6,f[2]+s*3.2],[f[0]+2.9,f[1]-3.2,f[2]+s*3.8]],.13);
  m.mat(PAINT,80,0,1).col(P.steel);for(const t of [.05,.3,.62,.92]){const q=spine(t);m.strut([q[0],q[1]+.3,q[2]],[q[0],G+14.4,q[2]],.025);}
  for(let k=0;k<11;k++){const q=spine(.22+k*.07),yy=q[1]-1.1-.5*sin(k*2);m.mat(SHINE,15,0,k*21).col(k%4===1?COOL:WARM,1).ball(q[0],yy,q[2],.13,.15,.13,6,4);glow(q[0],yy,q[2],4.6,k%4===1?COOL:WARM,1);}
 }

 // ---- The slipway: a hull still in its frames, two hammerhead cranes ----
 {
  const m=single(),x=91*C,z0=26.2*C,z1=37.0*C,L=z1-z0,deckY=11.5,ring=t=>{const f=min(1,(t+.02)*2.7)**.6*min(1,(1.07-t)*4.2)**.5,w=8.2*f,keel=1.2+3.4*max(0,.16-t)*4,pts=[];for(const a of [-1,-.98,-.9,-.66,-.3,0,.3,.66,.9,.98,1]){const u=abs(a);pts.push([x+Math.sign(a)*w*(1-(1-u)**2.2)**.6,keel+(deckY+1.8*max(0,.3-t)*3-keel)*u**2.6,z0+L*t]);}return pts;};
  const n=26,rings=[];for(let k=0;k<=n;k++)rings.push(ring(k/n));
  for(let k=0;k<=n;k++){m.mat(PAINT,170,10,k).col(k>15?hex('c06a44'):P.rust).path(rings[k],.16);if(k>=13&&k%2===0)m.strut(rings[k][0],rings[k][10],.13);}
  // The bow has its skin; aft the plates give way to bare ribs and evening light.
  for(let k=0;k<n;k++)for(let q=0;q<10;q++){const done=k<12?1:k<19?.85-(k-12)*.12-(q>4?.05:0):0;if(rnd()>done)continue;const low=q>=3&&q<=6,c=low?hex('9e4334'):blend(hex('45618a'),hex('6b86a4'),rnd()*.5);m.mat(PAINT,90,30,k*3+q).col(c).quad(rings[k][q],rings[k+1][q],rings[k+1][q+1],rings[k][q+1]);}
  m.mat(PAINT,140,30,3).col(P.wood);for(let k=0;k<11;k++){const a=ring(k/n)[0],b=ring(k/n)[10],c=ring((k+1)/n)[0],d=ring((k+1)/n)[10];m.quad(a,c,d,b);}
  m.mat(PAINT,60,20,1).col(WHITE).box(x,deckY,z0+L*.30,8,3.4,9);m.box(x,deckY+3.4,z0+L*.28,5.6,2.6,5);m.mat(SHINE,20,0,4).col(WARM,.9).box(x,deckY+4.2,z0+L*.28+2.52,4.4,1.1,.06);glow(x,deckY+4.8,z0+L*.28+3,9,WARM,1);
  for(let k=0;k<9;k++)for(const s of [-1,1])m.mat(PAINT,120,60,k).col(P.wood).strut([x+s*8.6,-1,z0+L*(.2+k*.09)],[x+s*7,5.4,z0+L*(.2+k*.09)],.2);
  sign('ゆうなぎま',x-8.5,9.0,z0+L*.24,7.5,1.7,-PI/2,'paint');sign('ゆうなぎま',x+8.5,9.0,z0+L*.24,7.5,1.7,PI/2,'paint');
  // Sparks of the last welder.
  for(let k=0;k<5;k++)glow(x-6+rnd()*2,3+rnd()*2.2,z1-6+rnd()*3,2.4,COOL,2);
  for(const l of kindOf('crane')){const c=single(),y=ground(l.x,l.z),h=l.h,col=l.i<90?P.red:P.turquoise,yaw=l.i<90?.24:PI+.42;c.mat(PAINT,120,20,l.i).col(col);lattice(c,[l.x,y-.5,l.z],[l.x,y+h*.72,l.z],3.0,2.0,7,.24);c.mat(PAINT,60,80,1).col(P.concrete).box(l.x,y-.6,l.z,7.2,1,7.2);
   c.at(l.x,y+h*.72,l.z,yaw).mat(PAINT,120,20,2).col(col);c.lathe(0,0,0,[[2.6,0],[2.6,.9],[0,.9]],12);const J=30,B=-13;for(const s of [-1.3,1.3]){c.strut([B,3.4,s],[J,3.4,s],.2);c.strut([B,1.2,s],[J*.96,1.2,s],.17);for(let k=0;k<17;k++){const a=B+(J-B)*k/17,b=B+(J-B)*(k+1)/17;c.strut([a,k%2?3.4:1.2,s],[b,k%2?1.2:3.4,s],.08);}}for(let k=0;k<11;k++){const a=B+(J-B)*k/10;c.strut([a,3.4,-1.3],[a,3.4,1.3],.08);}
   c.strut([-1.4,3.4,0],[0,10.5,0],.18);c.strut([1.4,3.4,0],[0,10.5,0],.18);c.strut([0,10.5,0],[J*.72,3.5,0],.07);c.strut([0,10.5,0],[B*.9,3.5,0],.07);c.mat(PAINT,90,60,1).col(P.concrete).box(B+1.6,-1.8,0,4.4,3,3.4);c.mat(PAINT,60,10,1).col(P.cream).box(2.8,-1.2,1.9,2.4,2.3,1.9);c.mat(SHINE,40,0,2).col(WARM,1).box(4.02,-.7,1.9,.06,1.2,1.5);
   c.mat(PAINT,100,0,1).col(P.ink).strut([J*.7,1.2,0],[J*.7,-11,0],.05);c.torus(J*.7,-11.8,0,.6,.14,10,5,'z');const top=c.go([J,4.2,0]),lamp=c.go([4.6,-.2,1.9]);c.end();glow(...top,10,hex('ff5a48'),2);glow(...lamp,9,WARM,1);
   c.mat(LEAF,0,0,1).leaves(rnd,l.x,y+h*.75,l.z,2.7,1.2,2.7,18,.7,LEAVES.tree);}
 }

 // ---- The covered street ----
 {
  const x0=(bayArcade.i0-.5)*C,x1=(bayArcade.i1+.5)*C,z=bayArcade.j*C,y=G+8.4,W=C*.5+.7,n=round((x1-x0)/3.75),seg=8,arc=t=>[y+sin(t*PI)*2.6,z-cos(t*PI)*W],TINT=[hex('ffb27a'),hex('ff8f9a'),hex('8fd0c4'),hex('ffe09a'),hex('b79ade'),hex('9cc4ea')];
  for(let b=0;b<=n;b++){const x=x0+(x1-x0)*b/n,m=mesh(x,z);m.mat(PAINT,110,20,b).col(P.teal);for(let k=0;k<seg;k++){const [ya,za]=arc(k/seg),[yb,zb]=arc((k+1)/seg);m.strut([x,ya,za],[x,yb,zb],.11);}m.strut([x,y,z-W],[x,y,z+W],.05);
   if(b<n)for(let k=0;k<seg;k++){if(rnd()<.20)continue;const xb=x0+(x1-x0)*(b+1)/n,[ya,za]=arc(k/seg),[yb,zb]=arc((k+1)/seg),c=TINT[(b*2+k*3+floor(rnd()*2))%6];m.mat(PAINT,14,20,b+k).col(c,.34).quad([x+.08,ya,za],[xb-.08,ya,za],[xb-.08,yb,zb],[x+.08,yb,zb]);}
   // Paper lamps on strings; some have been lit every evening.
   if(b<n)for(const s of [-1,0,1]){const lx=x+1.9,lz=z+s*1.75,ly=G+5.9+.35*cos(b*1.7+s)-abs(s)*.1,lit=rnd()<.68,c=[hex('ff9d7a'),hex('ffcf86'),hex('ffb0b8')][(b+s+3)%3];m.mat(PAINT,0,0,1).col(P.ink).strut([lx,ly+.45,lz],[lx,y+.5,lz],.014);m.mat(lit?SHINE:PAINT,12,0,b*13+s*40).col(c,lit?1:0).ball(lx,ly,lz,.36,.44,.36,9,6);m.mat(PAINT,0,0,1).col(P.ink).lathe(lx,ly+.38,lz,[[.17,0],[.17,.09],[0,.09]],7);if(lit)glow(lx,ly,lz,6.5,c,1);}}
  for(const [x,s] of [[x0-.4,-1],[x1+.4,1]]){const m=mesh(x,z);m.mat(PAINT,70,20,5).col(P.red);for(const o of [-1,1])m.box(x,G-.3,z+o*(W+.1),.8,9.4,.8);m.col(P.cream).box(x,G+8.6,z,.9,2.3,W*2+1.6);const rays=11;for(let k=0;k<rays;k++){const a=PI*(k+.5)/rays;m.mat(k%2?PAINT:SHINE,10,0,k*20).col(k%2?P.coral:P.gold,k%2?0:.8).strut([x+s*.05,G+10.9+sin(a)*1.2,z+cos(a)*1.6],[x+s*.05,G+10.9+sin(a)*3.3,z+cos(a)*4.2],.09);}
   sign('有明銀座',x+s*.52,G+9.75,z,8.2,1.85,s*PI/2,'neon');glow(x+s*1.2,G+9.8,z,17,ROSE,1);}
 }

 // ---- Bath house and water tower ----
 for(const l of kindOf('sento')){
  const m=single(),y=G,w=13.4,d=12.4;m.mat(PAINT,30,40,1).col(P.cream).box(l.x,y-.4,l.z,w,4.9,d,.85);m.mat(PAINT,30,30,2).col(P.wood);for(let k=0;k<9;k++)m.box(l.x-w/2+.5+k*(w-1)/8,y-.2,l.z-d/2-.04,.24,4.6,.16);
  const roof=(cx,cz,rw,rd,b,h)=>{m.mat(PAINT,40,110,3).col(hex('5d6f80'));const S=10;for(const s of [-1,1])for(let k=0;k<S;k++){const f=t=>[cz+s*rd/2*(1-t),b+h*t**1.5];const [za,ya]=f(k/S),[zb,yb]=f((k+1)/S);m.quad([cx-rw/2,ya,za],[cx+rw/2,ya,za],[cx+rw/2,yb,zb],[cx-rw/2,yb,zb]);}m.col(P.cream);for(const s of [-1,1])for(let k=0;k<S;k++){const f=t=>[rd/2*(1-t),b+h*t**1.5],[za,ya]=f(k/S),[zb,yb]=f((k+1)/S);m.quad([cx+s*(rw/2-.5),b,cz-za],[cx+s*(rw/2-.5),b,cz+za],[cx+s*(rw/2-.5),yb,cz+zb],[cx+s*(rw/2-.5),yb,cz-zb]);void ya;}m.col(hex('44525f')).box(cx,b+h-.15,cz,rw+.6,.5,.7);};
  roof(l.x,l.z,w+2.4,d+3.6,y+4.3,4.4);m.at(l.x,0,l.z-d/2-1.1,PI/2);{const cx=l.x,cz=l.z;void cx;void cz;m.end();}
  m.mat(PAINT,20,20,5).col(P.red).quad([l.x-2,y+.1,l.z-d/2-.2],[l.x+2,y+.1,l.z-d/2-.2],[l.x+2,y+2.4,l.z-d/2-.2],[l.x-2,y+2.4,l.z-d/2-.2]);sign('ゆ',l.x,y+2.5,l.z-d/2-.42,4.6,1.7,PI,'noren');sign('ゆ',l.x-w/2-.12,y+3,l.z,4.6,1.7,-PI/2,'noren');glow(l.x,y+2.6,l.z-d/2-1.2,12,WARM,1);glow(l.x-w/2-1,y+2.6,l.z,10,WARM,1);
  const cx=l.x+4.4,cz=l.z+3.6;m.mat(PAINT,60,40,6).col(P.pale).lathe(cx,y,cz,[[1.25,0],[1.05,14],[.85,27],[.98,27.2],[.98,27.9],[.7,27.9]],12);m.mat(PAINT,30,10,6).col(P.red).lathe(cx,y+23.4,cz,[[.95,0],[.91,1.5]],12);sign('ゆ',cx-1.2,y+15.4,cz,2,6.6,-PI/2,'tall');sign('ゆ',cx,y+15.4,cz-1.2,2,6.6,PI,'tall');
 }
 for(const l of kindOf('watertower')){const m=single(),y=ground(l.x,l.z);m.mat(PAINT,110,20,1).col(P.teal);for(let k=0;k<6;k++){const a=k/6*PI*2;m.strut([l.x+cos(a)*3,y-.4,l.z+sin(a)*3],[l.x+cos(a)*1.9,y+19,l.z+sin(a)*1.9],.17);for(let q=0;q<4;q++){const b=(k+1)/6*PI*2,r0=3-1.1*q/4,r1=3-1.1*(q+1)/4;m.strut([l.x+cos(a)*r0,y+q*4.75,l.z+sin(a)*r0],[l.x+cos(b)*r1,y+(q+1)*4.75,l.z+sin(b)*r1],.06);}}m.lathe(l.x,y,l.z,[[.5,0],[.5,19]],8);
  for(let k=0;k<10;k++)m.mat(PAINT,90,30,3).col(k%2?P.red:P.cream).lathe(l.x,y+18.4,l.z,[[1.9,0],[4.1,1.6],[4.6,3.6],[4.3,5.6],[3,7.2],[.3,8]],3,k/10*PI*2,(k+1)/10*PI*2);m.mat(PAINT,120,0,1).col(P.steel).torus(l.x,y+21.4,l.z,5,.07,24,4);m.strut([l.x,y+26,l.z],[l.x,y+30,l.z],.06);glow(l.x,y+30,l.z,8,hex('ff5a48'),2);}

 // ---- Cosmos square: a trail of metal, and the small ship at its end ----
 for(const l of kindOf('monument')){
  const m=single(),y=ground(l.x,l.z);m.mat(MOSAIC,0,0,1).col(P.turquoise).box(l.x,y-.5,l.z,6.4,1.7,13.4);m.mat(PAINT,40,60,1).col(P.pale).box(l.x,y+1.2,l.z,5.4,.5,12);
  const at=t=>[l.x-1.5+13*t**2.6,y+1.6+44*t**.92,l.z],rings=[];for(let k=0;k<=20;k++){const t=k/20,p=at(t),w=(1-t)**1.25*4.9+.16,d=(1-t)**1.1*1.5+.13;rings.push([[p[0]-d,p[1],p[2]],[p[0]-d*.1,p[1],p[2]+w],[p[0]+d*.7,p[1],p[2]],[p[0]-d*.1,p[1],p[2]-w]]);}
  m.mat(PANEL,26,0,44).col(hex('d9d4cc')).loft(rings);const e=at(1);
  m.at(e[0]+.35,e[1],e[2],0,1,0,-.42).mat(PANEL,0,0,2).col(hex('f0dfc0')).lathe(0,0,0,[[.55,0],[.95,.9],[.95,3.2],[.55,4.9],[.05,6.1]],10);for(let k=0;k<4;k++){const a=k/4*PI*2+.4;m.mat(PAINT,20,0,1).col(P.red).tri([cos(a)*.8,1.6,sin(a)*.8],[cos(a)*2.1,-.7,sin(a)*2.1],[cos(a)*.5,.2,sin(a)*.5]);}m.end();
  glow(e[0]-.2,e[1]-.4,e[2],16,WARM,1);for(let k=0;k<8;k++){const p=at(.1+k*.11);glow(p[0]-1.7*(1-k/9),p[1],p[2]+(k%2?-1:1)*(1-k/9)*4,4.6,k%2?COOL:WARM,1);}
  for(const s of [-1,1])for(let k=0;k<5;k++){ // figures in relief looking up
   m.mat(PAINT,30,30,k).col(BRASS);const z=l.z+s*(1.4+k*1.05),x=l.x-3.3;m.lathe(x,y+1.2,z,[[.34,0],[.27,.9],[.36,1.6],[.1,1.8]],7);m.ball(x-.05,y+3.15,z,.2,.24,.2,7,5);m.strut([x,y+2.7,z],[x-.6,y+3.5+.12*k,z+s*.1],.08);}
 }
 // The saucer hall: a floating ring around a round pool.
 {
  const m=single(),x=84*C,z=73.5*C,y=G,gate=a=>{const px=cos(a),pz=sin(a);return px<-.9&&abs(pz*28+3.75)<4.4||abs(px*28)<4.3;};
  const seg=72;for(let k=0;k<seg;k++){const a=k/seg*PI*2,b=(k+1)/seg*PI*2,mid=(a+b)/2;
   m.mat(PANEL,44,0,5).col(hex('dfe0da')).lathe(x,y+5.6,z,[[31.5,0],[36.6,2.0],[38.2,3.4],[36.8,4.5],[30,6.0],[24.4,6.2],[23.1,5.2],[23.1,0],[31.5,0]],1,a,b);
   if(k%2===0){const c=k%6===0?COOL:WARM,lit=rnd()<.75;m.mat(lit?SHINE:PAINT,16,0,k*5).col(lit?c:P.ink,lit?1:0).ball(x+cos(mid)*37.1,y+8.4,z+sin(mid)*37.1,.75,.42,.75,8,5);if(lit)glow(x+cos(mid)*37.9,y+8.4,z+sin(mid)*37.9,6,c,1);}
   if(gate(mid))continue;m.mat(PAINT,40,110,k&7).col(P.pale).lathe(x,y-1.2,z,[[32,0],[31.2,2],[30.6,6.9]],1,a,b);m.mat(MOSAIC,0,0,2).col([P.turquoise,P.coral,P.mustard,P.cream,P.ink,P.teal][k%6]).lathe(x,y-1.4,z,[[23.5,0],[23.5,7.1]],1,a,b);
   const e=k/seg*PI*2;if(gate(e-.05)||gate(e+.05)){m.mat(PAINT,40,60,2).col(P.coral);m.strut([x+cos(e)*23,y-1,z+sin(e)*23],[x+cos(e)*23,y+5.8,z+sin(e)*23],.5);m.strut([x+cos(e)*31.5,y-1,z+sin(e)*31.5],[x+cos(e)*31.5,y+5.8,z+sin(e)*31.5],.5);m.quad([x+cos(e)*23,y-1,z+sin(e)*23],[x+cos(e)*31.5,y-1,z+sin(e)*31.5],[x+cos(e)*31.5,y+5.7,z+sin(e)*31.5],[x+cos(e)*23,y+5.7,z+sin(e)*23]);}}
  // Struts and one broken bay; a chandelier of glass floats over the pool.
  for(let k=0;k<30;k++){const a=k/30*PI*2,r=3+12*rnd(),h=y+7+6*rnd(),c=[WARM,COOL,ROSE,hex('ffe9b0')][k%4],s=.28+.34*rnd();m.mat(SHINE,10,0,k*8).col(c,.9).ball(x+cos(a)*r,h,z+sin(a)*r,s,s*1.15,s,8,6);glow(x+cos(a)*r,h,z+sin(a)*r,6+s*8,c,1);m.mat(PAINT,0,0,1).col(P.steel).strut([x+cos(a)*r,h+s,z+sin(a)*r],[x+cos(a)*23,y+11.2,z+sin(a)*23],.013);}
  m.mat(PAINT,60,20,1).col(P.steel);for(let k=0;k<12;k++){const a=k/12*PI*2;m.strut([x+cos(a)*23,y+11.2,z+sin(a)*23],[x,y+15.4,z],.05);}m.torus(x,y+15.4,z,1.7,.12,16,5);m.strut([x,y+15.4,z],[x,y+24,z],.1);m.ball(x,y+24.4,z,.6);glow(x,y+24.4,z,12,hex('ff5a48'),2);
 }
 // The inverted hall: four pyramids standing on their points over still water.
 {
  const m=single(),legs=kindOf('pyramidLeg'),y=G;for(const l of legs){
   const lift=y+5.4,top=y+25.6,half=20.1,foot=3.1,S=[[-1,-1],[1,-1],[1,1],[-1,1]];
   m.mat(PAINT,60,90,l.i).col(P.concrete).box(l.x,-.8,l.z,5.9,lift+.9,5.9,.75);
   for(let e=0;e<4;e++){const a=S[e],b=S[(e+1)%4],n=5;for(let r=0;r<n;r++){const t0=r/n,t1=(r+1)/n,w0=foot+(half-foot)*t0,w1=foot+(half-foot)*t1,h0=lift+(top-lift)*t0,h1=lift+(top-lift)*t1,A=[l.x+a[0]*w0,h0,l.z+a[1]*w0],B=[l.x+b[0]*w0,h0,l.z+b[1]*w0],D=[l.x+b[0]*w1,h1,l.z+b[1]*w1],E=[l.x+a[0]*w1,h1,l.z+a[1]*w1],lost=rnd()<.07&&r>1;if(lost){m.mat(PAINT,170,20,r).col(P.rust);for(let q=0;q<=4;q++){const u=q/4,p=(U,V)=>[U[0]+(V[0]-U[0])*u,U[1]+(V[1]-U[1])*u,U[2]+(V[2]-U[2])*u];m.strut(p(A,B),p(E,D),.14);}glow((A[0]+D[0])/2,(h0+h1)/2,(A[2]+D[2])/2,14,WARM,1);}else m.mat(PANEL,52,0,(l.i*5+e*11+r)&255).col(hex('cfd2d4')).quad(A,B,D,E);}
    // A line of light along every arris, still burning.
    m.mat(SHINE,14,0,e*40+l.j).col(e%2?WARM:COOL,1).strut([l.x+a[0]*(foot+.05),lift,l.z+a[1]*(foot+.05)],[l.x+a[0]*(half+.05),top,l.z+a[1]*(half+.05)],.09);for(let q=1;q<5;q++){const t=q/5,w=foot+(half-foot)*t;glow(l.x+a[0]*w,lift+(top-lift)*t,l.z+a[1]*w,5.2,e%2?WARM:COOL,1);}}
   m.mat(PAINT,60,130,2).col(P.concrete).quad([l.x-half,top,l.z-half],[l.x-half,top,l.z+half],[l.x+half,top,l.z+half],[l.x+half,top,l.z-half]);for(let e=0;e<4;e++){const a=S[e],b=S[(e+1)%4];m.quad([l.x+a[0]*half,top,l.z+a[1]*half],[l.x+b[0]*half,top,l.z+b[1]*half],[l.x+b[0]*half,top+1.6,l.z+b[1]*half],[l.x+a[0]*half,top+1.6,l.z+a[1]*half]);}
   for(let k=0;k<7;k++)m.mat(LEAF,0,0,k).leaves(rnd,l.x+(rnd()-.5)*34,top+1.8,l.z+(rnd()-.5)*34,3,1.7,3,18,1,LEAVES[rnd()<.3?'cherry':'tree']);
   for(let k=0;k<6;k++){const a=rnd()*PI*2;let p=[l.x+cos(a)*half*.96,top+.4,l.z+sin(a)*half*.96];if(abs(cos(a))<.7&&abs(sin(a))<.7)continue;m.mat(LEAF,0,0,k);for(let q=0;q<7;q++){const s=.55-.05*q;m.col(LEAVES.tree[q%3]).quad([p[0]-s,p[1]-q*1.2,p[2]-s*.3],[p[0],p[1]-q*1.2-.6,p[2]],[p[0]+s,p[1]-q*1.2,p[2]+s*.3],[p[0],p[1]-q*1.2+.6,p[2]]);}}
  }
  // A great saw stands in the ground beside the hall? No: a red hand of a clock, pointing at the horizon.
  const sx=62.6*C,sz=81.4*C;m.mat(PAINT,70,10,1).col(P.red).at(sx,ground(sx,sz)-.6,sz,PI/2,1,0,.62).box(0,0,0,1.0,17,.5);m.box(0,17,0,2.4,.6,.6);m.end();
  for(let k=0;k<34;k++)glow((64.8+10.4*rnd())*C,.7+rnd()*4.6,(81.8+6.4*rnd())*C,3.4+rnd()*2.6,[WARM,COOL,ROSE][k%3],3);
 }

 // ---- The slow wheel ----
 {
  const x=37*C,z=82.5*C,y=33.5,R=26.5,m=single();m.mat(PAINT,120,30,1).col(P.pale);
  for(const l of kindOf('wheelLeg')){const s=l.x<x?-1:1,b=ground(l.x,l.z);m.strut([l.x,b-.6,l.z],[x+s*3.4,y,z],.55,.38);m.mat(PAINT,40,150,1).col(P.concrete).box(l.x,b-.6,l.z,4.6,1.5,4.6);m.mat(PAINT,120,30,1).col(P.pale);}
  m.at(x,y,z,0,1,0,PI/2).lathe(0,-4.2,0,[[0,0],[1.5,0],[1.5,8.4],[0,8.4]],14).end();for(const s of [-1,1])m.strut([x+s*6.2,14,z-7.4],[x+s*6.2,14,z+7.4],.2);
  const w=new Mesh();w.mat(PAINT,130,10,2).col(P.pale);const N=24;for(const s of [-1.7,1.7]){for(const r of [R,R-3.1])for(let k=0;k<48;k++){if(r<R&&(k*7)%31===4)continue;const a=k/48*PI*2,b=(k+1)/48*PI*2;w.strut([s,cos(a)*r,sin(a)*r],[s,cos(b)*r,sin(b)*r],.13);}for(let k=0;k<N;k++){const a=k/N*PI*2,b=(k+.5)/N*PI*2;w.strut([s,cos(a)*R,sin(a)*R],[s,cos(b)*(R-3.1),sin(b)*(R-3.1)],.08);if(k%2===0)w.strut([s*.9,0,0],[s,cos(a)*(R-3.1),sin(a)*(R-3.1)],.075);}}
  const RIM=[hex('ff8f9a'),hex('ffc46a'),hex('fff0b0'),hex('a0e6c4'),hex('90c4ff'),hex('cfa2ff')];for(let k=0;k<N;k++){const a=k/N*PI*2;w.mat(PAINT,110,0,1).col(P.pale).strut([-1.7,cos(a)*R,sin(a)*R],[1.7,cos(a)*R,sin(a)*R],.1);if(k%5!==3){w.mat(SHINE,20,0,k*11).col(RIM[k%6],1);for(const s of [-1.9,1.9])w.ball(s,cos(a)*(R-1.5),sin(a)*(R-1.5),.4,.4,.4,7,5);}}
  const turn=(t,extra=0)=>t*.011+.35+extra,wheel=w.done(),base={x,y,z,r:R+5,range:1500,mirror:true};
  movers.push({...wheel,...base,place(t,draw){const a=turn(t),c=cos(a),s=sin(a);draw([x,y,z],[1,0,0,0,c,s,0,-s,c]);}});
  const cabin=(c,lit)=>{const b=new Mesh();b.mat(PAINT,70,20,3).col(c).lathe(0,-3.6,0,[[.3,0],[1.15,.25],[1.35,.95]],10);b.lathe(0,-1.35,0,[[1.35,0],[1.1,.5],[.2,.75]],10);b.mat(lit?SHINE:PANEL,lit?6:0,0,lit?9:1).col(lit?hex('ffcf86'):hex('8fb4bc'),lit?1:0).lathe(0,-2.65,0,[[1.3,0],[1.3,1.3]],10);b.mat(PAINT,70,0,1).col(P.steel);for(let k=0;k<5;k++){const a=k/5*PI*2;b.strut([cos(a)*1.33,-2.7,sin(a)*1.33],[cos(a)*1.33,-1.3,sin(a)*1.33],.05);}b.strut([0,-.7,0],[0,0,0],.09);return b.done();};
  const place=list=>(t,draw)=>{for(const k of list){const a=turn(t)+k/N*PI*2;draw([x,y+cos(a)*R,z+sin(a)*R]);}};
  // Row by row the colours of the evening; three are lost, and one keeps its window warm.
  movers.push({...cabin(P.coral),...base,mirror:false,place:place([2,6,10,14,18,22])},{...cabin(P.turquoise),...base,mirror:false,place:place([0,4,8,16,20])},{...cabin(P.mustard),...base,mirror:false,place:place([12,1,9])},{...cabin(P.pink),...base,mirror:false,place:place([5,15,19])},{...cabin(P.cream,true),...base,place:place([23])});
  glow(x-4.6,y,z,14,ROSE,1);glow(x+4.6,y,z,14,ROSE,1);
 }

 // ---- The sphere tower: a ball of old broadcasts between two unlike towers ----
 {
  const a=lot('sphereWest'),b=lot('sphereEast'),m=single(),sx=(a.x+b.x)/2,sy=G+31,z=a.z,R=10.5;
  m.mat(WINDOWS,2,54,31).col(hex('c9c5bc'));for(let k=0;k<16;k++){const u=k/16*PI*2,v=(k+1)/16*PI*2;m.quad([a.x+cos(v)*9.6,G-.6,a.z+sin(v)*9.6],[a.x+cos(u)*9.6,G-.6,a.z+sin(u)*9.6],[a.x+cos(u)*9.6,G+46,a.z+sin(u)*9.6],[a.x+cos(v)*9.6,G+46,a.z+sin(v)*9.6],[.8,.8,1,1]);}m.mat(PAINT,60,80,1).col(P.concrete).lathe(a.x,G+46,a.z,[[10.2,0],[10.2,1],[7,1.4],[0,1.6]],16);for(let k=0;k<5;k++)m.mat(PAINT,60,60,k).col(tone(P.pale,.95)).torus(a.x,G+7+k*9,a.z,9.8,.32,22,5);
  m.mat(WINDOWS,0,54,87).col(hex('d3b4a2')).box(b.x,G-.6,b.z,17,30.6,18,.8,P.concrete);m.mat(PAINT,120,60,2).col(P.concrete);for(let f=0;f<4;f++){m.box(b.x,G+30+f*3,b.z,17-f*.8,.35,18-f*1.2);for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,1],[0,-1]])if(rnd()<.86)m.strut([b.x+u*7.6,G+30+f*3,b.z+v*8],[b.x+u*7.6,G+33+f*3,b.z+v*8],.3);}
  for(const [y,w] of [[G+12,3.2],[G+22,3.2],[G+37,2.6]]){m.mat(PAINT,120,20,3).col(P.teal);for(const s of [-w,w]){m.strut([a.x+8,y,z+s],[b.x-8,y,z+s],.26);m.strut([a.x+8,y+3,z+s],[b.x-8,y+3,z+s],.26);for(let k=0;k<11;k++){const x0=a.x+8+(b.x-a.x-16)*k/11,x1=a.x+8+(b.x-a.x-16)*(k+1)/11;m.strut([x0,k%2?y:y+3,z+s],[x1,k%2?y+3:y,z+s],.12);}}for(let k=0;k<12;k++){const X=a.x+8+(b.x-a.x-16)*k/11;m.strut([X,y,z-w],[X,y,z+w],.12);if(k%3===1)m.mat(LEAF,0,0,k).leaves(rnd,X,y+.2,z,1.8,1,2.4,12,.7,LEAVES.tree).mat(PAINT,120,20,3).col(P.teal);}}
  m.mat(PANEL,0,1,61).col(hex('e3c8a8')).ball(sx,sy,z,R,R,R,28,18);m.mat(PAINT,120,10,1).col(P.rust).torus(sx,sy,z,R+.25,.34,44,6);m.torus(sx,sy,z,R+1.8,.13,40,5,'y',k=>k%11!==4);
  for(let k=0;k<16;k++){const t=k/16*PI*2,lit=k%4!==2;m.mat(lit?SHINE:PAINT,18,0,k*15).col(lit?(k%2?WARM:COOL):P.ink,lit?1:0).ball(sx+cos(t)*(R+.35),sy-3.1,z+sin(t)*(R-.5),.42,.42,.42,7,5);if(lit)glow(sx+cos(t)*(R+.6),sy-3.1,z+sin(t)*(R-.2),6.5,k%2?WARM:COOL,1);}
  // The mast, and the test card that never went off the air.
  lattice(m.mat(PAINT,90,0,1).col(P.red),[a.x,G+47,a.z],[a.x,G+66,a.z],1.8,.4,7,.13);m.strut([a.x,G+66,a.z],[a.x,G+74,a.z],.08);glow(a.x,G+74,a.z,15,hex('ff5a48'),2);for(let k=0;k<3;k++)m.torus(a.x,G+52+k*4.4,a.z,2.6-k*.55,.09,18,4);
  sign('*test',a.x+2.2,G+17.6,a.z+9.9,8.6,6.5,0,'test');sign('*test',a.x+2.2,G+17.6,a.z-9.9,8.6,6.5,PI,'test');glow(a.x+2.2,G+17.6,a.z+11,24,COOL,1);glow(a.x+2.2,G+17.6,a.z-11,24,COOL,1);
  sign('*mural1',b.x+8.62,G+14.5,b.z,14,20,PI/2,'mural');spread(b.x-6,b.z-9.1,0,8,16,G,m);
 }
 // The capsule tower.
 for(const l of kindOf('capsule')){const m=single(),y=G,core=3;m.mat(PAINT,90,70,1).col(P.concrete).box(l.x,y-.5,l.z,core*2,l.h+3,core*2,.8);const r=bayRandom(91);let n=0;for(let f=0;f<12;f++)for(let e=0;e<4;e++)for(const o of [-1,1]){if(r()<.17+(f>9?.35:0))continue;const yy=y+1+f*3.0+(e%2)*1.4+(o>0?.6:0),a=e*PI/2,out=core+2.0+(r()<.12?.9:0),X=l.x+sin(a)*out+cos(a)*o*1.75,Z=l.z+cos(a)*out-sin(a)*o*1.75;m.at(X,yy,Z,a+(r()<.1?.18:0)).mat(PAINT,60+80*r(),50,n++).col(blend(P.cream,[P.concrete,P.coral,P.teal][n%3],r()*.35)).box(0,0,0,3.2,2.65,4,.86);const lit=r()<.32;m.mat(lit?SHINE:PANEL,lit?10:0,0,n*7).col(lit?WARM:hex('6f8d96'),lit?1:0);const pts=[];for(let k=0;k<=12;k++){const t=k/12*PI*2;pts.push([cos(t)*.78,1.32+sin(t)*.78,2.06]);}m.fan(pts);m.mat(PAINT,60,0,1).col(P.dark).torus(0,1.32,2.05,.84,.1,14,4,'z');const g=m.go([0,1.3,2.8]);m.end();if(lit)glow(...g,6.5,WARM,1);}roofThings(m,l.x,y+l.h+2,l.z,7,7,true);}

 // ---- The lantern bearer ----
 {
  const p=bayProps.find(q=>q.kind==='statue'),m=single(),y=ground(p.x,p.z),V=VERDIGRIS,w=(o,h)=>[p.x+o[0],y+h,p.z+o[1]];
  m.mat(PAINT,20,90,1).col(P.pale).box(p.x,y-.5,p.z,6.2,1.1,6.2);m.box(p.x,y+.6,p.z,4.8,.7,4.8);m.col(tone(P.pale,.94)).box(p.x,y+1.3,p.z,3.6,2.7,3.6);m.box(p.x,y+4,p.z,4.1,.45,4.1);
  m.mat(PAINT,14,60,8).col(V);const folds=14,rings=[];for(const [r,h,f] of [[1.55,4.4,.18],[1.38,5.4,.2],[1.12,7,.15],[.92,8.4,.1],[.86,9.2,.05],[1.0,10,.03],[.62,10.7,.02],[.3,10.95,0]]){const ring=[];for(let k=0;k<folds*2;k++){const a=k/(folds*2)*PI*2,q=r*(1+(k%2?f:-f));ring.push([p.x+cos(a)*q,y+h,p.z+sin(a)*q*.84]);}rings.push(ring);}m.loft(rings);
  m.ball(p.x,y+11.5,p.z,.5,.62,.52,10,8);m.col(tone(V,.9)).lathe(p.x+.05,y+10.8,p.z,[[.75,0],[.72,.7],[.5,1.35],[0,1.6]],12,PI*.62,PI*2.38);// a hood open to the west
  for(const s of [-1,1])m.col(V).path([w([-.1,s*.85],10.3),w([-1.1,s*.75],10.5),w([-1.9,s*.24],11.9)],.24);
  m.mat(PAINT,30,0,1).col(BRASS).lathe(p.x-2.05,y+11.8,p.z,[[.42,0],[.5,.12],[.1,.2]],8);m.lathe(p.x-2.05,y+13.1,p.z,[[.56,0],[.3,.4],[.05,.7]],8);for(let k=0;k<6;k++){const a=k/6*PI*2;m.strut([p.x-2.05+cos(a)*.44,y+11.95,p.z+sin(a)*.44],[p.x-2.05+cos(a)*.44,y+13.1,p.z+sin(a)*.44],.04);}m.mat(SHINE,30,0,5).col(WARM,1).ball(p.x-2.05,y+12.5,p.z,.33,.42,.33,8,6);glow(p.x-2.05,y+12.5,p.z,26,WARM,1);glow(p.x-2.05,y+12.5,p.z,9,hex('fff2c8'),1);
  m.mat(PAINT,20,0,1).col(P.wood);for(let k=0;k<14;k++){const a=rnd()*PI*2;m.strut([p.x-2.05+cos(a)*.5,y+13.6+rnd()*.2,p.z+sin(a)*.5],[p.x-2.05+cos(a+1.6)*.55,y+13.65+rnd()*.25,p.z+sin(a+1.6)*.55],.03);}
 }
 // ---- Battery number three: stone, cherry, fireflies ----
 {
  const x=30*C,z=48*C,y=ground(x,z);tree(x,z,'cherry',2.5,y);const m=mesh(x,z);for(let k=0;k<26;k++){const a=k/26*PI*2,r=4.4+(k%3)*.3,X=30.1*C+cos(a)*r*C*.96,Z=48.6*C+sin(a)*r*C*.62,i=X/C,j=Z/C;if(shoreDistance(i,j)<.3||shoreDistance(i,j)>1.4)continue;m.mat(PAINT,10,150,k).col(tone(P.concrete,.8+.2*rnd()));m.at(X,ground(X,Z)-.35,Z,a).box(0,0,0,1.6+rnd(),.9+.35*rnd(),1.5+rnd());m.end();}
  for(const [i,j,a] of [[27.6,46.6,-2.2],[27.2,48.8,-1.6],[28,50.8,-1]]){if(shoreDistance(i,j)<.6)continue;const X=i*C,Z=j*C,Y=ground(X,Z);m.mat(PAINT,60,120,2).col(P.concrete).lathe(X,Y-.2,Z,[[2,0],[2,.6],[1.4,.8],[0,.8]],14);m.at(X,Y+1.4,Z,a,1,.12).mat(PAINT,150,40,3).col(hex('4e5a5c')).strut([0,0,-1.4],[0,.1,2.6],.34,.22);m.end();}
  for(let k=0;k<44;k++)glow(x+(rnd()-.5)*50,y+.8+rnd()*3.6,48.6*C+(rnd()-.5)*32,2.4,k%3?hex('d8f08a'):hex('ffe9a0'),3);
 }
 // ---- The loop garden ----
 {
  const l=lot('loopTree'),y=ground(l.x,l.z);tree(l.x,l.z,'ginkgo',3.0,y);const m=mesh(l.x,l.z);m.mat(PAINT,20,130,1).col(P.pale).lathe(l.x,y-.3,l.z,[[3.4,0],[3.4,.85],[2.7,.85],[2.7,.4]],18);for(let k=0;k<22;k++){const a=rnd()*PI*2,r=5+rnd()*15;const X=l.x+cos(a)*r,Z=l.z+sin(a)*r*.9;if(bayRoads.has(key(round(X/C),round(Z/C))))continue;const gm=mesh(X,Z,'detail').mat(LEAF,0,0,k);gm.leaves(rnd,X,ground(X,Z)+.45,Z,1.1,.5,1.1,10,.36,[LEAVES.cherry,LEAVES.ginkgo,LEAVES.tree][k%3]);}
  for(let k=0;k<16;k++)glow(l.x+(rnd()-.5)*30,y+1+rnd()*6,l.z+(rnd()-.5)*30,3,WARM,3);
 }

 // ---- The stone ship on the cape ----
 for(const l of kindOf('ship')){
  const m=single(),y=G-.6,L=52,ring=t=>{const f=min(1,(1-t)*3.4+.02)**.62*min(1,t*6+.55),w=6.9*f,sheer0=1.8*t**3,x=l.x+L/2-L*t;return [[x,y,l.z-w*.72],[x,y+7.4+sheer0,l.z-w],[x,y+7.4+sheer0,l.z+w],[x,y,l.z+w*.72]];},rings=[];for(let k=0;k<=22;k++)rings.push(ring(k/22));
  m.mat(PAINT,46,80,1).col(WHITE);for(let k=0;k<22;k++){const A=rings[k],B=rings[k+1];m.quad(A[0],B[0],B[1],A[1]);m.quad(A[2],B[2],B[3],A[3]);m.col(tone(P.wood,1.05)).quad(A[1],B[1],B[2],A[2]);m.col(WHITE);}m.quad(...rings[0]);
  m.mat(PAINT,60,30,2).col(P.red);for(let k=0;k<22;k++){const A=rings[k],B=rings[k+1],lo=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],o=.05;for(const [a,b,c,d,s] of [[A[0],A[1],B[0],B[1],-1],[A[3],A[2],B[3],B[2],1]]){const u=lo(a,b,0),v=lo(a,b,.2),e=lo(c,d,.2),f=lo(c,d,0);for(const q of [u,v,e,f])q[2]+=s*o;m.quad(u,f,e,v);}}
  for(let k=1;k<18;k++)for(const s of [-1,1]){const p=ring(k/22+.02),X=p[0][0],Z=l.z+s*(abs(p[1][2]-l.z)*.93+.03),lit=(k*5+s)%7===2;m.mat(lit?SHINE:PANEL,6,0,k).col(lit?WARM:P.ink,lit?1:0);m.at(X,y+4.9,Z,s>0?0:PI);const pts=[];for(let q=0;q<=10;q++){const a=q/10*PI*2;pts.push([cos(a)*.5,sin(a)*.5,.12]);}m.fan(pts);m.mat(PAINT,120,0,1).col(BRASS).torus(0,0,.1,.55,.08,10,4,'z');m.end();if(lit)glow(X,y+4.9,Z+s*.7,6,WARM,1);}
  let b=y+7.4,xx=l.x+5;for(const [w,d,h,shift] of [[30,10,3,0],[24,8.6,2.9,1],[15,7.4,2.8,-1],[8,6,2.6,-2]]){m.mat(WINDOWS,2,56,b&255).col(WHITE).box(xx+shift,b,l.z,w,h,d,.9,tone(P.wood,1.05));m.mat(PAINT,90,0,1).col(P.steel);for(const s of [-1,1])m.strut([xx+shift-w/2-.6,b+h+.9,l.z+s*(d/2+.5)],[xx+shift+w/2+.6,b+h+.9,l.z+s*(d/2+.5)],.05);b+=h;}
  m.mat(PAINT,70,30,1).col(P.red).at(xx+8,b-3,l.z,0,1,0,.14).lathe(0,0,0,[[2.3,0],[2.3,6]],14,0,PI*2,.72);m.col(P.ink).lathe(0,6,0,[[2.35,0],[2.35,1.4],[1.9,1.4]],14,0,PI*2,.72);m.end();
  m.mat(PAINT,60,0,1).col(WHITE).strut([l.x-13,y+9,l.z],[l.x-13,y+26,l.z],.2,.08);m.strut([l.x-13,y+20,l.z-3.4],[l.x-13,y+20,l.z+3.4],.07);glow(l.x-13,y+26.3,l.z,14,WARM,1);
  const flags=[P.red,P.cream,P.teal,P.mustard,P.ink];for(let k=0;k<26;k++){const t=k/26,A=[l.x-25+12*t*2,y+9.8+16*(t<.5?t*2:2-t*2),l.z];if(t>.5){A[0]=l.x-13+(t-.5)*2*20;}m.mat(PAINT,0,0,1);m.sway=.4;m.col(flags[k%5]).tri([A[0],A[1],A[2]],[A[0]+.62,A[1]+.3,A[2]],[A[0]+.35,A[1]-.85,A[2]+.1]);m.sway=0;}
  for(let k=0;k<6;k++)m.mat(LEAF,0,0,k).leaves(rnd,l.x-22+rnd()*40,y+8,l.z+(rnd()-.5)*8,2,.9,2,12,.7,LEAVES.pine);
 }
 // ---- Gate towers: two tall flats leaning toward one another, joined by a garden in the air ----
 {
  const a=lot('gateWest'),b=lot('gateEast'),m=single();for(const [l,s] of [[a,1],[b,-1]]){let y=G-.5;const w=13,d=20;for(let k=0;k<6;k++){const o=s*k*k*.17;m.mat(WINDOWS,2,54,(l.i*3+k)&255).col([hex('cdb9a6'),hex('c4c3bd'),hex('d8c6a8')][k%3]).box(l.x+o,y,l.z,w-k*.35,9.2,d-k*.8,.94,P.concrete);m.mat(PAINT,60,80,k).col(P.pale).box(l.x+o,y+9,l.z,w+.9-k*.35,.5,d+.9-k*.8);y+=9.2;}roofThings(m,l.x+s*4,y+.3,l.z,9,14,true);spread(l.x,l.z-d/2-.05,PI,11,24,G,m);sign(s>0?'*mural2':'*mural0',l.x-s*.0,G+17.5,l.z-d/2-.12+.0,10.6,16.5,PI,'mural');}
  const y=G+40.5,x0=a.x+8,x1=b.x-8,n=9;for(let k=0;k<n;k++){const xa=x0+(x1-x0)*k/n,xb=x0+(x1-x0)*(k+1)/n;if(k===5||k===4&&rnd()<2)continue;m.mat(PAINT,90,90,k).col(P.concrete).box((xa+xb)/2,y-(k===6?.5:0),a.z,xb-xa+.05,.9,8);m.mat(PAINT,120,0,1).col(P.steel);for(const s of [-1,1])m.strut([xa,y+1.9,a.z+s*3.9],[xb,y+1.9,a.z+s*3.9],.06);m.mat(LEAF,0,0,k).leaves(rnd,(xa+xb)/2,y+2,a.z,2.6,1.9,3.6,20,.95,LEAVES[k%3?'tree':'cherry']);for(let q=0;q<8;q++){m.col(LEAVES.tree[q%3]).quad([xa+.6-.3,y-q*.9,a.z+3.9],[xa+.6,y-q*.9-.6,a.z+3.95],[xa+.6+.3,y-q*.9,a.z+4],[xa+.6,y-q*.9+.6,a.z+3.95]);}}
 }
 // ---- The listening dish ----
 for(const l of kindOf('dish')){const m=single(),y=G;m.mat(PAINT,60,120,1).col(P.concrete).lathe(l.x,y-.5,l.z,[[7.6,0],[7.2,3.5],[5.6,4],[0,4]],16);m.mat(PAINT,110,20,2).col(P.steel);for(let k=0;k<6;k++){const a=k/6*PI*2;m.strut([l.x+cos(a)*5.4,y+3.4,l.z+sin(a)*5.4],[l.x+cos(a+.5)*1.2,y+12,l.z+sin(a+.5)*1.2],.2);}
  m.at(l.x,y+12.6,l.z,-PI/2-.35,1,-.92);const R=13,seg=28,rows=5,pt=(r,a)=>[cos(a)*r,sin(a)*r,r*r/30-1];for(let q=0;q<rows;q++)for(let k=0;k<seg;k++){if(rnd()<.05+q*.022)continue;const a=k/seg*PI*2,b=(k+1)/seg*PI*2,r0=R*q/rows,r1=R*(q+1)/rows;m.mat(PAINT,70,40,q*seg+k).col(blend(WHITE,P.pink,.2*rnd()));m.quad(pt(r0,a),pt(r0,b),pt(r1,b),pt(r1,a));}m.mat(PAINT,120,10,1).col(P.steel);for(let k=0;k<seg;k+=2){const a=k/seg*PI*2;let p=pt(1,a);p[2]-=.3;for(let q=1;q<=rows;q++){const n=pt(R*q/rows,a);n[2]-=.3;m.strut(p,n,.08);p=n;}}for(let k=0;k<3;k++){const a=k/3*PI*2+.5;m.strut(pt(R*.8,a),[0,0,8.5],.1);}m.mat(PAINT,40,0,1).col(P.red).ball(0,0,8.7,.8,.8,1.1,8,6);const f=m.go([0,0,9.9]);m.end();glow(...f,11,hex('ff5a48'),2);}

 // ---- Things left on the ground ----
 const faceRoad=(i,j)=>{for(const [di,dj] of [[0,1],[0,-1],[1,0],[-1,0]])if(bayRoads.has(key(i+di,j+dj))||bayFloors.has(key(i+di,j+dj)))return atan2(di,dj);return rnd()*6;};
 // Small round cars of a better-tempered age, lofted from a few sections, sinking slowly into flowers.
 const vehicle=(m,c,r)=>{
  const type=floor(r()*3),L=type===1?1.75:2.02,body=type===1?z=>1.02-.05*abs(z):z=>.80+.10*cos(z*1.1)-(z>1.2?(z-1.2)*.16:0),w=z=>.82-.22*(abs(z)/L)**5,sec=z=>{const q=w(z),h=body(z),b=.30+.12*(abs(z)/L)**6;return [[-q*.96,b,z],[-q*1.04,b+(h-b)*.5,z],[-q*.90,h*.98,z],[0,h*1.05,z],[q*.90,h*.98,z],[q*1.04,b+(h-b)*.5,z],[q*.96,b,z]];},rings=[];for(let k=0;k<=10;k++)rings.push(sec(-L+2*L*k/10));
  m.mat(PAINT,86,46,r()*255).col(c).loft(rings,false);m.fan(rings[0]);m.fan([...rings[10]].reverse());
  const z0=type===1?-1.6:-1.35,z1=type===1?1.35:.72,roof=type===1?1.78:1.45,base=z=>body(z)*1.0,cab=(z,t,q)=>[[-q,t,z],[q,t,z]],lo=[cab(z0,base(z0),.68),cab(z1,base(z1),.68)],hi=[cab(z0+.34,roof,.55),cab(z1-(type===1?.18:.52),roof,.55)];
  m.mat(PANEL,0,0,2).col(hex('8fb0b4'));m.quad(lo[0][0],lo[0][1],hi[0][1],hi[0][0]);m.quad(lo[1][1],lo[1][0],hi[1][0],hi[1][1]);m.quad(lo[0][1],lo[1][1],hi[1][1],hi[0][1]);m.quad(lo[1][0],lo[0][0],hi[0][0],hi[1][0]);
  m.mat(PAINT,86,60,5).col(tone(c,1.04));m.quad([-.58,roof+.03,z0+.3],[-.58,roof+.03,hi[1][0][2]+.05],[.58,roof+.03,hi[1][0][2]+.05],[.58,roof+.03,z0+.3]);for(const s of [0,1]){m.strut(lo[0][s],hi[0][s],.045);m.strut(lo[1][s],hi[1][s],.045);const f=u=>[lo[0][s][0]+(lo[1][s][0]-lo[0][s][0])*u,lo[0][s][1]+(lo[1][s][1]-lo[0][s][1])*u,lo[0][s][2]+(lo[1][s][2]-lo[0][s][2])*u],g=u=>[hi[0][s][0],roof,hi[0][s][2]+(hi[1][s][2]-hi[0][s][2])*u];m.strut(f(.5),g(.5),.04);m.strut(hi[0][s],hi[1][s],.05);}
  for(const [u,v] of [[-.74,-1.22],[.74,-1.22],[.74,1.22],[-.74,1.22]]){m.mat(PAINT,30,40,1).col(hex('3c3a42')).at(u,.31,v,0,1,0,PI/2).lathe(0,-.11,0,[[0,0],[.31,0],[.31,.22],[0,.22]],12);m.mat(PAINT,90,0,2).col(P.cream).lathe(0,u<0?.105:-.125,0,[[0,0],[.15,0],[.15,.02],[0,.02]],10).end();}
  m.mat(PAINT,70,0,1).col(P.cream);for(const s of [-.52,.52]){m.ball(s,.66,L-.03,.15,.15,.09,9,6);m.mat(PAINT,40,0,3).col(P.red).ball(s,.62,-L+.02,.09,.07,.04,7,4);m.mat(PAINT,70,0,1).col(P.cream);}m.mat(PAINT,120,0,4).col(P.steel);for(const s of [-1,1])m.strut([-.66,.40,s*(L+.05)],[.66,.40,s*(L+.05)],.05);
  const grown=1+floor(r()*3);for(let k=0;k<grown;k++)m.mat(LEAF,0,0,k).leaves(rnd,(r()-.5)*1.0,.95+r()*.3,(r()-.5)*2.6,.75,.36,.85,26,.15,r()<.45?LEAVES.cherry:r()<.5?LEAVES.ginkgo:LEAVES.tree);
 };
 const CARS=[P.coral,P.turquoise,P.cream,P.mustard,P.pink,hex('8fb0a0')];
 const flowerBed=(X,Z,Y,w,c)=>{const m=mesh(X,Z,'detail').mat(LEAF,0,0,2);m.leaves(rnd,X,Y+.35,Z,w,.4,w,14,.3,[c,P.leaf,P.leaf2]);};
 const draw={
  tree(p,m,y,r){tree(p.x,p.z,r()<.2?'copper':r()<.12?'cherry':'tree',.9+r()*.8);},pine(p,m,y,r){tree(p.x,p.z,'pine',1+r()*.7);},ginkgo(p,m,y,r){tree(p.x,p.z,'ginkgo',1+r()*.8);},
  bigtree(p){flowerBed(p.x,p.z,ground(p.x,p.z),2.2,P.pink);},
  susuki(p,m,y,r){for(let k=0;k<7;k++)clump(p.x+(r()-.5)*5,p.z+(r()-.5)*5,'susuki');},
  rubble(p,m,y,r){for(let k=0;k<6;k++){m.at(p.x+(r()-.5)*4,y-.2,p.z+(r()-.5)*4,r()*6,1,r()*.5,r()*.5).mat(PAINT,90,140,k).col(tone(P.concrete,.8+.25*r())).box(0,0,0,.6+r()*2,.4+r()*.8,.6+r()*1.5).end();}m.mat(PAINT,220,0,1).col(P.rust);for(let k=0;k<4;k++)m.path([[p.x+(r()-.5)*2,y,p.z+(r()-.5)*2],[p.x+(r()-.5)*2.4,y+1+r(),p.z+(r()-.5)*2.4],[p.x+(r()-.5)*3.4,y+1.4+r(),p.z+(r()-.5)*3]],.03);flowerBed(p.x+1,p.z+1,y,1,P.gold);},
  car(p,m,y,r){m.at(p.x,y-.12,p.z,faceRoad(p.i,p.j)+PI/2+(r()-.5)*.7,1.02,(r()-.5)*.08,(r()-.5)*.1);vehicle(m,CARS[floor(r()*6)],r);m.end();},
  truck(p,m,y,r){m.at(p.x,y-.1,p.z,faceRoad(p.i,p.j)+PI/2,1);m.mat(PAINT,130,60,1).col(P.teal).box(0,.6,1.9,2.1,1.9,1.6);m.mat(PANEL,0,0,1).col(hex('7d9aa0')).box(0,1.5,2.72,1.8,.7,.05);m.mat(PAINT,150,30,2).col(P.wood).box(0,.7,-.8,2.2,.2,3.8);for(const s of [-1,1])m.box(s*1.06,.9,-.8,.09,.7,3.8);m.mat(PAINT,160,0,1).col(P.dark);for(const [u,v] of [[-1,-1.7],[1,-1.7],[1,1.8],[-1,1.8]])m.at(u,.45,v,0,1,0,PI/2).lathe(0,-.14,0,[[0,0],[.45,0],[.45,.28],[0,.28]],9).end();for(let k=0;k<7;k++)m.mat(k%2?LEAF:PAINT,0,0,k).col(CARS[k%6]).box((r()-.5)*1.4,.9,-.8+(r()-.5)*3,.6,.6,.6);m.end();const g=[p.x,y+2.2,p.z];mesh(p.x,p.z).mat(LEAF,0,0,3).leaves(rnd,g[0],g[1],g[2],1.4,.9,1.6,26,.5,LEAVES.ginkgo);},
  lampost(p,m,y,r){m.mat(PAINT,90,20,1).col(P.teal).path([[p.x,y-.2,p.z],[p.x,y+5.4,p.z],[p.x+.5,y+6.3,p.z],[p.x+1.5,y+6.5,p.z]],.09);const lit=r()<.6;m.mat(lit?SHINE:PAINT,18,0,r()*255).col(lit?WARM:P.cream,lit?1:0).ball(p.x+1.7,y+6.25,p.z,.36,.3,.36,9,6);if(lit)glow(p.x+1.7,y+6.2,p.z,12,WARM,1);},
  antenna(p,m,y,r){const h=9+r()*8;lattice(m.mat(PAINT,140,0,1).col(r()<.5?P.red:P.steel),[p.x,y-.3,p.z],[p.x,y+h,p.z],.75,.16,6,.05);m.strut([p.x,y+h,p.z],[p.x,y+h+3,p.z],.03);glow(p.x,y+h+3,p.z,6,hex('ff5a48'),2);},
  phone(p,m,y){const g=[p.x,y,p.z];m.mat(PAINT,40,10,1).col(P.red).box(...g,1.15,.12,1.15);m.box(p.x,y+2.35,p.z,1.2,.32,1.2);for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])m.box(p.x+u*.53,y,p.z+v*.53,.09,2.4,.09);m.mat(SHINE,40,0,3).col(hex('bfe8dc'),.55).box(p.x,y+2.1,p.z,.9,.2,.9);m.mat(PAINT,10,0,1).col(P.mustard).box(p.x,y+1.05,p.z,.5,.5,.32);m.col(P.ink).box(p.x-.1,y+1.55,p.z,.42,.12,.14);glow(p.x,y+1.9,p.z,8,COOL,1);flowerBed(p.x+1.2,p.z+.6,y,.8,P.pink);},
  postbox(p,m,y){m.mat(PAINT,50,10,1).col(P.red).lathe(p.x,y-.1,p.z,[[.42,0],[.42,.16],[.34,.2],[.34,1.18],[.4,1.24],[.38,1.34],[.18,1.5],[0,1.53]],14);m.col(P.ink).box(p.x,y+.98,p.z,.42,.05,.72);},
  tram(p,m,y,r){m.at(p.x,y,p.z,PI/2,1);m.mat(PAINT,60,20,1).col(P.cream).box(0,.75,0,2.5,1.1,12,.9);m.col(P.coral).box(0,.55,0,2.56,.55,12.05);m.mat(SHINE,16,0,40).col(hex('ffd79a'),.75).box(0,1.85,0,2.42,.95,11.7);m.mat(PAINT,50,10,2).col(P.cream);for(let k=0;k<9;k++)for(const s of [-1,1])m.box(s*1.22,1.8,-5.8+k*1.45,.1,1.05,.2);m.box(0,2.8,0,2.55,.3,12.1);m.col(P.teal).box(0,3.1,0,1.9,.28,10.6);m.mat(PAINT,150,0,1).col(P.dark);for(const v of [-4,-2.7,2.7,4])for(const u of [-.8,.8])m.at(u,.38,v,0,1,0,PI/2).lathe(0,-.08,0,[[0,0],[.38,0],[.38,.16],[0,.16]],10).end();m.mat(PAINT,90,0,1).col(P.steel).path([[0,3.4,-1.2],[0,4.3,0],[0,5.1,-1.1]],.05);m.strut([-.8,5.1,-1.1],[.8,5.1,-1.1],.05);const a=m.go([0,2.6,6.3]),b=m.go([1.9,2.3,0]),c=m.go([-1.9,2.3,0]);m.mat(LEAF,0,0,1).leaves(rnd,.2,3.6,3.6,1.1,.5,2,18,.4,LEAVES.tree);m.end();glow(...a,9,WARM,1);glow(...b,13,WARM,1);glow(...c,13,WARM,1);sign('7　夕凪ゆき',p.x,y+2.55,p.z+1.36,3.4,.5,0,'board');void r;},
  busstop(p,m,y,r){m.at(p.x,y,p.z,faceRoad(p.i,p.j));const c=[P.turquoise,P.coral,P.mustard][floor(r()*3)],n=9,ring=x=>{const q=[];for(let k=0;k<=n;k++){const a=k/n*PI*.98;q.push([x,cos(a)*1.5+1.55,sin(a)*-1.6+.7+(k===0?.8:0)]);}return q;};/* a concrete wave, the sort that stood on empty roads */
   m.mat(MOSAIC,0,0,1);for(let k=0;k<n;k++)for(let s=0;s<6;s++){const xa=-2.6+s*.87,xb=xa+.87,A=ring(xa),B=ring(xb);m.col((s+k)%3===0?c:(s+k)%3===1?P.cream:P.ink).quad(A[k],B[k],B[k+1],A[k+1]);}m.mat(PAINT,30,40,1).col(P.concrete).box(0,.05,-.1,4,.45,.6);m.box(0,-.25,.1,5.6,.3,2.6);const g=m.go([0,2.4,.3]);m.end();glow(...g,8,WARM,1);},
  kiosk(p,m,y){m.at(p.x,y,p.z,faceRoad(p.i,p.j));m.mat(PAINT,40,10,1).col(P.turquoise).lathe(0,0,0,[[1.5,0],[1.5,1.05]],8);m.mat(SHINE,10,0,3).col(hex('ffdca0'),.8).lathe(0,1.05,0,[[1.35,0],[1.35,1.05]],8);m.mat(PAINT,40,10,1).col(P.cream).lathe(0,2.1,0,[[2.3,0],[2.2,.25],[.7,.75],[.2,1.5],[0,1.6]],8);for(let k=0;k<8;k++){const a=(k+.5)/8*PI*2;m.col(P.red).strut([cos(a)*1.4,1,sin(a)*1.4],[cos(a)*1.4,2.15,sin(a)*1.4],.06);}for(let k=0;k<9;k++)m.col(CARS[k%6]).box(-1+k*.25,1.06,1.45,.18,.3,.1);const g=m.go([0,1.6,1.7]);m.end();glow(...g,11,WARM,1);sign('新聞・飴・切符',p.x,y+3.0,p.z,2.8,.6,faceRoad(p.i,p.j),'board');},
  rocketRide(p,m,y){m.mat(PAINT,60,40,1).col(P.concrete).lathe(p.x,y-.2,p.z,[[2,0],[2,.5],[0,.5]],12);m.at(p.x,y+1.2,p.z,.6,1,0,-.55).mat(PAINT,60,10,1).col(P.red).lathe(0,-1.2,0,[[.3,0],[.75,.8],[.75,2.2],[.4,3.4],[0,4.1]],12);m.col(P.cream).lathe(0,.8,0,[[.78,0],[.78,.4]],12);for(let k=0;k<3;k++){const a=k/3*PI*2;m.col(P.mustard).tri([cos(a)*.6,-.4,sin(a)*.6],[cos(a)*1.6,-1.8,sin(a)*1.6],[cos(a)*.35,-1.2,sin(a)*.35]);}m.mat(PANEL,0,0,1).col(GLASS).ball(.62,1.7,0,.35,.35,.35,8,6);m.end();m.mat(PAINT,80,0,1).col(P.steel).strut([p.x,y,p.z],[p.x,y+1.4,p.z],.16);glow(p.x-1,y+.5,p.z,5,ROSE,1);},
  panda(p,m,y){m.at(p.x,y,p.z,faceRoad(p.i,p.j),1.25).mat(PAINT,30,20,1).col(P.concrete).box(0,-.1,0,1.5,.3,1);m.col(WHITE).ball(0,1.0,0,.52,.48,.8,10,7);m.ball(0,1.62,.72,.44,.4,.4,10,7);m.col(P.ink);for(const s of [-1,1]){m.ball(s*.32,1.98,.66,.14,.14,.09,6,4);m.ball(s*.16,1.67,1.07,.1,.12,.06,6,4);m.strut([s*.36,.2,.45],[s*.34,.85,.45],.15);m.strut([s*.36,.2,-.45],[s*.34,.85,-.45],.15);}m.col(P.red).box(0,1.38,-.05,.5,.12,.5);m.end();},
  carousel(p,m,y){const r=3.2;m.mat(PAINT,40,20,1).col(P.coral).lathe(p.x,y-.2,p.z,[[r+.3,0],[r+.3,.45],[0,.5]],20);m.mat(PAINT,30,10,1).col(P.cream).lathe(p.x,y+.3,p.z,[[.6,0],[.6,3.6]],10);for(let k=0;k<16;k++)m.mat(PAINT,30,20,2).col(k%2?P.red:P.cream).lathe(p.x,y+3.5,p.z,[[r+.5,0],[r+.45,.3],[1.4,1.5],[0,2.3]],1,k/16*PI*2,(k+1)/16*PI*2);for(let k=0;k<8;k++){const a=k/8*PI*2,X=p.x+cos(a)*2.5,Z=p.z+sin(a)*2.5,h=y+1.1+.35*sin(k*2.4);m.mat(PAINT,20,0,1).col(BRASS).strut([X,y+.3,Z],[X,y+3.7,Z],.04);if(k===5)continue;m.at(X,h,Z,-a).col([WHITE,P.pink,P.turquoise,P.mustard][k%4]).ball(0,.3,0,.24,.26,.62,8,6);m.strut([0,.4,.45],[0,.95,.72],.13);m.ball(0,1.0,.86,.13,.14,.26,7,5);for(const [u,v] of [[-.14,.4],[.14,.4],[-.14,-.4],[.14,-.4]])m.strut([u,.2,v],[u,-.45,v*1.35],.055);m.end();}for(let k=0;k<16;k++){const a=k/16*PI*2;if(k%5===3)continue;m.mat(SHINE,20,0,k*16).col(WARM,1).ball(p.x+cos(a)*(r+.5),y+3.45,p.z+sin(a)*(r+.5),.11,.11,.11,5,4);glow(p.x+cos(a)*(r+.5),y+3.45,p.z+sin(a)*(r+.5),3.6,WARM,1);}},
  vending(p,m,y,r){m.at(p.x,y,p.z,faceRoad(p.i,p.j));for(let q=0;q<3;q++){const c=[P.red,P.cream,P.turquoise][q],lit=q!==1;m.mat(PAINT,70,40,q).col(c).box(-1.3+q*1.25,-.1,-.6,1.15,2.1,.8);m.mat(lit?SHINE:PAINT,40,0,q*50).col(lit?hex('f2f6dc'):P.dark,lit?.8:0).box(-1.3+q*1.25,.95,-.185,.95,.85,.04);for(let k=0;k<8;k++)m.mat(PAINT).col(CARS[(k+q)%6]).box(-1.66+q*1.25+(k%4)*.24,1.02+floor(k/4)*.4,-.15,.13,.27,.05);const g=m.go([-1.3+q*1.25,1.4,.4]);if(lit)glow(...g,6.5,hex('d8f0d0'),1);}m.end();flowerBed(p.x-1.8,p.z+1.4,y,.7,P.gold);void r;},
  kettle(p,m,y){m.mat(PAINT,20,30,1).col(P.concrete);for(let k=0;k<7;k++){const a=k/7*PI*2;m.ball(p.x+cos(a)*.62,y+.08,p.z+sin(a)*.62,.2,.17,.2,6,4);}m.mat(PAINT,60,0,2).col(P.ink).lathe(p.x,y+.42,p.z,[[.2,0],[.36,.12],[.36,.34],[.12,.48],[0,.52]],12);m.torus(p.x,y+.95,p.z,.25,.025,12,4,'z');m.mat(SHINE,60,0,7).col(hex('ff9a5a'),1).ball(p.x,y+.16,p.z,.24,.14,.24,7,4);glow(p.x,y+.3,p.z,7.5,hex('ff9a5a'),1);m.mat(PAINT,20,60,1).col(P.wood).box(p.x+1.7,y,p.z,.5,.45,1.7);},
  piano(p,m,y){m.at(p.x,y,p.z,PI/2+.3);m.mat(PAINT,20,80,1).col(hex('5b3a35')).box(0,0,0,1.7,1.35,.6);m.box(0,.68,.5,1.6,.14,.5);m.mat(PAINT).col(WHITE).box(0,.82,.52,1.45,.03,.36);m.col(P.ink);for(let k=0;k<10;k++)m.box(-.66+k*.146,.85,.44,.05,.03,.2);m.col(P.wood).box(0,.0,1.3,.75,.5,.4);m.end();const o=mesh(p.x,p.z).mat(LEAF,0,0,3);o.leaves(rnd,p.x,y+1.6,p.z,.9,.35,.9,24,.26,LEAVES.ginkgo);flowerBed(p.x-1.3,p.z,y,.9,P.pink);glow(p.x,y+2.4,p.z,5,WARM,3);},
  televisions(p,m,y,r){let n=0;for(let f=0;f<5;f++)for(let k=0;k<5-f*.7;k++){const X=p.x+(k-(4-f*.7)/2)*.95+(r()-.5)*.14,Z=p.z+(r()-.5)*.5,on=r()<.55,w=.86,h=.72;m.at(X,y+f*.73,Z,faceRoad(p.i,p.j)+(r()-.5)*.24);m.mat(PAINT,40,30,n).col([P.wood,P.cream,P.red,P.ink][floor(r()*4)]).box(0,0,0,w,h,.62);m.mat(on?SHINE:PANEL,on?170:0,0,(n++*37)&255).col(on?[hex('cfe9f2'),hex('9fd2e8'),hex('ffd2c4')][n%3]:P.dark,on?.95:0).box(-.08,.12,.31,w*.66,h*.68,.03);const g=m.go([0,.4,.6]);m.end();if(on)glow(...g,3.6,hex('9fd2e8'),1);}m.mat(PAINT,60,0,1).col(P.steel);for(const s of [-1,1])m.strut([p.x,y+3.6,p.z],[p.x+s*.8,y+4.7,p.z],.02);},
  satellite(p,m,y){m.at(p.x,y+1.3,p.z,.5,1,.35,.5).mat(PANEL,0,1,2).col(hex('efe6d4')).ball(0,0,0,1.25,1.25,1.25,14,10);for(let k=0;k<4;k++){const a=k/4*PI*2+.3;m.mat(PAINT,40,0,1).col(P.steel).strut([cos(a)*.9,-.6,sin(a)*.9],[cos(a)*3.4,-3.4,sin(a)*3.4],.045,.02);}m.end();mesh(p.x,p.z).mat(LEAF,0,0,1).leaves(rnd,p.x,y+.3,p.z,2.3,.5,2.3,26,.45,LEAVES.tree);glow(p.x,y+2.6,p.z,5.5,hex('ff6a5a'),2);},
  mosaic(p,m,y,r){const w=5.6,h=6.2;m.at(p.x,y,p.z,faceRoad(p.i,p.j)>0?PI/2:0);m.mat(PAINT,40,70,1).col(P.concrete).box(0,-.3,-.1,w+.5,h+.8,.5);m.end();const yaw=faceRoad(p.i,p.j)>0?PI/2:0;for(const s of [0,1])sign('*mural'+(p.i%2?3:0),p.x+sin(yaw+s*PI)*(s?.40:.22),y+h/2+.1,p.z+cos(yaw+s*PI)*(s?.40:.22),w,h,yaw+s*PI,'mural');void r;},
  globe(p,m,y){m.mat(PAINT,40,60,1).col(P.concrete).lathe(p.x,y-.3,p.z,[[2.2,0],[2.2,.7],[1.2,1],[.7,2],[0,2]],14);m.mat(PAINT,90,10,1).col(P.teal);for(let k=0;k<6;k++){const a=k/6*PI,q=[];for(let t=0;t<=20;t++){const b=t/20*PI*2;q.push([p.x+cos(b)*cos(a)*2.5,y+4.6+sin(b)*2.5,p.z+cos(b)*sin(a)*2.5]);}m.path(q,.045);}for(const h of [-1.4,0,1.4])m.torus(p.x,y+4.6+h,p.z,sqrt(6.25-h*h),.05,24,4);m.mat(PAINT,60,30,1).col(BRASS);for(const [a,b,s] of [[.4,.4,1.1],[2.2,.7,1.4],[3.6,-.2,.9],[5,.2,1.2],[1.2,-.6,.8]])m.ball(p.x+cos(a)*cos(b)*2.4,y+4.6+sin(b)*2.4,p.z+sin(a)*cos(b)*2.4,s*.7,s*.5,s*.7,7,5);m.mat(SHINE,10,0,3).col(WARM,1).ball(p.x,y+4.6,p.z,.5);glow(p.x,y+4.6,p.z,16,WARM,1);},
  clock(p,m,y){m.mat(PAINT,50,30,1).col(P.teal).strut([p.x,y-.2,p.z],[p.x,y+5.2,p.z],.16,.12);m.lathe(p.x,y,p.z,[[.5,0],[.3,.5],[.16,.7]],10);for(const s of [0,1]){m.at(p.x,y+6,p.z,s*PI).mat(SHINE,10,0,2).col(hex('fff0cc'),.85);const q=[];for(let k=0;k<=18;k++){const a=k/18*PI*2;q.push([cos(a)*.95,sin(a)*.95,.2]);}m.fan(q);m.mat(PAINT,40,0,1).col(P.ink).torus(0,0,.15,1,.1,20,5,'z');m.strut([0,0,.24],[-.55,-.32,.24],.035);m.strut([0,0,.24],[.12,.78,.24],.028);m.end();}glow(p.x,y+6,p.z,12,WARM,1);},
  umbrellas(p){const X=p.x,Z=p.z;for(let k=0;k<7;k++){const a=X+(k%4-1.5)*6.6+3*rnd(),b=Z-6-floor(k/4)*6.5-3*rnd(),i=a/C,j=b/C;if(shoreDistance(i,j)<.3||bayRoads.has(key(round(i),round(j))))continue;const [x,z]=off(a,b,2.2),y=ground(x,z),q=mesh(x,z,'detail'),c=[P.red,P.turquoise,P.mustard,P.pink][k%4],lean=(rnd()-.5)*.5;q.at(x,y,z,rnd()*6,1,lean,lean*.6).mat(PAINT,40,0,1).col(P.wood).strut([0,-.2,0],[0,2.4,0],.04);for(let s=0;s<8;s++){if(rnd()<.14)continue;q.mat(PAINT,20,10,1).col(s%2?c:P.cream).lathe(0,1.9,0,[[1.6,0],[1.1,.38],[0,.62]],1,s/8*PI*2,(s+1)/8*PI*2);}q.end();q.mat(PAINT,20,10,1).col(c).at(x+1.4,y+.05,z+.6,rnd()*6).box(0,.2,0,.65,.07,1.2);q.at(0,.25,-.55,0,1,-.7).box(0,0,-.35,.65,.07,.9).end();q.end();}},
  robot(p,m,y){void m;void y;},whale(){},hull(){},statue(){},
  boat(p,m,y,r){const b=new Mesh();b.mat(PANEL,0,0,9).col(hex('d9e0dc'));const L=5.6,ring=t=>{const w=1.25*sin(min(1,t*1.5+.02)*PI/2)**.7*min(1,(1.03-t)*4)**.5+.02,k=.05+.55*(1-t)**3*.8;return [[-L/2+L*t,.95+.35*(1-t)**2,-w],[-L/2+L*t,.35,-w*.86],[-L/2+L*t,-.2+k,0],[-L/2+L*t,.35,w*.86],[-L/2+L*t,.95+.35*(1-t)**2,w]];},rings=[];for(let k=0;k<=16;k++)rings.push(ring(k/16));b.loft(rings,false);b.quad(rings[16][0],rings[16][1],rings[16][3],rings[16][4]);
   b.mat(PAINT,20,10,1).col(P.wood);for(let k=2;k<15;k++){const a=ring(k/16),c=ring((k+1)/16);b.quad([a[0][0],.42,a[0][2]*.9],[c[0][0],.42,c[0][2]*.9],[c[4][0],.42,c[4][2]*.9],[a[4][0],.42,a[4][2]*.9]);}b.box(.6,.42,0,.5,.4,1.9);b.box(-.9,.42,0,.4,.34,1.6);
   b.mat(PAINT,30,0,1).col(BRASS).path([[-2.4,1.1,0],[-2.7,2.3,0],[-2.3,2.7,0]],.05);b.mat(SHINE,16,0,5).col(WARM,1).ball(-2.3,2.42,0,.2,.25,.2,8,6);b.mat(PANEL,0,1,3).col(GLASS).lathe(1.9,.6,0,[[.62,0],[.6,.6],[.3,1],[0,1.1]],10);
   const yaw=p.to==='island'?0:PI/2,c=cos(yaw),s=sin(yaw),Y=.12;movers.push({...b.done(),x:p.x,y:1,z:p.z,r:4,range:420,mirror:true,place(t,draw){const h=Y+.07*sin(t*.9+p.i),a=.025*sin(t*.7),ca=cos(a),sa=sin(a);draw([p.x,h,p.z],[c,0,-s,s*sa,ca,c*sa,s*ca,-sa,c*ca]);}});glow(p.x-2.3*c,2.6,p.z+2.3*s,13,WARM,1);void m;void y;void r;}
 };
 for(const p of bayProps){const r=bayRandom(p.seed+3),y=bayHeight(p.x,p.z),big=['tree','pine','ginkgo','bigtree','tram','carousel','globe','antenna','busstop','rocketRide','truck'].includes(p.kind);draw[p.kind]?.(p,mesh(p.x,p.z,big?'solid':'detail'),y,r);}

 // ---- Poles and wires, rails, street lamps: the lines that hold an old street together ----
 {
  const free=(x,z)=>{const i=round(x/C),j=round(z/C);return shoreDistance(x/C,z/C)>.5&&!deckAt(i,j)&&!(baySolid.has(key(i,j))&&!baySolid.get(key(i,j)).prop);};
  const runs=[[[60.5,38.45],[97,38.45]],[[73.45,41],[73.45,59]],[[75.55,62],[75.55,79]],[[51,59.45],[73,59.45]],[[51,68.45],[91,68.45]],[[59.45,47],[59.45,68]],[[91.45,57],[91.45,83]],[[95.5,41],[95.5,46]],[[27,61.45],[40,61.45]],[[23.45,72.5],[23.45,86]],[[11,78.45],[40,78.45]],[[41.55,51],[41.55,78]]];
  for(const [a,b] of runs){const len=hypot(b[0]-a[0],b[1]-a[1]),n=round(len/4.4);let prev=null;for(let k=0;k<=n;k++){const u=(a[0]+(b[0]-a[0])*k/n)*C,v=(a[1]+(b[1]-a[1])*k/n)*C;if(!free(u,v)){prev=null;continue;}const [x,z]=off(u,v,1.1);
   const y=ground(x,z),along=abs(b[0]-a[0])>.1,m=mesh(x,z),lean=(rnd()-.5)*.6,T=[x+lean,y+9.4,z+lean*.4],arm=(o,h)=>along?[T[0],y+h,T[2]+o]:[T[0]+o,y+h,T[2]];m.mat(PAINT,30,80,k).col(P.concrete).strut([x,y-.3,z],T,.19,.13);m.mat(PAINT,130,0,1).col(P.wood);for(const h of [8.9,8.1])m.strut(arm(-1.05,h),arm(1.05,h),.06);
   if(rnd()<.45){m.mat(PAINT,120,20,2).col(P.steel).lathe(...arm(.62,6.2),[[.36,0],[.36,1.1],[.1,1.25]],9);}
   const lit=rnd()<.62;{const q=arm(along?1.5:-1.5,6.5);m.mat(PAINT,90,0,1).col(P.teal).strut([T[0],y+6.7,T[2]],q,.04);m.mat(PAINT,60,0,1).lathe(q[0],q[1]-.25,q[2],[[.46,0],[.12,.22],[0,.26]],9);m.mat(lit?SHINE:PAINT,24,0,k*31).col(lit?WARM:P.cream,lit?1:0).ball(q[0],q[1]-.3,q[2],.16,.16,.16,6,4);if(lit)glow(q[0],q[1]-.35,q[2],11,WARM,1);}
   if(prev)for(const [o,h] of [[-1,9],[-.35,9],[.4,9],[1,9],[-.8,8.2],[.8,8.2]]){if(rnd()<.10)continue;const p=prev(o,h),q=arm(o,h),sag=.9+rnd()*.9;m.mat(PAINT,0,0,1).col(P.ink);let u=p;for(let s=1;s<=5;s++){const t=s/5,v=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-sag*4*t*(1-t),p[2]+(q[2]-p[2])*t];m.strut(u,v,.022);u=v;}}
   prev=arm;}}
  for(const o of [-.72,.72])for(let x=55.5*C;x<97*C;x+=3.75){const z=39.5*C+o,m=mesh(x,z,'detail'),ya=ground(x,z)+.035,yb=ground(x+3.75,z)+.035;m.mat(PAINT,120,30,1).col(P.steel).quad([x,ya,z-.06],[x+3.75,yb,z-.06],[x+3.75,yb,z+.06],[x,ya,z+.06]);}
 }

 // ---- Faded paint on the streets ----
 {
  const lay=(x,z,w,d,c=P.cream)=>{const m=mesh(x,z,'detail').mat(PAINT,0,34,7).col(tone(c,.86+.14*rnd())),y=(u,v)=>bayHeight(u,v)+.065;m.quad([x-w/2,y(x-w/2,z+d/2),z+d/2],[x+w/2,y(x+w/2,z+d/2),z+d/2],[x+w/2,y(x+w/2,z-d/2),z-d/2],[x-w/2,y(x-w/2,z-d/2),z-d/2]);};
  const dashes=(a,b)=>{const len=hypot(b[0]-a[0],b[1]-a[1])*C,ux=(b[0]-a[0])*C/len,uz=(b[1]-a[1])*C/len;for(let s=1;s<len-3;s+=6.2)for(let q=0;q<3;q++){if(rnd()<.24)continue;const t=s+q*1.0+.5,x=a[0]*C+ux*t,z=a[1]*C+uz*t,l=.98*(.7+.3*rnd()),w=.15*(.7+.4*rnd());lay(x,z,ux?l:w,ux?w:l);}};
  dashes([74.5,41],[74.5,46]);dashes([74.5,54.5],[74.5,79]);dashes([51,60.5],[73,60.5]);dashes([42,60.5],[49.5,60.5]);dashes([51,79.5],[73,79.5]);dashes([9,79.5],[23.4,79.5]);dashes([26,79.5],[39.5,79.5]);dashes([24.5,64],[24.5,78.5]);dashes([24.5,80.5],[24.5,92]);dashes([80.5,28],[80.5,38.4]);dashes([24.5,4.5],[24.5,43]);dashes([26,43.5],[40,43.5]);dashes([40.5,45],[40.5,58]);
  const zebra=(i,j,along)=>{for(let k=-4;k<=4;k++){if(rnd()<.12)continue;const o=k*1.55;lay(i*C+(along?o:0),j*C+(along?0:o),along?.8:3.6,along?3.6:.8);}};
  zebra(74.5,58.45,true);zebra(76.6,60,false);zebra(24.5,71,true);zebra(74.5,68.4,true);zebra(74.5,41.6,true);zebra(24.5,81.6,true);zebra(50.6,79.5,false);zebra(61,39.5,false);zebra(24.5,60.6,true);
  const word=(text,i,j,yaw,w=3.4,h=5.6)=>sign(text,i*C,0,j*C,w,h,yaw,'road');
  word('止まれ',74,62.4,0);word('止まれ',75,57.3,PI);word('止まれ',60,41.6,0);word('止まれ',24,72.4,0);word('止まれ',50,62.3,0);word('海へ',41,58,PI);word('星',60,70.4,0,4,4.6);word('СТОП',62,60,PI/2);word('とまれ',41,63,0);word('右よし',74,48.2,0,3,5);word('ゆっくり',24.5,36,0,4,8);word('ゆっくり',24.5,18,PI,4,8);
 }

 // ---- Residents ----
 for(const p of bayResidents){
  const m=new Mesh(),x=p.i*C,z=p.j*C,y=bayHeight(x,z),face=(hy,s=1)=>{m.mat(PAINT).col(hex('e8c3a2')).ball(0,hy,.02,.115*s,.14*s,.12*s,9,7);m.col(P.ink);for(const e of [-1,1])m.ball(e*.043,hy+.012,.128*s,.012,.017,.01,5,4);};
  const coat=(c,c2,top=1.36)=>{m.mat(PAINT,0,0,p.i).col(c).lathe(0,.06,0,[[.33,0],[.29,.35],[.22,.8],[.21,1.0],[.19,top-.16],[.07,top-.04]],12,0,PI*2,.78);m.col(c2).lathe(0,.86,0,[[.232,0],[.226,.09]],12,0,PI*2,.8);for(const s of [-1,1]){m.col(c).path([[s*.18,top-.13,0],[s*.29,top-.42,.05],[s*.24,top-.62,.2]],.055);m.col(hex('e8c3a2')).ball(s*.235,top-.64,.23,.045,.045,.045,6,4);}m.col(P.ink);for(const s of [-1,1])m.box(s*.09,0,.05,.12,.09,.24);};
  if(p.look==='robot'){
   const c=[P.turquoise,P.coral,P.mustard,P.teal][p.i%4];m.mat(PAINT,70,30,p.i).col(c).lathe(0,.42,0,[[.26,0],[.32,.1],[.32,.62],[.22,.74],[0,.78]],14);m.col(P.steel).lathe(0,1.18,0,[[.09,0],[.09,.12]],8);m.mat(PANEL,0,1,3).col(P.cream).ball(0,1.46,0,.27,.22,.25,14,10);m.mat(SHINE,40,0,p.j*7).col(COOL,1);for(const s of [-1,1])m.ball(s*.1,1.48,.225,.055,.055,.03,8,5);m.mat(PAINT,40,0,1).col(P.red).strut([0,1.66,0],[0,1.88,0],.012);m.ball(0,1.9,0,.035);m.col(P.steel);for(const s of [-1,1]){m.path([[s*.32,.96,0],[s*.46,.74,.05],[s*.4,.56,.22]],.04);m.ball(s*.4,.55,.24,.065);m.at(s*.17,.2,0,0,1,0,PI/2).lathe(0,-.06,0,[[0,0],[.2,0],[.2,.12],[0,.12]],12).end();}m.mat(SHINE,60,0,2).col(WARM,1).box(0,.86,.325,.2,.12,.02);m.mat(PAINT).col(P.cream).box(0,.62,.33,.28,.14,.02);if(p.id==='shopkeeper')m.mat(PAINT).col(WHITE).quad([-.2,.5,.34],[.2,.5,.34],[.17,.98,.34],[-.17,.98,.34]);
  }else if(p.look==='cosmonaut'){
   m.mat(PAINT,14,0,1).col(hex('e8733f'));for(const s of [-1,1]){m.strut([s*.13,.08,0],[s*.12,.8,0],.105,.12);m.strut([s*.27,1.3,0],[s*.38,.92,.08],.085);m.col(P.cream).ball(s*.39,.86,.09,.08);m.box(s*.13,0,.05,.2,.13,.32);m.col(hex('e8733f'));}m.lathe(0,.74,0,[[.26,0],[.29,.25],[.28,.55],[.14,.7]],14,0,PI*2,.8);m.col(P.cream).box(0,.95,-.27,.42,.5,.18);m.torus(0,1.44,0,.19,.045,16,6);m.mat(PANEL,0,1,2).col(hex('e9efe8')).ball(0,1.62,0,.235,.24,.235,16,12);face(1.61,.9);m.mat(PAINT).col(P.red).box(.13,1.2,.235,.1,.07,.02);m.col(P.turquoise);for(let k=0;k<3;k++)m.box(-.12+k*.07,1.12,.24,.04,.04,.02);
  }else if(p.look==='ferry'){
   coat(P.ink,P.mustard,1.42);face(1.56);m.mat(PAINT).col(P.straw).lathe(0,1.64,0,[[.36,-.03],[.2,.06],[.05,.2],[0,.2]],14);m.col(P.wood).strut([.33,0,.24],[.38,2.4,.2],.022);m.mat(PAINT).col(BRASS).strut([.38,2.3,.2],[.62,2.34,.22],.014);m.mat(SHINE,16,0,4).col(WARM,1).ball(.62,2.15,.22,.085,.11,.085,8,6);glow(x+.6,y+2.15,z+.2,5.5,WARM,1);
  }else{
   const looks={welder:[P.dark,P.coral],laundress:[P.pink,P.cream],wheelman:[P.plum,P.mustard],bather:[P.cream,P.turquoise],gunner:[P.olive,P.ink],gardener:[P.teal,P.straw]}[p.id]||[P.teal,P.cream];coat(...looks,1.38);face(1.52);m.mat(PAINT).col(p.id==='bather'?hex('cfc9c2'):hex('3b2f33')).lathe(0,1.53,-.018,[[.135,-.05],[.142,.03],[.1,.12],[0,.15]],10);
   if(p.id==='welder'){m.col(P.mustard).box(0,1.66,.12,.2,.14,.03);m.mat(SHINE,90,0,3).col(COOL,1).ball(.27,.76,.42,.03);m.mat(PAINT).col(P.steel).strut([.235,.74,.23],[.27,.76,.42],.014);}
   if(p.id==='laundress'){m.col(WHITE).lathe(0,1.6,0,[[.15,-.04],[.14,.06],[0,.1]],10);m.col(P.wood).lathe(.34,.0,.34,[[.24,0],[.29,.3]],10);m.col(WHITE).ball(.34,.32,.34,.24,.12,.24,8,5);}
   if(p.id==='gardener'){m.col(P.straw).lathe(0,1.6,0,[[.33,-.03],[.16,.05],[.12,.15],[0,.16]],14);m.col(P.steel).lathe(.27,.52,.3,[[.09,0],[.09,.2]],8);m.strut([.36,.6,.3],[.56,.78,.36],.014);}
   if(p.id==='bather')m.col(P.coral).quad([-.24,1.3,-.16],[.24,1.3,-.16],[.3,.7,-.24],[-.3,.7,-.24]);
   if(p.id==='wheelman'){m.col(P.plum).lathe(0,1.62,0,[[.15,0],[.16,.1],[0,.12]],10);m.col(P.ink).box(0,1.62,.14,.18,.02,.12);}
   if(p.id==='gunner')m.col(P.wood).strut([.3,0,.3],[.27,1.15,.26],.018);
  }
  people.push({...m.done(),id:p.id,x,y:y+.9,z,r:1.4,offset:[x,y,z],angle:p.face??PI/2});
 }

 // ---- Far shores and the sky's own traffic ----
 {
  const m=single('far');m.range=4000;const r=bayRandom(616);
  // A red and white lattice tower to the north-west, bent at the top.
  {const x=23*C,z=-40*C,H=150,w=t=>21*(1-t)**1.9+1.5;for(let k=0;k<11;k++){const t0=k/11,t1=(k+1)/11,c=k%2?P.cream:hex('d2563e');m.mat(PAINT,60,0,k).col(c);const S=[[-1,-1],[1,-1],[1,1],[-1,1]],at=(t,s)=>[x+s[0]*w(t)+(t>.85?(t-.85)*40:0),2+H*t,z+s[1]*w(t)];for(let e=0;e<4;e++){m.strut(at(t0,S[e]),at(t1,S[e]),1.0*(1.2-t0),.9*(1.2-t1));m.strut(at(t0,S[e]),at(t1,S[(e+1)%4]),.42);m.strut(at(t1,S[e]),at(t0,S[(e+1)%4]),.42);}if(k===3||k===6)m.box(x,2+H*t1,z,w(t1)*2.7,k===3?6:4,w(t1)*2.7);}m.mat(PAINT,60,0,1).col(hex('d2563e')).strut([x+6,2+H,z],[x+15,2+H+24,z],.6,.2);for(const t of [.36,.63])glow(x,6+H*t,z+w(t)*1.4,44,WARM,1);glow(x+15,H+27,z,40,hex('ff5a48'),2);}
  const block=(x,z,w,d,h,s)=>{const lean=r()<.12;m.at(x,-1,z,r()*.5,1,0,lean?(r()-.5)*.2:0).mat(WINDOWS,s%4,s%2?90:70,s).col([hex('b9a79c'),hex('9fa3ac'),hex('c3ab94'),hex('8f8ba0')][s%4]).box(0,0,0,w,h,d,.8,P.concrete);if(r()<.5)m.mat(PAINT,120,60,2).col(P.concrete).box((r()-.5)*w*.4,h,0,w*.45,h*.12,d*.6);if(r()<.4){m.mat(PAINT,160,0,1).col(P.rust);for(let k=0;k<5;k++)m.strut([(r()-.5)*w,h,(r()-.5)*d],[(r()-.5)*w,h+4+r()*9,(r()-.5)*d],.2);}m.end();if(r()<.4)glow(x,h+3,z,17,hex('ff5a48'),2);if(r()<.5)glow(x+(r()-.5)*w,h*(.3+.5*r()),z+d*.55,14,WARM,1);};
  // North across the canal, the drowned centre; west, the old station quarter; south-west, the harbour.
  for(let k=0;k<34;k++){const x=(46+k*1.9+r()*1.2)*C,z=(4-r()*13-(k%3)*5)*C;block(x,z,15+r()*15,14+r()*12,34+r()*88,k);}
  for(let k=0;k<30;k++){const a=k/30,x=(-16-r()*30-(k%3)*10)*C,z=(-34+a*70+r()*4)*C;if(abs(z/C-39.5+.06*(57-x/C))<7)continue;block(x,z,16+r()*16,16+r()*14,(26+r()*80)*(1-.35*a),k+40);}
  for(let k=0;k<13;k++){const x=(-8-r()*22)*C,z=(48+k*3.6+r()*2)*C;block(x,z,18+r()*14,16,14+r()*26,k+90);}
  for(let k=0;k<16;k++){const x=(108+r()*16+(k%2)*9)*C,z=(6+k*5.4+r()*3)*C;block(x,z,17+r()*12,17+r()*12,26+r()*66,k+130);}
  for(let k=0;k<12;k++){const x=(38+k*5.2+r()*3)*C,z=(106+r()*14)*C;block(x,z,18,16,16+r()*40,k+170);}
  // Container cranes resting like animals at the water's edge.
  for(let k=0;k<7;k++){const x=(-7.5-(k%2)*2)*C,z=(50+k*6.2)*C,H=30+r()*7,c=[P.red,hex('5f86a8'),P.mustard][k%3];m.mat(PAINT,120,0,k).col(c);for(const u of [-8,8])for(const v of [-6,6])m.strut([x+u,0,z+v],[x+u*.86,H,z+v],.8);for(const v of [-6,6]){m.strut([x-10,H*.42,z+v],[x+10,H*.42,z+v],.6);m.strut([x-18,H,z+v*.5],[x+(k%3===1?12:32),H+(k%3===1?26:0),z+v*.5],.7);}m.strut([x-3,H,z],[x-3,H+17,z],.7);m.strut([x-3,H+17,z],[x+(k%3===1?11:28),H+(k%3===1?24:1),z],.2);m.strut([x-3,H+17,z],[x-17,H+1,z],.2);glow(x-3,H+18,z,18,hex('ff5a48'),2);}
  // Far south, a bridge like two animals bowing to each other.
  {const z=122*C;m.mat(PAINT,80,0,1).col(hex('a9b4c0'));for(const s of [-1,1]){const cx=72*C+s*88;for(let k=0;k<12;k++){const t0=k/12*2-1,t1=(k+1)/12*2-1,h=t=>34+22*(1-t*t)*(t*s<0?1:.8);m.strut([cx+t0*84,h(t0),z],[cx+t1*84,h(t1),z],1.6);m.strut([cx+t0*84,30,z],[cx+t1*84,30,z],1.4);m.strut([cx+t0*84,k%2?30:h(t0),z],[cx+t1*84,k%2?h(t1):30,z],.8);}m.strut([cx,-1,z],[cx,30,z],4);}}
  // An airship that never found its field again; gulls in a slow turning.
  const a=new Mesh();a.mat(PANEL,70,0,3).col(hex('e6b89a')).at(0,0,0,0,1,0,PI/2).lathe(0,-24,0,[[0,0],[3.4,3],[6.2,11],[7,22],[6,34],[3,44],[.4,49]],16).end();for(let k=0;k<4;k++){const t=k/4*PI*2+PI/4;a.mat(PAINT,40,0,1).col(P.red).quad([15,sin(t)*3.5,cos(t)*3.5],[24,sin(t)*1,cos(t)*1],[25,sin(t)*8,cos(t)*8],[19,sin(t)*8.6,cos(t)*8.6]);}a.mat(PAINT,60,0,1).col(P.wood).box(-3,-9.6,0,13,2.4,3);a.mat(SHINE,10,0,4).col(WARM,1).box(-3,-8.8,0,12,1,3.1);for(let k=0;k<9;k++){a.mat(SHINE,20,0,k*28).col([WARM,ROSE,COOL][k%3],1).ball(-16+k*4,-7.6-2*sin(k/8*PI),0,.55,.65,.55,7,5);}
  const ship=a.done();movers.push({...ship,x:300,y:96,z:300,r:900,range:4000,mirror:true,place(t,draw){const u=t*.011,x=250+260*cos(u+2.5),z=260+330*sin(u+2.5),h=94+5*sin(t*.07),yaw=atan2(330*cos(u+2.5),-260*sin(u+2.5)),c=cos(yaw),s=sin(yaw);draw([x,h,z],[-c,0,-s,0,1,0,s,0,-c]);}});
  const g=new Mesh();g.mat(PAINT).col(WHITE,.12);for(let k=0;k<15;k++){const x=(r()-.5)*42,y=(r()-.5)*14,z=(r()-.5)*42,b=r()*.8-.4,q=1.2;g.at(x,y,z,-atan2(z,x)+b,q,0,.25);for(const s of [-1,1]){g.tri([0,0,-.14],[0,0,.16],[s*.62,.24,.05]);g.tri([s*.62,.24,.1],[s*.62,.24,-.08],[s*1.3,.05,-.18]);}g.tri([-.07,0,-.3],[.07,0,-.3],[0,.03,.36]);g.end();}
  const flock=g.done();for(const [cx,cy,cz,R,w] of [[31*C,24,52*C,40,.16],[24*C,44,32*C,55,.11],[90*C,30,33*C,36,.14],[60*C,34,82*C,48,.12]])movers.push({...flock,x:cx,y:cy,z:cz,r:R+34,range:420,mirror:false,place(t,draw){const u=t*w,c=cos(u),s=sin(u);draw([cx+R*c*.4,cy+2*sin(t*.3),cz+R*s*.4],[c,0,-s,0,1,0,s,0,c]);}});
 }
}
