// Headstock-mounted clock hammers. Local X points inward. Z is the bearing axis.
// At zero travel the crown of the striker is tangent to the soundbow.
function makeHammer(azimuth,scale){
 const base=group(swing);base.rotation.y=azimuth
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
 turn(head,iron,[[0,-.139],[.064,-.139],[.079,-.126],[.081,-.104],[.074,-.096],[.073,-.073],[.091,-.04],[.099,.052],[.097,.087],[.088,.111],[.065,.13],[.037,.141],[.012,.1445],[0,.145]])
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
 // A rigid hanger carries the pivot with the shell through the whole arc.
 const foot=new V(px-.12,py-.17,-.135).applyAxisAngle(new V(0,1,0),azimuth)
 const top=new V(-.91,.055,Math.sign(azimuth)*.172)
 const link=foot.clone().sub(top)
 const hanger=box(swing,iron,0,0,0,.068,link.length,.054)
 hanger.position.lerpVectors(top,foot,.5)
 hanger.quaternion.setFromUnitVectors(new V(0,1,0),link.normalize())
 axle(swing,gold,top.x,top.y,top.z,.048,.17,6)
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
