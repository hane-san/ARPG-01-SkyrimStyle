// WebGL1 renderer of the ruined bay: its own sky, still water with real reflections, evening light with long shadows,
// lit windows and soft lamps. No textures are downloaded; the clouds, the light map and the signs are drawn at start.
// Another island may bring a `look` of its own (D030): its sky, materials, water and extra passes, on the same machinery.
const {sin,cos,floor,max,min,PI}=Math;
export const BAY_STRIDE=24;
const SKY=`
uniform vec3 uBand0,uBand1,uBand2,uBand3,uSun,uSunColour,uCloudLit,uCloudShade;uniform float uStars,uRing,uSky,uTime;uniform sampler2D uClouds;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 band(float y){vec3 c=mix(uBand0,uBand1,smoothstep(0.,.13,y));c=mix(c,uBand2,smoothstep(.09,.4,y));return mix(c,uBand3,smoothstep(.33,.95,y));}
float toSun(vec3 r){return max(0.,dot(r,normalize(uSun)));}
vec3 haze(vec3 r){float a=toSun(normalize(vec3(r.x,max(r.y,0.)+.02,r.z)));return uBand0+uSunColour*(pow(a,6.)*.10+pow(a,40.)*.07)*uSky;}
vec3 skyColour(vec3 r){
 float y=max(r.y,0.),a=toSun(r);vec3 c=band(y)+uSunColour*(pow(a,6.)*.10+pow(a,40.)*.09+pow(a,420.)*.10)*uSky;
 // Stars, and the ring that was being built up there: a pale arc with pieces missing.
 vec2 q=vec2(atan(r.x,-r.z)*105.*sqrt(max(.05,1.-r.y*r.y)),r.y*135.),cell=floor(q);float h=hash(cell);vec2 o=fract(q)-.5-(vec2(hash(cell+7.),hash(cell+13.))-.5)*.6;
 c+=mix(vec3(1.,.86,.72),vec3(.78,.88,1.),hash(cell+3.))*step(.975,h)*smoothstep(.17+.16*(h-.975)*40.,.0,length(o))*smoothstep(.07,.32,y)*uStars*(.65+.35*sin(uTime*(.6+h*3.)+h*90.))*1.15;
 vec3 n=normalize(vec3(.34,.62,-.70));float d=dot(r,n)-.20,along=atan(dot(r,normalize(cross(n,vec3(0.,1.,0.)))),r.y);
 float piece=floor(along*26.),keep=step(.24,hash(vec2(piece,3.))),inner=smoothstep(.0145,.0125,abs(d));
 float rib=.55+.45*step(.18,fract(along*104.));float line=inner*(keep*rib*(.35+.65*smoothstep(.004,.012,abs(d)))+(1.-keep)*.12);
 c=mix(c,mix(uCloudLit,vec3(1.),.35),line*uRing*.55*smoothstep(.03,.3,y));
 c+=vec3(1.,.8,.55)*step(.93,hash(vec2(floor(along*52.),9.)))*smoothstep(.003,.0,abs(d))*uRing*smoothstep(.05,.3,y)*.6;
 // The sun: a large soft disc, sliced by the haze near its foot the way old posters drew it.
 float k=(r.y-uSun.y)/.047,edge=smoothstep(.99889,.99897,a);
 float slit=smoothstep(.0,.14,abs(fract(k*3.4)-.5)*2.-(.12-.5*k));
 vec3 disc=mix(mix(uBand1,uSunColour,.45)*1.05,uSunColour*1.1+.06,smoothstep(-.9,.6,k));
 c=mix(c,disc,edge*mix(1.,slit,smoothstep(.35,-.3,k))*smoothstep(-.02,.006,r.y)*clamp(uSky*1.4,0.,1.));
 // Far to the west one mountain, with its snow, and low ridges at its feet.
 if(r.x<0.){float m=atan(-r.z,-r.x)-.155,w=abs(m)/.30,peak=.079*pow(max(0.,1.-w),1.75),top=min(peak,.0655+.0012*sin(m*260.));float ridge=.0095+.005*sin(m*17.+1.)+.003*sin(m*41.)+.0016*sin(m*97.);float land=max(top,ridge*step(abs(m),.75));
  float cover=smoothstep(.0016,-.0016,r.y-land)*step(-.01,r.y);vec3 far=mix(uBand0,uCloudShade,.50);far=mix(far,mix(uCloudLit,vec3(1.),.35),smoothstep(-.004,.004,r.y-.048+.007*sin(m*120.)+.004*sin(m*310.))*step(ridge,r.y)*.75);
  far=mix(uBand0,far,smoothstep(-.004,.03,r.y)*.75+.25);c=mix(c,far,cover*.86);}
 // Clouds from a strip drawn once: r thickness, g relief, b high streaks.
 float u=atan(r.x,-r.z)/6.2831853+.5+uTime*.00022;vec4 t=texture2D(uClouds,vec2(u,pow(min(y,1.),.62)));
 float thick=smoothstep(.36,.62,t.r)*smoothstep(-.005,.03,r.y);
 vec3 lit=mix(uCloudShade,uCloudLit,clamp(t.g*1.5-.32,0.,1.));lit+=uSunColour*(pow(a,5.)*.32*(1.-t.r)+pow(a,28.)*.4*(1.-t.r))*uSky;
 lit=mix(lit,band(y),.18+.35*smoothstep(.3,0.,y)*.4);
 c=mix(c,lit,thick*.92);
 float streak=smoothstep(.5,.9,t.b)*smoothstep(.1,.3,y)*(1.-smoothstep(.75,1.,y));c=mix(c,mix(uCloudLit,uBand1,.25),streak*.5*(1.-thick));
 return c;
}`;
const VERTEX=`attribute vec3 aP;attribute vec4 aN,aC,aM;uniform mat4 uVP;uniform vec3 uEye,uOffset;uniform mat3 uTurn;uniform float uMirror,uTime,uWind;
varying vec3 vP,vN;varying vec4 vC;varying vec4 vM;
void main(){vec3 p=uTurn*aP+uOffset;
 if(aN.w>0.){float s=sin(uTime*1.1+p.x*.31+p.z*.27)+.5*sin(uTime*2.3+p.x*.9);p.x+=aN.w*s*uWind;p.z+=aN.w*s*uWind*.6;}
 vP=p;vN=uTurn*aN.xyz;vC=aC;vM=aM;gl_Position=uVP*vec4(p.x,p.y*uMirror,p.z,1.);}`;
