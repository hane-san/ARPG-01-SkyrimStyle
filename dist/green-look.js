// How the terrace of green rain looks (D030): a paler, wetter and more seasonal world than the bay, drawn by the bay's
// machinery with its own sky, materials, water, glass and weather. The mountains are the real skyline seen from there.
const {sin,cos,abs,floor,max,min,PI,hypot,sqrt,round}=Math;
// Elevation of the horizon from 51 to 206 degrees left of the game's south, in 360/512 degree steps: the farthest ridge and
// the nearest one, 64 letters for 0-3.8 degrees. Computed from Terrain Tiles (SRTM and others) with the earth's curvature.
const LETTERS='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_',RIDGE_AT=73;
const RIDGE_FAR='1122136899a8775334446778acccefgfdeghhhmmonlmmmkllnosvvwyBCFLOSWZXVVSQQPQONOQSUTTUUWXXZZYWWVXUUSPNMNOONMKHIKJHGFEEzvtrnnorrqqqpqqpruuttttsssspnoppmllnrrqrrrqqppqsqqrqooooqonnnnmlmmkihihhgfcdcaa889a9999987665555566555555545544554444344444333333333332322112223233222211110000010';
const RIDGE_NEAR='1012100000000123211101110000000135549bfghllljikllmnquvvxACEJMRUYWVURQPPPNMNQSTSSUUVWWYYXWWVWTTROMMNNONLIHIJIHFEECxvspmnnqrpqpmmnonmmnpoljjifeedcdefghiikmmmommnlkjihhhgeed999a76777666665566656667666566666655555555565555445444544443344433333333333322211112232332222111000000001';
const SKY=`
uniform vec3 uBand0,uBand1,uBand2,uBand3,uSun,uSunColour,uCloudLit,uCloudShade;uniform float uStars,uSky,uTime,uAurora;uniform vec4 uClouding;uniform sampler2D uClouds,uHeaps,uRidge;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 band(float y){vec3 c=mix(uBand0,uBand1,smoothstep(0.,.16,y));c=mix(c,uBand2,smoothstep(.10,.44,y));return mix(c,uBand3,smoothstep(.36,.98,y));}
float toSun(vec3 r){return max(0.,dot(r,normalize(uSun)));}
vec3 haze(vec3 r){float a=toSun(normalize(vec3(r.x,max(r.y,0.)+.02,r.z)));return uBand0+uSunColour*(pow(a,5.)*.09+pow(a,30.)*.06)*uSky;}
// The colour of an old print: a soft shoulder, a little green in the shadows, a little cream in the light.
vec3 finish(vec3 c){c=max(c,0.);float l=dot(c,vec3(.30,.59,.11));c=mix(vec3(l),c,1.08);c=c*(1.+.10*c)/(1.+.26*c);c=mix(c,c*vec3(1.02,1.,.955),smoothstep(.45,1.,l));return c*.955+vec3(.022,.031,.030)*(1.-c)+(hash(gl_FragCoord.xy*.013+fract(uTime*7.))-.5)*.013;}
vec3 skyColour(vec3 r){
 float y=max(r.y,0.),a=toSun(r),flat_=max(.001,length(r.xz));vec3 c=band(y)+uSunColour*(pow(a,5.)*.10+pow(a,36.)*.10+pow(a,300.)*.16)*uSky;
 vec2 q=vec2(atan(r.x,-r.z)*105.*sqrt(max(.05,1.-r.y*r.y)),r.y*135.),cell=floor(q);float h=hash(cell);vec2 o=fract(q)-.5-(vec2(hash(cell+7.),hash(cell+13.))-.5)*.6;
 c+=mix(vec3(1.,.88,.76),vec3(.80,.90,1.),hash(cell+3.))*step(.965,h)*smoothstep(.15+.18*(h-.965)*28.,.0,length(o))*smoothstep(.05,.3,y)*uStars*(.65+.35*sin(uTime*(.6+h*3.)+h*90.))*1.2;
 // Winter hangs thin curtains of light over the last blocks.
 if(uAurora>.01){float along=atan(r.x,-r.z),fold=sin(along*5.+sin(along*3.+uTime*.05)*1.3)*.07,k=y-.30-fold;float veil=smoothstep(-.01,.03,k)*exp(-max(k,0.)*5.5)*(.6+.4*sin(along*46.+uTime*.22+sin(along*13.)*3.))*(.55+.45*sin(along*2.+uTime*.06+1.));c+=mix(vec3(.35,.95,.72),vec3(.72,.45,.95),smoothstep(.0,.34,k))*max(0.,veil)*uAurora*.34;}
 // A white sun with a wide faint ring round it, as before rain.
 float edge=smoothstep(.99896,.99906,a);c=mix(c,uSunColour*1.06+.08,edge*clamp(uSky*1.3,0.,1.));
 c+=uSunColour*smoothstep(.018,.0,abs(acos(min(1.,a))-.40))*.055*uSky;
 // The real skyline to the west: Oyama straight ahead, the Tanzawa ridge beside it, half dissolved in haze.
 float u=atan(r.x,-r.z)/6.2831853+.5,rise=r.y/flat_;vec4 g=texture2D(uRidge,vec2(u,.5));
 float top=g.r*.1165,near=g.g*.1165;if(rise<.13&&rise>-.02){float far=smoothstep(.0011,-.0011,rise-top)*step(.004,top),close=smoothstep(.0011,-.0011,rise-near)*step(.004,near);
  vec3 blue=mix(uBand0,uCloudShade*.82+uBand3*.14,.46),deep=mix(uBand0,uCloudShade*.62+uBand3*.22,.66);float low=smoothstep(-.004,.060,rise);
  c=mix(c,mix(uBand0,blue,.35+.65*low),far*.92);float fold=.5+.5*sin(u*900.+sin(u*310.)*3.+rise*240.);c=mix(c,mix(uBand0,deep*(.94+.10*fold),.22+.78*low),close*.94);}
 // Clouds: long banks, summer towers, mackerel scales, and a grey lid for the rain.
 float v=pow(min(y,1.),.62),drift=uTime*.00022;vec4 t=texture2D(uClouds,vec2(u+drift,v)),w=texture2D(uHeaps,vec2(u+drift*.6,v));
 float up=smoothstep(-.005,.03,r.y);vec3 warm=uSunColour*(pow(a,5.)*.30+pow(a,28.)*.36)*uSky;
 float scales=smoothstep(.40,.86,w.b)*uClouding.z*smoothstep(.10,.32,y);c=mix(c,mix(uCloudLit,band(y),.18)+warm*.7,scales*.74);
 float bank=smoothstep(.36,.62,t.r)*up*uClouding.x;vec3 lit=mix(uCloudShade,uCloudLit,clamp(t.g*1.5-.32,0.,1.))+warm*(1.-t.r);c=mix(c,mix(lit,band(y),.22),bank*.9);
 float heap=smoothstep(.40,.50,w.r)*up*uClouding.y;vec3 white=mix(mix(uCloudShade,uBand1,.35),uCloudLit*1.04,smoothstep(.12,.82,w.g))+warm*.5*(1.-w.r);c=mix(c,mix(white,uBand0,.55*smoothstep(.22,.0,y)),heap);
 if(uClouding.w>.01){vec3 lid=mix(uBand1,uBand2,.5)*(.90+.26*t.g)*mix(1.,.9,t.r)+uSunColour*.05*pow(a,3.);c=mix(c,mix(uBand0,lid,smoothstep(.0,.28,y)),uClouding.w*.88);}
 return c;
}`;
const NOISE=`uniform sampler2D uNoise;float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uNoise,(i+f+.5)/256.).r;}`;
const FRAGMENT=`#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
precision highp float;
varying vec3 vP,vN;varying vec4 vC;varying vec4 vM;
uniform vec3 uEye,uLight,uShade,uWestDir,uEastDir;uniform float uPower,uLamps,uFog,uMist,uMirror,uWest,uEast,uRain,uDamp;uniform sampler2D uLeaves;uniform sampler2D uMap,uSeasons;uniform vec4 uMapBox;
//SKY//
${NOISE}
float line(float x,float w,float fw){float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w,w+fw,d);}
//ONLY//
void main(){
#ifdef MIRRORED
 if(uMirror<0.&&vP.y<0.)discard;
#endif
 vec3 toEye=uEye-vec3(vP.x,vP.y*uMirror,vP.z);float dist=length(toEye);vec3 V=toEye/dist;
#ifdef SPRAY
 // The holes between the leaves are found first, before anything is worked out for them.
 vec4 spray=vec4(1.);if(SPRAY){spray=texture2D(uLeaves,vec2(vM.y,vM.z)/256.);if(spray.a<mix(.46,.20,smoothstep(14.,90.,dist)))discard;}
#endif
 vec3 N=normalize(vN);if(dot(N,V*vec3(1.,uMirror,1.))<0.)N=-N;
 vec3 col=vC.rgb;KIND float seed=floor(vM.w+.5),glow=WALL?0.:vC.a,gloss=0.,wet=0.,near=1.-smoothstep(40.,150.,dist),close=1.-smoothstep(5.,26.,dist),mid=1.-smoothstep(18.,75.,dist),glassy=0.;
 vec2 spot=(vP.xz+N.xz*1.7-uMapBox.xy)*uMapBox.zw;vec4 map=texture2D(uMap,spot),season=texture2D(uSeasons,(vP.xz-uMapBox.xy)*uMapBox.zw);
 vec3 G=normalize(vN),aN=abs(G);vec2 wall=WALL?vec2(dot(vP.xz,normalize(vec2(G.z,-G.x)+1e-5)),vP.y):vec2(aN.x>aN.z?vP.z:vP.x,vP.y);if(aN.y>.72)wall=vP.xz;
#ifdef GL_OES_standard_derivatives
 float px=clamp(fwidth(wall.x)+fwidth(wall.y),.001,1.);
#else
 float px=clamp(dist*.004,.001,1.);
#endif
 float grime=noise(wall*vec2(.55,.16))*.6+noise(wall*vec2(2.1,.5)+7.)*.4;
 if(kind<.5){ // painted concrete, wood and iron: a = rust, b = moss
  float rust=vM.y/255.,moss=vM.z/255.;col*=.87+.24*grime;if(near>.02){vec2 w=wall+wall.yx*vec2(.31,-.27);col*=1.+((noise(w*8.3)-.5)*.13+(noise(w.yx*27.)-.5)*.12)*near;}
  if(rust>0.){float r=smoothstep(.72-rust*.62,.86-rust*.5,noise(wall*vec2(.8,.3)+seed)*.65+noise(wall*3.1)*.35);col=mix(col,vec3(.52,.30,.19)*(.75+.55*noise(wall*5.)),r*min(1.,rust*2.2)*near*.85+r*rust*(1.-near)*.6);}
  if(moss>0.){float m=smoothstep(.62-moss*.5,.8-moss*.4,noise(vP.xz*.5+vP.y*.35+3.)*.6+noise(wall*1.7)*.4);col=mix(col,vec3(.38,.50,.29)*(.75+.5*noise(wall*6.)),m*min(1.,moss*2.)*(.45+.55*max(N.y,0.)));}wet=season.g*.18*max(N.y,0.);
 }else if(WALL){ // walls with windows: a = 0 balcony side, 1 stair side, 2 school, 3 clapboard; b = storey, c = seed; the glow carries where the foot of the wall is
  float foot=floor(vC.a*255.+.5)*.1,up=vP.y-foot;
  bool flats=vM.z>195.;float side=floor((vM.z-200.)/15.+.5),style=flats?min(side,1.):vM.y,storey=flats?2.64:vM.z/20.,bay=style<1.5?3.1:style<2.5?2.5:3.4;if(flats)up-=.8;vec2 g=vec2(flats?vM.y/8.:wall.x/bay+seed*.37,up/storey),id=floor(g),f=fract(g);
#ifdef GL_OES_standard_derivatives
  vec2 fw=clamp(fwidth(g),.002,.5);
#else
  vec2 fw=vec2(clamp(dist*.0016,.01,.5));
#endif
  vec4 r=style<.5?vec4(.07,.93,.03,.80):style<1.5?(fract(id.x*.5)<.25?vec4(.22,.66,.42,.78):vec4(.36,.58,.50,.76)):style<2.5?vec4(.04,.96,.27,.90):vec4(.34,.66,.34,.72);
  // The numbered blocks, from the photographs (D044): a runs along the wall in eighths of a bay, four bays to a staircase, and b
  // says which side it is: 0 the long balconies, 1 the stairs, 2 the stairs with a small balcony to each home, 3 a gable.
  if(flats){float q=g.x;if(side<.5)r=mod(id.x,2.)<.5?vec4(.17,.84,.02,.76):vec4(.10,.72,.02,.76);
   else if(side<2.5){float z=mod(q,4.),m=min(z,4.-z),c=step(.67,m);f.x=m;id.x=floor(q/4.)*4.+(z>2.?3.-c:c);r=side<1.5?(c<.5?vec4(.10,.56,.02,.75):vec4(.78,1.24,.02,.75)):(c<.5?vec4(.15,.62,.02,.75):vec4(.95,1.35,.32,.76));}
   else{float c=step(1.31,q);f.x=q;id.x=c+50.;r=vec4(.98+.44*c,1.20+.44*c,.40,.73);}}
  float h=hash(id+seed*1.7),h2=hash(id*1.7+seed+11.);
  vec2 aa=fw*1.1;float win=smoothstep(r.x-aa.x,r.x+aa.x,f.x)*(1.-smoothstep(r.y-aa.x,r.y+aa.x,f.x))*smoothstep(r.z-aa.y,r.z+aa.y,f.y)*(1.-smoothstep(r.w-aa.y,r.w+aa.y,f.y));float soft=smoothstep(.22,.5,max(fw.x,fw.y));win=mix(win,(r.y-r.x)*(r.w-r.z)*(side>2.5&&flats?.3:1.),soft);if(abs(N.y)>.6||flats&&up<0.)win=0.;
  float old=1.;if(win<1.){ // what a window covers, and below what a wall covers, is not worked out at all
  col*=.86+.24*grime;if(near>0.)col*=1.+((noise(wall*7.1)-.5)*(style<1.5?.09:.12))*near;if(flats){
   // The paint has come off in maps, and what is under it is darker and has drunk a great deal of rain.
   float peel=noise(wall*vec2(.62,.21)+seed*2.3)*.50+noise(wall*vec2(2.3,1.1)+seed)*.30+(mid>0.?noise(wall*7.3):.5)*.20,bare=smoothstep(.575,.625,peel);col=mix(col*vec3(.93,.925,.89),vec3(.66,.64,.59)*(.80+.34*grime),bare*.58);col*=1.-.12*smoothstep(.022,.0,abs(peel-.588))*mid;float torn=mid>0.?smoothstep(.50,.60,noise(wall*.11+seed*5.)):0.;if(torn>0.){float vein=abs(noise(wall*.42+seed*3.)+.35*noise(wall*1.9)-.68),crack=(1.-smoothstep(.004,.012+fw.x*.05,vein))*torn*smoothstep(.40,.56,noise(wall*vec2(1.1,.7)+seed*2.))*mid;col=mix(col,vec3(.36,.41,.34),crack*.32*(1.-win));}float rust=smoothstep(.62,.80,noise(vec2(wall.x*2.3+seed,3.)))*smoothstep(.2,.9,f.y)*(1.-win);col=mix(col,col*vec3(.86,.70,.55),rust*.30);col*=1.-(side<2.5?.26:0.)*smoothstep(.70,1.,f.y)*step(0.,up);col=mix(vec3(.70,.74,.78)*(.9+.2*grime),col,smoothstep(-.32,-.28,up));}float streak=noise(vec2(wall.x*1.4,vP.y*.07+seed));col*=1.-.17*old*smoothstep(.5,.85,streak);
  // Rain has drawn long green tongues down from the roof edge and up from the ground.
  float tongue=noise(vec2(wall.x*.55,seed+vP.y*.02));col=mix(col,vec3(.42,.53,.38)*(.8+.4*noise(wall*2.3)),smoothstep(.50,.80,tongue+.30*smoothstep(3.,0.,up)+.16*smoothstep(10.,14.,up)+(noise(wall*1.9)-.5)*.3)*.62*old);
  if(style>2.5)col*=1.-.20*line(vP.y/.24,.06,px*4.)*mid;else col*=1.-.16*line(g.y,.014,fw.y)*(1.-soft);}
  if(win>0.){vec3 R=reflect(-V*vec3(1.,uMirror,1.),N);R.xz+=(vec2(h,h2)-.5)*.05;vec2 k=(f-r.xz)/(r.yw-r.xz);vec3 pane=mix(vec3(.11,.15,.16),band(max(R.y,.03))*.92,.40+.35*pow(1.-max(0.,dot(N,V)),2.));
  float cloth=step(.52,h2);vec3 hue=mix(vec3(.88,.80,.66),fract(h2*7.)<.33?vec3(.72,.80,.76):fract(h2*7.)<.66?vec3(.86,.64,.58):vec3(.90,.86,.76),step(.3,fract(h2*13.)));pane=mix(pane,hue*(.80-.12*sin(k.x*44.)*near),cloth*smoothstep(.02,.05,abs(k.x-.5)-.5+.26+.22*fract(h*5.))*.82);
  // Some rooms have become terrariums: leaves press against the glass, lit from within.
  float jungle=step(flats?.73:.70,h),leafy=noise(vec2(wall.x*2.7,vP.y*2.1)+h*40.)*.6+noise(vec2(wall.x*7.,vP.y*5.)+h*9.)*.4;float grow=jungle*step(.35,fract(h*17.));
  vec3 inside=mix(vec3(.10,.19,.13),mix(vec3(.38,.60,.34),vec3(.62,.72,.36),noise(wall*3.+seed)),smoothstep(.38,.62,leafy));pane=mix(pane,inside*(.8+.6*k.y),jungle*.86);
  float on=step(1.-(flats?.11+.17*uLamps:.07+.17*uLamps),h2)*(1.-jungle);col=mix(col,pane,win);
  float lampy=max(on*(.5+.5*uLamps),grow*(.18+.55*uLamps)*smoothstep(.30,.62,leafy));vec3 bulb=grow>.5?mix(vec3(.72,.95,.62),vec3(1.,.74,.82),step(.6,fract(h*29.)))*(.5+.6*leafy):mix(vec3(1.,.80,.50),vec3(.80,.94,.84),step(.80,h))*(.82+.26*k.y);if(near>.02)bulb*=1.-near*.35*max(line(k.x,.022,fw.x*1.6),line(k.x+.5,.018,fw.x*1.6));col=mix(col,bulb,win*lampy);glow=max(glow,win*lampy);
  if(near>.02){float sash=max(line(k.x,.02,fw.x*1.7),line(k.x+.5,.016,fw.x*1.7));if(style>1.5)sash=max(sash,line(k.y+.36,.018,fw.y*2.));col=mix(col,vec3(.80,.82,.79)*(.7+.3*grime),sash*win*near*.8*(1.-lampy*.6));}glassy=win*(1.-lampy)*.22;}
 }else if(GROUND){ // ground: b = floor kind; the map says what is paved, the seasons what has fallen
  // Lookups that would come to nothing are left out: rust and moss where there is none, grain too far off to see, the lawn under a
 // road and the road under a lawn (D042). None of it changes a colour by more than rounding.
  float floorKind=floor(vM.z+.5);vec2 g1=mat2(.8,.6,-.6,.8)*vP.xz,g2=mat2(.28,.96,-.96,.28)*vP.xz;float fine=.5,grain=.5;if(mid>0.)fine=noise(g1*5.3)*.5+noise(g2*11.7)*.32+noise(g1.yx*23.)*.18;if(close>0.)grain=noise(g2*37.)*.55+noise(g1*71.)*.45;
  float tuftAt=0.;float paved=smoothstep(.42,.58,map.a+(noise(vP.xz*.62)-.5)*.42+(noise(vP.xz*2.7)-.5)*.2+(fine-.5)*.14*mid);
  vec3 wild=col,road=col;if(paved<1.||(floorKind>1.5&&floorKind<2.5)){wild=col*(.80+.36*noise(vP.xz*.23))*(.88+.24*noise(vP.xz*3.7))*(1.+(fine-.5)*.42*mid+(grain-.5)*.42*close);wild=mix(wild,vec3(.74,.70,.44)*(.86+.3*fine),smoothstep(.6,.86,noise(vP.xz*.11+5.))*.4);wild=mix(wild,vec3(.52,.44,.35)*(.82+.4*grain),smoothstep(.64,.76,noise(vP.xz*.47+21.)*.7+fine*.3)*.45*mid);}
  if(paved>0.||floorKind>1.5){road=mix(vec3(.47,.48,.50),vec3(.58,.57,.56),noise(vP.xz*.35))*(.92+.13*noise(vP.xz*4.))*(1.+(fine-.5)*.16*mid+(grain-.5)*.32*close);
  float patches=dist<90.&&(floorKind<1.5||floorKind>7.5)?noise(vP.xz*.31+50.):0.;if(patches>.30){vec2 bent=vP.xz+vec2(noise(vP.xz*2.3)-.5,noise(vP.xz*2.3+17.)-.5)*.42;float vein=abs(noise(bent*vec2(.21,.13)+2.)-.5),crack=smoothstep(.016+px*.08,.003,vein)*smoothstep(.30,.50,patches);road=mix(road,mix(vec3(.30,.33,.26),vec3(.42,.56,.29),smoothstep(.3,.6,fine)),crack*.9*(1.-smoothstep(25.,90.,dist)));tuftAt=max(crack,smoothstep(.62,.80,patches*.7+fine*.3));}
  // Interlocking bricks laid like waves, three faded colours. Concrete and asphalt were poured over them later; where that has
  // broken up they have come back, with moss between them.
  float waves=floorKind>.5&&floorKind<1.5?1.:floorKind<.5||floorKind>8.5&&floorKind<9.5?smoothstep(.500,.512,noise(vP.xz*.083+71.)*.66+noise(vP.xz*.43+13.)*.24+fine*.10):0.;
  if(waves<1.&&floorKind>8.5&&floorKind<9.5){ // plain concrete paths, cast in lengths, patched here and there
   vec2 t=vP.xz/vec2(2.5,2.5);float s=max(line(t.x,.0022,px*.4),line(t.y,.0022,px*.4))*(1.-smoothstep(.05,.3,px));road=mix(vec3(.70,.69,.65),vec3(.62,.61,.58),noise(vP.xz*.4))*(.965+.06*hash(floor(t)))*(1.-.24*s)*(1.+(fine-.5)*.14*mid+(grain-.5)*.24*close);road=mix(road,vec3(.45,.52,.36)*(.7+.6*fine),max(s*.62*mid,smoothstep(.58,.74,noise(vP.xz*.6+90.)*.6+fine*.4)*.8*mid));
  }
  if(waves>0.){vec3 over=road*(1.-.30*(1.-abs(waves*2.-1.)));
   vec2 t=vP.xz/vec2(.46,.23);t.x+=.5*mod(floor(t.y),2.)+.16*sin(vP.z*13.6);vec2 c=floor(t);float s=max(line(t.x,.05,px*3.),line(t.y,.08,px*5.))*(1.-smoothstep(.02,.16,px));float a=hash(c);road=mix(a<.42?vec3(.78,.62,.53):a<.72?vec3(.82,.76,.66):vec3(.66,.62,.60),vec3(.74,.66,.59),smoothstep(.03,.14,px));road*=(.86+.22*noise(vP.xz*.9))*(1.+(grain-.5)*.2*close);road=mix(road,vec3(.40,.47,.30)*(.7+.6*fine),max(s*.8,smoothstep(.66,.8,noise(vP.xz*.6+90.)*.6+fine*.4)*.75*mid));road=mix(over,road,waves);tuftAt*=1.-waves;}
  if(floorKind>1.5&&floorKind<2.5){ // the bare earth of schoolyards and playgrounds, combed by feet
   road=mix(vec3(.80,.70,.56),vec3(.70,.59,.46),noise(vP.xz*.27))*(.93+.12*noise(vP.xz*5.))*(1.+(fine-.5)*.12*mid+(grain-.5)*.24*close);wild=mix(road,wild,smoothstep(.56,.72,noise(vP.xz*.21+33.)*.62+fine*.3)*.8);paved=smoothstep(.25,.55,map.a+fine*.2);}
  else if(floorKind>2.5&&floorKind<3.5){ // the other lawn: clipped in stripes, impossibly even
   float s=smoothstep(-.12,.12,sin((vP.x+vP.z)*.52));road=mix(vec3(.34,.50,.31),vec3(.47,.60,.37),s)*(.92+.16*noise(vP.xz*.6))*(1.+(grain-.5)*.34*close+(fine-.5)*.12*mid);wild=road;paved=0.;}
  else if(floorKind>3.5&&floorKind<4.5){ // school boards, worn along the middle
   float t=vP.z/.30;road=vec3(.76,.58,.41)*(.84+.3*hash(vec2(floor(t),floor(vP.x/2.4+hash(vec2(floor(t),1.))*3.))))*(1.-.30*line(t,.04,px*3.3))*(1.+(noise(vP.xz*vec2(3.,26.))-.5)*.24*mid);paved=1.;gloss=.35;glassy=.10;}
  else if(floorKind>4.5&&floorKind<5.5){road=mix(vec3(.88,.79,.64),vec3(.80,.69,.54),noise(vP.xz*.9))*(1.+(grain-.5)*.22*close)*(1.+.07*sin(vP.x*9.+vP.z*4.+noise(vP.xz)*7.)*mid);wild=road;}
  else if(floorKind>5.5&&floorKind<6.5){ // gymnasium floor with every game's lines at once
   float t=vP.x/.09;road=vec3(.76,.55,.34)*(.90+.16*hash(vec2(floor(vP.x/.72),floor(vP.z/2.2+hash(vec2(floor(vP.x/.72),2.))*2.))))*(1.-.10*line(t,.1,px*11.));paved=1.;glassy=.24;gloss=.5;}
  else if(floorKind>6.5&&floorKind<7.5){road=mix(vec3(.42,.60,.50),vec3(.36,.53,.47),noise(vP.xz*.5))*(.93+.12*fine);paved=1.;}
  else if(floorKind>7.5&&(floorKind<8.5||floorKind>9.5)){vec2 t=vP.xz/(floorKind>9.5?.17:.6); // tiles; 10 are the small white ones at the foot of the stairs
   float s=max(line(t.x,.03,px*1.7),line(t.y,.03,px*1.7))*(1.-smoothstep(.1,.5,px));road=mix(vec3(.84,.86,.82),vec3(.74,.80,.78),hash(floor(t)))*(1.-.3*s)*(.88+.18*noise(vP.xz*1.7));paved=1.;}
  else if(floorKind<.5)road*=1.-.14*smoothstep(.56,.72,noise(vP.xz*.17+31.));}
  col=mix(wild,road,paved);
  if(dist<120.&&floorKind<9.5&&(floorKind<.5||floorKind>8.5)){road=mix(road,vec3(.43,.54,.31)*(.68+.62*fine),tuftAt*.62*mid);col=mix(wild,road,paved);}
  if(close>0.&&season.r<.5){vec2 t=vP.xz*2.3,c=floor(t);float b=hash(c+41.),l=length(fract(t)-.5-(vec2(hash(c+2.),hash(c+6.))-.5)*.7);float green=mix(smoothstep(.45,.60,fine),tuftAt,paved);col=mix(col,b<.5?vec3(.96,.95,.88):b<.75?vec3(.95,.82,.42):vec3(.78,.70,.92),step(.80,hash(c+77.))*smoothstep(.085,.055,l)*green*close);}
  // What the season has dropped: blossom, gold, or puddles.
  if(season.b+season.a>0.){vec2 t=mat2(.86,.51,-.51,.86)*vP.xz*4.3;vec2 c=floor(t);float e=hash(c+17.),turn=e*6.28;vec2 o=fract(t)-.5-(vec2(hash(c),hash(c+31.))-.5)*.62;o=vec2(cos(turn)*o.x+sin(turn)*o.y,cos(turn)*o.y-sin(turn)*o.x)/(.55+.75*fract(e*7.3));o.x+=o.y*o.y*1.2;float fleck=smoothstep(.25,.19,length(o*vec2(1.9,1.)))*mid,drifts=smoothstep(.42,.70,noise(vP.xz*.33+11.)*.7+fine*.3+(1.-paved)*.08);
   float pinks=season.b*(.25+.75*drifts),golds=season.a*(.2+.8*drifts);col=mix(col,mix(vec3(.97,.80,.84),vec3(.93,.66,.74),hash(c+5.)),min(1.,pinks*(fleck*.95+.34*drifts)));float a=hash(c+9.);col=mix(col,a<.45?vec3(.93,.72,.28):a<.75?vec3(.86,.50,.24):vec3(.74,.30,.24),min(1.,golds*fleck*.95));col=mix(col,vec3(.80,.58,.32)*(.8+.4*fine),golds*.26*drifts*(1.-.5*fleck));}
  if(season.g<.3&&season.r<.5&&paved>.5&&mid>.02&&(floorKind<1.5||floorKind>8.5)&&floorKind<9.5){float low=noise(vP.xz*.17+63.)*.66;if(low>.30){float puddle=smoothstep(.640,.668,low+noise(vP.xz*.71+5.)*.34)*step(.9,N.y)*mid;wet=max(wet,puddle*.92);col*=1.-.30*puddle;}}
  if(season.g>0.){float pool=smoothstep(.50,.60,noise(vP.xz*.21+9.)*.6+noise(vP.xz*.83)*.28+.10*paved)*step(.7,N.y)*season.g;wet=max(wet,max(pool,season.g*.30));col*=1.-.30*season.g*(.5+.5*pool);}
 }else if(kind<3.5){ // leaves: thin enough for the light to come through
#ifdef SPRAY
  if(SPRAY){col*=mix(vec3(.48,.50,.56),vec3(1.16,1.13,1.02),spray.r/max(spray.a,.2));}
#endif
  col*=.86+.28*noise(vP.xz*1.7+vP.y*1.3);
  if(seed>249.5&&seed<252.5){ // the heart of a crown is painted with leaves too, lighter ones over darker; a clipped hedge (252) with small ones
   float k=.60;for(int n=0;n<2;n++){vec2 q=mat2(.8,.6,-.6,.8)*wall*(2.3+1.1*float(n))*(seed>251.?3.1:1.)+float(n)*5.3,c=floor(q);float e=hash(c+3.),a=e*6.28;vec2 o=fract(q)-.5-(vec2(hash(c+11.),hash(c+23.))-.5)*.4;o=vec2(cos(a)*o.x+sin(a)*o.y,cos(a)*o.y-sin(a)*o.x);k=max(k,(.70+.42*hash(c+7.))*smoothstep(.46,.38,length(o*vec2(1.45,1.))));}col*=mix(.84,k,1.-smoothstep(35.,110.,dist));}
 }else if(kind<4.5){float p=vM.y/255.;glow=max(glow,1.)*(1.-p*(.5+.5*sin(uTime*(5.+seed*.05)+seed))*step(.6,noise(vec2(uTime*1.7+seed,seed))));
 }else if(kind<5.5){ // enamel and polished steel
  vec3 R=reflect(-V*vec3(1.,uMirror,1.),N);vec3 env=R.y>0.?skyColour(normalize(R)):band(.02)*.55+uShade*.2;float metal=vM.y/255.;col=mix(col*(.72+.34*grime),mix(env,env*col*1.35,metal),.24+.46*metal+.24*pow(1.-max(0.,dot(N,V)),3.));gloss=.6;
 }else if(kind<6.5){ // terrazzo: ground stone in coloured cement, the smooth skin of old slides
  vec2 t=wall*vec2(9.,9.);vec2 c=floor(t);float h=hash(c+seed),d=length(fract(t)-.5-(vec2(hash(c+3.),hash(c+8.))-.5)*.5);float chip=smoothstep(.30+.16*h,.20+.14*h,d)*(1.-smoothstep(8.,34.,dist));col*=.90+.18*grime;col=mix(col,h<.35?vec3(.94,.91,.84):h<.6?vec3(.52,.50,.48):h<.8?col*1.22:vec3(.80,.60,.50),chip*.62);float m=smoothstep(.60,.80,noise(vP.xz*.7+vP.y*.5)*.6+noise(wall*2.1)*.4);col=mix(col,vec3(.40,.50,.32),m*.34);gloss=.22;
 }else if(kind<8.5){ // the cut edge of the terrace: black soil, red loam, a seam of pumice, river gravel, old sea mud
  float y=-vC.r*40.+noise(vec2(vP.x+vP.z,vP.x-vP.z)*.09)*1.6+noise(vec2(vP.x+vP.z,vP.x-vP.z)*.5)*.35;col=mix(vec3(.31,.25,.23),vec3(.68,.44,.30),smoothstep(-.4,-1.2,y));col=mix(col,vec3(.93,.76,.47),smoothstep(-5.0,-5.3,y)*smoothstep(-6.2,-5.9,y));col=mix(col,vec3(.60,.39,.29),smoothstep(-6.3,-6.8,y));col=mix(col,vec3(.90,.84,.72),smoothstep(-9.0,-9.2,y)*smoothstep(-9.9,-9.7,y));
  float gravel=smoothstep(-11.6,-12.4,y)*smoothstep(-19.5,-18.6,y);vec2 t=vec2(vP.x+vP.z,vP.y)*1.5;vec2 c=floor(t);float d=length((fract(t)-.5)*vec2(.9,1.3));vec3 stone=mix(vec3(.60,.60,.58),vec3(.76,.68,.60),hash(c))*smoothstep(.62,.25,d);col=mix(col,mix(vec3(.50,.43,.36),stone,.85),gravel);col=mix(col,vec3(.47,.55,.57),smoothstep(-19.,-20.5,y));col*=.80+.30*noise(vec2(vP.x+vP.z,vP.y*3.)*.6)+.10*noise(vec2(vP.x-vP.z,vP.y*7.)*1.4);
 }
 // Snow keeps to whatever faces the sky.
 float snow=0.;if(season.r>0.){snow=season.r*smoothstep(.30,.62,N.y+(noise(vP.xz*1.3+vP.y)-.5)*.35);if(GROUND)snow*=1.-.42*smoothstep(.45,.6,map.a)*smoothstep(.40,.62,noise(vP.xz*.5+3.));if(kind>3.5&&kind<4.5)snow=0.;snow*=1.-smoothstep(.04,.07,glow); // nor does it stay on anything warm
 col=mix(col,vec3(.90,.93,.985)*(.95+.08*noise(vP.xz*2.1)),snow*.94);}
 // Two suns are baked, a western and an eastern one; every part of the estate has its own share of them.
 float sw=smoothstep(-1.4,1.6,vP.y-(map.r*60.-20.)),se=smoothstep(-1.4,1.6,vP.y-(map.b*60.-20.));vec3 L=normalize(vN);
 float west=max(0.,dot(N,uWestDir)),east=max(0.,dot(N,uEastDir));if(LEAF){west=.40+.42*abs(dot(L,uWestDir))+.30*pow(max(0.,dot(-V,uWestDir)),3.);east=.40+.42*abs(dot(L,uEastDir))+.30*pow(max(0.,dot(-V,uEastDir)),3.);}
 float open=mix(map.g,1.,smoothstep(0.,14.,vP.y-6.5)),sunny=west*sw*uWest+east*se*uEast,lit=sw*uWest+se*uEast;
 vec3 ambient=mix(uShade*.66+uBand0*.13,uShade*.70+uBand2*.40+uBand1*.18,N.y*.5+.5)*mix(.60,1.,open);ambient+=uLight*.12*max(0.,-N.y);
 vec3 shine=col*(ambient+uLight*sunny*1.22*uPower);
 if(wet>0.){vec2 rip=vec2(sin(vP.x*3.+uTime),cos(vP.z*3.1+uTime*.8))*.006;
  if(uRain>.02&&mid>.02){for(int k=0;k<2;k++){vec2 p=vP.xz*(1.5+float(k)*.7)+float(k)*7.3;float beat=uTime*.9+hash(floor(p)+3.)*9.;vec2 c=fract(p)-.5-(vec2(hash(floor(p)+floor(beat)),hash(floor(p)+floor(beat)+5.))-.5)*.6;float d=length(c),a=fract(beat);rip+=normalize(c+1e-4)*sin((d-a*.42)*70.)*smoothstep(.07,.0,abs(d-a*.42))*(1.-a)*.16*uRain*mid;}}
  vec3 R=reflect(-V,normalize(vec3(rip.x,1.,rip.y)));float F=.26+.74*pow(1.-max(0.,V.y),3.);shine=mix(shine,skyColour(normalize(vec3(R.x,abs(R.y)+.01,R.z)))*mix(.82,1.,open),wet*F);}
 if(glassy>0.){vec3 R=reflect(-V,N);float F=pow(1.-max(0.,dot(N,V)),2.5);shine=mix(shine,R.y>0.?skyColour(normalize(R)):uBand0*.6,glassy*(.35+F)*mix(.35,1.,open));}
 if(gloss>0.)shine+=uSunColour*pow(max(0.,dot(reflect(-V,N),normalize(uSun+vec3(0.,.06,0.)))),40.)*gloss*lit*uPower*.7;
 if(snow>.1&&close>.02){vec2 t=vP.xz*17.,c=floor(t);float a=hash(c*1.37+c.yx*.71);shine+=vec3(.8,.9,1.)*step(.972,a)*smoothstep(.30,.06,length(fract(t)-.5))*(.35+.65*sin(uTime*(1.+a)+c.x*2.3+c.y))*snow*close*.8;}
 shine=mix(shine,col*1.18,min(1.,glow));
 vec3 ray=-V;float d=dist*uFog;float fog=1.-exp(-d*.00170-d*d*.0000021);float low=exp(-max(vP.y-5.,0.)*.15)*uMist*(1.-exp(-dist*.0085));fog=1.-(1.-fog)*(1.-.48*min(1.,low));fog*=1.-glow*.45;
 if(vP.y<-1.)fog=max(fog,smoothstep(-6.,-24.,vP.y)*.96);
 vec3 air=mix(haze(ray),uBand1,smoothstep(.0,.22,ray.y)*.6);if(vP.y<-1.)air=mix(air,uCloudLit*.96,.5);
 gl_FragColor=vec4(finish(mix(shine,air,clamp(fog,0.,.985))),1.);
}`;
const BACKDROP=`precision highp float;varying vec2 v;uniform vec4 uCam,uLens;uniform vec2 uAnchor;uniform float uMirror;uniform vec3 uEye;
//SKY//
${NOISE}
float puffs(vec2 p){return noise(p)*.46+noise(p*2.3+7.)*.27+noise(p*5.1+3.)*.17+noise(p*11.7)*.10;}
void main(){vec2 q=(v-uAnchor*(1.-uLens.w))/uLens.w;vec3 k=normalize(vec3(q.x*uLens.x*uLens.y,(q.y-uLens.z)*uLens.y,-1.));
 float c=uCam.x,s=uCam.y;vec3 r=normalize(vec3(c*k.x+s*k.z,k.y*uMirror,-s*k.x+c*k.z));vec3 col;
 if(r.y>=0.)col=skyColour(r);
 else{ // Below the terrace: a sea of cloud, lit from the side, running out into the haze.
  float t=(max(uEye.y,1.)+26.)/max(.0025,-r.y);vec2 p=(uEye.xz+r.xz*t)*.0085+uTime*.004;float h=puffs(p),g=puffs(p-normalize(uSun.xz+1e-4)*.22);float deep=smoothstep(.34,.60,h);
  vec3 lit=mix(uCloudShade,uCloudLit,clamp(.52+(h-g)*3.4+(h-.5)*1.1,0.,1.));lit=mix(mix(uCloudShade,uBand2,.45),lit,.45+.55*deep)+uSunColour*pow(toSun(r),6.)*.12*uSky;
  col=mix(lit,haze(vec3(r.x,0.,r.z)),1.-exp(-t*.0011));}
 gl_FragColor=vec4(finish(col),1.);}`;
