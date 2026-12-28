// How the island of the dawn flower looks (D031): stencil-dyed colour in flat layers, a sea one can see into, clouds with
// scalloped edges, seven threads being woven across the sky, and a sun that opens like a flower. The machinery is the bay's.
const {leafSheet,heapStrip}=await import('./green-look.js'+new URL(import.meta.url).search);
const {sin,cos,max,min,PI,hypot,sqrt,round}=Math;
export const THREAD_COLOURS=['e8503f','f08a35','f4c63c','58b45c','2f9fd8','4a5bc4','a566c8'];
const SKY=`
uniform vec3 uBand0,uBand1,uBand2,uBand3,uSun,uSunColour,uCloudLit,uCloudShade;uniform float uStars,uSky,uTime;uniform vec4 uClouding,uDawn,uWeaveA,uWeaveB;uniform sampler2D uClouds,uHeaps;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 band(float y){vec3 c=mix(uBand0,uBand1,smoothstep(0.,.17,y));c=mix(c,uBand2,smoothstep(.11,.46,y));return mix(c,uBand3,smoothstep(.38,.98,y));}
float toSun(vec3 r){return max(0.,dot(r,normalize(uSun)));}
vec3 haze(vec3 r){float a=toSun(normalize(vec3(r.x,max(r.y,0.)+.02,r.z)));return uBand0+uSunColour*(pow(a,5.)*.10+pow(a,30.)*.07)*uSky;}
// Dyed cloth: clear pigments, a warm light and a little indigo left in every shadow.
vec3 finish(vec3 c){c=max(c,0.);float l=dot(c,vec3(.30,.59,.11));c=mix(vec3(l),c,1.20);c=max(c,0.);c=c*(1.+.12*c)/(1.+.24*c);return c*.965+vec3(.016,.018,.036)*(1.-min(c,1.))+(hash(gl_FragCoord.xy*.013+fract(uTime*7.))-.5)*.012;}
vec3 thread(float k){return k<.5?vec3(.91,.31,.25):k<1.5?vec3(.95,.55,.22):k<2.5?vec3(.97,.79,.25):k<3.5?vec3(.36,.72,.38):k<4.5?vec3(.20,.64,.87):k<5.5?vec3(.30,.37,.79):vec3(.66,.41,.80);}
float woven(float k){return k<.5?uWeaveA.x:k<1.5?uWeaveA.y:k<2.5?uWeaveA.z:k<3.5?uWeaveA.w:k<4.5?uWeaveB.x:k<5.5?uWeaveB.y:uWeaveB.z;}
// A bank of round lobes along the horizon: positive inside, growing toward the middle of a lobe.
float lobes(vec2 p,float s){float i=floor(p.x),d=-9.;for(int n=-1;n<2;n++){float k=i+float(n),r=.52+.42*hash(vec2(k,s));vec2 c=vec2(k+.5+(hash(vec2(k,s+3.))-.5)*.5,-.12+.30*hash(vec2(k,s+7.)));d=max(d,r-length(p-c));}return max(d,-p.y*.9);}
vec3 skyColour(vec3 r){
 float y=max(r.y,0.),a=toSun(r),layer=floor(y*13.+.5)/13.;vec3 c=mix(band(y),band(layer),.30)+uSunColour*(pow(a,5.)*.10+pow(a,40.)*.12+pow(a,300.)*.18)*uSky,s=normalize(uSun);
 float azimuth=atan(r.x,-r.z);
 vec2 q=vec2(azimuth*105.*sqrt(max(.05,1.-r.y*r.y)),r.y*135.),cell=floor(q);float h=hash(cell);vec2 o=fract(q)-.5-(vec2(hash(cell+7.),hash(cell+13.))-.5)*.6;
 c+=mix(vec3(1.,.86,.70),vec3(.76,.88,1.),hash(cell+3.))*step(.955,h)*smoothstep(.13+.20*(h-.955)*22.,.0,length(o))*smoothstep(.03,.2,y)*uStars*(.6+.4*sin(uTime*(.6+h*3.)+h*90.))*1.25;
 if(uDawn.y>.01){ // the river of stars from south-east to north-west, and the cluster that told the farmers when to sow
  vec3 n=normalize(vec3(.62,.50,.60));float d=dot(r,n)+.05*sin(azimuth*3.),along=dot(r,normalize(cross(n,vec3(0.,1.,0.))));vec4 t=texture2D(uClouds,vec2(along*.6+.2,d*1.4+.5));float river=exp(-d*d*16.)*(.45+.9*t.g)-exp(-d*d*150.)*t.r*.7;
  c+=mix(vec3(.55,.62,.98),vec3(1.,.84,.74),t.r)*max(river,0.)*smoothstep(.02,.3,y)*uDawn.y*.44;c+=vec3(.9,.95,1.)*step(.90,hash(cell*1.7+1.))*max(river,0.)*smoothstep(.22,.0,length(o))*uDawn.y*.9;
  vec3 g=normalize(vec3(.30,.52,-.80)),e=normalize(cross(vec3(0.,1.,0.),g)),w=cross(g,e);vec2 m=vec2(dot(r,e),dot(r,w))*22.;if(dot(r,g)>.9){float v=0.;for(int k=0;k<7;k++){float f=float(k);vec2 p=vec2(cos(f*2.4)*(.25+f*.13),sin(f*2.4)*(.2+f*.09));v+=smoothstep(.15,.0,length(m-p))*(.75+.25*sin(uTime*1.3+f*2.));}c+=vec3(.80,.92,1.)*(v*1.2+exp(-dot(m,m)*.9)*.22)*uDawn.y;}}
 // The sun: a disc with a ring of short petals; at the dawn it opens, ring after ring.
 vec3 e=normalize(cross(vec3(0.,1.,0.),s)),w=cross(s,e);float far=acos(clamp(dot(r,s),-1.,1.)),turn=atan(dot(r,w),dot(r,e));
 if(far<1.4&&uDawn.x>.01){float open=uDawn.x*(.96+.04*sin(uTime*.5));for(int k=4;k>=0;k--){float f=float(k),n=8.+f*2.,R=(.13+f*.105)*open,spin=turn+uTime*(.010+.004*f)*(mod(f,2.)<.5?1.:-1.)+f*.4,p=abs(fract(spin*n/6.2831853)-.5)*2.,edge=R*(.76+.24*sqrt(max(0.,1.-p*p)))-far;
   vec3 dye=k==0?vec3(1.,.86,.40):k==1?vec3(1.,.62,.32):k==2?vec3(.96,.40,.38):k==3?vec3(.90,.42,.62):vec3(.56,.44,.82);float inside=smoothstep(.0,.006,edge),deep=smoothstep(.0,R*.34,edge);c=mix(c,mix(mix(dye,vec3(1.,.95,.86),.62),dye,deep*.8+.2*step(.5,fract(edge*46.)))*(.94+.12*uSky),inside*(.80-.11*f)*open);c=mix(c,vec3(1.,.97,.90),smoothstep(.007,.002,abs(edge))*.75*open);}}
 float ray=.030+.008*smoothstep(.2,.8,abs(fract(turn*16./6.2831853)-.5)*2.);c=mix(c,max(c,uSunColour*1.20+.08),smoothstep(ray+.002,ray,far)*clamp(uSky*1.2,0.,1.)*(1.-uDawn.z));c=mix(c,max(c*1.06,vec3(1.22,1.18,1.06)),smoothstep(.027,.024,far)*clamp(uSky*1.3,0.,1.)*(1.-uDawn.z));
 // Seven threads on their way across the sky: the ones not found yet are only a pale basting.
 if(uDawn.w>.01){vec3 axis=normalize(vec3(.72,-.12,-.68));float ang=acos(clamp(dot(r,axis),-1.,1.)),t=(.775-ang)/.150;if(t>0.&&t<1.&&r.y>-.02){float k=floor(t*7.),f=fract(t*7.),run=atan(r.y,dot(r,normalize(vec3(.68,0.,.72))));float cloth=.86+.14*sin(run*420.+k*3.14)*step(.12,f),seam=smoothstep(.0,.10,f)*smoothstep(1.,.90,f);float on=woven(k);vec3 dye=thread(k)*cloth+.07;c=mix(c,mix(dye,vec3(1.,.98,.92),.12+.5*(1.-seam)),on*uDawn.w*.80*smoothstep(-.01,.05,r.y));c+=vec3(1.,.97,.90)*(1.-on)*smoothstep(.40,.5,f)*smoothstep(.60,.5,f)*step(.5,fract(run*46.+k*.37))*.12*uDawn.w*smoothstep(.02,.12,r.y);}}
 // A country of light just over the eastern edge of the sea; it keeps its distance.
 if(uClouding.w>.01){float come=(dot(uWeaveA,vec4(1.))+dot(uWeaveB.xyz,vec3(1.)))/7.,x=azimuth-1.5708,rise=r.y/max(.001,length(r.xz)),hill=.027*exp(-x*x*120.)+.017*exp(-(x-.105)*(x-.105)*260.)+.014*exp(-(x+.12)*(x+.12)*300.)+.008*exp(-(x+.21)*(x+.21)*500.);
  float w=uClouding.w*(.62+.38*come);c+=mix(uSunColour,vec3(1.,.90,.62),.6)*exp(-x*x*12.)*exp(-max(rise,0.)*16.)*(.26+.30*come)*uClouding.w;float beam=pow(max(0.,sin(atan(x,rise+.02)*13.+sin(uTime*.05)*.6)),3.)*exp(-length(vec2(x,rise))*7.)*smoothstep(.0,.05,rise);c+=vec3(1.,.88,.58)*beam*(.06+.26*come)*uClouding.w;
  float palms=0.;for(int k=0;k<6;k++){float f=float(k),u=x+.085-f*.035+.006*sin(f*5.),ground=.027*exp(-(x-u)*(x-u)*120.)+.0065+.003*sin(f*3.),v=rise-ground;palms=max(palms,smoothstep(.0011,.0004,abs(u+.10*v*v*60.))*step(-.012,v)*step(v,0.));vec2 q=vec2(abs(u),v);palms=max(palms,smoothstep(.0014,.0003,abs(q.y-.0012+q.x*q.x*70.))*step(q.x,.0075));}
  float land=smoothstep(.0014,.0,rise-hill)*step(-.004,rise);vec3 gold=mix(uBand0,vec3(1.,.93,.70),.66);gold=mix(gold,mix(gold,uBand2,.42),smoothstep(.004,.016,hill-rise)*(1.-.4*come));c=mix(c,gold*(1.+.14*come),max(land,palms*.85*step(0.,rise))*(.78+.14*come)*w);c+=vec3(1.,.93,.72)*smoothstep(.0024,.0,abs(rise-hill))*step(0.,rise)*.30*w*step(.002,hill);}
 // Clouds: white towers over the sea, and long scalloped banks shaded in steps, light at the rim and dyed toward the heart.
 float u=azimuth/6.2831853+.5,v=pow(min(y,1.),.62),drift=uTime*.00022,up=smoothstep(-.005,.03,r.y);vec3 warm=uSunColour*(pow(a,5.)*.30+pow(a,28.)*.34)*uSky;
 if(uClouding.y>.01){vec4 t=texture2D(uHeaps,vec2(u+drift*.6,v*1.05));float heap=smoothstep(.40,.48,t.r)*up*uClouding.y;float g=floor(clamp(t.g,0.,1.)*5.+.5)/5.;vec3 white=mix(mix(uCloudShade,uBand1,.30),uCloudLit*1.05,smoothstep(.10,.80,mix(t.g,g,.55)))+warm*.4*(1.-t.r);c=mix(c,mix(white,uBand0,.50*smoothstep(.20,.0,y)),heap);}
 if(uClouding.x>.01){for(int k=0;k<4;k++){float f=float(k),scale=.030+.012*f,base=.040+.085*f+.024*sin(azimuth*(2.+f)+f*2.1),wide=.55+.10*f;vec2 p=vec2((azimuth*(1.-.12*f)+uTime*(.0016+.0006*f)*(mod(f,2.)<.5?1.:-1.)+f*3.7)/(scale*wide*2.4),(y-base)/scale);p.x+=floor(f)*17.;
   float gate=smoothstep(.40,.56,texture2D(uClouds,vec2(u*(1.+f)+f*.23+drift,.35)).r+.16*sin(azimuth*(3.+f*2.)+f*4.))*uClouding.x;if(gate<.01||abs(p.y)>1.7)continue;float d=lobes(p,f*11.);float inside=smoothstep(.0,.05,d)*step(-.12,p.y+.10);float rings=clamp(d*2.6,0.,1.),st=floor(rings*4.)/4.;vec3 dyed=mix(uCloudLit,uCloudShade,mix(rings,st,.7)*.72)+warm*(1.-rings)*.6;dyed=mix(dyed,uCloudLit*1.03,smoothstep(.10,.03,d));c=mix(c,dyed,inside*gate*(.90-.10*f)*up);}}
 if(uClouding.z>.01){vec4 t=texture2D(uClouds,vec2(u+drift,v));vec3 lid=mix(uBand1,uBand2,.5)*(.92+.24*t.g)*mix(1.,.9,t.r);c=mix(c,mix(uBand0,lid,smoothstep(.0,.28,y)),uClouding.z*.86);}
 return c;
}`;
const NOISE=`uniform sampler2D uNoise;float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uNoise,(i+f+.5)/256.).r;}
float grit(vec2 p){return noise(mat2(.8,.6,-.6,.8)*p)*.52+noise(mat2(.31,.95,-.95,.31)*p*1.83+5.)*.48;}
float web(vec2 p,float t){float a=noise(p+vec2(t*.21,-t*.17)),b=noise(p*1.37+vec2(-t*.19,t*.23)+9.);return pow(1.-abs(a-b),12.);}`;
const FRAGMENT=`#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
precision highp float;
varying vec3 vP,vN;varying vec4 vC;varying vec4 vM;
uniform vec3 uEye,uLight,uShade,uWestDir,uEastDir;uniform float uPower,uLamps,uFog,uMist,uMirror,uWest,uEast,uRain;uniform sampler2D uLeaves,uMap,uZones;uniform vec4 uMapBox;
//SKY//
${NOISE}
float line(float x,float w,float fw){float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w,w+fw,d);}
//ONLY//
void main(){
#ifdef MIRRORED
 if(uMirror<0.&&vP.y<0.)discard;
#endif
 vec3 toEye=uEye-vec3(vP.x,vP.y*uMirror,vP.z);float dist=length(toEye);vec3 V=toEye/dist;
 vec3 N=normalize(vN);if(dot(N,V*vec3(1.,uMirror,1.))<0.)N=-N;
 vec3 col=vC.rgb;KIND float seed=floor(vM.w+.5),glow=vC.a,gloss=0.,wet=0.,near=1.-smoothstep(40.,150.,dist),close=1.-smoothstep(5.,26.,dist),mid=1.-smoothstep(18.,75.,dist),glassy=0.,deep=uDawn.z;
 vec2 uv=(vP.xz+N.xz*.9-uMapBox.xy)*uMapBox.zw;vec4 map=texture2D(uMap,uv),zone=texture2D(uZones,(vP.xz-uMapBox.xy)*uMapBox.zw);
 vec3 G=normalize(vN),aN=abs(G);vec2 wall=vec2(aN.x>aN.z?vP.z:vP.x,vP.y);if(WALL)wall.x=dot(vP.xz,normalize(vec2(G.z,-G.x)+1e-5));if(aN.y>.72)wall=vP.xz;
#ifdef GL_OES_standard_derivatives
 float px=clamp(fwidth(wall.x)+fwidth(wall.y),.001,1.);
#else
 float px=clamp(dist*.004,.001,1.);
#endif
 float grime=noise(wall*vec2(.55,.16))*.6+noise(wall*vec2(2.1,.5)+7.)*.4;
 if(kind<.5){ // painted wood and plaster: a = weathering, b = moss
  float worn=vM.y/255.,moss=vM.z/255.;col*=.88+.22*grime;if(near>.02){vec2 w=wall+wall.yx*vec2(.31,-.27);col*=1.+((noise(w*vec2(9.,2.1))-.5)*.14+(noise(w.yx*27.)-.5)*.10)*near;}
  if(worn>0.)col=mix(col,vec3(.80,.76,.70)*(.8+.4*noise(wall*5.)),smoothstep(.70-worn*.5,.9-worn*.4,noise(wall*vec2(2.3,.9)+seed)*.55+noise(wall*vec2(15.,3.)+seed)*.45)*worn*.8);if(moss>0.){float m=smoothstep(.62-moss*.5,.8-moss*.4,noise(vP.xz*.5+vP.y*.35+3.)*.6+noise(wall*1.7)*.4);col=mix(col,vec3(.36,.52,.28)*(.75+.5*noise(wall*6.)),m*min(1.,moss*2.)*(.45+.55*max(N.y,0.)));}wet=zone.b*.16*max(N.y,0.);
 }else if(WALL){ // coral stone: a = 0 piled as it came, 1 cut into courses, 2 fitted like a tortoise shell; b = moss
  float style=vM.y,moss=vM.z/255.;vec2 bent=wall+vec2(noise(wall*2.3)-.5,noise(wall*2.3+9.)-.5)*.14;vec2 t=style<.5?bent*vec2(2.0,2.5):style<1.5?bent*vec2(.80,1.6):bent*vec2(1.12,1.2);float joint,tint;
  if(style>.5&&style<1.5){float row=floor(t.y);t.x+=hash(vec2(row,3.))*7.;float k=floor(t.x);vec2 f=fract(t);joint=min(min(f.x,1.-f.x)*1.6,min(f.y,1.-f.y)*.8);tint=hash(vec2(k,row));}
  else{vec2 i=floor(t),f=fract(t);float a=9.,b=9.;tint=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(hash(i+g),hash(i+g+19.));float d=length((g+o*.8+.1-f)*vec2(1.,1.12));if(d<a){b=a;a=d;tint=hash(i+g+5.);}else b=min(b,d);}joint=(b-a)*.55;}
  float detail=1.-smoothstep(.05,.45,px);col*=mix(1.,.80+.34*tint,.35+.65*detail);col*=mix(vec3(1.),vec3(.50,.45,.42),smoothstep(.085,.012,joint)*detail*(1.-.5*smoothstep(60.,200.,dist)));col*=1.+.10*smoothstep(.05,.16,joint)*smoothstep(.34,.16,joint)*mid;float pits=grit(wall*13.),holes=grit(wall*21.);col*=1.-.20*smoothstep(.50,.72,pits)*mid;col*=1.-.36*smoothstep(.68,.78,holes)*close;col*=.88+.24*grime;
  float streak=noise(vec2(wall.x*1.1,vP.y*.07+seed));col=mix(col,vec3(.44,.45,.46),smoothstep(.56,.86,streak)*.42);float m=smoothstep(.60-moss*.4,.82-moss*.3,noise(wall*.8+31.)*.6+noise(wall*2.6)*.4);col=mix(col,vec3(.38,.52,.30)*(.7+.5*pits),m*min(1.,moss*2.4)*.8);
 }else if(GROUND){ // ground: b = floor kind; the map says where feet have made a lane
  float f=floor(vM.z+.5);vec2 g1=mat2(.8,.6,-.6,.8)*vP.xz,g2=mat2(.28,.96,-.96,.28)*vP.xz;float fine=.5,grain=.5;if(mid>0.)fine=noise(g1*5.3)*.5+noise(g2*11.7)*.32+noise(g1.yx*23.)*.18;if(close>0.)grain=noise(g2*37.)*.55+noise(g1*71.)*.45;
  float lane=smoothstep(.40,.60,map.a+(noise(vP.xz*.62)-.5)*.40+(noise(vP.xz*2.7)-.5)*.2+(fine-.5)*.14*mid);
  vec3 grass=col*(.80+.36*noise(vP.xz*.23))*(.88+.24*noise(vP.xz*3.7))*(1.+(fine-.5)*.42*mid+(grain-.5)*.42*close);vec3 sand=mix(vec3(.96,.895,.75),vec3(.89,.80,.64),noise(vP.xz*.31))*(1.+(fine-.5)*.10*mid+(grain-.5)*.22*close);
  if(f<.5){vec3 way=mix(vec3(.90,.84,.71),vec3(.78,.70,.56),noise(vP.xz*.5))*(1.+(fine-.5)*.18*mid+(grain-.5)*.24*close);col=mix(grass,way,lane);}
  else if(f<1.5){ // a beach: ripples, wrack, and bits of shell and coral
   col=sand*(1.+.06*sin(vP.z*3.2+noise(vP.xz*.5)*9.+sin(vP.x*.6)*1.5)*mid);vec2 t=vP.xz*2.3,c=floor(t);float h=hash(c),d=length((fract(t)-.5-(vec2(hash(c+3.),hash(c+8.))-.5)*.6)*vec2(1.,1.4+h));col=mix(col,h<.965?vec3(1.,.98,.94):h<.985?vec3(.95,.62,.55):vec3(.62,.55,.66),step(.90,h)*smoothstep(.17,.11,d)*mid);col=mix(col,vec3(.70,.60,.44),smoothstep(.10,.0,abs(vP.y-.62-.10*sin(vP.x*.7)-noise(vP.xz*.9)*.2))*smoothstep(.45,.7,noise(vP.xz*2.))*.5);wet=max(wet,smoothstep(.42,.05,vP.y)*.7);col*=1.-.24*smoothstep(.42,.05,vP.y);}
  else if(f<2.5){ // white coral sand, combed with a bamboo broom this morning
   float comb=sin(dot(vP.xz,vec2(6.2,2.4))+2.6*sin(vP.x*.42+vP.z*.23)+1.8*sin(vP.z*.61));vec3 w=mix(vec3(.965,.905,.79),vec3(.90,.83,.70),noise(vP.xz*.27))*(1.+(fine-.5)*.12*mid+(grain-.5)*.24*close)*(1.+.085*comb*mid);col=mix(grass,w,max(lane,.0));vec2 t=vP.xz*1.1,c=floor(t);float h=hash(c+4.),d=length((fract(t)-.5-(vec2(hash(c),hash(c+31.))-.5)*.7)*vec2(1.,1.3));col=mix(col,h>.5?vec3(.90,.22,.24):vec3(.96,.44,.58),step(.93,hash(c+2.))*smoothstep(.13,.08,d)*mid);}
  else if(f<3.5){ // the court: red and pale stripes of glazed brick
   vec2 t=vP.xz/vec2(.46,.23);t.x+=.5*mod(floor(t.y),2.);float s=max(line(t.x,.03,px*2.),line(t.y,.05,px*4.))*(1.-smoothstep(.03,.3,px)),stripe=smoothstep(-.04,.04,sin(vP.x*1.047));col=mix(vec3(.70,.33,.27),vec3(.86,.78,.64),stripe)*(.86+.22*hash(floor(t)))*(1.-.28*s)*(.88+.20*noise(vP.xz*.7));wet=max(wet,.04);}
  else if(f<4.5){col=mix(vec3(.50,.45,.35),vec3(.66,.60,.46),fine)*(.8+.4*noise(vP.xz*.4));wet=.4;}
  else if(f<5.5){ // forest floor, ribbed with roots
   vec2 b=vP.xz+vec2(noise(vP.xz*.35)-.5,noise(vP.xz*.35+17.)-.5)*6.;float root=pow(1.-abs(noise(b*.32)-noise(b*.29+40.)),10.);vec3 way=mix(vec3(.70,.64,.46),vec3(.54,.50,.36),fine);col=mix(grass,way,lane*.86);col=mix(col,vec3(.60,.52,.42)*(.8+.4*fine),root*.75*mid);}
  else if(f<6.5){ // flowstone
   float s=noise(vP.xz*.5)*.6+noise(vP.xz*1.7)*.4;col=mix(vec3(.66,.60,.52),vec3(.86,.80,.70),s)*(1.+.10*sin(s*46.)*mid)*(1.+(grain-.5)*.2*close);wet=.42;}
  else if(f<7.5){ // the floor of the sea
   col=mix(vec3(.96,.92,.78),vec3(.86,.84,.68),noise(vP.xz*.21))*(1.+.10*sin(vP.x*2.1+noise(vP.xz*.4)*8.)*mid)*(1.+(grain-.5)*.2*close);float weed=smoothstep(.62,.74,noise(vP.xz*.13+7.)*.65+noise(vP.xz*.7)*.35);col=mix(col,vec3(.42,.56,.36),weed*.6);}
  else if(f<8.5){vec3 soil=mix(vec3(.70,.50,.34),vec3(.56,.42,.30),fine)*(1.+.12*sin(vP.x*4.)*mid);vec3 way=mix(vec3(.88,.81,.68),vec3(.74,.64,.51),noise(vP.xz*.5))*(1.+(fine-.5)*.2*mid+(grain-.5)*.24*close);col=mix(mix(soil,grass,.55),way,lane);}
  else{ // star sand: every grain a small five-pointed skeleton
   col=sand*vec3(1.01,1.,1.02);vec2 t=vP.xz*6.,c=floor(t),p=fract(t)-.5-(vec2(hash(c),hash(c+31.))-.5)*.5;float an=atan(p.y,p.x)+hash(c+6.)*6.28,star=.17*(1.+.42*cos(an*5.));float on=step(.55,hash(c+9.))*smoothstep(star+.02,star-.02,length(p));col=mix(col,hash(c+2.)<.7?vec3(1.,.96,.84):vec3(1.,.80,.62),on*close*.9);glow=max(glow,on*close*uStars*.35*(.6+.4*sin(uTime*(.8+hash(c)*2.)+hash(c)*20.)));}
  if(zone.b>0.){float pool=smoothstep(.50,.60,noise(vP.xz*.21+9.)*.6+noise(vP.xz*.83)*.28+.10*lane)*step(.7,N.y)*zone.b;wet=max(wet,max(pool,zone.b*.30));col*=1.-.26*zone.b;}
 }else if(kind<3.5){ // leaves: thin enough for the light to come through
#ifdef SPRAY
  if(SPRAY){vec4 spray=texture2D(uLeaves,vec2(vM.y,vM.z)/256.);if(spray.a<mix(.46,.20,smoothstep(14.,90.,dist)))discard;col*=mix(vec3(.46,.50,.60),vec3(1.18,1.14,1.0),spray.r/max(spray.a,.2));}
#endif
  col*=.88+.24*noise(vP.xz*1.7+vP.y*1.3);
 }else if(kind<4.5){float p=vM.y/255.;glow=max(glow,1.)*(1.-p*(.5+.5*sin(uTime*(3.+seed*.05)+seed)));
 }else if(kind<5.5){ // lacquer, pearl and water jars: a = metal, b = mother-of-pearl
  vec3 R=reflect(-V*vec3(1.,uMirror,1.),N);vec3 env=R.y>0.?skyColour(normalize(R)):uBand0*.55+uShade*.2;float metal=vM.y/255.,pearl=vM.z/255.,F=1.-max(0.,dot(N,V));vec3 sheen=.5+.5*cos(6.2831*(F*1.2+noise(wall*.7)*.7+vec3(.0,.33,.67)));col=mix(col*(.78+.28*grime),mix(col,sheen,.45)+.10,pearl);col=mix(col,mix(env,env*col*1.35,metal),.10+.52*metal+.26*pow(F,3.));gloss=.6;
 }else if(kind<6.5){ // red tiles bedded in white plaster; wall.x runs along the eaves, b tells how far down the slope
  vec2 t=vec2(vM.w*.0+dot(vP.xz,normalize(vec2(G.z,-G.x)+1e-5)),vP.y*2.2)*vec2(3.1,1.);float ridge=abs(fract(t.x)-.5)*2.,soft=smoothstep(.12,.9,px*3.);float cover=smoothstep(.42,.30,ridge);vec3 tile=col*(.80+.36*hash(floor(vec2(t.x+.5,t.y))));vec3 plaster=vec3(.93,.90,.84)*(.84+.24*grime);
  float joints=line(t.y,.10,px*2.6);tile=mix(tile,plaster,joints*cover*.75*(1.-soft));vec3 r=mix(tile*.72,tile*1.10,cover);r=mix(r,plaster,smoothstep(.30,.42,ridge)*smoothstep(.62,.48,ridge)*.85);col=mix(r,mix(col,plaster,.30)*.94,soft);col=mix(col,vec3(.40,.36,.34),smoothstep(.60,.86,noise(wall*vec2(.6,.25)+seed))*.38);
 }else if(kind<7.5){ // limestone: pale, pitted, undercut and hung with green; under the ground it runs like wax
  float n=noise(wall*vec2(.32,.5))*.5+noise(wall*vec2(1.3,1.1)+4.)*.3+noise(wall*3.7)*.2,pits=grit(wall*vec2(7.,9.)),holes=grit(wall*vec2(13.,17.));col*=.72+.52*n;col*=1.-.24*smoothstep(.48,.74,pits)*mid;col*=1.-.34*smoothstep(.66,.78,holes)*close;float seam=smoothstep(.09,.0,abs(noise(vec2(wall.x*.10,vP.y*.55)+2.)-.5));col*=1.-.22*seam;
  float drip=noise(vec2(wall.x*1.9,vP.y*.10+seed));col=mix(col,col*vec3(.62,.60,.62),smoothstep(.54,.80,drip)*.55);float green=smoothstep(.42,.75,N.y+(noise(wall*.7+9.)-.5)*.9)*step(.8,vP.y)*(1.-deep)*(1.-vM.y/255.);col=mix(col,vec3(.40,.58,.30)*(.7+.6*noise(wall*5.)),green*.85);float tide=smoothstep(.9,.0,vP.y)*step(-2.,vP.y);col*=1.-.36*tide;wet=vM.y/255.*.35*max(N.y,0.);
 }else if(kind<8.5){ // dyed cloth: a = pattern, seed shifts it; colour is the ground of the dye
  vec2 t=vec2(vM.y,vM.z)/255.*8.,i=floor(t),f=fract(t)-.5;float h=hash(i+seed),d=length(f),an=atan(f.y,f.x);vec3 white=vec3(1.,.97,.90),c2=thread(floor(h*7.));float petals=.30+.10*cos(an*5.+h*6.);col=mix(col,mix(white,c2,smoothstep(petals*.92,petals*.35,d)),smoothstep(petals+.03,petals-.02,d)*.92);col=mix(col,white,smoothstep(.035,.015,abs(abs(f.x+f.y)-.5))*.7);col*=.92+.12*sin(vP.y*60.)*close;
 }else if(kind>9.5){ // the cloth of the bridge: seven strips of ikat, five squares and four, over and over; a = which way it runs
   vec2 t=vM.y>.5?vP.xz:vP.zx;float o=(mod(t.x+3.75,7.5)-3.75+2.75)/.7857,strip=floor(o),u=fract(o)-.5,run=t.y/.7857+strip*.5,s=floor(run),g=fract(run)-.5;vec2 q=abs(vec2(u,g));vec2 e=abs(q-vec2(mod(s+strip,2.)<.5?.23:.135));float d=max(e.x,e.y);if(mod(s+strip,2.)<.5)d=min(d,max(q.x,q.y));
   float soft=1.-smoothstep(.02,.16,px);col*=.93+.10*sin(t.y*52.)*close+.06*sin(t.x*70.)*close;col=mix(col,vec3(1.,.985,.94),smoothstep(.078,.055,d)*.88*soft+.10*(1.-soft));col=mix(col,vec3(1.,.97,.90),smoothstep(.455,.475,abs(u))*.6*mid);glow=max(glow,.22);gloss=.25;
  }else{ // cloud one can stand on: light at the rim, dyed toward the folds
  float n=noise(vP.xz*.16+vP.y*.1)*.6+noise(vP.xz*.6)*.4,st=floor(n*6.)/6.;col=mix(uCloudLit,mix(uCloudShade,uBand1,.4),clamp(mix(n,st,.6)*1.15-.30-.45*N.y,0.,1.)*.62);
   // On top the cloud is combed into rings, like sand round a stone, and every furrow keeps one of the seven dyes.
   if(N.y>.55){vec2 q=vP.xz-vec2(596.25,393.75);float swirl=length(q)*.42+noise(vP.xz*.11)*5.+noise(vP.xz*.37)*1.3,band=fract(swirl),k=mod(floor(swirl),7.);vec3 dye=mix(thread(k),uCloudLit,.62);float furrow=smoothstep(.02,.20,band)*smoothstep(1.,.62,band);col=mix(mix(dye,uCloudShade,.10),uCloudLit*(.93+.07*noise(vP.xz*2.1)),mix(1.,furrow,.40+.60*mid)*.86+.06);col*=.93+.10*grit(vP.xz*3.1);vec2 t=vP.xz*.8,c=floor(t);float h=hash(c+4.),d=length((fract(t)-.5-(vec2(hash(c),hash(c+31.))-.5)*.7)*vec2(1.,1.35));col=mix(col,mix(thread(floor(h*7.)),vec3(1.),.35),step(.88,hash(c+2.))*smoothstep(.13,.09,d)*mid);}
   else{col+=uLight*.16*max(0.,dot(N,uEastDir));glow=max(glow,.34+.30*max(0.,-N.y));}
 }
 // Two suns are baked, a western and an eastern one; every part of the island has its own share of them.
 float sw=smoothstep(-1.2,1.4,vP.y-(map.r*70.-20.)),se=smoothstep(-1.2,1.4,vP.y-(map.b*70.-20.));vec3 L=normalize(vN);
 float west=max(0.,dot(N,uWestDir)),east=max(0.,dot(N,uEastDir));if(LEAF){west=.40+.42*abs(dot(L,uWestDir))+.34*pow(max(0.,dot(-V,uWestDir)),3.);east=.40+.42*abs(dot(L,uEastDir))+.34*pow(max(0.,dot(-V,uEastDir)),3.);}
 float open=mix(map.g,1.,smoothstep(0.,14.,vP.y-zone.a*60.+20.-1.)),lit=sw*uWest+se*uEast;float sunny=west*sw*uWest+east*se*uEast;
  if(kind<3.){float fleck=smoothstep(.50,.66,grit(vP.xz*.72+vP.y*.3+vec2(uTime*.05,0.))*.62+grit(vP.xz*2.3-vec2(0.,uTime*.07))*.38);sunny+=fleck*(1.-map.g)*(1.-lit)*.75*clamp(uWest+uEast,0.,1.)*max(0.,N.y);}
 if(deep>.01){float s=.35+.65*max(0.,N.y);sunny=mix(sunny,s*(.55+1.5*web(vP.xz*.34+vP.y*.12,uTime))*smoothstep(-26.,-4.,vP.y),deep);open=mix(open,1.,deep);}
 vec3 ambient=mix(uShade*.66+uBand0*.14,uShade*.70+uBand2*.40+uBand1*.18,N.y*.5+.5)*mix(.66,1.,open);ambient+=uLight*.14*max(0.,-N.y);ambient=mix(ambient,vec3(dot(ambient,vec3(.30,.59,.11))),.34*(1.-deep));
 // Shadows keep the colour of the dye instead of going grey.
 vec3 shine=mix(col,col*col*1.25+col*.12,.22*(1.-min(1.,sunny)))*(ambient*1.02+uLight*sunny*1.16*uPower);
  {vec3 over=max(shine-.74,0.);shine=min(shine,vec3(.74))+.36*(1.-exp(-over*2.));}
 // Seen through the lagoon: reds go first, and the light on the bottom is a net.
 if(vP.y<0.&&deep<.5&&uEye.y>0.){float d=-vP.y*(1.+.7*min(6.,1./max(.12,V.y)));shine*=exp(-d*vec3(.30,.055,.045));shine+=uLight*col*web(vP.xz*.5,uTime)*.30*uPower*smoothstep(0.,-.5,vP.y)*mid;}
 if(wet>0.){vec2 rip=vec2(sin(vP.x*3.+uTime),cos(vP.z*3.1+uTime*.8))*.006;
  if(uRain>.02&&mid>.02){for(int k=0;k<2;k++){vec2 p=vP.xz*(1.5+float(k)*.7)+float(k)*7.3;float beat=uTime*.9+hash(floor(p)+3.)*9.;vec2 c=fract(p)-.5-(vec2(hash(floor(p)+floor(beat)),hash(floor(p)+floor(beat)+5.))-.5)*.6;float d=length(c),a=fract(beat);rip+=normalize(c+1e-4)*sin((d-a*.42)*70.)*smoothstep(.07,.0,abs(d-a*.42))*(1.-a)*.16*uRain*mid;}}
  vec3 R=reflect(-V,normalize(vec3(rip.x,1.,rip.y)));float F=.20+.80*pow(1.-max(0.,V.y),3.);shine=mix(shine,skyColour(normalize(vec3(R.x,abs(R.y)+.01,R.z)))*mix(.45,1.,open),wet*F*(1.-deep));}
 if(gloss>0.)shine+=uSunColour*pow(max(0.,dot(reflect(-V,N),normalize(uSun+vec3(0.,.06,0.)))),40.)*gloss*lit*uPower*.7;
 shine=mix(shine,col*1.18,min(1.,glow));
 vec3 ray=-V;float d=dist*uFog;float fog=1.-exp(-d*.00170-d*d*.0000021);float low=exp(-max(vP.y,0.)*.15)*uMist*(1.-exp(-dist*.0085));fog=1.-(1.-fog)*(1.-.48*min(1.,low));fog*=1.-glow*.45;
 vec3 air=mix(haze(ray),uBand1,smoothstep(.0,.22,ray.y)*.6);if(deep>.01)air=mix(air,mix(uBand3,uBand0,smoothstep(-.35,.5,ray.y))*1.02,deep);
 gl_FragColor=vec4(finish(mix(shine,air,clamp(fog,0.,.985))),1.);
}`;
const BACKDROP=`precision highp float;varying vec2 v;uniform vec4 uCam,uLens;uniform vec2 uAnchor;uniform float uMirror;uniform vec3 uEye;
//SKY//
void main(){vec2 q=(v-uAnchor*(1.-uLens.w))/uLens.w;vec3 k=normalize(vec3(q.x*uLens.x*uLens.y,(q.y-uLens.z)*uLens.y,-1.));
 float c=uCam.x,s=uCam.y;vec3 r=normalize(vec3(c*k.x+s*k.z,k.y*uMirror,-s*k.x+c*k.z));vec3 col=r.y>=0.?skyColour(r):haze(vec3(r.x,0.,r.z));
 col=mix(col,mix(uBand3,uBand0,smoothstep(-.35,.5,r.y)),uDawn.z);gl_FragColor=vec4(finish(col),1.);}`;
