// Frame-mounted clock hammers. Local X points inward. Z is the bearing axis.
// At zero travel the crown of the striker is tangent to the soundbow.
function makeHammer(azimuth,scale){
 const base=group(scene);base.rotation.y=azimuth
 const slope=Math.atan2(.662-.61,1.592-1.515)
 const sn=Math.sin(slope),cs=Math.cos(slope),reach=.64
 const tip=.145*scale,px=-.662-cs*tip-sn*reach,py=-1.592+sn*tip-cs*reach
 const stand=group(base,px,py,0)
 const arm=group(stand)
 arm.userData.slope=slope
 const forging=group(arm);forging.rotation.z=-slope
 // Turned hammer with domed face, tapered heel, collars and wedge.
 const head=group(forging,0,reach,0);head.rotation.z=-pi/2;head.scale.setScalar(scale)
 function turn(p,m,points){
  return mesh(p,new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),40),m)
 }
 const striker=turn(head,iron,[[0,-.139],[.064,-.139],[.079,-.126],[.081,-.104],[.074,-.096],[.073,-.073],[.091,-.04],[.099,.052],[.097,.087],[.088,.111],[.065,.13],[.037,.141],[.012,.1445],[0,.145]])
 for(let y of [-.088,.069])hoop(head,gold,0,y,0,y>0?.098:.074,.004).rotation.x=pi/2
 // The section varies along the shank, broadening into the eye and socket.
 const shaft=turn(forging,iron,[[.053,.018],[.055,.065],[.04,.119],[.025,.23],[.023,.445],[.034,.514],[.041,.544],[.04,.627]])
 shaft.scale.z=.72
 cyl(forging,gold,0,.525,0,.043,.017)
 box(forging,iron,0,reach+.103*scale,0,.056,.031,.047)
 function pin(p,m,z,r,l,n=32){const part=cyl(p,m,0,0,z,r,l,n);part.rotation.x=pi/2}
 pin(arm,iron,0,.083,.105);pin(stand,gold,0,.043,.31)
 for(let s of [-1,1]){
  const cheek=group(stand,0,0,s*.094)
  pin(cheek,iron,0,.093,.058)
  box(cheek,iron,0,-.073,0,.18,.146,.058)
  pin(stand,iron,s*.16,.056,.04,6)
  pin(stand,gold,s*.13,.068,.018)
  for(let z of [-.125,.125])cyl(stand,iron,s*.145,-.125,z,.03,.075,6)
 }
 box(stand,iron,0,-.168,0,.38,.064,.34)
 // The foot is bolted to a stationary oak bearer on the left sill.
 const height=2.49+py-.2
 box(stand,wood,0,-.2-height/2,0,.32,height,.30)
 box(stand,iron,0,-.2-height+.03,0,.345,.06,.33)
 // Keep local samples of the striking face before the renderer batches meshes.
 arm.updateWorldMatrix(true,true)
 const toPivot=arm.matrixWorld.clone().invert().multiply(striker.matrixWorld)
 const vertices=striker.geometry.attributes.position
 const face=[]
 for(let i=0;i<vertices.count;i+=1){
  if(vertices.getY(i)>.085 && Math.floor(i/14)%4===0)
   face.push(new V().fromBufferAttribute(vertices,i).applyMatrix4(toPivot))
 }
 arm.userData.face=face
 const coil=[]
 for(let i=0;i<=180;i++){
  const t=i/180
  coil.push(new V(-.105+.052*Math.cos(t*18*pi),-.073+.052*Math.sin(t*18*pi),-.078+t*.156))
 }
 mesh(stand,new T.TubeGeometry(new T.CatmullRomCurve3(coil),180,.007,6,false),iron)
 box(arm,iron,-.145,0,0,.28,.044,.047)
 pin(group(arm,-.275,0,0),gold,0,.036,.056)
 arm.userData.tip=new V(tip,reach,0).applyAxisAngle(new V(0,0,1),-slope)
 arm.userData.base=base
 return arm
}

// Find the first contact against the outer lathe profile for a fixed pivot.
// Only needed during the brief stroke, never to position an idle hammer.
function strikeAngle(arm,tilt){
 const pivot=arm.parent.matrixWorld
 const toBell=new T.Matrix4().makeRotationX(-tilt).multiply(pivot)
 const v=new V(),axis=new V(0,0,1)
 function touches(rotation){
  for(const sample of arm.userData.face){
   v.copy(sample).applyAxisAngle(axis,rotation).applyMatrix4(toBell)
   for(let j=1;j<=18;j++){
    const [r,y]=profile[j], [r0,y0]=profile[j-1]
    if(v.y<=y0 && v.y>=y){
     if(Math.hypot(v.x,v.z)<=r0+(r-r0)*(v.y-y0)/(y-y0))return true
     break
    }
   }
  }
  return false
 }
 let lo=-.24,hi=.2
 if(!touches(lo))return null
 for(let k=0;k<11;k++){
  const mid=(lo+hi)/2
  if(touches(mid))lo=mid
  else hi=mid
 }
 return hi
}