const WATER=`precision highp float;varying vec3 vP;uniform vec3 uEye,uShade;uniform vec2 uView;uniform sampler2D uReflection,uMap;uniform vec4 uMapBox;uniform float uFog,uMist,uHasReflection,uPower,uRain;
//SKY//
${NOISE}
void main(){
 vec3 toEye=uEye-vP;float dist=length(toEye);vec3 V=toEye/dist;vec2 p=vP.xz;float far=1./(1.+dist*.02);
 float a=noise(p*.55+vec2(uTime*.17,uTime*.09)),b=noise(p*1.45-vec2(uTime*.23,-uTime*.13));vec2 ripple=vec2(a-.5+(b-.5)*.55,b-.5+(a-.5)*.3)*.6;
 if(uRain>.02){for(int k=0;k<3;k++){vec2 q=p*(.9+float(k)*.55)+float(k)*7.3;float beat=uTime*.8+hash(floor(q)+3.)*9.;vec2 c=fract(q)-.5-(vec2(hash(floor(q)+floor(beat)),hash(floor(q)+floor(beat)+5.))-.5)*.6;float d=length(c),t=fract(beat);ripple+=normalize(c+1e-4)*sin((d-t*.42)*64.)*smoothstep(.08,.0,abs(d-t*.42))*(1.-t)*1.5*uRain*far;}}
 vec3 N=normalize(vec3(ripple.x*.10,1.,ripple.y*.10));vec3 R=reflect(-V,N);R.y=abs(R.y)+.004;
 vec2 uv=gl_FragCoord.xy/uView+vec2(ripple.x*.018,ripple.y*.05)*(.25+far*1.6)*min(1.,.25+30.*far);
 vec3 mirror=uHasReflection>.5&&vP.y<.5?texture2D(uReflection,clamp(uv,.002,.998)).rgb:finish(skyColour(normalize(R)));
 float F=.20+.80*pow(1.-max(0.,V.y),2.8);
 // The pond is jade, the deep end beside it nearly black, the stream clear, and the school pool has kept the blue of one August.
 float pool=step(230.,p.x)*step(420.,p.y),stream=step(280.,p.x)*step(p.y,330.);float dark=step(230.,p.x)*step(p.y,420.)*step(380.,p.y);vec3 deep=mix(mix(vec3(.20,.40,.36),vec3(.36,.55,.44),b),vec3(.10,.20,.19),dark)*(.5+.5*uPower)+uShade*.06;
 float caustic=pow(1.-abs(noise(p*1.1+uTime*.2)-noise(p*1.3-uTime*.17+9.)),9.);vec3 blue=mix(vec3(.22,.72,.84),vec3(.46,.88,.92),caustic)*(1.-.30*(1.-smoothstep(.10,.16,abs(fract(p.y/2.5)-.5))));deep=mix(deep,blue,pool);deep=mix(deep,vec3(.42,.62,.52)+caustic*.18,stream);
 vec3 col=mix(finish(deep),mirror,F*mix(.92,.55,pool));col+=uSunColour*pow(toSun(normalize(R)),240.)*.8*uSky*uPower;
 vec3 ray=-V;float d=dist*uFog;float fog=1.-exp(-d*.0014-d*d*.0000014);fog=1.-(1.-fog)*(1.-.30*uMist*(1.-exp(-dist*.007)));
 gl_FragColor=vec4(mix(col,finish(haze(vec3(ray.x,.0,ray.z))),clamp(fog*.9,0.,.97)),1.);
}`;
const SIGNS=`precision highp float;varying vec2 vU;varying vec3 vP;varying float vN,vE;uniform sampler2D uAtlas;uniform vec3 uEye,uShade,uLight;uniform float uFog,uPower,uLamps;
//SKY//
void main(){vec4 t=texture2D(uAtlas,vU);if(t.a<.35)discard;vec3 toEye=uEye-vP;float dist=length(toEye);
 vec3 c=t.rgb/max(t.a,.01)*(uShade*.92+uBand1*.34+uLight*.50*vN*uPower);c=mix(c,t.rgb*1.12,vE*min(1.,.5+uLamps*.5));
 float d=dist*uFog;float fog=1.-exp(-d*.00170-d*d*.0000021);gl_FragColor=vec4(finish(mix(c,haze(-toEye/dist),fog)),1.);}`;
