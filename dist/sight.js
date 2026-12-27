// What the eye can see: every batch of the scenery is a circle on the ground, tested against the wedge of the view.
// The first island draws by it, the far islands are handed `visible`, and tests/weigh.js weighs their views with it.
// No DOM, WebGL or audio.
export function createSight(degrees){
 const half=Math.tan(degrees*Math.PI/360);let x=0,z=0,cos=1,sin=0,tangent=half,padding=Math.hypot(1,half);
 return {
  // Stand at the eye, for a picture of this shape (width over height). Called once before each picture.
  face(eye,aspect){x=eye.x;z=eye.z;cos=Math.cos(eye.yaw);sin=Math.sin(eye.yaw);tangent=half*aspect;padding=Math.hypot(1,tangent);},
  visible(b,range=1450){
   const dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz);if(d>=range+b.r)return false;if(d<b.r)return true;
   const forward=-dx*sin-dz*cos,side=dx*cos-dz*sin;
   return forward>-b.r&&Math.abs(side)<=Math.max(0,forward)*tangent+b.r*padding;
  }
 };
}