const FRAGMENT=`#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
precision highp float;
varying vec3 vP,vN;varying vec4 vC;varying vec4 vM;
uniform vec3 uEye,uLight,uShade,uLightDir;uniform float uPower,uLamps,uFog,uMist,uMirror,uTexel;uniform sampler2D uMap;uniform vec4 uMapBox;
//SKY//
// One small picture of chance, blended smoothly: a single lookup instead of four hashes, and calm in the distance.
uniform sampler2D uNoise;float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uNoise,(i+f+.5)/256.).r;}
float line(float x,float w,float fw){float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w,w+fw,d);}
//ONLY//
void main(){
#ifdef MIRRORED
 if(uMirror<0.&&vP.y<0.)discard;
#endif
 vec3 toEye=uEye-vec3(vP.x,vP.y*uMirror,vP.z);float dist=length(toEye);vec3 V=toEye/dist;
 vec3 N=normalize(vN);if(dot(N,V*vec3(1.,uMirror,1.))<0.)N=-N;
 vec3 col=vC.rgb;KIND float seed=floor(vM.w+.5),glow=vC.a,gloss=0.,wet=0.,near=1.-smoothstep(40.,150.,dist);
 vec4 map=texture2D(uMap,(vP.xz+N.xz*1.7-uMapBox.xy)*uMapBox.zw);
 vec3 G=normalize(vN),aN=abs(G);vec2 wall=WALL?vec2(dot(vP.xz,normalize(vec2(G.z,-G.x)+1e-5)),vP.y):vec2(aN.x>aN.z?vP.z:vP.x,vP.y);if(aN.y>.72)wall=vP.xz;
 float grime=noise(wall*vec2(.55,.16))*.6+noise(wall*vec2(2.1,.5)+7.)*.4;
 if(near>.02&&kind<1.5){vec2 w=wall+wall.yx*vec2(.31,-.27);col*=1.+((noise(w*8.3)-.5)*.16+(noise(w.yx*27.)-.5)*.16)*near;}
 if(kind<.5){ // painted concrete and metal: a = rust, b = moss
  float rust=vM.y/255.,moss=vM.z/255.;
  col*=.84+.3*grime;
  if(rust>0.){float r=smoothstep(.72-rust*.62,.86-rust*.5,noise(wall*vec2(.8,.3)+seed)*.65+noise(wall*3.1)*.35);col=mix(col,vec3(.47,.25,.15)*(.7+.6*noise(wall*5.)),r*min(1.,rust*2.2)*near*.9+r*rust*(1.-near)*.7);}
  if(moss>0.){float m=smoothstep(.62-moss*.5,.8-moss*.4,noise(vP.xz*.5+vP.y*.35+3.)*.6+noise(wall*1.7)*.4);col=mix(col,vec3(.37,.45,.25)*(.75+.5*noise(wall*6.)),m*min(1.,moss*2.)*(.45+.55*max(N.y,0.)));}
 }else if(WALL){ // a wall of windows: a = style, b = storey height, c = seed
  float style=vM.y,storey=vM.z/20.,bay=style<.5?3.1:style<1.5?1.9:style<2.5?2.7:3.8;
  vec2 g=vec2(wall.x/bay+seed*.37,(vP.y-3.)/storey),id=floor(g),f=fract(g);
#ifdef GL_OES_standard_derivatives
  vec2 fw=clamp(fwidth(g),.002,.5);
#else
  vec2 fw=vec2(clamp(dist*.0016,.01,.5));
#endif
  float h=hash(id+seed*1.7),h2=hash(id*1.7+seed+11.);
  vec4 r=style<.5?vec4(.08,.92,.3,.95):style<1.5?vec4(.05,.95,.07,.93):style<2.5?vec4(.26,.74,.28,.78):vec4(.12,.88,.45,.8);
  vec2 aa=fw*1.1;float win=smoothstep(r.x-aa.x,r.x+aa.x,f.x)*(1.-smoothstep(r.y-aa.x,r.y+aa.x,f.x))*smoothstep(r.z-aa.y,r.z+aa.y,f.y)*(1.-smoothstep(r.w-aa.y,r.w+aa.y,f.y));
  float soft=smoothstep(.22,.5,max(fw.x,fw.y));win=mix(win,(r.y-r.x)*(r.w-r.z),soft);if(abs(N.y)>.6)win=0.;
  col*=.8+.34*grime;float streak=noise(vec2(wall.x*1.4,vP.y*.07+seed));col*=1.-.2*smoothstep(.5,.85,streak);
  col=mix(col,vec3(.36,.44,.27)*(.7+.6*noise(wall*2.3)),smoothstep(.52,.74,noise(wall*vec2(.33,.12)+seed)*.75+noise(wall*1.3)*.25+.24*smoothstep(12.,3.,vP.y)-.10)*.85);
  float seam=max(line(g.y,.012,fw.y),style>1.5?line(g.x,.01,fw.x):0.)*(1.-soft);col*=1.-.24*seam;
  vec3 R=reflect(-V*vec3(1.,uMirror,1.),N);R.xz+=(vec2(h,h2)-.5)*.05;vec3 pane=mix(vec3(.10,.12,.17),band(max(R.y,.03))*.86,style>.5&&style<1.5?.72:.42);
  float gone=step(h,style<1.5&&style>.5?.24:.16);pane=mix(pane,vec3(.055,.055,.085),gone);
  float curtain=step(.62,h2)*(1.-gone);pane=mix(pane,mix(vec3(.78,.70,.58),vec3(.62,.44,.42),fract(h2*7.)),curtain*.45);
  // Close by: a sash, drawn curtains, somebody's plants on the sill.
  if(near>.02){vec2 q=(f-r.xz)/(r.yw-r.xz);float sash=max(line(q.x,.022,fw.x*1.6),line(q.x+.5,.016,fw.x*1.6)),sill=smoothstep(.12+.10*noise(vec2(wall.x*5.,id.y*7.)),.05,q.y)*step(.55,fract(h*13.));
   pane*=1.-curtain*.22*sin(q.x*42.)*near;pane=mix(pane,vec3(.16,.2,.13),sill*near);pane=mix(pane,col*.62,sash*near);}
  float on=step(1.-(.05+.13*uLamps),h2)*(1.-gone)*step(.18,hash(id.yy+seed));float flick=h>.93?.55+.45*sin(uTime*7.+h*60.)*sin(uTime*2.3):1.;
  col=mix(col,pane,win);glow=max(glow,on*win*(.55+.45*uLamps)*flick);if(on>.5){vec2 q=(f-r.xz)/(r.yw-r.xz);float room=(.80+.28*smoothstep(1.,.1,length(q-vec2(.5,.86))))*(1.-near*.42*max(line(q.x,.022,fw.x*1.6),line(q.x+.5,.016,fw.x*1.6)))*(1.-near*.16*step(.5,fract(h*5.))*(.5+.5*sin(q.x*46.)))*(1.-near*.5*smoothstep(.16,.1,q.y+.05*sin(q.x*19.+h*40.)));col=mix(col,mix(vec3(1.,.77,.44),vec3(.72,.92,.86),step(.82,h))*room,win);}
 }else if(GROUND){ // ground: b = floor kind; the map carries roads and hollows where rain stays
  vec2 g1=mat2(.8,.6,-.6,.8)*vP.xz,g2=mat2(.28,.96,-.96,.28)*vP.xz;float close=1.-smoothstep(5.,26.,dist),mid=1.-smoothstep(18.,75.,dist),fine=.5,grain=.5;if(mid>0.)fine=noise(g1*5.3)*.5+noise(g2*11.7)*.32+noise(g1.yx*23.)*.18;if(close>0.)grain=noise(g2*37.)*.55+noise(g1*71.)*.45;
  float paved=smoothstep(.40,.60,map.a+(noise(vP.xz*.62)-.5)*.62+(noise(vP.xz*2.7)-.5)*.24+(fine-.5)*.16*mid);
  float floorKind=floor(vM.z+.5);
  vec3 wild=col,road=col;if(paved<1.){wild=col*(.76+.44*noise(vP.xz*.23))*(.84+.30*noise(vP.xz*3.7))*(1.+(fine-.5)*.42*mid+(grain-.5)*.40*close);
  wild=mix(wild,vec3(.71,.60,.36)*(.86+.3*fine),smoothstep(.52,.8,noise(vP.xz*.11+5.))*.55);
  float soilSpot=smoothstep(.62,.74,noise(vP.xz*.47+21.)*.7+fine*.3);wild=mix(wild,vec3(.50,.42,.34)*(.8+.4*grain),soilSpot*.5*mid);}
  if(paved>0.&&floorKind<4.5){road=mix(vec3(.45,.44,.47),vec3(.56,.54,.53),noise(vP.xz*.35))*(.90+.16*noise(vP.xz*4.))*(1.+(fine-.5)*.16*mid+(grain-.5)*.34*close);
  road*=1.-.16*smoothstep(.56,.72,noise(vP.xz*.17+31.))-.10*step(.5,noise(floor(vP.xz/vec2(3.7,5.3))*3.3))*mid; // old patches of repair
#ifdef GL_OES_standard_derivatives
  float px=clamp(fwidth(vP.x)+fwidth(vP.z),.001,1.);
#else
  float px=clamp(dist*.004,.001,1.);
#endif
  // Cracks: broken, wandering lines with moss in them, never closed rings.
  vec2 bent=vP.xz+vec2(noise(vP.xz*2.3)-.5,noise(vP.xz*2.3+17.)-.5)*.42;float vein=abs(noise(bent*vec2(.21,.13)+2.)-.5),fork=abs(noise(bent*vec2(.12,.24)+40.)-.5);
  float crack=smoothstep(.010+px*.08,.002,vein)*smoothstep(.36,.56,noise(vP.xz*.31+50.))+.6*smoothstep(.009+px*.08,.002,fork)*smoothstep(.5,.66,noise(vP.xz*.27+70.));
  road=mix(road,mix(vec3(.25,.25,.25),vec3(.36,.44,.23),smoothstep(.35,.6,fine)),min(1.,crack)*.85*(1.-smoothstep(25.,90.,dist)));
  road=mix(road,vec3(.40,.47,.27)*(.75+.5*grain),smoothstep(.66,.78,noise(vP.xz*.5+90.)*.62+fine*.38)*.6*mid);
  if(floorKind>.5&&floorKind<1.5){vec2 t=vP.xz/2.5;float s=max(line(t.x,.012,px),line(t.y,.012,px))*(1.-smoothstep(.1,.5,px));vec2 c=floor(t);road=mix(vec3(.72,.64,.57),vec3(.61,.60,.63),step(.5,fract((c.x+c.y)*.5)))*(.84+.26*hash(c))*(.88+.2*noise(vP.xz*2.))*(1.+(fine-.5)*.16*mid+(grain-.5)*.2*close);road=mix(road,vec3(.42,.40,.36),crack*.8*mid);road=mix(road,vec3(.32,.37,.25)*(.7+.6*fine),max(s*.75,smoothstep(.70,.8,noise(vP.xz*.6+90.)*.6+fine*.4)*.7*mid));}
  else if(floorKind>1.5&&floorKind<2.5){road=vec3(.60,.60,.58)*(.8+.3*noise(vP.xz*.4))*(1.+(fine-.5)*.2*mid+(grain-.5)*.3*close)*(1.-.25*line(vP.x/7.5+.5,.006,px))*(1.-.5*crack);}
  else if(floorKind>2.5&&floorKind<3.5){vec2 t=vP.xz/1.25;vec2 c=floor(t);float s=max(line(t.x,.02,px),line(t.y,.02,px))*(1.-smoothstep(.1,.5,px));vec3 a=hash(c)>.5?vec3(.80,.66,.52):vec3(.70,.45,.40);road=mix(mix(a,vec3(.45,.60,.60),step(.5,fract((c.x+c.y)*.25))),vec3(.36,.32,.32),s*.6)*(.80+.3*noise(vP.xz*1.7))*(1.+(fine-.5)*.14*mid+(grain-.5)*.16*close);}
  else if(floorKind>3.5&&floorKind<4.5){float t=vP.z/.5;road=vec3(.58,.49,.42)*(.78+.4*hash(vec2(floor(t),floor(vP.x/3.+hash(vec2(floor(t),1.))*3.))))*(1.-.45*line(t,.06,px*2.)*(1.-smoothstep(.1,.5,px)))*(1.+(noise(vP.xz*vec2(3.,26.))-.5)*.34*mid);}}
  if(floorKind>4.5){wild=mix(vec3(.76,.655,.55),vec3(.67,.55,.48),noise(vP.xz*.3))*(.93+.12*noise(vP.xz*6.))*(1.+(grain-.5)*.16*close)*(1.+.07*sin(vP.x*5.+vP.z*3.+noise(vP.xz)*7.)*mid);wild*=mix(.66,1.,smoothstep(-.1,.75,vP.y+.25*noise(vP.xz*.4)));paved=0.;wet=smoothstep(.55,.05,vP.y)*.4;}
  col=mix(wild,road,paved);
  float pool=smoothstep(.60,.66,map.b*.55+noise(vP.xz*.21+9.)*.45+(noise(vP.xz*1.6)-.5)*.10)*step(.7,N.y);wet=max(wet,pool*mix(.55,1.,paved));
  col*=mix(1.,.62,smoothstep(.52,.62,map.b*.55+noise(vP.xz*.21+9.)*.45)*.7);
 }else if(kind<3.5){ // leaves and petals
  col*=.86+.28*noise(vP.xz*1.7+vP.y*1.3);
 }else if(kind<4.5){ // something that shines by itself
  float p=vM.y/255.;glow=max(glow,1.)*(1.-p*(.5+.5*sin(uTime*(5.+seed*.05)+seed))*step(.6,noise(vec2(uTime*1.7+seed,seed))));
 }else if(kind<5.5){ // polished panels: a = panel size
  float size=max(.6,vM.y/20.);vec2 t=vec2(wall.x,vP.y)/size;if(vM.z>0.)t=vec2(atan(N.x,N.z)*3.2,N.y*4.2);
#ifdef GL_OES_standard_derivatives
  vec2 fw=clamp(fwidth(t),.001,1.);
#else
  vec2 fw=vec2(clamp(dist*.002/size,.001,1.));
#endif
  float s=max(line(t.x,.014,fw.x),line(t.y,.014,fw.y))*(1.-smoothstep(.12,.5,max(fw.x,fw.y)));float h=hash(floor(t)+seed);
  vec3 R=reflect(-V*vec3(1.,uMirror,1.),normalize(N+(vec3(h,hash(floor(t)+5.),h)-.5)*.10));vec3 env=R.y>0.?skyColour(normalize(R)):band(.02)*.55+uShade*.18;
  float lost=step(.955,h)*step(.01,vM.y);col=mix(col*(.65+.4*grime),env,.62*(1.-.55*smoothstep(.45,.8,grime)))*(1.-.45*s);col=mix(col,vec3(.13,.12,.16),lost);gloss=.6;
 }else if(kind<6.5){ // mosaic
  vec2 t=wall/.17;vec2 c=floor(t);float h=hash(c);col*=.74+.52*h;col=mix(col,vec3(.62,.56,.5),step(.95,hash(c+3.)));float s=max(line(t.x,.07,.12),line(t.y,.07,.12));col*=1.-.3*s*(1.-smoothstep(12.,40.,dist));gloss=.25*h;
 }
 // Light: a low warm sun with long baked shadows, a cool sky above and light thrown back from the ground.
 float top=map.r*90.-3.,lit=smoothstep(-1.4,1.6,vP.y-top),sunny=max(0.,dot(N,uLightDir));if(LEAF)sunny=.38+.5*max(0.,dot(normalize(vN),uLightDir));
 float open=mix(map.g,1.,smoothstep(0.,16.,vP.y-3.));
 vec3 ambient=mix(uShade*.62+uBand0*.12,uShade*.78+uBand2*.42+uBand1*.10,N.y*.5+.5)*mix(.62,1.,open);
 ambient+=uLight*.13*max(0.,-N.y)+uBand0*.16*max(0.,-N.x)*open;
 vec3 shine=col*(ambient+uLight*sunny*lit*1.25*uPower);
 if(wet>0.){vec3 R=reflect(-V,normalize(vec3(sin(vP.x*3.+uTime)*.006,1.,cos(vP.z*3.1+uTime*.8)*.006)));float F=.28+.72*pow(1.-max(0.,V.y),3.);shine=mix(shine,skyColour(normalize(vec3(R.x,abs(R.y)+.01,R.z))),wet*F);}
 if(gloss>0.)shine+=uSunColour*pow(max(0.,dot(reflect(-V,N),normalize(uSun+vec3(0.,.06,0.)))),40.)*gloss*lit*uPower*.8;
 shine=mix(shine,vC.rgb*0.+col*1.18,min(1.,glow));
 // Air: far things take the colour of the sky behind them, and a thin mist lies on the water.
 vec3 ray=-V;float d=dist*uFog;float fog=1.-exp(-d*.00185-d*d*.0000019);
 float low=exp(-max(vP.y,0.)*.16)*uMist*(1.-exp(-dist*.0075));fog=1.-(1.-fog)*(1.-.42*min(1.,low));fog*=1.-glow*.45;
 vec3 air=mix(haze(ray),uBand1,smoothstep(.0,.22,ray.y)*.6);
 gl_FragColor=vec4(mix(shine,air,clamp(fog,0.,.985)),1.);
}`;
const WATER_VS=`attribute vec3 aP;uniform mat4 uVP;varying vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1.);}`;
const WATER_FS=`precision highp float;varying vec3 vP;uniform vec3 uEye,uShade;uniform vec2 uView;uniform sampler2D uReflection,uMap;uniform vec4 uMapBox;uniform float uFog,uMist,uHasReflection,uPower;
//SKY//
// One small picture of chance, blended smoothly: a single lookup instead of four hashes, and calm in the distance.
uniform sampler2D uNoise;float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uNoise,(i+f+.5)/256.).r;}
void main(){
 vec3 toEye=uEye-vP;float dist=length(toEye);vec3 V=toEye/dist;vec4 map=texture2D(uMap,(vP.xz-uMapBox.xy)*uMapBox.zw);
 float inside=step(uMapBox.x,vP.x)*step(vP.x,uMapBox.x+1./uMapBox.z)*step(uMapBox.y,vP.z)*step(vP.z,uMapBox.y+1./uMapBox.w);
 vec2 p=vP.xz;float far=1./(1.+dist*.02);
 float a=noise(p*.42+vec2(uTime*.23,uTime*.11)),b=noise(p*1.15-vec2(uTime*.31,-uTime*.17)),c=noise(p*.09+uTime*.03);
 vec2 ripple=vec2(a-.5+(b-.5)*.55,b-.5+(a-.5)*.3)*(.35+.9*smoothstep(.35,.75,c));
 vec3 N=normalize(vec3(ripple.x*.085,1.,ripple.y*.085));vec3 R=reflect(-V,N);R.y=abs(R.y)+.004;
 vec2 uv=gl_FragCoord.xy/uView+vec2(ripple.x*.018,ripple.y*.05)*(.25+far*1.6)*min(1.,.25+30.*far);
 vec3 mirror=uHasReflection>.5?texture2D(uReflection,clamp(uv,.002,.998)).rgb:skyColour(normalize(R));
 float F=.30+.70*pow(1.-max(0.,V.y),2.6);
 float shore=map.b*inside;vec3 deep=mix(uBand3*.42+uShade*.12,uBand2*.42+vec3(.02,.07,.07),.45+.3*c);deep=mix(deep,uBand1*.5+vec3(.05,.10,.09),smoothstep(.55,1.,shore)*.6);
 vec3 col=mix(deep,mirror,F*.93);
 float s=toSun(normalize(R));col+=uSunColour*(pow(s,260.)*.9+pow(s,40.)*.10)*uSky*uPower;
 float foam=smoothstep(.80,.97,shore+.10*noise(p*.8+uTime*.2)+.05*sin(uTime*.6+shore*30.))*smoothstep(.35,.7,noise(p*2.3+uTime*.15));col=mix(col,uBand0*.85+.12,foam*.32);
 vec3 ray=-V;float d=dist*uFog;float fog=1.-exp(-d*.0011-d*d*.0000011);fog=1.-(1.-fog)*(1.-.30*uMist*(1.-exp(-dist*.006)));
 gl_FragColor=vec4(mix(col,haze(vec3(ray.x,.0,ray.z)),clamp(fog*.9,0.,.97)),1.);
}`;
const SKY_VS=`attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,1.,1.);}`;
const SKY_FS=`precision highp float;varying vec2 v;uniform vec4 uCam,uLens;uniform vec2 uAnchor;uniform float uMirror;
//SKY//
void main(){vec2 q=(v-uAnchor*(1.-uLens.w))/uLens.w;vec3 k=normalize(vec3(q.x*uLens.x*uLens.y,(q.y-uLens.z)*uLens.y,-1.));
 float c=uCam.x,s=uCam.y;vec3 r=normalize(vec3(c*k.x+s*k.z,k.y*uMirror,-s*k.x+c*k.z));
 vec3 col=skyColour(r);col=mix(col,haze(vec3(r.x,0.,r.z)),smoothstep(.02,-.01,r.y));gl_FragColor=vec4(col,1.);}`;