// The sea. From above: a mirror at a glance, clear water at one's feet, turquoise over the sand and blue beyond the reef.
// From below: the round window through which the whole sky is seen, with light running over its rim.
const WATER=`precision highp float;varying vec3 vP;uniform vec3 uEye,uShade;uniform vec2 uView;uniform sampler2D uReflection,uZones;uniform vec4 uMapBox;uniform float uFog,uMist,uHasReflection,uPower,uRain;
//SKY//
${NOISE}
void main(){
 vec3 toEye=uEye-vP;float dist=length(toEye);vec3 V=toEye/dist;vec2 p=vP.xz;float far=1./(1.+dist*.02);
 float a=noise(p*.55+vec2(uTime*.17,uTime*.09)),b=noise(p*1.45-vec2(uTime*.23,-uTime*.13)),swell=sin(p.x*.11+p.y*.07+uTime*.5)*.5+sin(p.y*.17-p.x*.05+uTime*.63)*.5;vec2 ripple=vec2(a-.5+(b-.5)*.55,b-.5+(a-.5)*.3)*.7+vec2(swell*.05);
 if(uEye.y<0.){ // from the sea floor
  vec3 N=normalize(vec3(ripple.x*.30,-1.,ripple.y*.30));float up=clamp(-V.y,0.,1.),window=smoothstep(.62,.70,up+ripple.x*.10);vec3 R=normalize(vec3(-V.x*1.25+ripple.x*.4,max(.05,up),-V.z*1.25+ripple.y*.4));float net=web(p*.30,uTime*1.4);
  vec3 sky=mix(uBand0,vec3(.94,1.,.96),.55)+net*.35;vec3 under=mix(uBand2,uBand0,.35+.65*net);vec3 col=mix(under,sky,window*.85);float d=dist*uFog,fog=1.-exp(-d*.0017-d*d*.0000021);col=mix(col,mix(uBand3,uBand0,smoothstep(-.35,.5,-V.y))*1.02,clamp(fog,0.,.96));gl_FragColor=vec4(finish(col),1.);return;}
 vec4 zone=texture2D(uZones,(p-uMapBox.xy)*uMapBox.zw+ripple*.0016);float depth=zone.r,shore=zone.g;
 if(uRain>.02&&zone.b>.05){for(int k=0;k<3;k++){vec2 q=p*(.9+float(k)*.55)+float(k)*7.3;float beat=uTime*.8+hash(floor(q)+3.)*9.;vec2 c=fract(q)-.5-(vec2(hash(floor(q)+floor(beat)),hash(floor(q)+floor(beat)+5.))-.5)*.6;float d=length(c),t=fract(beat);ripple+=normalize(c+1e-4)*sin((d-t*.42)*64.)*smoothstep(.08,.0,abs(d-t*.42))*(1.-t)*1.5*uRain*far;}}
 vec3 N=normalize(vec3(ripple.x*.12,1.,ripple.y*.12));vec3 R=reflect(-V,N);R.y=abs(R.y)+.004;
 vec2 uv=gl_FragCoord.xy/uView+vec2(ripple.x*.018,ripple.y*.05)*(.25+far*1.6)*min(1.,.25+30.*far);
 vec3 mirror=uHasReflection>.5?texture2D(uReflection,clamp(uv,.002,.998)).rgb:finish(skyColour(normalize(R)));
 float F=.03+.90*pow(1.-max(0.,V.y),4.2);
 float reef=noise(p*.045+3.)*.6+noise(p*.13)*.4;vec3 lagoon=mix(vec3(.46,.93,.84),vec3(.13,.72,.80),smoothstep(.05,.55,depth+(reef-.5)*.35));vec3 blue=mix(vec3(.05,.42,.72),vec3(.03,.27,.58),smoothstep(.75,1.,depth));vec3 body=mix(lagoon,blue,smoothstep(.48,.86,depth+(reef-.5)*.22));
 body*=mix(uShade*.55+uBand1*.32,vec3(1.),clamp(uPower*.78,0.,1.));body+=uBand2*.05;body+=web(p*.35,uTime)*.10*uPower*(1.-depth);
 float clear=mix(.40,1.,smoothstep(.03,.62,depth));vec3 col=mix(finish(body),mirror,F);float alpha=mix(clear,1.,F);
 // White water where the sea meets the land and all along the reef.
 float wash=noise(p*.9+vec2(uTime*.3,-uTime*.2))*.6+noise(p*2.7-uTime*.4)*.4,beat=sin(uTime*.7+p.x*.05+p.y*.08)*.10;float foam=smoothstep(.60,.80,shore+beat+(wash-.5)*.7)*smoothstep(.98,.90,shore)+smoothstep(.10,.0,abs(depth-.66-(reef-.5)*.20+beat*.35))*smoothstep(.44,.66,wash)*1.1;foam=clamp(foam,0.,1.)*(1.-smoothstep(300.,1200.,dist)*.6);
 col=mix(col,finish(mix(uCloudLit,uBand0,.25)*(.55+.45*uPower)),foam*.82);alpha=max(alpha,foam*.8);col+=uSunColour*pow(toSun(normalize(R)),240.)*.9*uSky*uPower;
 vec2 g=floor(p*2.2);col+=uSunColour*step(.985,hash(g+floor(uTime*1.5)))*smoothstep(.30,.0,length(fract(p*2.2)-.5))*.35*uPower*far*uSky;
 vec3 ray=-V;float d=dist*uFog;float fog=1.-exp(-d*.0011-d*d*.0000010);fog=1.-(1.-fog)*(1.-.24*uMist*(1.-exp(-dist*.007)));fog=clamp(fog*.9,0.,.97);
 gl_FragColor=vec4(mix(col,finish(haze(vec3(ray.x,.0,ray.z))),fog),mix(alpha,1.,fog));
}`;
const SIGNS=`precision highp float;varying vec2 vU;varying vec3 vP;varying float vN,vE;uniform sampler2D uAtlas;uniform vec3 uEye,uShade,uLight;uniform float uFog,uPower,uLamps;
//SKY//
void main(){vec4 t=texture2D(uAtlas,vU);if(t.a<.35)discard;vec3 toEye=uEye-vP;float dist=length(toEye);
 vec3 c=t.rgb/max(t.a,.01)*(uShade*.92+uBand1*.34+uLight*.50*vN*uPower);c=mix(c,t.rgb*1.12,vE*min(1.,.5+uLamps*.5));
 float d=dist*uFog;float fog=1.-exp(-d*.00170-d*d*.0000021);gl_FragColor=vec4(finish(mix(c,haze(-toEye/dist),fog)),1.);}`;