// Real glass, laid over the finished picture: it takes the sky at a glance and runs with water where it rains or steams.
const GLASS_VS=`attribute vec3 aP;attribute vec4 aN,aC,aM;uniform mat4 uVP;varying vec3 vP,vN;varying vec4 vC;varying vec4 vM;void main(){vP=aP;vN=aN.xyz;vC=aC;vM=aM;gl_Position=uVP*vec4(aP,1.);}`;
const GLASS_FS=`precision highp float;varying vec3 vP,vN;varying vec4 vC;varying vec4 vM;uniform vec3 uEye;uniform float uFog,uPower,uLamps,uDamp;
//SKY//
${NOISE}
void main(){vec3 toEye=uEye-vP;float dist=length(toEye);vec3 V=toEye/dist,N=normalize(vN);if(dot(N,V)<0.)N=-N;
 vec2 w=vec2(vP.x+vP.z*1.03,vP.y);float run=smoothstep(.60,.74,noise(vec2(w.x*3.1,w.y*.55+uTime*.22+vM.w))*.6+noise(vec2(w.x*9.,w.y*2.4+uTime*.5))*.4),fogged=smoothstep(.38,.72,noise(w*.31+vM.w)*.65+noise(w*1.4)*.35)*(.35+.65*uDamp);
 vec3 R=reflect(-V,normalize(N+vec3(run*.10,0.,run*.06)));float F=.05+.72*pow(1.-max(0.,dot(N,V)),3.2);vec3 env=R.y>0.?skyColour(normalize(R)):uBand0*.7;
 float moss=smoothstep(.62,.84,noise(w*.8+31.)*.6+noise(w*3.)*.4)*vM.z/255.;float alpha=clamp(F+fogged*.24+vC.a*.30+moss*.42,0.,.92);
 vec3 c=mix(mix(vC.rgb*(uBand1*.7+.25),env,clamp(F*1.4,0.,1.)),vec3(.42,.56,.38),moss*.7);c=mix(c,uBand0,fogged*.35);c+=uSunColour*pow(toSun(R),90.)*.6*uSky;c=mix(c,vC.rgb*1.1,vC.a*uLamps*.7);
 // Glazed fronts: one sheet is painted as many panes in old copper bars, counted in eighths by a (across) and by the kind less
 // eight (up, three to a storey). Some panes are gone but for a corner, some have a star in them, and leaves press from behind.
 if(vM.x>7.5){vec2 g=vec2(vM.y,vM.x-8.)/8.,id=floor(g),f=fract(g);float h=noise(id*1.37+vM.w*3.1+.5),h2=noise(id.yx*2.11+vM.w*1.7+9.5),e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),soft=.012+dist*.0013;
  float corner=h2<.5?f.x+f.y:1.-f.x+f.y,gone=step(h,.30)*smoothstep(.0,.02+soft,corner-.30-.5*h2);
  vec2 q=f-vec2(.3+.4*h2,.35+.3*h);float turn=abs(fract(atan(q.y,q.x)*1.115+h2*3.)-.5)*length(q),star=step(.30,h)*step(h,.37)*(1.-smoothstep(.002,.006+soft*.6,turn))*smoothstep(.55,.05,length(q))*smoothstep(45.,12.,dist);
  float leaf=noise(g*2.3+vM.w)*.62+noise(g*6.7+vM.w*2.)*.38,rise=1.25-fract(g.y/3.)*1.5,green=smoothstep(.50,.56,leaf*.75+rise*.32)*step(.42,noise(floor(g/vec2(5.,3.))*3.7+vM.w));
  if(h2>.70){vec3 hue=h2>.86?vec3(.96,.72,.52):h2>.78?vec3(.94,.84,.50):vec3(.52,.84,.86);c=mix(c,hue*(uBand1*.6+.45),.62);alpha=max(alpha,.40);}
  c=mix(c,mix(vec3(.16,.32,.20),vec3(.50,.70,.36),noise(g*4.1+3.))*(uBand1*.5+.42),green*.92);alpha=mix(alpha,.90,green);c=mix(c,vec3(.90),star*.55);alpha=max(alpha,star*.45)*(1.-gone);
  float bar=(1.-smoothstep(.030,.030+soft,e))*mix(1.,.45,smoothstep(20.,110.,dist));c=mix(c,mix(vec3(.36,.56,.49),vec3(.55,.37,.24),step(.66,noise(g*3.3+20.)))*(uBand1*.55+.38),bar);alpha=max(alpha,bar);
  c=mix(c,vC.rgb*1.15,vC.a*uLamps*.55*(1.-bar)*(1.-green*.5));}
 float d=dist*uFog,fog=1.-exp(-d*.0017-d*d*.0000021);c=mix(c,haze(-V),fog);gl_FragColor=vec4(finish(c)*alpha,alpha);}`;
