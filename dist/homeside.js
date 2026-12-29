// The calm lets go (D050): what answers on the first island. Whoever walks finds it as quiet as ever; whoever stands still
// finds that a gate sings, that the fish of the pond come to look, that it rains under one umbrella only. Nothing here is
// solid, nothing stands in anybody's way, and what was met is not written down. Grid travel only. The numbers and the
// layout of the island are untouched: everything is put beside the lines the eye walks along, or overhead.
// farside.js does the same for the wide island and for Watari. Geometry goes through the kit, so Node can build it too.
const {softly}=await import('./answers.js'+new URL(import.meta.url).search);
const {clamp,mix,part,pose,createSpots}=await import('./spots.js'+new URL(import.meta.url).search);
const {sin,cos,max,min,hypot,PI,atan2,abs,floor,round}=Math,TAU=PI*2;
const ONE=Object.freeze([1,0,0,0,1,0,0,0,1]);
// A colour that shines by itself, whatever the light is: the shader reads a green above one as that.
export const shining=c=>[c[0],c[1]+1,c[2]];
// The same with its facets left on: a ball of light that is all one colour is only a hole in the picture.
const lampOf=(quad,c,rx,ry,rz,seg=7,rings=4)=>{for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const p=(j,i)=>{const a=j/rings*PI,b=i/seg*TAU;return [sin(a)*cos(b)*rx,cos(a)*ry,sin(a)*sin(b)*rz];},k=.80+.13*cos((j+.5)/rings*PI)+.07*sin(i*2.4+j);quad(p(j,i),p(j+1,i),p(j+1,i+1),p(j,i+1),shining(c.map(v=>min(1,v*(k+.12)))));}};
// Footprints in the sand. They are laid into one row that goes round: the oldest gives its place to the newest.
export function createTracks({most=72,stride=.76,wide=.13}={}){
 let gone=0,left=1,next=0,last=null;
 return {most,get laid(){return next;},forget(){last=null;gone=0;},
  // lay(slot, x, z, heading as a unit vector, which foot) for every print that falls due on the way to x, z.
  walk(x,z,soft,lay){
   if(!last){last=[x,z];return;}const dx=x-last[0],dz=z-last[1],d=hypot(dx,dz);if(d<1e-5)return;if(d>3){last=[x,z];gone=0;return;}
   for(let at=stride-gone;at<=d;at+=stride){const X=last[0]+dx*at/d,Z=last[1]+dz*at/d;left=-left;const px=X-dz/d*wide*left,pz=Z+dx/d*wide*left;if(soft(px,pz)){lay(next%most,px,pz,dx/d,dz/d,left);next++;}}
   gone=(gone+d)%stride;last=[x,z];
  }};
}
// What both files make their things with.
export function homeKit(kit){
 const {answers,made,move,ground,hex,tri,box,cone,sphere,branch,quad,C,centre}=kit,{who}=answers;
 const {place,cue}=createSpots({cell:C,ground,answers,mesh:null,move});
 const P={cream:hex('f4efe1'),white:hex('fbf8ee'),gold:hex('ffdf9a'),rose:hex('e9a9b4'),sky:hex('a9d3e4'),lilac:hex('c6b2dd'),leaf:hex('8fae7f'),moss:hex('6d8c6a'),ink:hex('4b5a63'),red:hex('d5604c'),brass:hex('c9a566'),wood:hex('9a8468')};
 const ball=c=>made(()=>sphere(0,0,0,1,1,1,c,8,5));
 const spark={gold:ball(shining(P.gold)),white:ball(shining(P.white)),rose:ball(shining(P.rose)),sky:ball(shining(P.sky)),lilac:ball(shining(P.lilac))};
 // A ring of one metre that lies flat, and a bird of folded paper: its body, and one wing for both sides.
 const hoop=(c,w=.05,n=26)=>made(()=>{for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU,i=1-w,p=(t,r)=>[cos(t)*r,0,sin(t)*r];quad(p(a,i),p(b,i),p(b,1),p(a,1),c);}});
 const paperBird=(c=P.white,shade=P.cream)=>({
  body:made(()=>{tri([0,-.02,.30],[-.075,.05,0],[0,-.09,0],c);tri([0,-.02,.30],[.075,.05,0],[0,-.09,0],shade);tri([0,-.02,.30],[-.075,.05,0],[.075,.05,0],c);tri([0,.03,-.34],[-.075,.05,0],[0,-.09,0],shade);tri([0,.03,-.34],[.075,.05,0],[0,-.09,0],c);tri([0,.03,-.34],[-.075,.05,0],[.075,.05,0],shade);}),
  wing:made(()=>{tri([0,.04,.13],[0,.04,-.15],[.42,.04,-.05],c);tri([.42,.04,-.05],[0,.04,-.15],[.5,.04,-.2],shade);}),
  rest:made(()=>{for(const s of [-1,1])tri([s*.05,.06,.12],[s*.07,.0,-.10],[s*.03,.10,-.40],shade);})});
 // Birds that sit here and there, go up together and round, and come back when the walker has gone. perch(k) is where the
 // k-th of them sits.
 const flock=(x,y,z,n,shape,{perch,near=9,high=7,round:far=5,size=1,up=2,beat=11,range=80,voice=['wings',5,.05],bye=null,wait=0}={})=>{
  const w=answers.answer({x,z,near,far:near+6,up,down:6,voice,bye,wait}),r=max(far+4,...Array.from({length:n},(_,k)=>{const [a,,c]=perch(k);return hypot(a-x,c-z)+1.6;}));
  const at=(k,t)=>{const late=k%4*.09,s=softly(clamp((w.a-late)/(1-late))),[a,b,c]=perch(k),q=t*(.62+.04*(k%3))+k*1.7,R=far+1.2*sin(k*2.3);return [mix(a,x+cos(q)*R,s),b+high*s+.5*sin(t+k)*s,mix(c,z+sin(q)*R,s),s,q];};
  const each=(t,run)=>{for(let k=0;k<n;k++){const [a,b,c,s,q]=at(k,t),sits=k*2.1+.5*sin(t*.4+k*3),yaw=s>.02?-q+(s<1?(1-s)*sits*.0:0):sits;run([a,b,c],yaw,s,k);}};
  move(shape.body,x,y+high/2,z,r,range,(t,put)=>each(t,(p,yaw,s)=>put(answers.aside(p),pose(yaw,s?0:.12,0,size))));
  move(shape.rest,x,y+high/2,z,r,min(range,60),(t,put)=>each(t,(p,yaw,s)=>{if(s<=.02)put(answers.aside(p),pose(yaw,.12,0,size));}));
  move(shape.wing,x,y+high/2,z,r,range,(t,put)=>each(t,(p,yaw,s,k)=>{if(s<=.02)return;const f=.15+.75*sin(t*beat+k*1.9),c=cos(yaw),d=sin(yaw);for(const e of [1,-1])put(answers.aside(p),[e*c*cos(f)*size,sin(f)*size,-e*d*cos(f)*size,0,size,0,d*size,0,c*size]);}));
  return w;
 };
 // A butterfly is one wing, drawn twice.
 const wingOf=c=>made(()=>{tri([0,0,.05],[.17,0,.15],[.2,0,.01],c);tri([0,0,.02],[.2,0,.01],[.13,0,-.13],c);tri([0,0,.02],[.13,0,-.13],[0,0,-.08],c);});
 const flutter=(put,p,yaw,beat,size=1)=>{const f=.2+1.05*abs(sin(beat)),c=cos(yaw),d=sin(yaw);for(const e of [1,-1])put(answers.aside(p,.9),[e*c*cos(f)*size,sin(f)*size,-e*d*cos(f)*size,0,size,0,d*size,0,c*size]);};
 // Something that has turned round while nobody looked: how often it has done so by now. Only for whoever had seen it before.
 // `wide` is half the width of something large: no edge of it may be in sight either.
 const behind=(x,z,range=17,wide=0)=>{const s={at:0},corners=wide?[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[x+a*wide,z+b*wide]):[[x,z]];let known=false;answers.each(()=>{const d=hypot(who.x-x,who.z-z);if(d>range*2)known=false;else if(corners.some(([a,b])=>answers.seen(a,b))){if(d<range)known=true;}else if(known&&d>2&&!who.reduced){known=false;s.at++;}});return s;};
 // A thread from one point to another, whichever way it runs: made of a rod one metre long and one metre thick.
 const rod=c=>made(()=>branch([0,0,0],[0,1,0],1,c)),along=([a,b,c],r)=>{const l=hypot(a,b,c)||1,x=a/l,y=b/l,z=c/l,k=1/(1+abs(y)),e=y<0?-1:1;return [(1-x*x*k)*r,-x*e*r,-x*z*k*r,a,b,c,-x*z*k*r,-z*e*r,(1-z*z*k)*r];};
 return {...kit,place,cue,P,rod,along,ball,spark,hoop,paperBird,flock,wingOf,flutter,behind,who,ONE};
}
// Everything below is one place after another, from the landing to the last lamp across the northern water. `seen` holds the
// spots island.js chose while it was laying the island out: umbrellas, the arch, the maze and so on.
export function buildHomeside(kit){
 const K=homeKit(kit),{answers,made,move,ground,hex,tri,box,cone,sphere,branch,quad,C,centre,off,spots:S,place,cue,P,spark,hoop,paperBird,flock,wingOf,flutter,behind,who,rod,along}=K;
 const bird=paperBird(),at=(i,j,di=0,dj=0)=>{const [x,z]=centre(i,j);return [x+di,z+dj];};

 // Whoever asked for less movement sees a light go on and off where it is; it does not grow.
 answers.each(()=>{if(who.reduced)for(const t of answers.things)t.a=t.light&&t.on?1:0;});

 // The landing. Small waders follow every wave down the wet sand and run up again before the next; whoever comes too near sees
 // them fly low along the shore.
 {
  const line=z=>{for(let x=11;x<34;x+=.2)if(ground(x,z)<.34)return x;return null;},shore=[];for(let z=24;z<=36;z+=.5){const x=line(z);if(x!==null)shore.push([x,z]);}
  const wader=made(()=>{sphere(0,.15,0,.055,.05,.10,hex('b7a58c'),7,4);sphere(0,.13,.01,.045,.04,.08,P.white,6,3);sphere(0,.215,.075,.036,.036,.04,hex('b7a58c'),6,4);branch([0,.21,.10],[0,.19,.17],.007,P.ink);}),leg=made(()=>branch([0,.12,0],[0,0,.01],.007,P.ink)),wing=wingOf(hex('d9cdb8'));
  if(shore.length>9){
   const [mx,mz]=shore[shore.length>>1],w=answers.answer({x:mx,z:mz,near:8,far:16,up:1.7,down:7,voice:['pip',0,.05]});
   const each=(t,run)=>{for(let k=0;k<6;k++){
    const tide=.5+.5*sin(t*.8+k*.16),go=cos(t*.8+k*.16),n=1+k*2.5+.5*sin(t*.23+k),i=clamp(floor(n),0,shore.length-2),u=n-i,[ax,az]=shore[i],[bx,bz]=shore[i+1],x=mix(ax,bx,u)-1.5+1.3*tide,z=mix(az,bz,u),s=softly(clamp(w.a*1.4-k*.07)),fx=x+3*s,fz=z+15*s;
    run([fx,max(.03,ground(fx,fz))+.8*sin(s*PI),fz],s>0?mix(PI/2,0,min(1,s*4)):go>0?PI/2:-PI/2,s,abs(go)>.25?t*17+k:0,k);}};
   move(wader,mx,1,mz+5,14,48,(t,put)=>each(t,(p,yaw,s,q)=>put([p[0],p[1]+(s?0:.018*abs(sin(q))),p[2]],pose(yaw,0,0,1.5))));
   move(leg,mx,1,mz+5,14,30,(t,put)=>each(t,(p,yaw,s,q)=>{if(!s)for(const e of [-1,1])put([p[0]+cos(yaw)*.03*e,p[1]+.19,p[2]-sin(yaw)*.03*e],pose(yaw,.6*sin(q)*e+PI,0,1.5));}));
   move(wing,mx,1,mz+5,14,48,(t,put)=>each(t,(p,yaw,s,q,k)=>{if(s>0&&s<1)flutter(put,[p[0],p[1]+.24,p[2]],yaw,t*13+k,2);}));
  }
 }
 // The pond by the landing: four fish, painted on the water like the lily pads. They come to whoever stays.
 {
  const [px,pz,rx,rz]=S.pond,w=answers.answer({x:px,z:pz,near:11,wait:1.1,up:3.4,down:4.5,voice:['drop',-5,.035]}),koi=[[P.white,P.red],[P.red,P.gold],[P.gold,P.white],[hex('5c6d78'),P.white]].map(([a,b])=>({
   body:made(()=>{const l=[[0,.34],[.08,.26],[.11,.10],[.09,-.08],[.035,-.26]];for(let k=1;k<l.length;k++){const [w0,z0]=l[k-1],[w1,z1]=l[k],c=k===2||k===4?b:a;quad([-w0,0,z0],[w0,0,z0],[w1,0,z1],[-w1,0,z1],c);}for(const e of [-1,1])tri([e*.09,0,.12],[e*.24,0,.0],[e*.09,0,.02],a);}),
   tail:made(()=>{tri([0,0,.02],[-.13,0,-.24],[0,0,-.15],a);tri([0,0,.02],[.13,0,-.24],[0,0,-.15],b);})})),ring=hoop(hex('cfe0de'),.12,18);
  const swim=(k,t)=>{const q=t*(.17+.02*k)*(k%2?1:-1)+k*1.6,near=atan2((who.z-pz)/rz,(who.x-px)/rx),s=softly(w.a),x=cos(q)*.55*(1-.1*k),z=sin(q)*.55,g=near+(k-1.5)*.3,X=mix(x,cos(g)*.72,s),Z=mix(z,sin(g)*.72,s),yaw=s>.5?atan2(cos(g)*rx,sin(g)*rz):atan2(-sin(q)*(k%2?1:-1)*rx,cos(q)*(k%2?1:-1)*rz);return [px+X*rx,.135+.004*k,pz+Z*rz,yaw+.12*sin(t*2.6+k),s];};
  koi.forEach((f,k)=>{move(f.body,px,.2,pz,6,46,(t,put)=>{const [x,y,z,yaw]=swim(k,t);put([x,y,z],pose(yaw,0,0,1.35));});move(f.tail,px,.2,pz,6,46,(t,put)=>{const [x,y,z,yaw]=swim(k,t);put([x-sin(yaw)*.32,y,z-cos(yaw)*.32],pose(yaw+.5*sin(t*4.2+k),0,0,1.35));});});
  move(ring,px,.2,pz,6,30,(t,put)=>{if(w.a>.9)for(let k=0;k<4;k++){const [x,,z,yaw]=swim(k,t),u=(t*.55+k*.27)%1;if(u<.7)put([x+sin(yaw)*.5,.15,z+cos(yaw)*.5],pose(0,0,0,.08+.42*u));}});
 }
 // The poplars of the avenue bow to whoever passes, one after another.
 for(const [mesh,x,y,z] of S.poplars){const w=answers.answer({x,z,near:9.5,far:12,up:.9,down:1.9,voice:['rustle',0,.05]}),side=()=>atan2(who.x-x,who.z-z);let from=0;answers.each(()=>{if(w.a<.02)from=side();});move(mesh,x,y+4,z,8,300,(t,put)=>{const b=.10*softly(w.a),q=from;put([x,y,z],b?pose(0,b*cos(q),-b*sin(q)):ONE);});}
 // The boat that waits on the grass still feels the sea under it.
 if(S.boat){const [mesh,x,y,z]=S.boat,w=answers.answer({x,z,near:12,wait:.9,up:2.2,down:2});cue(w,w,[[.6,['wood',-9,.05]],[2.7,['wood',-7,.035]]],4.2);move(mesh,x,y+1,z,4,300,(t,put)=>put([x,y+.03*w.a,z],pose(0,.035*w.a*sin(t*1.1+1),.075*w.a*sin(t*1.5))));}

 // The glass house. In the basin three lotus flowers open for whoever stops, and something like glass flies out of them.
 {
  const [gx,gz]=S.basin,y=ground(gx,gz)+.54,w=answers.answer({x:gx,z:gz,near:11,wait:.7,up:3.2,down:3,tune:[0,4,7,11,12],with:'glass',beat:.62,again:7,level:.032}),petal=made(()=>{tri([0,0,0],[-.09,.10,.13],[0,.05,.30],P.rose);tri([0,0,0],[0,.05,.30],[.09,.10,.13],hex('f1c3c9'));}),heart=made(()=>sphere(0,.05,0,.06,.05,.06,shining(P.gold),6,4)),wing=wingOf(shining(hex('d8f0f2')));
  const flowers=[[-1.35,.75,0],[1.3,.95,1],[.75,-1.35,2]];
  move(petal,gx,y,gz,3,45,(t,put)=>{for(const [u,v,k] of flowers){const s=part(w.a,k*.16,.62+k*.16);for(let q=0;q<9;q++)put([gx+u,y,gz+v],pose(q/9*TAU+k,mix(-1.22,q%2?-.18:-.52,s),0,1.25));}});
  move(heart,gx,y,gz,3,30,(t,put)=>{for(const [u,v,k] of flowers){const s=part(w.a,.4+k*.12,.9);if(s>0)put([gx+u,y,gz+v],pose(0,0,0,s));}});
  move(wing,gx,y+1.5,gz,5,40,(t,put)=>{for(const [u,v,k] of flowers){const s=part(w.a,.6+k*.1,1);if(s<=0)continue;const q=t*.55+k*2.1;flutter(put,[gx+mix(u,2.6*cos(q),s),y+.1+s*(1.35+.3*sin(t*1.1+k)),gz+mix(v,1.5*sin(q*1.3),s)],-q,t*8+k*2,s*1.7);}});
 }
 // The little pyramid of glass in the hamlet spreads the light on the grass, and turns it slowly.
 {
  const [x,z]=S.prism,w=answers.answer({x,z,near:12.5,wait:.6,up:2.6,down:2.2,light:true,voice:['shimmer',0,.03]});
  [['f0a7a0',0],['f3cf9c',1],['e9e7a8',2],['a9d9b4',3],['a4c9e8',4],['c5b1e4',5]].forEach(([c,k])=>{const col=shining(hex(c));
   const ray=made(()=>{const a=.13*k-.36,b=a+.115,n=6;for(let q=0;q<n;q++){const r=1.9+q*.55,s=r+.55,p=(g,l)=>[sin(g)*l,0,cos(g)*l];quad(p(a,r),p(b,r),p(b,s),p(a,s),col);}});
   move(ray,x,ground(x,z),z,6,40,(t,put)=>{if(w.a<=0)return;const s=softly(w.a);for(const e of [0,1]){const yaw=e*PI+2.4+.22*sin(t*.21);const d=3.4*s,X=x+sin(yaw)*d,Z=z+cos(yaw)*d,nod=-atan2(ground(X,Z)-ground(x,z),d);put([x,ground(x,z)+.07,z],pose(yaw,nod,0,s));}});});
 }
 // On the sill in the back lane sits a bird. It knows one song.
 {
  const [x,y,z]=S.sill,w=answers.answer({x,z,near:8.6,wait:.8,up:.5,down:.4,tune:[0,2,0,5,4,null,2],with:'pip',beat:.24,again:2.8,level:.045}),tiny=made(()=>{sphere(0,.09,0,.06,.062,.085,hex('7f9fc4'),8,5);sphere(0,.075,.03,.048,.045,.06,hex('f0d9b8'),7,4);sphere(0,.17,.05,.045,.043,.047,hex('7f9fc4'),7,5);cone(0,.165,.095,.012,.002,.02,P.brass,5);tri([-.02,.09,-.07],[.02,.09,-.07],[0,.12,-.19],hex('5d7ba4'));for(const e of [-1,1])sphere(e*.032,.182,.08,.008,.008,.008,P.ink,5,3);});
  move(tiny,x,y,z,1,26,(t,put)=>{const hop=w.go&&w.hit<.2?.05*sin(w.hit/.2*PI):0,look=w.go?.4*sin(t*2.1):.5*floor(sin(t*.5)*2)/2;put([x,y+hop,z],pose(-PI/2+look,w.go&&w.hit<.2?-.25:0,0,1.35));});
 }

 // Toy windmills stand by the road under the pinwheel hill. Each catches the air as somebody goes by.
 {
  const colours=['d98c8c','8fb0cc','e3c07a','a8c79a','b8a2d2'].map(hex),stick=made(()=>{branch([0,-.1,0],[0,.86,0],.018,P.wood);sphere(0,.86,.05,.03,.03,.03,P.cream,6,4);}),sails=colours.map((c,q)=>made(()=>{for(let k=0;k<4;k++){const a=k*PI/2,p=(r,g)=>[cos(a+g)*r,sin(a+g)*r,0];tri([0,0,0],p(.3,0),p(.21,.75),c);tri([0,0,.03],p(.21,.75),[p(.3,0)[0]*.35,p(.3,0)[1]*.35,.07],K.P.cream);}})),toys=[];
  for(const [i,j] of [[-2,-5],[-2,-6],[-2,-7]])for(const q of [-.27,.27])for(const side of [-1,1]){const [cx,cz]=centre(i,j),[x,z]=off(cx+side*2.75,cz+q*C,.7);toys.push([x,ground(x,z),z,toys.length]);}
  for(const toy of toys){const [x,y,z,k]=toy,w=answers.answer({x,z,near:6.8,far:9,up:.5,down:2.6,voice:k%3===0?['breath',0,.035]:null}),spin={a:k,v:.4};answers.each(dt=>{if(who.reduced)return;spin.v+=((w.on?11:.45)-spin.v)*(1-Math.exp(-dt*(w.on?2.6:.7)));spin.a=(spin.a+spin.v*dt)%TAU;});
   move(stick,x,y,z,1.4,55,(t,put)=>put([x,y,z],ONE));move(sails[k%5],x,y+.86,z,1,55,(t,put)=>put([x,y+.86,z+.07],pose(0,0,who.reduced?k:spin.a)));}
 }
 // The singing gate sings, one stone after another, and every stone is bright as long as its note lasts.
 {
  const [stones,x,y,z]=S.gate,tune=[0,4,7,9,12,9,7,4,2],w=answers.answer({x,z,near:13.5,wait:.5,up:.8,down:1,light:true,tune:tune.concat(null,null),with:'bell',beat:.52,again:5,level:.05});
  const lit=made(()=>lampOf(quad,hex('ffe7b0'),.95,.72,1));let when=stones.map(()=>99);answers.each(dt=>{for(let k=0;k<when.length;k++)when[k]+=dt;if(w.on&&w.hit<dt*1.5&&w.k>=0&&w.k<stones.length)when[w.k]=0;});
  move(lit,x,y+6,z,6,70,(t,put)=>{stones.forEach((p,k)=>{const u=when[k];if(u<1.35)put(p,pose(0,0,0,1.08*(who.reduced?1:u<.08?.9+u*1.25:1-.14*part(u,.5,1.35))));});});
 }
 // In the cut through the hill the old fish of the rock begin to swim.
 {
  const [x,y,z]=S.strata,w=answers.answer({x,z,near:8.6,wait:1.1,up:1.6,down:1.6,voice:['drop',-12,.03]}),bone=hex('f0e7d2'),fish=made(()=>{branch([0,0,.42],[0,0,-.42],.022,bone);for(let k=0;k<7;k++){const u=.24-k*.1,l=.19-.018*abs(k-1.5);for(const e of [-1,1])branch([0,0,u],[0,e*l,u-.07],.012,bone);}sphere(0,.02,.46,.05,.13,.15,bone,7,4);for(const e of [-1,1])branch([0,0,-.42],[0,e*.17,-.6],.02,bone);sphere(.05,.05,.5,.02,.028,.028,P.ink,5,3);sphere(-.05,.05,.5,.02,.028,.028,P.ink,5,3);});
  move(fish,x,y+2,z,6,40,(t,put)=>{if(w.a<=0)return;for(let k=0;k<5;k++){const u=((t*(.045+.006*k)+k*.41)%1),e=min(1,min(u,1-u)*7)*softly(clamp(w.a*1.6-k*.12));if(e>0)put([x-3.4+6.8*u,y+.85+(k*2%5)*.62+.12*sin(t*.9+k*2),z+.34],pose(PI/2,.09*sin(t*1.7+k),0,e*(1.45-.2*(k%3))));}});
 }
 // Under the great bowl a note goes round, and rings of light run up the glaze to the rim.
 {
  const {x,z,low,rim,wide,prof}=S.bowl,w=answers.answer({x,z,near:10,wait:.8,up:1.2,down:2.2,light:true,tune:[-12,null,-5,null,-12,null,0,null],with:'bell',beat:.75,again:1.5,level:.05}),ring=hoop(shining(hex('dff4ff')),.035,30);
  move(ring,x,low+1,z,5,50,(t,put)=>{if(w.a<=0)return;for(let k=0;k<3;k++){const u=who.reduced?.3+k*.25:(w.since*.3+k/3)%1,n=u*(prof.length-1),i=min(prof.length-2,floor(n)),r=mix(prof[i][0],prof[i+1][0],n-i),h=mix(prof[i][1],prof[i+1][1],n-i);put([x,low+(rim-low)*h-.05,z],pose(0,0,0,max(.05,wide*r*softly(w.a)*1.005),1));}});
 }
 // It rains under an umbrella of the lilac grove, if somebody waits there. Nowhere else.
 {
  const drop=made(()=>branch([0,0,0],[0,.24,0],.011,hex('d6ecf2'))),splash=hoop(hex('d6e8ea'),.2,10);
  for(const [x,z,s] of S.umbrellas){const w=answers.answer({x,z,near:9.6,wait:1,up:1.3,down:1.1}),y=ground(x,z),n=20;cue(w,w,[[.3,['rustle',0,.028]],[.55,['drop',2,.022]],[1.15,['drop',7,.018]],[1.5,['drop',-3,.022]]],2.1);
   const each=(t,run)=>{if(w.a<=0)return;for(let k=0;k<n;k++){if(k/n>w.a)break;const g=k*2.399,u=(t*1.05+k*.377)%1;run(x+.2*s+cos(g)*1.52*s,z+sin(g)*1.52*s,u);}};
   move(drop,x,y+1.6*s,z,3*s,38,(t,put)=>each(t,(X,Z,u)=>{const g=ground(X,Z);put([X,g+(y+3.05*s-g)*(1-u*u),Z],ONE);}));
   move(splash,x,y,z,3*s,24,(t,put)=>each(t,(X,Z,u)=>{if(u<.4)put([X,ground(X,Z)+.05,Z],pose(0,0,0,.04+.45*u));}));}
 }
 // By day a moon lies in the pond of the far meadow, for whoever bends over it long enough. The pond is not quite level, so
 // the moon is laid on it; it grows from the middle, and so it never leaves the water.
 {
  const [x,z]=S.mirror,y=ground(x,z),R=2.4,w=answers.answer({x,z,near:11.5,wait:1.2,up:3.4,down:1.8,light:true,voice:['shimmer',-12,.03]}),rim=Array.from({length:15},(_,k)=>ground(x+cos(k/14*TAU)*R,z+sin(k/14*TAU)*R)-y);
  // The water is fourteen flat wedges, each between two points of its rim: the height of the very same wedge.
  const lie=(u,v,up=.03)=>{const a=((Math.atan2(v,u)/TAU+1)%1)*14,k=Math.floor(a),q=k/14*TAU,o=TAU/14,s=(u*sin(q+o)-v*cos(q+o))/(R*sin(o)),t=(v*cos(q)-u*sin(q))/(R*sin(o));return [u,s*rim[k]+t*rim[k+1]+up,v];};
  const patch=(u,v,r,c,up,n)=>{for(let k=0;k<n;k++){const p=t=>lie(u+cos(t)*r,v+sin(t)*r,up);tri(lie(u,v,up),p(k/n*TAU),p((k+1)/n*TAU),c);}},disc=made(()=>{patch(0,0,1,shining(hex('f6efd4')),.03,28);for(const [u,v,r] of [[.3,.2,.2],[-.35,-.1,.15],[.05,-.45,.12]])patch(u,v,r,shining(hex('e3d8ba')),.045,9);}),ring=made(()=>{for(let k=0;k<28;k++){const p=(t,r)=>lie(cos(t)*r,sin(t)*r,.02),a=k/28*TAU,b=(k+1)/28*TAU;quad(p(a,.95),p(b,.95),p(b,1),p(a,1),hex('dcebec'));}});
  move(disc,x,y,z,3,60,(t,put)=>{if(w.a>0)put([x,y+.11,z],pose(0,0,0,1.15*softly(w.a)*(1+.012*sin(t*1.4))));});
  move(ring,x,y,z,3,30,(t,put)=>{if(w.go&&w.since<3.6)for(let k=0;k<2;k++){const u=w.since/3.6-k*.2;if(u>0&&u<1)put([x,y+.07,z],pose(0,0,0,.2+2*u));}});
 }
 // Paper boats go down the channel of the terraces while somebody walks beside them, and wait when nobody does. Under the
 // plank and the two sluices they fold themselves flat.
 {
  const [x0,x1,line,low]=S.channel,boat=made(()=>{const c=P.white,d=hex('dfe6ea');for(const e of [-1,1]){tri([0,.02,.02],[.34,.17,.0],[.0,.17,e*.13],e>0?c:d);tri([0,.02,.02],[-.34,.17,.0],[.0,.17,e*.13],e>0?d:c);tri([-.13,.12,0],[.13,.12,0],[0,.36,e*.02],e>0?c:d);}}),going=[.08,.36,.7];
  going.forEach((u,k)=>{const s={u};answers.each(dt=>{if(who.reduced)return;const x=mix(x0,x1,s.u),d=hypot(who.x-x,who.z-line(x));if(d<17)s.u=(s.u+dt*(.9+.15*k)*(1-d/22)/(x1-x0))%1;});
   move(boat,(x0+x1)/2,ground(x0,line(x0))+.3,line(x0),(x1-x0)/2+2,75,(t,put)=>{const x=mix(x0,x1,s.u),z=line(x),e=min(1,min(s.u,1-s.u)*22),fold=min(...low.map(([at,half])=>clamp((abs(x-at)-half)/.7)));if(e>0)put([x,ground(x,z)+.085+.008*sin(t*2+k),z],pose(.12*sin(t*.9+k*2),0,.05*sin(t*1.6+k)*fold,e*1.15,e*mix(.2,1.15,fold)));});});
 }
 // The spiral of shells on the cove: they jump one after another, from the middle outward, and ring.
 {
  const [cx,cz]=S.shells,w=answers.answer({x:cx,z:cz,near:14,wait:.8,up:.4,down:.6,tune:[0,2,4,7,9,12,14,16],with:'glass',beat:.26,again:4.5,level:.028}),shell=made(()=>{sphere(0,.0,0,.12,.075,.10,P.white,8,4);for(let k=-2;k<=2;k++)branch([0,.05,-.03],[k*.05,.04,.10],.009,P.rose);}),list=[...Array(26)].map((_,i)=>{const a=i*.49,r=.08+i*.035,x=cx+cos(a)*r*1.25,z=cz+sin(a)*r*1.25;return [x,ground(x,z)+.05,z,a];});
  move(shell,cx,ground(cx,cz)+.3,cz,2,34,(t,put)=>list.forEach(([x,y,z,a],i)=>{const u=w.go?(w.since-i*.08)%6.6:9,h=u>0&&u<.5?.42*sin(u*TAU):0;put([x,y+max(0,h),z],pose(-a,0,h?u*TAU*2:0));}));
 }
 // Two chairs before the far snow. They have moved, though nobody saw it: to face each other, to look the other way, or close
 // side by side.
 S.chairs.forEach(([mesh,x,y,z],k)=>{const s=behind(x,z),ways=[[0,0,0],[k?-PI/2:PI/2,0,0],[PI,0,0],[k?-.12:.12,k?-.5:.5,k?.6:0]];move(mesh,x,y+.6,z,1.6,300,(t,put)=>{const [q,a,b]=ways[s.at%4];put([x+a,y,z+b],pose(q));});});
 // The glass of a stone lantern warms as somebody comes near, and cools long after.
 {const lit=made(()=>box(0,0,0,.50,.43,.50,shining(hex('ffdf9f'))));for(const [k,[x,y,z]] of S.lanterns.entries()){const w=answers.answer({x,z,near:11.4,far:15,up:1.1,down:5,light:true,voice:k%3===0?['glass',[-5,0,2,-3][k%4],.012]:null});move(lit,x,y+1,z,1,150,(t,put)=>{if(w.a>0)put([x,y+.91,z],pose(0,0,0,1,softly(w.a)));});}}
 // The people of the Sunday shore stand as they were painted, and look at you, if you turn away for a moment.
 S.figures.forEach(([mesh,x,y,z],k)=>{const s=behind(x,z,26);let yaw=0,was=0;answers.each(()=>{if(s.at===was)return;was=s.at;yaw=(was+k)%3===2?k*1.7:atan2(who.x-x,who.z-z);});move(mesh,x,y+1,z,2.4,300,(t,put)=>put([x,y,z],pose(yaw)));});
 // Birds of paper sit on the columns before the headland, and go up all at once.
 {const [x,z]=S.columns.middle;flock(x,S.columns.top,z,6,bird,{near:13,high:3.2,round:6.4,size:1.25,range:120,perch:k=>S.columns.heads[k%S.columns.heads.length].map((v,q)=>v+(q===0?(k>3?.28:-.12):0)),voice:['wings',7,.05]});}
 // Through the last window on the sandbar one sees a fish leap, from edge to edge of the frame.
 {
  const [x,y,z]=S.window,w=answers.answer({x:x+C*.6,z,near:9.5,wait:1,up:.3,down:.3}),silver=hex('c7dbe4'),fish=made(()=>{sphere(0,0,0,.09,.16,.42,silver,9,6);sphere(0,-.05,.02,.075,.11,.36,P.white,8,5);tri([0,0,-.36],[0,.22,-.66],[0,-.2,-.62],silver);for(const e of [-1,1])tri([e*.07,.02,.15],[e*.62,.14,-.16],[e*.06,.0,-.08],hex('e6f1f3'));sphere(.07,.05,.29,.02,.025,.025,P.ink,5,3);sphere(-.07,.05,.29,.02,.025,.025,P.ink,5,3);}),ring=hoop(P.white,.14,18),T=5.4;
  cue(w,w,[[.5,['splash',0,.03]],[2.35,['splash',-3,.05]]],T);
  move(fish,x-7,3,z,6,60,(t,put)=>{if(!w.go)return;const u=(w.since%T-.5)/1.85;if(u<0||u>1)return;const s=floor(w.since/T)%2?-1:1;put([x-7,.1+3.3*4*u*(1-u),z+s*(-2.5+5*u)],pose(s>0?0:PI,-1.05*(1-2*u),0,2.1));});
  move(ring,x-7,.3,z,6,60,(t,put)=>{if(!w.go)return;const q=w.since%T,s=floor(w.since/T)%2?-1:1;for(const [b,e] of [[.5,-1],[2.35,1]]){const u=(q-b)/1.5;if(u>0&&u<1)for(const g of [1,.6])put([x-7,.14,z+s*2.5*e],pose(0,0,0,(.2+1.8*u)*g));}});
 }

 // The maze. Where a way ends a beast is cut from the hedge, and another looks over it. They never move, that is: never while
 // one looks.
 if(S.maze){
  const green=[hex('93ad7c'),hex('a5bb8a')],bush=(...l)=>made(()=>l.forEach(([x,y,z,a,b,c],k)=>sphere(x,y,z,a,b,c,green[k%2],8,5))),beasts=[
   bush([0,.42,0,.34,.38,.46],[0,.86,.34,.24,.24,.26],[-.1,1.22,.28,.07,.26,.07],[.1,1.22,.28,.07,.26,.07],[0,.42,-.46,.12,.12,.12]),
   bush([0,.34,0,.36,.30,.52],[0,.72,.44,.20,.20,.22],[0,.70,.66,.08,.07,.12],[-.12,.95,.40,.05,.13,.04],[.12,.95,.40,.05,.13,.04],[0,.52,-.62,.13,.22,.26],[0,.72,-.82,.10,.24,.12]),
   bush([0,.40,-.06,.46,.44,.46],[0,.40,-.06,.26,.52,.30],[0,.2,.52,.17,.17,.34],[-.08,.52,.78,.035,.2,.035],[.08,.52,.78,.035,.2,.035]),
   bush([0,.36,0,.42,.34,.68],[0,.36,-.78,.12,.11,.26],[-.2,.44,-1.0,.2,.07,.13],[.2,.44,-1.0,.2,.07,.13],[0,.78,.1,.05,.14,.05]),
   bush([0,.42,0,.28,.38,.34],[0,.84,.12,.22,.21,.23],[-.13,1.05,.1,.06,.11,.05],[.13,1.05,.1,.06,.11,.05],[.16,.24,-.42,.07,.07,.24])],
   bell=made(()=>{branch([0,0,0],[0,.32,.04],.012,P.leaf);cone(0,.2,.1,.10,.03,.14,P.lilac,7);}),shut=made(()=>{branch([0,0,0],[0,.24,.0],.012,P.leaf);sphere(0,.27,.0,.035,.06,.035,P.lilac,6,4);});
  S.maze.ends.forEach(({x,z,h,top},k)=>{
   const yaw=-h*PI/2,fx=sin(yaw),fz=cos(yaw),X=x-fx*C/2,Z=z-fz*C/2,y=ground(X,Z)+top,s=behind(X,Z,14),ax=x-fx*(C/2-1.05),az=z-fz*(C/2-1.05),ay=ground(ax,az);
   const turned=n=>yaw+(n===0?PI*.5*(k%2?1:-1):n%3===1?0:n%3===2?.7:-.6);
   move(beasts[k%5],ax,ay+.6,az,1.6,60,(t,put)=>put([ax,ay-.04,az],pose(turned(s.at),0,0,1.25)));
   move(beasts[(k+2)%5],X,y+.6,Z,1.6,90,(t,put)=>put([X,y,Z],pose(turned(s.at+1),s.at%3===2?.16:0,0,1.12)));
   // At its foot small bells open, and ring once each.
   const w=answers.answer({x,z,near:3.4,wait:.7,up:1.1,down:1.6,tune:[[0,7,4],[4,9,12],[2,7,11]][k%3],with:'glass',beat:.34,level:.03}),five=[-1.6,-1.25,-.92,.95,1.42];
   const each=run=>five.forEach((u,q)=>{const d=C/2-.62-.12*(q%2),bx=x-fx*d+fz*u,bz=z-fz*d-fx*u;run([bx,ground(bx,bz),bz],q);});
   move(shut,X,y-1.8,Z,2.4,26,(t,put)=>each((p,q)=>{if(w.a<=.15*q)put(p,pose(yaw+q));}));move(bell,X,y-1.8,Z,2.4,26,(t,put)=>each((p,q)=>{const a=clamp((w.a-.15*q)*3);if(a>0)put(p,pose(yaw+.3*sin(q*2),w.go?.10*sin(t*3+q):0,0,.7+.6*softly(a)));}));});
  // The pillar in the middle: its ring of flowers rises and goes round, and the hedges hold their breath.
  const {x,z}=S.maze.heart,y=ground(x,z),w=answers.answer({x,z,near:21,wait:.8,up:3,down:2.4,tune:[0,7,12,16,14,12,9,7],with:'glass',beat:.42,again:3.5,level:.04});
  const bloom=[P.rose,P.white,P.gold,P.sky].map(c=>made(()=>{for(let k=0;k<5;k++){const a=k/5*TAU;sphere(cos(a)*.085,0,sin(a)*.085,.075,.03,.075,c,6,3);}sphere(0,.02,0,.04,.035,.04,P.brass,5,3);}));
  bloom.forEach((m,c)=>move(m,x,y+3,z,4,60,(t,put)=>{if(w.a<=0)return;for(let k=c;k<20;k+=4){const s=part(w.a,k%5*.08,.6+k%5*.08),q=k/20*TAU+t*.35*(k%2?1:-1);put([x+cos(q)*(.95+.35*s),y+.12+s*(1.5+k%5*.95+.1*sin(t*1.3+k)),z+sin(q)*(.95+.35*s)],pose(-q,.5*s,0,s*1.8));}}));
 }
 // The dial of porcelain lacks a piece of its arc. While somebody stands at the lookout, light takes its place.
 if(S.dial){
  const {x,y,z,point,from,to}=S.dial,w=answers.answer({x,z,near:9.5,wait:.8,up:2.2,down:1.2,light:true,tune:[0,5,7,12],with:'glass',beat:.55,again:6,level:.035});
  move(spark.gold,x,y,z,3,60,(t,put)=>{for(let k=0;k<=9;k++){const s=clamp(w.a*1.5-k*.05);if(s>0){const p=point(mix(from,to,k/9));put(p,pose(0,0,0,.085*softly(s)*(1+.15*sin(t*2+k))));}}});
 }

 // North of the hedge. Under the arch of the roots small lights climb, as if the tree were drinking them.
 {
  const [x,y,z]=S.roots,w=answers.answer({x,z,near:13,wait:.9,up:2.6,down:2.4,light:true,voice:['shimmer',-5,.03]});
  move(spark.gold,x,y+3,z,9,60,(t,put)=>{if(w.a<=0)return;for(let k=0;k<22;k++){const [ax,az]=S.feet[k%6],s=clamp(w.a*1.6-(k%7)*.09);if(s<=0)continue;const u=who.reduced?(k*.37)%1:(t*.085+k*.137)%1,e=1-u*u*.86,g=k*2.4+u*3.4,X=x+(ax-x)*e+cos(g)*.42,Z=z+(az-z)*e+sin(g)*.42;put(answers.aside([X,ground(X,Z)*(1-u)+(y+6.6)*u+.25,Z],1),pose(0,0,0,.095*softly(s)*min(1,min(u,1-u)*8)*(1+.3*sin(t*3+k))));}});
 }
 // Every stone across the still water has its own note, and rings go out from it.
 {
  const notes=[0,2,4,7,9,12],ring=hoop(shining(hex('e8eef0')),.05,30),rose=hoop(shining(hex('f3d3c4')),.03,30);
  S.stones.forEach(([i,j],k)=>{const [x,z]=centre(i,j),w=answers.answer({x,z,cells:[i+','+j],up:.2,down:1.6,voice:['drop',notes[k%6],.05]});for(const [m,late] of [[ring,0],[rose,.5]])move(m,x,.2,z,6,60,(t,put)=>{if(!w.go)return;const q=w.since-late;for(let n=0;n<2;n++){const u=(q-n*1.1)/3.4;if(u>0&&u<1)put([x,.13+.004*n+(late?.002:0),z],pose(0,0,0,.7+4.4*u,1));}});});
 }
 // The hollow of white flowers: petals rise and go round whoever sits it out.
 {
  const [x,z]=S.hollow,y=ground(x,z),w=answers.answer({x,z,near:12,wait:1.2,up:4,down:3.4,voice:['breath',0,.05]}),petal=made(()=>{tri([0,0,.09],[-.05,.015,0],[.05,.015,0],P.white);tri([-.05,.015,0],[.05,.015,0],[0,0,-.06],P.cream);});
  move(petal,x,y+2,z,10,60,(t,put)=>{if(w.a<=0)return;for(let k=0;k<54;k++){const s=clamp(w.a*1.7-(k%9)*.08);if(s<=0)continue;const u=(t*.05+k*.0813)%1,R=2.2+6*((k*.618)%1),q=k*2.399+t*(.16+.02*(k%4))+u*1.6;put(answers.aside([x+cos(q)*R,y+.15+u*5.2*softly(s),z+sin(q)*R],1.1),pose(q*2+t,t*1.1+k,t*.8+k*2,min(1,min(u,1-u)*7)*s*1.5));}});
 }
 // Somebody across the evening water answers a silent traveller: a lamp goes on and off, three times.
 S.lamps.forEach(([x,y,z,fx,fz],k)=>{const w=answers.answer({x:fx,z:fz,near:15,wait:1.4+k*.5,up:.1,down:.1,light:true}),on=[[.3,.75],[1.05,1.5],[1.8,2.7]];cue(w,w,[[1.8,['bell',k?-5:0,.022]]],9);move(spark.gold,x,y,z,1,170,(t,put)=>{if(!w.on)return;const u=w.since%9,s=who.reduced?1:on.some(([a,b])=>u>a&&u<b)?1:0;if(s)put([x,y,z],pose(0,0,0,.42));});});
 // From the house in the air a basket comes down on its line. There is a flower in it, and it goes up again untouched.
 {
  const [x,y,z]=S.basket,floorY=ground(x,z),w=answers.answer({x,z,near:19,wait:1.3,up:6.5,down:5.5,voice:['bell',7,.03],bye:['wood',5,.03]}),basket=made(()=>{cone(0,-.34,0,.17,.24,.3,P.brass,10);branch([-.23,-.05,0],[0,.24,0],.014,P.wood);branch([.23,-.05,0],[0,.24,0],.014,P.wood);branch([0,-.1,0],[.04,.16,.03],.012,P.leaf);for(let k=0;k<6;k++){const a=k/6*TAU;sphere(.04+cos(a)*.055,.18,.03+sin(a)*.055,.05,.025,.05,P.red,6,3);}sphere(.04,.19,.03,.032,.03,.032,P.gold,5,3);}),line=rod(hex('b9ab8c'));
  const down=()=>mix(y-.5,floorY+1.25,softly(w.a)),sway=t=>.10*sin(t*.9)*w.a;
  move(basket,x,(y+floorY)/2,z,8,130,(t,put)=>put(answers.aside([x+sway(t),down(),z+.6*sway(t+1)],1.1),pose(.4*sin(t*.5),0,0,1.7)));move(line,x,(y+floorY)/2,z,8,90,(t,put)=>{const d=down()+.3;put([x+sway(t),d,z+.6*sway(t+1)],along([-sway(t),y-d,-.6*sway(t+1)],.01));});
 }
 // The gorge gives the last three steps back to whoever stops on its planks.
 {const [x,z]=S.lookout,w=answers.answer({x,z,near:11,wait:.35,up:.2,down:.2});let was=-1;answers.each(()=>{if(!w.on){was=-1;return;}for(const [k,at] of [.55,1.0,1.45].entries())if(was<at&&w.since>=at)answers.say(['step',-3-k*2,.07*.62**k],{x:x-6-k*4,z});was=w.since;});}
 return K;
}