// What drifts past the eye: 0 rain, 1 petals, 2 motes of light, 3 bubbles.
const AIR_VS=`attribute vec4 aS;attribute vec2 aQ;uniform mat4 uVP;uniform vec3 uEye,uAcross;uniform float uTime,uKind;varying vec2 vQ;varying vec4 vC;
void main(){float k=uKind,s=aS.w;vec3 box=k<.5?vec3(24.,15.,24.):k<1.5?vec3(34.,15.,34.):vec3(30.,11.,30.),v=k<.5?vec3(1.1,-13.,.6):k<1.5?vec3(.95,-.72,.35):k<2.5?vec3(.06,.05,.04):vec3(.05,1.1,.03);
 vec3 p=aS.xyz*box+v*uTime*(.75+.5*s);if(k>.5){p.x+=sin(uTime*(.7+s)+s*40.)*(k>2.5?.18:.7);p.z+=cos(uTime*(.6+s*.8)+s*70.)*(k>2.5?.15:.6);}
 vec3 mid=vec3(uEye.x,uEye.y+(k>1.5?1.6:4.6),uEye.z);p=mod(p-mid+box*.5,box)-box*.5+mid;float d=distance(p,uEye);vec3 up=vec3(0.,1.,0.);float turn=uTime*(1.4+s*2.6)+s*50.,flip=.35+.65*abs(sin(turn*.8));
 vec2 q=aQ;vec3 o;if(k<.5)o=uAcross*q.x*.0065+(up-vec3(.08,0.,.05))*q.y*.34;else{float size=k<1.5?.050+.03*s:k<2.5?.020+.022*s:.022+.05*s*s;vec2 e=k<1.5?vec2(cos(turn)*q.x-sin(turn)*q.y*flip,sin(turn)*q.x+cos(turn)*q.y*flip):q;o=(uAcross*e.x+up*e.y)*size;}
 vQ=aQ;float veil=smoothstep(.5,1.8,d)*(1.-smoothstep(box.x*.36,box.x*.5,d));vec3 c=k<.5?vec3(.80,.90,.92):k<1.5?(s<.5?vec3(.93,.26,.24):s<.8?vec3(.98,.55,.66):vec3(1.,.83,.42)):k<2.5?mix(vec3(1.,.93,.62),vec3(.72,1.,.82),s):vec3(.86,1.,.98);
 vC=vec4(c,veil*(k<.5?.34:k<1.5?.95:k<2.5?.55+.45*sin(uTime*(.8+s*1.6)+s*60.):.75));gl_Position=uVP*vec4(p+o,1.);}`;