// Weather: a box of drifting things that travels with the eye. 0 rain, 1 snow, 2 petals, 3 leaves, 4 motes.
const AIR_VS=`attribute vec4 aS;attribute vec2 aQ;uniform mat4 uVP;uniform vec3 uEye,uAcross;uniform float uTime,uKind;varying vec2 vQ;varying vec4 vC;
void main(){float k=uKind,s=aS.w;vec3 box=k<.5?vec3(24.,15.,24.):k<1.5?vec3(30.,15.,30.):k<3.5?vec3(34.,15.,34.):vec3(30.,9.,30.),v=k<.5?vec3(.9,-13.,.5):k<1.5?vec3(.45,-1.05,.25):k<2.5?vec3(.95,-.72,.35):k<3.5?vec3(.8,-1.0,.3):vec3(.06,.05,.04);
 vec3 p=aS.xyz*box+v*uTime*(.75+.5*s);if(k>.5){p.x+=sin(uTime*(.7+s)+s*40.)*.7;p.z+=cos(uTime*(.6+s*.8)+s*70.)*.6;}
 vec3 mid=vec3(uEye.x,uEye.y+(k>3.5?1.2:4.6),uEye.z);p=mod(p-mid+box*.5,box)-box*.5+mid;float d=distance(p,uEye);vec3 up=vec3(0.,1.,0.);float turn=uTime*(1.4+s*2.6)+s*50.,flip=.35+.65*abs(sin(turn*.8));
 vec2 q=aQ;vec3 o;if(k<.5)o=uAcross*q.x*.0065+(up-vec3(.07,0.,.04))*q.y*.34;else{float size=k<1.5?.030+.030*s:k<2.5?.042+.02*s:k<3.5?.07+.045*s:.020+.022*s;vec2 e=k>1.5&&k<3.5?vec2(cos(turn)*q.x-sin(turn)*q.y*flip,sin(turn)*q.x+cos(turn)*q.y*flip):q;o=(uAcross*e.x+up*e.y)*size;}
 vQ=aQ;float veil=smoothstep(.5,1.8,d)*(1.-smoothstep(box.x*.36,box.x*.5,d));vec3 c=k<.5?vec3(.80,.88,.94):k<1.5?vec3(.97,.98,1.):k<2.5?mix(vec3(.99,.84,.88),vec3(.95,.66,.75),s):k<3.5?(s<.45?vec3(.95,.74,.30):s<.75?vec3(.89,.52,.25):vec3(.77,.32,.26)):mix(vec3(1.,.95,.70),vec3(.76,1.,.78),s);
 vC=vec4(c,veil*(k<.5?.34:k<1.5?.9:k<3.5?.95:.55+.45*sin(uTime*(.8+s*1.6)+s*60.)));gl_Position=uVP*vec4(p+o,1.);}`;