const GLOW_VS=`attribute vec4 aP;attribute vec4 aC;uniform mat4 uVP;uniform vec3 uEye;uniform float uTime,uPixels,uMirror,uLamps;varying vec4 vC;
void main(){vec3 p=aP.xyz;float kind=floor(aC.a*4.+.25),seed=fract(p.x*.137+p.z*.071)*40.;
 if(kind>2.5){p.x+=sin(uTime*.13+seed)*4.;p.z+=cos(uTime*.11+seed*1.7)*4.;p.y+=sin(uTime*.5+seed)*.7;}
 float d=distance(p,vec3(uEye.x,uEye.y,uEye.z)),pulse=kind>1.5&&kind<2.5?.35+.65*step(.4,sin(uTime*1.5+seed)):kind>.5?.8+.2*sin(uTime*3.+seed):1.;
 if(kind>2.5)pulse=.55+.45*sin(uTime*.9+seed*3.);
 gl_Position=uVP*vec4(p.x,p.y*uMirror,p.z,1.);gl_PointSize=clamp(aP.w*uPixels/max(1.,gl_Position.w),1.5,190.);
 vC=vec4(aC.rgb,pulse*mix(.55,1.05,min(1.,uLamps))*exp(-d*.0021)*smoothstep(.6,3.,d));}`;