const AIR_FS=`precision highp float;varying vec2 vQ;varying vec4 vC;uniform float uKind;uniform vec3 uTint;void main(){float d=length(vQ),a=uKind<.5?1.-abs(vQ.x):uKind<1.5?step(length(vQ*vec2(1.,1.35)),1.)*step(-.55,vQ.y-abs(vQ.x)*.9+.5):uKind<2.5?pow(max(0.,1.-d),1.6):smoothstep(1.,.86,d)*(.16+.84*smoothstep(.55,.95,d))+smoothstep(.22,.05,length(vQ-vec2(-.35,.38)));if(a<.03)discard;a*=vC.a;vec3 c=vC.rgb*mix(uTint,vec3(1.),uKind>1.5?1.:.25);gl_FragColor=vec4(c*a,uKind>1.5?a*.25:a);}`;
const unit=(...v)=>{const l=hypot(...v);return new Float32Array(v.map(k=>k/l));};
export const DAWN_WEST=unit(-1,.70,.18),DAWN_EAST=unit(.96,.62,.10);
// `weave(t)` gives how far each of the seven threads has been drawn (0-1), and how far the bridge has come down to the sea.
export function createDawnLook(waters,weave){
 const sun=new Float32Array(3),A=new Float32Array(4),B=new Float32Array(4);
 return {
  signsHaveBacks:true,mirrorRange:230,clearWater:true,sky:SKY,fragment:FRAGMENT,backdrop:BACKDROP,water:WATER,signs:SIGNS,waters,
  // West for evenings, east for the dawn; at noon the disc stands high over the southern sea.
  sun(m){const e=m.east/(m.west+m.east||1),a=PI*(1-e),k=sqrt(max(0,1-m.sun*m.sun));sun[0]=cos(a)*k;sun[1]=m.sun;sun[2]=sin(a)*k*(m.sun>.3?.9:.12);const l=hypot(...sun);for(let i=0;i<3;i++)sun[i]/=l;return sun;},
  prepare({gl,world,reduced,upload,texture,programOf}){
   const heaps=(()=>{const q=heapStrip();return texture(q.w,q.h,q.data,gl.REPEAT);})(),leaves=(()=>{const t=gl.createTexture(),c=leafSheet();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;})();
   const zones=texture(world.map.w,world.map.h,world.map.zones),air=programOf(AIR_VS,AIR_FS),N=900,flakes=new Float32Array(N*36);
   {let s=8128;const r=()=>{s=Math.imul(s^s>>>15,2246822519)+77|0;s^=s>>>13;return (s>>>8&65535)/65535;};for(let k=0;k<N;k++){const a=[r(),r(),r(),r()];[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].forEach((q,i)=>flakes.set([...a,...q],(k*6+i)*6));}}
   const flakeBuffer=upload(flakes),bind=(unit,t,u)=>{if(!u)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,unit);};
   return {
    dress(q,m,t){const u=q.u,w=weave(t);bind(4,heaps,u.uHeaps);bind(6,zones,u.uZones);bind(7,leaves,u.uLeaves);if(u.uClouding)gl.uniform4f(u.uClouding,m.banks,m.towers,m.cover,m.isle);if(u.uDawn)gl.uniform4f(u.uDawn,m.flower,m.milky,m.deep,m.arc*(1-w[7]));A.set(w.slice(0,4));B.set(w.slice(4,8));if(u.uWeaveA)gl.uniform4fv(u.uWeaveA,A);if(u.uWeaveB)gl.uniform4fv(u.uWeaveB,B);if(u.uWest)gl.uniform1f(u.uWest,m.west);if(u.uEast)gl.uniform1f(u.uEast,m.east);if(u.uWestDir)gl.uniform3fv(u.uWestDir,DAWN_WEST);if(u.uEastDir)gl.uniform3fv(u.uEastDir,DAWN_EAST);if(u.uRain)gl.uniform1f(u.uRain,reduced?0:m.rain);},
    passes({view,mood,time,attributes,stats}){
     if(reduced)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
     gl.useProgram(air.p);const a=air.a,u=air.u;attributes([a.aS,a.aQ]);gl.bindBuffer(gl.ARRAY_BUFFER,flakeBuffer);gl.vertexAttribPointer(a.aS,4,gl.FLOAT,false,24,0);gl.vertexAttribPointer(a.aQ,2,gl.FLOAT,false,24,16);gl.uniformMatrix4fv(u.uVP,false,view.vp);gl.uniform3f(u.uEye,view.x,view.y,view.z);gl.uniform3f(u.uAcross,cos(view.yaw),0,-sin(view.yaw));gl.uniform1f(u.uTime,time);gl.uniform3fv(u.uTint,mood.light);
     [mood.rain,mood.petals*.22,mood.motes*.34,mood.bubbles*.30].forEach((n,k)=>{const count=round(min(1,n)*N);if(count<4)return;gl.uniform1f(u.uKind,k);gl.drawArrays(gl.TRIANGLES,0,count*6);stats.vertices+=count*6;stats.calls++;});
     gl.depthMask(true);gl.disable(gl.BLEND);
    }
   };
  }
 };
}