const AIR_FS=`precision highp float;varying vec2 vQ;varying vec4 vC;uniform float uKind;uniform vec3 uTint;void main(){float d=length(vQ),a=uKind<.5?1.-abs(vQ.x):uKind<1.5?smoothstep(1.,.25,d):uKind<2.5?step(length(vQ*vec2(1.,1.35)),1.)*step(-.55,vQ.y-abs(vQ.x)*.9+.5):uKind<3.5?step(length(vec2(vQ.x*1.7,vQ.y)),1.):pow(max(0.,1.-d),1.6);if(a<.03)discard;a*=vC.a;vec3 c=vC.rgb*mix(uTint,vec3(1.),uKind>3.5?1.:.25);gl_FragColor=vec4(c*a,uKind>3.5?a*.25:a);}`;

// Eight sprays of leaves in greys, four across and two down; the tree's own colour is laid over them.
export function leafSheet(){
 const S=128,canvas=document.createElement('canvas');canvas.width=S*4;canvas.height=S*2;const c=canvas.getContext('2d');let q=2600;const r=()=>{q=Math.imul(q^q>>>15,2246822519)+1|0;q^=q>>>13;return (q>>>8&65535)/65535;},grey=v=>{const k=round(max(0,min(1,v))*255);return 'rgb('+k+','+k+','+k+')';};
 const petal=(l,w,v,vein=true)=>{c.fillStyle=grey(v);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w,-l*.45,0,-l);c.quadraticCurveTo(-w,-l*.45,0,0);c.fill();if(vein){c.fillStyle=grey(v-.16);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w,-l*.45,0,-l);c.lineTo(0,0);c.fill();}};
 const shapes=[
  s=>petal(34*s,15*s,.55+.42*r()),
  s=>{const v=.58+.4*r();c.fillStyle=grey(v);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-7*s,-12*s,-17*s,-19*s);c.quadraticCurveTo(-9*s,-31*s,-1.2*s,-27*s);c.lineTo(0,-19*s);c.lineTo(1.2*s,-27*s);c.quadraticCurveTo(9*s,-31*s,17*s,-19*s);c.quadraticCurveTo(7*s,-12*s,0,0);c.fill();c.strokeStyle=grey(v-.15);c.lineWidth=1;for(let k=-3;k<4;k++){c.beginPath();c.moveTo(0,-2);c.lineTo(k*4.4*s,-23*s);c.stroke();}},
  s=>{const v=.55+.42*r();for(const [a,l] of [[-1.9,14],[-1.05,22],[0,28],[1.05,22],[1.9,14]]){c.save();c.translate(0,-9*s);c.rotate(a*.86);petal(l*s,8*s,v);c.restore();}},
  s=>{const v=.78+.2*r(),size=15*s;c.translate(0,-10*s);for(let k=0;k<5;k++){c.save();c.rotate(k*1.2566);c.fillStyle=grey(v-.05*(k%2));c.beginPath();c.ellipse(0,-size*.56,size*.42,size*.56,0,0,7);c.fill();c.restore();}c.fillStyle=grey(.42);c.beginPath();c.arc(0,0,size*.18,0,7);c.fill();},
  s=>{const v=.5+.45*r();c.fillStyle=grey(v);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-17*s,3*s,-15*s,-12*s);c.quadraticCurveTo(-9*s,-15*s,0,-31*s);c.quadraticCurveTo(9*s,-15*s,15*s,-12*s);c.quadraticCurveTo(17*s,3*s,0,0);c.fill();c.strokeStyle=grey(v+.18);c.lineWidth=1.3;for(const k of [-11,0,11]){c.beginPath();c.moveTo(0,-1);c.lineTo(k*s,(k?-11:-26)*s);c.stroke();}},
  null,
  s=>{const v=.74+.26*r(),size=11*s;for(let k=0;k<4;k++){c.save();c.rotate(k*1.5708+.78);c.fillStyle=grey(v-.07*(k%2));c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(size*.8,-size*.3,0,-size);c.quadraticCurveTo(-size*.8,-size*.3,0,0);c.fill();c.restore();}c.fillStyle=grey(1);c.beginPath();c.arc(0,0,size*.16,0,7);c.fill();},
  s=>{const v=.5+.46*r();c.fillStyle=grey(v);c.beginPath();c.ellipse(0,-9*s,6.5*s,9*s,0,0,7);c.fill();c.fillStyle=grey(v-.14);c.beginPath();c.ellipse(2*s,-9*s,3.4*s,8*s,0,0,7);c.fill();}];
 shapes.forEach((shape,n)=>{const x=n%4*S,y=floor(n/4)*S;c.save();c.beginPath();c.rect(x+1,y+1,S-2,S-2);c.clip();c.translate(x+S/2,y+S/2);
  if(!shape){ // a frond: narrow leaflets paired along one bent rib
   for(const [bend,ox] of [[-.5,-14],[.5,14],[0,0]])for(let k=0;k<13;k++){const t=k/12,px=ox*(1-t)+bend*70*t*t,py=56-108*t,l=(30-20*abs(t-.35))*(1-.45*t);for(const side of [-1,1]){c.save();c.translate(px,py);c.rotate(bend*t+side*(1.05-.35*t));petal(l,5.5,.48+.4*r()+.12*t);c.restore();}}
  }else{const count=[15,13,12,17,13,0,34,34][n],size=[1,1.05,1.05,1.12,1.05,0,1,1][n];
   if(n!==3&&n!==6){c.strokeStyle=grey(.30);c.lineWidth=2.4;c.beginPath();c.moveTo(-4,60);c.quadraticCurveTo(10,8,-2,-40);c.stroke();}
   for(let k=0;k<count;k++){const a=k*2.39996,d=sqrt((k+.4)/count)*47,px=cos(a)*d,py=sin(a)*d*1.02+(n===6||n===3?0:10);c.save();c.translate(px,py);c.rotate(n===6||n===3?r()*6:Math.atan2(px,-py+34)+(r()-.5)*.9);shape(size*(.82+.4*r()));c.restore();}}
  c.restore();});
 return canvas;
}
// Tall summer clouds, their light side, and mackerel scales, one tileable strip of azimuth by height.
export function heapStrip(w=1024,h=256){
 const out=new Uint8Array(w*h*4),table=new Float32Array(65536);let s=1979;for(let k=0;k<65536;k++){s=Math.imul(s,1103515245)+12345>>>0;table[k]=(s>>>8&65535)/65535;}
 const at=(x,y,p)=>table[((x%p+p)%p*157+y*8191+p*31)&65535],noise=(x,y,p)=>{const i=floor(x),j=floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=at(i,j,p),b=at(i+1,j,p),c=at(i,j+1,p),d=at(i+1,j+1,p);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g;};
 // Cauliflower heads: many round lobes, each lit from the upper left.
 const field=new Float32Array(w*h),light=new Float32Array(w*h);let q=77;const r=()=>{q=Math.imul(q^q>>>15,2246822519)+1|0;q^=q>>>13;return (q>>>8&65535)/65535;};
 const lobe=(cx,cy,rad)=>{for(let y=max(0,floor(cy-rad));y<min(h,cy+rad);y++)for(let x=floor(cx-rad);x<cx+rad;x++){const u=(x-cx)/rad,v=(y-cy)/rad,d=u*u+v*v;if(d>=1)continue;const k=y*w+(x%w+w)%w,z=sqrt(1-d),n=max(0,min(1,.40+(-u*.42+v*.50)*.95+z*.24));field[k]=max(field[k],min(1,z*1.7));light[k]=light[k]*(1-min(1,z*1.6))+n*min(1,z*1.6);}};
 for(const [c,wide,tall] of [[.10,70,150],[.27,46,96],[.40,96,186],[.60,60,120],[.74,84,170],[.90,50,104]]){const x=c*w;for(let k=0;k<230;k++){const t=(k/230)**1.0,y=26+tall*t,spread=wide*(1-t*.55)*(.55+.45*sin(t*9+c*20)),a=(r()+r()-1);lobe(x+a*spread,y+r()*10,(24-12*t)*(.5+.8*r()));}for(let k=0;k<70;k++)lobe(x+(r()-.5)*wide*2.7,30+r()*20,9+r()*12);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,u=x/w,v=y/h,e=(noise(u*64,v*30,64)-.5)*.34+(noise(u*150,v*70,150)-.5)*.2,base=min(1,max(0,(v-.085)*22));
  const p=v**1.6,cell=noise(u*52+sin(v*30)*.6,p*46,52)*.6+noise(u*104,p*92+5,104)*.4,sheet=noise(u*5,v*3+2,5)*.6+noise(u*13,v*7,13)*.4;
  out[k*4]=max(0,min(255,(field[k]+(field[k]>.02?e:0))*base*255));out[k*4+1]=max(0,min(255,(light[k]+e*.5)*255));out[k*4+2]=max(0,min(255,(cell*1.25*min(1,max(0,(sheet-.36)*4))+.06)*255));out[k*4+3]=255;}
 return {data:out,w,h};
}
export const GREEN_WEST=(()=>{const v=[-1,.66,-.16],l=hypot(...v);return new Float32Array(v.map(k=>k/l));})(),GREEN_EAST=(()=>{const v=[.92,.70,.38],l=hypot(...v);return new Float32Array(v.map(k=>k/l));})();
export function createGreenLook(waters){
 const sun=new Float32Array(3);
 return {
  signsHaveBacks:true,mirrorRange:210,sky:SKY,fragment:FRAGMENT,backdrop:BACKDROP,water:WATER,signs:SIGNS,waters,
  // The disc stands in the west for evenings and in the east for mornings; at noon it is nearly overhead.
  sun(m){const e=m.east/(m.west+m.east||1),a=PI*(1-e*.93)-.10,k=sqrt(max(0,1-m.sun*m.sun));sun[0]=cos(a)*k;sun[1]=m.sun;sun[2]=-sin(a)*k*.9-.02;const l=hypot(...sun);for(let i=0;i<3;i++)sun[i]/=l;return sun;},
  prepare({gl,world,reduced,upload,texture,programOf,withSky}){
   const heaps=(()=>{const q=heapStrip();return texture(q.w,q.h,q.data,gl.REPEAT);})(),ridge=(()=>{const d=new Uint8Array(512*4);for(let k=0;k<512;k++){const v=(s,o)=>{const c=s[k-RIDGE_AT+o];return c?LETTERS.indexOf(c)*4:0;},soft=s=>(v(s,-1)+2*v(s,0)+v(s,1))/4;d[k*4]=soft(RIDGE_FAR);d[k*4+1]=soft(RIDGE_NEAR);d[k*4+3]=255;}return texture(512,1,d,gl.REPEAT);})();
   const leaves=(()=>{const t=gl.createTexture(),c=leafSheet();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;})(),seasons=texture(world.map.w,world.map.h,world.map.seasons),glass=programOf(GLASS_VS,withSky(GLASS_FS)),air=programOf(AIR_VS,AIR_FS),glassBuffer=upload(world.glass.data),glassCount=world.glass.count;
   const N=900,flakes=new Float32Array(N*36);{let s=4242;const r=()=>{s=Math.imul(s^s>>>15,2246822519)+k7|0;s^=s>>>13;return (s>>>8&65535)/65535;},k7=77;for(let k=0;k<N;k++){const a=[r(),r(),r(),r()];[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].forEach((q,i)=>flakes.set([...a,...q],(k*6+i)*6));}}
   const flakeBuffer=upload(flakes),bind=(unit,t,u)=>{if(!u)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,unit);};
   return {
    dress(q,m,t){const u=q.u;bind(4,heaps,u.uHeaps);bind(5,ridge,u.uRidge);bind(6,seasons,u.uSeasons);bind(7,leaves,u.uLeaves);if(u.uClouding)gl.uniform4f(u.uClouding,m.banks,m.towers,m.scales,m.cover);if(u.uAurora)gl.uniform1f(u.uAurora,m.aurora);if(u.uWest)gl.uniform1f(u.uWest,m.west);if(u.uEast)gl.uniform1f(u.uEast,m.east);if(u.uWestDir)gl.uniform3fv(u.uWestDir,GREEN_WEST);if(u.uEastDir)gl.uniform3fv(u.uEastDir,GREEN_EAST);if(u.uRain)gl.uniform1f(u.uRain,reduced?0:m.rain);if(u.uDamp)gl.uniform1f(u.uDamp,m.damp);void t;},
    passes({view,mood,time,attributes,setSky,stats}){
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
     if(glassCount){gl.useProgram(glass.p);const a=glass.a,u=glass.u;attributes([a.aP,a.aN,a.aC,a.aM].filter(v=>v!==undefined));gl.bindBuffer(gl.ARRAY_BUFFER,glassBuffer);gl.vertexAttribPointer(a.aP,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(a.aN,4,gl.BYTE,true,24,12);gl.vertexAttribPointer(a.aC,4,gl.UNSIGNED_BYTE,true,24,16);gl.vertexAttribPointer(a.aM,4,gl.UNSIGNED_BYTE,false,24,20);setSky(glass,mood,time);gl.uniformMatrix4fv(u.uVP,false,view.vp);gl.uniform3f(u.uEye,view.x,view.y,view.z);gl.uniform1f(u.uFog,mood.fog);if(u.uPower)gl.uniform1f(u.uPower,mood.power);gl.uniform1f(u.uLamps,mood.lamps);gl.drawArrays(gl.TRIANGLES,0,glassCount);stats.vertices+=glassCount;stats.calls++;}
     // Still air for those who asked for less motion: nothing drifts, rain is only heard about.
     if(!reduced){gl.useProgram(air.p);const a=air.a,u=air.u;attributes([a.aS,a.aQ]);gl.bindBuffer(gl.ARRAY_BUFFER,flakeBuffer);gl.vertexAttribPointer(a.aS,4,gl.FLOAT,false,24,0);gl.vertexAttribPointer(a.aQ,2,gl.FLOAT,false,24,16);gl.uniformMatrix4fv(u.uVP,false,view.vp);gl.uniform3f(u.uEye,view.x,view.y,view.z);gl.uniform3f(u.uAcross,cos(view.yaw),0,-sin(view.yaw));gl.uniform1f(u.uTime,time);gl.uniform3fv(u.uTint,mood.light);
      [mood.rain,mood.snow*.62,mood.petals*.30,mood.leaves*.26,mood.motes*.34].forEach((n,k)=>{const count=round(min(1,n)*N);if(count<4)return;gl.uniform1f(u.uKind,k);gl.drawArrays(gl.TRIANGLES,0,count*6);stats.vertices+=count*6;stats.calls++;});}
     gl.depthMask(true);gl.disable(gl.BLEND);
    }
   };
  }
 };
}