const GLOW_FS=`precision mediump float;varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vC.rgb*(a*a*.42+smoothstep(.17,.05,d)*.95)*vC.a,1.);}`;
const SHEER_VS=`attribute vec3 aP;attribute vec4 aC;uniform mat4 uVP;varying vec4 vC;varying vec3 vP;void main(){vC=aC;vP=aP;gl_Position=uVP*vec4(aP,1.);}`;
const SHEER_FS=`precision highp float;varying vec4 vC;varying vec3 vP;uniform vec3 uLight;uniform float uTime,uPower;void main(){float dust=.82+.18*sin(vP.x*1.3+vP.y*2.1+uTime*.4)*sin(vP.z*1.1-uTime*.3);gl_FragColor=vec4(vC.rgb*mix(vec3(1.),uLight,.7)*vC.a*dust*uPower,1.);}`;
const SIGN_VS=`attribute vec3 aP;attribute vec4 aU;uniform mat4 uVP;varying vec2 vU;varying vec3 vP;varying float vN,vE;void main(){vU=aU.xy;vN=aU.z;vE=aU.w;vP=aP;gl_Position=uVP*vec4(aP,1.);}`;
const SIGN_FS=`precision highp float;varying vec2 vU;varying vec3 vP;varying float vN,vE;uniform sampler2D uAtlas;uniform vec3 uEye,uShade,uLight;uniform float uFog,uPower,uLamps;
//SKY//
void main(){vec4 t=texture2D(uAtlas,vU);if(t.a<.35)discard;vec3 toEye=uEye-vP;float dist=length(toEye);
 vec3 c=t.rgb/max(t.a,.01)*(uShade*.9+uBand1*.3+uLight*.55*vN*uPower);c=mix(c,t.rgb*1.15,vE*min(1.,.5+uLamps*.5));
 float d=dist*uFog;float fog=1.-exp(-d*.00185-d*d*.0000019);gl_FragColor=vec4(mix(c,haze(-toEye/dist),fog),1.);}`;

