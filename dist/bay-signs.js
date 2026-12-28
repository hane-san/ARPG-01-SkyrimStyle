// Letters, pictures and the old test card, painted once into a single picture sheet. No fonts or images are downloaded.
const SHEET=2048;
const WARM='#ffd9a0',INK='#2f3a55',CREAM='#efe4cc',RED='#b8463a',TEAL='#3f8f93',GOLD='#dca94c',ROSE='#e6a0a4',PLUM='#6b5688';
const rand=seed=>{let s=seed>>>0;return ()=>{s=Math.imul(s,1664525)+1013904223>>>0;return s/4294967296;};};
// Pictures are first painted very small, then laid again as tiles, so every one is a real mosaic of little squares.
const PICTURES=[
 (c,w,h)=>{ // rising: a traveller with arms open under the sun and its orbits
  for(let k=0;k<26;k++){c.fillStyle=k%2?'#e2a27a':'#f0d9ae';c.beginPath();c.moveTo(w/2,h*.40);const a=k/26*Math.PI*2,b=(k+1)/26*Math.PI*2;c.lineTo(w/2+Math.cos(a)*h,h*.40+Math.sin(a)*h);c.lineTo(w/2+Math.cos(b)*h,h*.40+Math.sin(b)*h);c.fill();}
  c.fillStyle='#d2553f';c.beginPath();c.arc(w/2,h*.40,w*.27,0,7);c.fill();c.fillStyle='#f3c667';c.beginPath();c.arc(w/2,h*.40,w*.19,0,7);c.fill();
  c.strokeStyle='#2c5f7a';c.lineWidth=1.6;for(const r of [.36,.45]){c.beginPath();c.ellipse(w/2,h*.40,w*r,w*r*.42,-.5,0,7);c.stroke();}
  c.fillStyle='#2f6f86';c.beginPath();c.moveTo(w*.38,h);c.lineTo(w*.43,h*.56);c.lineTo(w*.57,h*.56);c.lineTo(w*.62,h);c.fill();c.strokeStyle='#2f6f86';c.lineWidth=w*.075;c.beginPath();c.moveTo(w*.47,h*.59);c.lineTo(w*.2,h*.36);c.moveTo(w*.53,h*.59);c.lineTo(w*.8,h*.36);c.stroke();
  c.fillStyle='#f1e6cf';c.beginPath();c.arc(w/2,h*.50,w*.10,0,7);c.fill();c.fillStyle='#e6b392';c.beginPath();c.arc(w/2,h*.505,w*.066,0,7);c.fill();c.fillStyle='#37405e';c.fillRect(0,h*.93,w,h*.07);c.fillStyle='#8fb07a';for(let k=0;k<9;k++)c.fillRect(k*w/9,h*(.90-.03*(k%3)),w/18,h*.1);
 },
 (c,w,h)=>{ // the whale carrying a sleeping town over the waves
  c.fillStyle='#e9c79a';c.fillRect(0,0,w,h);c.fillStyle='#cf5c45';c.beginPath();c.arc(w*.68,h*.24,w*.2,0,7);c.fill();c.fillStyle='#f4e7cb';for(let k=0;k<6;k++)c.fillRect(0,h*(.13+k*.045),w,h*.008+k*.4);
  for(let k=0;k<7;k++){const x=w*(.16+k*.10),t=h*(.09+.05*((k*5)%3));c.fillStyle=['#3c5a78','#d99a5c','#e9ddc2','#7a5f86'][k%4];c.fillRect(x,h*.47-t,w*.085,t+3);c.fillStyle='#f6cf74';for(let q=0;q<3;q++)c.fillRect(x+w*.02+(q%2)*w*.03,h*.47-t+3+q*4,1.4,1.6);}
  c.fillStyle='#2c4f6e';c.beginPath();c.moveTo(w*.04,h*.55);c.quadraticCurveTo(w*.30,h*.40,w*.80,h*.50);c.quadraticCurveTo(w*.92,h*.48,w*.95,h*.36);c.quadraticCurveTo(w,h*.50,w*.90,h*.56);c.quadraticCurveTo(w*.6,h*.72,w*.2,h*.66);c.quadraticCurveTo(w*.05,h*.63,w*.04,h*.55);c.fill();c.fillStyle='#d8dccb';c.beginPath();c.moveTo(w*.05,h*.585);c.quadraticCurveTo(w*.35,h*.62,w*.6,h*.60);c.quadraticCurveTo(w*.4,h*.70,w*.2,h*.66);c.fill();c.fillStyle='#f4e7cb';c.beginPath();c.arc(w*.18,h*.545,1.3,0,7);c.fill();
  for(let r=0;r<5;r++){c.fillStyle=['#5fa3a4','#3f8791','#2f6f86','#2a5a76','#264a66'][r];for(let k=-1;k<6;k++){c.beginPath();c.arc(w*(k*.22+(r%2)*.11),h*(.74+r*.06),w*.13,0,7);c.fill();}c.fillRect(0,h*(.76+r*.06),w,h);}
 },
 (c,w,h)=>{ // two hands lifting a small light, wheat and gears beneath
  c.fillStyle='#31506f';c.fillRect(0,0,w,h);for(let k=0;k<30;k++){c.fillStyle='#e9ddc2';c.fillRect((k*37)%w,(k*53)%(h*.45),1,1);}for(let r=6;r>0;r--){c.fillStyle=['#f8e3a6','#f2c36b','#e59a5c','#c96a54','#8d5072','#4f4a78'][r-1];c.beginPath();c.arc(w/2,h*.30,w*.075*r,0,7);c.fill();}
  c.fillStyle='#e4b08c';for(const s of [-1,1]){c.beginPath();c.moveTo(w/2+s*w*.04,h*.44);c.quadraticCurveTo(w/2+s*w*.30,h*.36,w/2+s*w*.33,h*.52);c.lineTo(w/2+s*w*.23,h*.72);c.lineTo(w/2+s*w*.08,h*.72);c.fill();c.fillStyle='#c4523f';c.fillRect(w/2+(s>0?w*.07:-w*.25),h*.68,w*.18,h*.2);c.fillStyle='#e4b08c';}
  c.fillStyle='#d9a94c';for(let k=0;k<11;k++){const x=w*(k+.5)/11;c.fillRect(x-.6,h*.78,1.3,h*.2);for(let q=0;q<5;q++){c.beginPath();c.ellipse(x+(q%2?1.7:-1.7),h*(.76+q*.022),1.6,2.4,q%2?.5:-.5,0,7);c.fill();}}c.fillStyle='#2b3a55';c.fillRect(0,h*.95,w,h);
 },
 (c,w,h)=>{ // a night train climbing between the stars, cranes and birds
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a3a66');g.addColorStop(.5,'#8d5f8c');g.addColorStop(.8,'#e58f73');g.addColorStop(1,'#f3cf8e');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#f6e6c0';c.beginPath();c.arc(w*.24,h*.2,w*.13,0,7);c.fill();c.fillStyle='#4a4678';c.beginPath();c.arc(w*.29,h*.185,w*.11,0,7);c.fill();for(let k=0;k<26;k++){c.fillStyle='#f6e6c0';c.fillRect((k*41+7)%w,(k*29)%(h*.5),1,1);}
  c.save();c.translate(w*.12,h*.72);c.rotate(-.55);for(let k=0;k<4;k++){c.fillStyle=k===3?'#c4523f':'#2f6f86';c.fillRect(k*w*.25,0,w*.23,h*.09);c.fillStyle='#f7d27c';for(let q=0;q<3;q++)c.fillRect(k*w*.25+3+q*w*.07,h*.02,w*.045,h*.03);}c.restore();
  c.fillStyle='#2c3354';for(let k=0;k<8;k++)c.fillRect(k*w/8,h*(.86-.05*((k*3)%4)),w/9,h);c.fillStyle='#f3e9d2';for(const [x,y] of [[.62,.62],[.74,.57],[.84,.66]]){c.beginPath();c.moveTo(w*x-5,h*y-2);c.lineTo(w*x,h*y+1.4);c.lineTo(w*x+5,h*y-2);c.lineTo(w*x,h*y);c.fill();}
 }
];
function mosaic(c,n,x,y,w,h){
 const cols=56,rows=Math.round(56*h/w),small=document.createElement('canvas');small.width=cols;small.height=rows;const s=small.getContext('2d',{willReadFrequently:true});PICTURES[n%PICTURES.length](s,cols,rows);const p=s.getImageData(0,0,cols,rows).data,r=rand(n*77+5),u=w/cols,v=h/rows;
 c.fillStyle='#a79c8c';c.fillRect(x,y,w,h);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=(j*cols+i)*4,l=.86+.26*r();if(r()<.018)continue;c.fillStyle='rgb('+[0,1,2].map(q=>Math.min(255,Math.round(p[k+q]*l))).join(',')+')';c.fillRect(x+i*u+.4,y+j*v+.4,u-.8,v-.8);}
}
const FONT="'Hiragino Kaku Gothic ProN','Hiragino Sans','Noto Sans CJK JP','Noto Sans JP','Yu Gothic',sans-serif";
function paint(c,s,x,y,w,h,r){
 if(s.draw){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);s.draw(c,w,h);c.restore();return;}
 const text=s.text,n=[...text].length;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.textAlign='center';c.textBaseline='middle';
 const fit=(size,room)=>{c.font='800 '+size+'px '+FONT;const m=c.measureText(text).width;if(m>room){size*=room/m;c.font='800 '+size+'px '+FONT;}return size;};
 const wear=(k,colour)=>{c.fillStyle=colour;for(let q=0;q<k;q++){c.globalAlpha=.25+.5*r();c.fillRect(x+r()*w,y+r()*h,1+r()*5,1+r()*9);}c.globalAlpha=1;};
 if(s.style==='mural')mosaic(c,Number(text.slice(-1)),x,y,w,h);
 else if(s.style==='test'){
  c.fillStyle='#8fa3a6';c.fillRect(x,y,w,h);c.strokeStyle='#dfe7e2';c.lineWidth=2;for(let k=1;k<12;k++){c.beginPath();c.moveTo(x+k*w/12,y);c.lineTo(x+k*w/12,y+h);c.moveTo(x,y+k*h/9);c.lineTo(x+w,y+k*h/9);c.stroke();}
  c.save();c.beginPath();c.arc(x+w/2,y+h/2,h*.43,0,7);c.clip();const bars=['#f1efe2','#d9c45a','#69b5b8','#7fae62','#b87aa6','#c4574a','#4a5e9c'];bars.forEach((b,k)=>{c.fillStyle=b;c.fillRect(x+w/2-h*.43+k*h*.86/7,y,h*.86/7+1,h*.62);});c.fillStyle='#20283c';c.fillRect(x,y+h*.60,w,h*.14);for(let k=0;k<8;k++){c.fillStyle='hsl(40 8% '+k*13+'%)';c.fillRect(x+w/2-h*.43+k*h*.86/8,y+h*.74,h*.86/8+1,h*.26);}c.restore();c.strokeStyle='#f4f1e2';c.lineWidth=5;c.beginPath();c.arc(x+w/2,y+h/2,h*.43,0,7);c.stroke();c.fillStyle='#f4f1e2';c.font='800 '+h*.09+'px '+FONT;c.fillText('球体放送　終了しました',x+w/2,y+h*.67);
 }else if(s.style==='number'){c.fillStyle='#8e3d36';c.font='800 '+h*.92+'px '+FONT;c.fillText(text,x+w/2,y+h*.54);c.globalCompositeOperation='destination-out';for(let k=0;k<60;k++){c.globalAlpha=.6*r();c.fillRect(x+r()*w,y+r()*h,2+r()*10,2+r()*14);}c.globalAlpha=1;c.globalCompositeOperation='source-over';}
 else if(s.style==='raised'){const size=fit(h*.86,w*.94);c.fillStyle='rgba(70,74,78,.45)';c.fillText(text,x+w/2+size*.05,y+h*.53+size*.05);c.fillStyle='#3d4246';c.fillText(text,x+w/2,y+h*.53);} // figures of dark metal, standing a little off the wall
 else if(s.style==='paint'){c.fillStyle='#efe6d2';fit(h*.82,w*.96);c.fillText(text,x+w/2,y+h*.53);}
 else if(s.style==='road'){const size=Math.min(w*.92,h/n);c.fillStyle='#ece2cd';[...text].forEach((g,k)=>{c.save();c.translate(x+w/2,y+(k+.5)*h/n);c.scale(w*.92/size,h/n/size*.96);c.font='800 '+size*.95+'px '+FONT;c.fillText(g,0,size*.03);c.restore();});c.globalCompositeOperation='destination-out';for(let k=0;k<150;k++){c.globalAlpha=.9*r();c.fillRect(x+r()*w,y+r()*h,1+r()*7,1+r()*9);}c.globalAlpha=1;c.globalCompositeOperation='source-over';}
 else if(s.style==='noren'){c.fillStyle='#b8463a';for(let k=0;k<4;k++)c.fillRect(x+k*w/4+2,y,w/4-4,h);c.fillStyle='#f6ead2';c.font='800 '+h*.8+'px '+FONT;c.fillText(text,x+w/2,y+h*.52);}
 else if(s.style==='tall'){const [back,front]=[[RED,CREAM],[INK,WARM],[TEAL,CREAM],[CREAM,RED],[GOLD,INK]][Math.floor(r()*5)];c.fillStyle=back;c.fillRect(x,y,w,h);c.strokeStyle=front;c.globalAlpha=.7;c.lineWidth=3;c.strokeRect(x+5,y+5,w-10,h-10);c.globalAlpha=1;c.fillStyle=front;const size=Math.min(w*.74,(h-18)/n);c.font='800 '+size+'px '+FONT;[...text].forEach((g,k)=>{const gy=y+9+(k+.5)*(h-18)/n;if(g==='ー'){c.save();c.translate(x+w/2,gy);c.rotate(Math.PI/2);c.fillText(g,0,0);c.restore();}else c.fillText(g,x+w/2,gy);});wear(12,back);}
 else if(s.style==='neon'){const hue=['#ff9f8a','#ffd384','#9fe4da','#ffb1cf'][Math.floor(r()*4)];c.fillStyle='#2b2f47';c.fillRect(x,y,w,h);c.strokeStyle=hue;c.globalAlpha=.5;c.lineWidth=2.5;c.strokeRect(x+5,y+5,w-10,h-10);c.globalAlpha=1;fit(h*.66,w*.88);c.shadowColor=hue;c.shadowBlur=14;c.fillStyle=hue;c.fillText(text,x+w/2,y+h*.53);c.shadowBlur=0;c.fillStyle='#fff6e2';c.globalAlpha=.75;c.lineWidth=1;c.fillText(text,x+w/2,y+h*.53);c.globalAlpha=1;}
 else if(s.style==='plate'){ // an enamelled plate, its corners bolted, a little chipped
  const [back,front]=[['#f1ead6','#31564f'],['#3f7f77','#f6efdc'],['#f1ead6','#9a4034'],['#3d5f86','#f6efdc']][[...text].reduce((v,g)=>v+g.codePointAt(0),0)%4];c.fillStyle=back;c.fillRect(x,y,w,h);c.strokeStyle=front;c.lineWidth=Math.max(1.5,h*.045);const e=h*.09;c.strokeRect(x+e,y+e,w-e*2,h-e*2);
  c.fillStyle=front;fit(h*.56,w-h*.42);c.fillText(text,x+w/2,y+h*.53);c.fillStyle='#8a6a52';for(const [a,b] of [[.05,.12],[.95,.12],[.05,.88],[.95,.88]]){c.globalAlpha=.7;c.beginPath();c.arc(x+w*a,y+h*b,h*.03+1,0,7);c.fill();}c.fillStyle='#a5694a';for(let k=0;k<5;k++){c.globalAlpha=.2+.4*r();c.fillRect(x+r()*w,y+(r()<.5?0:h*.9),2+r()*7,h*.1);}c.globalAlpha=1;
 }
 else if(s.style==='chalk'){ // a school blackboard, wiped by hand and written on again
  c.fillStyle='#3c6153';c.fillRect(x,y,w,h);for(let k=0;k<26;k++){c.globalAlpha=.05;c.fillStyle='#f2f0e2';c.save();c.translate(x+r()*w,y+r()*h);c.rotate(-.3+r()*.6);c.fillRect(-w*.12,-h*.05,w*.24,h*.1);c.restore();}c.globalAlpha=1;c.fillStyle='#f6f3e4';fit(h*.44,w*.86);c.fillText(text,x+w/2,y+h*.5);c.globalCompositeOperation='source-atop';c.fillStyle='#3c6153';for(let k=0;k<w*h/26;k++){c.globalAlpha=.35*r();c.fillRect(x+r()*w,y+r()*h,1,1);}c.globalAlpha=1;c.globalCompositeOperation='source-over';c.strokeStyle='#b08f66';c.lineWidth=Math.max(3,h*.05);c.strokeRect(x,y,w,h);
 }
 else{const [back,front]=[[CREAM,INK],['#e9c98a',RED],[TEAL,CREAM],[ROSE,PLUM]][Math.floor(r()*4)];c.fillStyle=back;c.fillRect(x,y,w,h);c.fillStyle=front;c.globalAlpha=.85;c.fillRect(x,y,w,4);c.fillRect(x,y+h-4,w,4);fit(h*.62,w*.9);c.fillText(text,x+w/2,y+h*.53);c.globalAlpha=1;wear(22,back);}
 c.restore();
}
export function paintBaySigns(signs,light,floor,both=false){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=SHEET;const c=canvas.getContext('2d'),places=new Map(),data=[];
 const sized=signs.map((s,k)=>{const density=s.style==='mural'?26:s.style==='test'?38:s.style==='number'?26:s.style==='tall'?46:s.style==='road'?34:s.style==='plate'?92:s.style==='chalk'?88:s.style==='tale'?112:s.style==='raised'?72:s.style==='gable'?36:58,fine=s.fine||1/* read from close by */,w=Math.min(620,Math.round(s.w*density*fine)),h=Math.min(660,Math.round(s.h*density*fine));return {s,w,h,id:s.style+'|'+s.text+'|'+w+'x'+h,k};}).sort((a,b)=>b.h-a.h);
 let x=2,y=2,row=0,dropped=0;
 for(const q of sized){let p=places.get(q.id);if(!p){if(x+q.w+2>SHEET){x=2;y+=row+3;row=0;}if(y+q.h+2>SHEET){dropped++;continue;}p={x,y,w:q.w,h:q.h};places.set(q.id,p);paint(c,q.s,x,y,q.w,q.h,rand(q.k*91+7));x+=q.w+3;row=Math.max(row,q.h);}q.p=p;}
 for(const {s,p} of sized){if(!p)continue;
  if(s.style==='road'){ // painted on the street, following its slope; `yaw` is where the reader is walking
   const fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),n=4,at=(u,v)=>{const a=(u-.5)*s.w,b=(v-.5)*s.h,X=s.x-fz*a+fx*b,Z=s.z+fx*a+fz*b;return [X,floor(X,Z)+.07,Z,(p.x+u*p.w)/SHEET,(p.y+(1-v)*p.h)/SHEET,.38,0];};
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){const A=at(i/n,j/n),B=at((i+1)/n,j/n),D=at((i+1)/n,(j+1)/n),E=at(i/n,(j+1)/n);data.push(...A,...B,...D,...A,...D,...E);}continue;
  }
  const nx=Math.sin(s.yaw),nz=Math.cos(s.yaw),rx=nz*s.w/2,rz=-nx*s.w/2,facing=Math.max(0,nx*light[0]+nz*light[2]),shine=s.style==='neon'||s.style==='test'?1:s.style==='noren'?.35:s.style==='tale'?.24:0,o=.02;
  const at=(u,v)=>[s.x+rx*u+nx*o,s.y+s.h/2*v,s.z+rz*u+nz*o,(p.x+(u+1)/2*p.w)/SHEET,(p.y+(1-v)/2*p.h)/SHEET,facing,shine],A=at(-1,-1),B=at(1,-1),D=at(1,1),E=at(-1,1);data.push(...A,...B,...D,...A,...D,...E);
  // Seen from behind, a hanging sign reads the right way round there too; paint on a wall and a blackboard have no back.
  if(both&&!['number','paint','chalk','raised','gable'].includes(s.style)){const back=(u,v)=>[s.x-rx*u-nx*o,s.y+s.h/2*v,s.z-rz*u-nz*o,(p.x+(u+1)/2*p.w)/SHEET,(p.y+(1-v)/2*p.h)/SHEET,Math.max(0,-nx*light[0]-nz*light[2]),shine],A=back(-1,-1),B=back(1,-1),D=back(1,1),E=back(-1,1);data.push(...A,...B,...D,...A,...D,...E);}}
 return {canvas,data:new Float32Array(data),count:data.length/7,dropped,used:y+row};
}