// Clouds: one tileable strip (azimuth by height). Long low banks, a few towers, and high streaks.
function cloudStrip(w=1024,h=256){
 const out=new Uint8Array(w*h*4),table=new Float32Array(65536);let s=20261226;for(let k=0;k<65536;k++){s=Math.imul(s,1103515245)+12345>>>0;table[k]=(s>>>8&65535)/65535;}
 const at=(x,y,period)=>table[(((x%period)+period)%period*157+y*8191+period*31)&65535];
 const noise=(x,y,period)=>{const i=floor(x),j=floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=at(i,j,period),b=at(i+1,j,period),c=at(i,j+1,period),d=at(i+1,j+1,period);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g;};
 const fbm=(u,v,period,octaves)=>{let sum=0,amp=.5,p=period,vv=v;for(let o=0;o<octaves;o++){sum+=amp*noise(u*p,vv,p);amp*=.5;p*=2;vv*=2;}return sum;};
 const density=new Float32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,warp=fbm(u,v*3+9,6,3)*.09,e=v+warp-.04;
  const low=fbm(u+warp*.12,e*26,9,5)*Math.exp(-(((e-.27)/.085)**2))*1.16+fbm(u,e*34+5,14,4)*Math.exp(-(((e-.15)/.035)**2))*.86;
  const tower=(noise(u*7,1.3,7)**2.4)*2.3,heap=fbm(u+warp*.3,e*9+3,16,5)*Math.max(0,1-(e-.12)/(.10+.40*tower))*(e>.10?1.28:1.28*Math.max(0,1-(.10-e)/.05))*min(1,tower*1.6);
  density[y*w+x]=max(low,heap);
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=y*w+x,d=density[k],up=density[min(h-1,y+7)*w+x],up2=density[min(h-1,y+16)*w+x],relief=.42+(d-up)*1.5+(d-up2)*.75,u=x/w,v=y/h;
  const streak=fbm(u+fbm(u,v*4,8,3)*.10+v*.16,v*22+fbm(u,v*3,5,3)*7,5,4);
  out[k*4]=min(255,d*330);out[k*4+1]=max(0,min(255,relief*255));out[k*4+2]=min(255,streak*330*(.55+.45*noise(u*4,7.7,4)));out[k*4+3]=255;
 }
 return {data:out,w,h};
}
// One shader paints every material, and a whole view with it cost four times what it needed (D042). Cut-out leaves are the only
// thing that may turn out to be a hole, but a shader that can say `discard` anywhere makes a phone paint every hidden wall and
// floor behind the front one. So each batch is sorted by material when it is uploaded, and each material has the shader cut down
// to itself: walls, then solid things, then the ground, and the leaves last. `whole` is the uncut shader, for the mirror.
const MATERIALS={
 wall:'#define KIND const float kind=1.;\n#define WALL true\n#define GROUND false\n#define LEAF false',
 solid:'#define KIND float kind=floor(vM.x+.5);\n#define WALL false\n#define GROUND false\n#define LEAF (kind>2.5&&kind<3.5)',
 ground:'#define KIND const float kind=2.;\n#define WALL false\n#define GROUND true\n#define LEAF false',
 spray:'#define KIND const float kind=3.;\n#define WALL false\n#define GROUND false\n#define LEAF true\n#define SPRAY true',
 whole:'#define KIND float kind=floor(vM.x+.5);\n#define WALL (kind>.5&&kind<1.5)\n#define GROUND (kind>1.5&&kind<2.5)\n#define LEAF (kind>2.5&&kind<3.5)\n#define SPRAY (vM.y+vM.z>.5)\n#define MIRRORED'
};
export const MATERIAL_ORDER=['wall','solid','ground','spray'];
const only=(source,name)=>source.replace('//ONLY//',()=>MATERIALS[name]);
// Which of them a triangle belongs to: byte 20 is its kind, 21 and 22 say where on the sheet of leaves it is cut from.
const materialOf=(bytes,o)=>{const kind=bytes[o+20];return kind===1?0:kind===2?2:kind===3&&bytes[o+21]+bytes[o+22]>0?3:1;};
// The triangles of a batch in the order above, and where each material starts and ends. The order within one stays as it was.
export function byMaterial(data){
 const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength),T=BAY_STRIDE*3,n=bytes.length/T,count=[0,0,0,0],start=[0,0,0,0];
 for(let k=0;k<n;k++)count[materialOf(bytes,k*T)]++;for(let k=1;k<4;k++)start[k]=start[k-1]+count[k-1];
 const parts=MATERIAL_ORDER.map((material,k)=>({material,first:start[k]*3,count:count[k]*3})).filter(p=>p.count);if(parts.length<2)return {data,parts};
 const sorted=new Uint8Array(bytes.length),next=[...start];for(let k=0;k<n;k++)sorted.set(bytes.subarray(k*T,k*T+T),next[materialOf(bytes,k*T)]++*T);
 return {data:sorted,parts};
}
const withSky=(source,sky)=>source.replace('//SKY//',()=>sky);
const IDENTITY=new Float32Array([1,0,0,0,1,0,0,0,1]);
export function createBayRenderer(gl,world,{reduced=false,look={}}={}){
 const derivatives=!!gl.getExtension('OES_standard_derivatives'),SKY_NOW=look.sky||SKY,shaded=(own,usual)=>withSky(own||usual,SKY_NOW),MAIN=shaded(look.fragment,FRAGMENT);
 // Started first and asked for afterwards, so the browser may prepare them side by side.
 const start=(v,f)=>{const p=gl.createProgram(),shaders=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([type,source])=>{const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);gl.attachShader(p,sh);return sh;});['aP','aN','aC','aM'].forEach((name,k)=>gl.bindAttribLocation(p,k,name));gl.linkProgram(p);return {p,shaders};};
 const finish=({p,shaders})=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('bay program: '+(shaders.map(sh=>gl.getShaderInfoLog(sh)).filter(Boolean).join(' ')||gl.getProgramInfoLog(p)));for(const sh of shaders)gl.deleteShader(sh);
  const u={},a={};for(let k=0;k<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);k++){const n=gl.getActiveUniform(p,k).name;u[n]=gl.getUniformLocation(p,n);}for(let k=0;k<gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);k++){const n=gl.getActiveAttrib(p,k).name;a[n]=gl.getAttribLocation(p,n);}return {p,u,a};},programOf=(v,f)=>finish(start(v,f));
 const meshes=list=>list.map(b=>({...b,...byMaterial(b.data)})),built={chunks:meshes(world.chunks),movers:meshes(world.movers),people:meshes(world.people)};
 const present=new Set(Object.values(built).flatMap(list=>list.flatMap(b=>b.parts.map(p=>p.material)))),paints=derivatives?MAIN:MAIN.replace('#extension GL_OES_standard_derivatives : enable','');
 const sources={whole:[VERTEX,only(paints,'whole')],...Object.fromEntries(MATERIAL_ORDER.filter(m=>present.has(m)).map(m=>[m,[VERTEX,only(paints,m)]])),water:[WATER_VS,shaded(look.water,WATER_FS)],sky:[SKY_VS,shaded(look.backdrop,SKY_FS)],glows:[GLOW_VS,GLOW_FS],sheer:[SHEER_VS,SHEER_FS],signs:[SIGN_VS,shaded(look.signs,SIGN_FS)]};
 const started=Object.entries(sources).map(([name,pair])=>[name,start(...pair)]),programs=Object.fromEntries(started.map(([name,q])=>[name,finish(q)])),{water,sky,glows,sheer,signs}=programs;
 const upload=data=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;};
 const [chunks,movers,people]=[built.chunks,built.movers,built.people].map(list=>list.map(b=>({...b,buffer:upload(b.data),data:null})));
 const glowBuffer=upload(world.glows),glowCount=world.glows.length/8,embers=world.embers||[],live={at:0,data:new Float32Array(256*8),buffer:embers.length?gl.createBuffer():null},sheerBuffer=upload(world.sheer.data),sheerCount=world.sheer.count;
 const quad=upload(new Float32Array([-1,-1,3,-1,-1,3]));
 const W=3400,waters=look.waters||new Float32Array([-W,0,-W,W,0,-W,W,0,W,-W,0,-W,W,0,W,-W,0,W].map((v,k)=>k%3===0?v+390:k%3===2?v+350:v)),waterBuffer=upload(waters);
 const texture=(w,h,data,wrap=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;};
 const strip=cloudStrip(),clouds=texture(strip.w,strip.h,strip.data,gl.REPEAT),map=texture(world.map.w,world.map.h,world.map.data);
 const chance=(()=>{const n=256,d=new Uint8Array(n*n*4);let q=90210;for(let k=0;k<d.length;k++){q=Math.imul(q^q>>>15,2246822519)+k|0;q^=q>>>13;d[k]=q>>>9;}const t=texture(n,n,d,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t;})();
 const atlas=world.signs&&world.signs.count?(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,world.signs.canvas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return {t,buffer:upload(world.signs.data),count:world.signs.count};})():null;
 // The still water is the scene drawn once more, upside down, at half size, and only as far as ripples and haze still show it.
 const MIRROR_RANGE=430;
 const mirror={w:0,h:0,frame:gl.createFramebuffer(),texture:gl.createTexture(),depth:gl.createRenderbuffer(),on:true};
 function sizeMirror(w,h){w=max(2,w>>1);h=max(2,h>>1);if(mirror.w===w&&mirror.h===h)return;mirror.w=w;mirror.h=h;
  gl.bindTexture(gl.TEXTURE_2D,mirror.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindRenderbuffer(gl.RENDERBUFFER,mirror.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,mirror.frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirror.texture,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirror.depth);mirror.ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
 const stats={vertices:0,calls:0,mirrored:0};
 // What a look adds: `dress` sets its own uniforms on every sky-aware program, `passes` draw after the water.
 const extra=look.prepare?look.prepare({gl,world,reduced,upload,texture,programOf,withSky:source=>withSky(source,SKY_NOW)}):null;
 const setSky=(q,m,t)=>{const u=q.u;gl.uniform3fv(u.uBand0,m.bands[0]);gl.uniform3fv(u.uBand1,m.bands[1]);gl.uniform3fv(u.uBand2,m.bands[2]);gl.uniform3fv(u.uBand3,m.bands[3]);if(u.uSun)look.sun?gl.uniform3fv(u.uSun,look.sun(m)):gl.uniform3f(u.uSun,-Math.sqrt(max(0,1-m.sun*m.sun-.0036)),m.sun,-.06);if(u.uSunColour)gl.uniform3fv(u.uSunColour,m.sunColour);if(u.uCloudLit)gl.uniform3fv(u.uCloudLit,m.cloudLit);if(u.uCloudShade)gl.uniform3fv(u.uCloudShade,m.cloudShade);if(u.uStars)gl.uniform1f(u.uStars,m.stars);if(u.uRing)gl.uniform1f(u.uRing,m.ring);if(u.uSky)gl.uniform1f(u.uSky,max(0,min(1,.35+m.sun*9)));if(u.uTime)gl.uniform1f(u.uTime,t);if(u.uClouds){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,clouds);gl.uniform1i(u.uClouds,0);}if(u.uNoise){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,chance);gl.uniform1i(u.uNoise,3);}extra?.dress?.(q,m,t);};
 const setMap=q=>{if(q.u.uMapBox)gl.uniform4f(q.u.uMapBox,world.map.x,world.map.z,1/(world.map.w*world.map.step),1/(world.map.h*world.map.step));if(!q.u.uMap)return;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,map);gl.uniform1i(q.u.uMap,1);};
 const enabled=new Set();
 function attributes(list){const want=new Set(list);for(const a of enabled)if(!want.has(a)){gl.disableVertexAttribArray(a);enabled.delete(a);}for(const a of want)if(!enabled.has(a)){gl.enableVertexAttribArray(a);enabled.add(a);}}
 function bindMesh(b){gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);gl.vertexAttribPointer(0,3,gl.FLOAT,false,BAY_STRIDE,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,BAY_STRIDE,12);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,BAY_STRIDE,16);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,BAY_STRIDE,20);}
 // One material of a batch, or the whole of it.
 function drawMesh(b,material){let first=0,count=b.count;if(material!=='whole'){const part=b.parts.find(p=>p.material===material);if(!part)return;({first,count}=part);}bindMesh(b);gl.drawArrays(gl.TRIANGLES,first,count);stats.vertices+=count;stats.calls++;}
 const turnMatrix=new Float32Array(9),STILL=[0,0,0],has=(b,material)=>material==='whole'||b.parts.some(p=>p.material===material);
 // The sky is the farthest thing there is. It is painted last, so nothing that is hidden behind the land is ever worked out.
 function drawSky(view,mood,time,flip){gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.useProgram(sky.p);attributes([sky.a.a]);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(sky.a.a,2,gl.FLOAT,false,0,0);setSky(sky,mood,time);gl.uniform4f(sky.u.uCam,cos(view.yaw),sin(view.yaw),0,0);gl.uniform4f(sky.u.uLens,view.aspect,view.tangent,view.shift,view.zoom);gl.uniform2f(sky.u.uAnchor,view.anchor[0],view.anchor[1]);if(sky.u.uEye)gl.uniform3f(sky.u.uEye,view.x,view.y,view.z);gl.uniform1f(sky.u.uMirror,flip);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.depthFunc(gl.LESS);}
 const near={chunks:[],movers:[],people:[]};
 function drawWorld(view,mood,time,flip){
  near.chunks.length=near.movers.length=near.people.length=0;
  for(const c of chunks)if((flip>0||c.mirror)&&view.visible(c,flip<0?min(c.range*.8,c.layer==='far'?4000:typeof c.mirror==='number'?c.mirror:look.mirrorRange||MIRROR_RANGE):c.range))near.chunks.push(c);
  // Nearest first: whatever stands in front is painted before what it hides, and the hidden part is never worked out (D043).
  for(const c of near.chunks)c.away=(c.x-view.x)**2+(c.z-view.z)**2;near.chunks.sort((a,b)=>a.away-b.away);
  for(const m of movers)if((flip>0||m.mirror)&&view.visible(m,m.range||500))near.movers.push(m);
  if(flip>0)for(const p of people)if(view.visible(p,170))near.people.push(p);
  attributes([0,1,2,3]);
  for(const material of flip<0?['whole']:MATERIAL_ORDER){
   const q=programs[material];if(!q)continue;const u=q.u;gl.useProgram(q.p);gl.uniformMatrix4fv(u.uVP,false,flip<0?view.mirrorVP:view.vp);gl.uniform3f(u.uEye,view.x,view.y,view.z);setSky(q,mood,time);setMap(q);
   gl.uniform3fv(u.uLight,mood.light);gl.uniform3fv(u.uShade,mood.shade);if(u.uLightDir)gl.uniform3fv(u.uLightDir,world.lightDirection);gl.uniform1f(u.uPower,mood.power);if(u.uLamps)gl.uniform1f(u.uLamps,mood.lamps);gl.uniform1f(u.uFog,mood.fog);gl.uniform1f(u.uMist,mood.mist);gl.uniform1f(u.uMirror,flip);gl.uniform1f(u.uWind,reduced?0:.09);
   gl.uniform3fv(u.uOffset,STILL);gl.uniformMatrix3fv(u.uTurn,false,IDENTITY);for(const c of near.chunks)drawMesh(c,material);
   const put=(b,offset,turn)=>{gl.uniform3fv(u.uOffset,offset||STILL);gl.uniformMatrix3fv(u.uTurn,false,turn||IDENTITY);drawMesh(b,material);};
   for(const m of near.movers)if(has(m,material))m.place(reduced?0:time,(offset,matrix)=>put(m,offset,matrix));
   for(const p of near.people)if(has(p,material)){const c=cos(p.angle),s=sin(p.angle);turnMatrix.set([c,0,-s,0,1,0,s,0,c]);put(p,p.offset,turnMatrix);}
  }
 }
 // Lights that come and go or wander (D046) are written afresh for every picture; the lamps lie on the card for good.
 const spark=(x,y,z,size,[r,g,b],k)=>{if(k>.01&&live.at<256){live.data.set([x,y,z,size,r*k,g*k,b*k,0],live.at*8);live.at++;}};
 function drawGlows(view,mood,time,flip,h){
  gl.useProgram(glows.p);attributes([glows.a.aP,glows.a.aC]);const points=buffer=>{gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.vertexAttribPointer(glows.a.aP,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(glows.a.aC,4,gl.FLOAT,false,32,16);};points(glowBuffer);
  gl.uniformMatrix4fv(glows.u.uVP,false,flip<0?view.mirrorVP:view.vp);gl.uniform3f(glows.u.uEye,view.x,view.y,view.z);gl.uniform1f(glows.u.uTime,reduced?0:time);gl.uniform1f(glows.u.uPixels,h*view.zoom/view.tangent*.5);gl.uniform1f(glows.u.uMirror,flip);gl.uniform1f(glows.u.uLamps,mood.lamps);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,glowCount);stats.calls++;
  live.at=0;if(live.buffer)for(const e of embers)if(view.visible(e,e.range))e.light(reduced?0:time,spark);
  if(live.at){points(live.buffer);gl.bufferData(gl.ARRAY_BUFFER,live.data.subarray(0,live.at*8),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,live.at);stats.calls++;}
  gl.depthMask(true);gl.disable(gl.BLEND);
 }
 return {
  stats,chunks,people,movers,mirror,
  // Everything once, in one corner: the smallest batch of each material, a mover, a person, and all that lies over them.
  warm(mood){
   const some=new Set();for(const material of present){const having=chunks.filter(c=>has(c,material)).sort((a,b)=>a.count-b.count);if(having[0])some.add(having[0]);}for(const list of [movers,people])if(list[0])some.add(list[0]);
   const unit=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),view={x:0,y:2,z:0,yaw:0,zoom:1,anchor:[0,0],shift:0,tangent:.7,aspect:.46,water:true,vp:unit,mirrorVP:unit,visible:b=>some.has(b)};
   gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,1,1);this.render(view,{...mood,motes:1},1,gl.drawingBufferWidth||2,gl.drawingBufferHeight||2);gl.disable(gl.SCISSOR_TEST);
  },
  render(view,mood,time,w,h){
   stats.vertices=stats.calls=0;const t=reduced?0:time;gl.enable(gl.DEPTH_TEST);sizeMirror(w,h);const reflect=mirror.on&&mirror.ok&&view.water!==false;
   if(reflect){gl.bindFramebuffer(gl.FRAMEBUFFER,mirror.frame);gl.viewport(0,0,mirror.w,mirror.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawWorld(view,mood,t,-1);drawSky(view,mood,t,-1);drawGlows(view,mood,time,-1,mirror.h);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
   stats.mirrored=stats.vertices;
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawWorld(view,mood,t,1);drawSky(view,mood,t,1);
   if(atlas){gl.useProgram(signs.p);attributes([signs.a.aP,signs.a.aU]);gl.bindBuffer(gl.ARRAY_BUFFER,atlas.buffer);gl.vertexAttribPointer(signs.a.aP,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(signs.a.aU,4,gl.FLOAT,false,28,12);setSky(signs,mood,t);const u=signs.u;gl.uniformMatrix4fv(u.uVP,false,view.vp);gl.uniform3f(u.uEye,view.x,view.y,view.z);gl.uniform3fv(u.uShade,mood.shade);gl.uniform3fv(u.uLight,mood.light);gl.uniform1f(u.uFog,mood.fog);gl.uniform1f(u.uPower,mood.power);gl.uniform1f(u.uLamps,mood.lamps);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,atlas.t);gl.uniform1i(u.uAtlas,2);if(look.signsHaveBacks)gl.enable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,atlas.count);gl.disable(gl.CULL_FACE);stats.vertices+=atlas.count;stats.calls++;}
   gl.useProgram(water.p);attributes([water.a.aP]);gl.bindBuffer(gl.ARRAY_BUFFER,waterBuffer);gl.vertexAttribPointer(water.a.aP,3,gl.FLOAT,false,12,0);setSky(water,mood,t);setMap(water);{const u=water.u;gl.uniformMatrix4fv(u.uVP,false,view.vp);gl.uniform3f(u.uEye,view.x,view.y,view.z);gl.uniform2f(u.uView,w,h);gl.uniform1f(u.uFog,mood.fog);gl.uniform1f(u.uMist,mood.mist);gl.uniform1f(u.uPower,mood.power);gl.uniform3fv(u.uShade,mood.shade);gl.uniform1f(u.uHasReflection,reflect?1:0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,mirror.texture);gl.uniform1i(u.uReflection,2);}
   // A lagoon one can see into lays its own transparency over what stands on the sea floor.
   if(look.clearWater){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}gl.drawArrays(gl.TRIANGLES,0,waters.length/3);if(look.clearWater)gl.disable(gl.BLEND);stats.calls++;
   if(extra?.passes)extra.passes({view,mood,time:t,h,attributes,setSky,setMap,stats});
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.depthMask(false);gl.useProgram(sheer.p);attributes([sheer.a.aP,sheer.a.aC]);gl.bindBuffer(gl.ARRAY_BUFFER,sheerBuffer);gl.vertexAttribPointer(sheer.a.aP,3,gl.FLOAT,false,BAY_STRIDE,0);gl.vertexAttribPointer(sheer.a.aC,4,gl.UNSIGNED_BYTE,true,BAY_STRIDE,16);gl.uniformMatrix4fv(sheer.u.uVP,false,view.vp);gl.uniform3fv(sheer.u.uLight,mood.light);gl.uniform1f(sheer.u.uTime,t);gl.uniform1f(sheer.u.uPower,mood.power);if(sheerCount)gl.drawArrays(gl.TRIANGLES,0,sheerCount);gl.depthMask(true);gl.disable(gl.BLEND);stats.calls++;
   drawGlows(view,mood,time,1,h);
   // Leave the shared context as the first island expects to find it.
   attributes([]);gl.activeTexture(gl.TEXTURE0);
  }
 };
}
