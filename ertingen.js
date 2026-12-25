// Ertingen Glockenscheune. Dimensions estimated from the fixed camera.
function strut(parent,mat,a,b,w,d=w){
 const dir=new V(...b).sub(new V(...a))
 const mid=new V(...a).addScaledVector(dir,.5)
 const bar=box(parent,mat,...mid.toArray(),dir.length(),w,d)
 bar.quaternion.setFromUnitVectors(new V(1,0,0),dir.normalize())
 return bar
}
function buildBarn(){
 workshop()
 bronze.metalness=.25
 bronze.roughness=1.65
 bronze.color.setHex(0xe4f0ff)
 const plaster=new T.MeshStandardMaterial({color:0xcac4af,roughness:1})
 const slate=new T.MeshStandardMaterial({color:0x783c28,roughness:.92})
 const pine=wood
 const turf=new T.MeshStandardMaterial({color:0x617143})
 box(scene,turf,0,-8.04,0,200,.25,200)
 box(scene,stone,0,-7.91,0,12,.22,20)
 // Open central bay under the loft. The short headstock carries paired straps.
 axle(swing,iron,0,0,0,.074,2.77)
 box(swing,wood,0,.07,0,2.04,.36,.48)
 box(swing,wood,0,.31,0,1.22,.14,.46)
 cyl(swing,iron,0,-.224,0,.15,.095)
 for(const s of [-1,1]){
  for(const z of [-.25,.25]){
   strut(swing,iron,[s*.115,-.215,z],[s*.31,.396,z],.05,.043)
   cyl(swing,iron,s*.31,.41,z,.043,.05,6)
  }
  box(swing,iron,s*.31,.39,0,.071,.036,.57)
  cyl(swing,iron,s*.115,-.205,0,.037,.56).rotation.x=pi/2
  box(scene,pine,1.58*s,-.18,0,16,.33,.31).rotation.y=pi/2
  box(scene,iron,s*1.35,-.11,0,.32,.086,.37)
  axle(scene,iron,s*1.2,0,0,.125,.23)
  for(const z of [-7,-3,3,7]){
   box(scene,wood,1.58*s,-4,z,7.61,.3,.3).rotation.z=pi/2
   strut(scene,pine,[s*1.58,-2,z],[s*1.58,-.34,z-Math.sign(z)*.85],.17)
  }
  for(let i=0;i<14;i++)box(scene,pine,s*(1.9+i*.3),.038,0,16,.07,.29).rotation.y=pi/2
  box(scene,plaster,s*5.6,-5.7,0,.21,4.2,16)
  for(let i=-20;i<=20;i++)box(scene,wood,s*5.6,-1.45,i*.39,4.3,.345,.13).rotation.z=pi/2
  for(let i=0;i<20;i++)box(scene,slate,s*(.145+i*.29),3.7-i*.158,0,17,.106,.36).rotation.set(0,pi/2,-s*.5,"ZXY")
  for(let z=-8;z<=8;z+=2)strut(scene,wood,[0,3.55,z],[s*5.87,.36,z],.16)
 }
 for(let z of [-7,-3,3,7])box(scene,pine,0,-.56,z,11.3,.39,.33)
 for(let z of [-8,8]){
  for(let i=-14;i<=14;i++){
   const h=11.4-Math.abs(i)*.212, gap=i>=3&&i<10?5:0
   box(scene,wood,i*.39,floorY+(h+gap)/2,z,h-gap,.38,.16).rotation.z=pi/2
  }
  box(scene,pine,0,0,z*.98,11.3,.16,.13)
  for(const x of [.965,3.71])box(scene,wood,x,-5.27,z*1.012,5.08,.16,.18).rotation.z=pi/2
  box(scene,wood,2.34,-2.68,z*1.012,3.02,.18,.19)
  for(const side of [-1,1]){
   const leaf=group(scene,2.34+side*1.38,-5.27,z*1.023)
   leaf.rotation.y=-side*Math.sign(z)*.54
   for(let j=0;j<6;j++)box(leaf,wood,side*(j+.5)*.218,0,0,5,.214,.09).rotation.z=pi/2
   for(let y of [-1.97,1.97])box(leaf,iron,side*.65,y,.064,1.27,.09,.04)
   strut(leaf,wood,[0,-1.92,.072],[side*1.25,1.92,.072],.112,.065)
  }
 }
 const leafMat=new T.MeshStandardMaterial({map:foliage,alphaTest:.47,side:T.DoubleSide,roughness:1})
 for(let i=0;i<200;i++){
  const a=i*2.4,r=66+10*Math.sin(i*17),h=12+5*Math.cos(i*13)
  for(let n=0;n<3;n++)mesh(scene,new T.PlaneGeometry(h*.66,h),leafMat,r*Math.cos(a),-7.9+h/2,r*Math.sin(a)).rotation.y=n*pi/3
 }
 const gravel=new T.MeshStandardMaterial({color:0xb39c7c})
 box(scene,gravel,2.33,-7.91,0,3.7,.05,95)
 for(const side of [-1,1]){
  box(scene,wood,side*5.73,-3.65,0,16.3,.21,.23).rotation.y=pi/2
  box(scene,wood,side*5.73,.26,0,16.6,.24,.25).rotation.y=pi/2
  for(let z=-6;z<=6;z+=3){
   box(scene,wood,side*5.74,-1.6,z,4.1,.19,.19).rotation.z=pi/2
   box(scene,iron,side*5.73,-5.45,z,1.35,1.38,.11).rotation.y=pi/2
   for(let y of [-6.15,-4.75,-5.45])box(scene,wood,side*5.83,y,z,1.54,.085,.12).rotation.y=pi/2
   for(let dz of [-.7,0,.7])box(scene,wood,side*5.83,-5.45,z+dz,1.48,.093,.1).rotation.z=pi/2
  }
  for(let i=0;i<24;i++)box(scene,wood,side*9,-6.8,i-12,2.18,.13,.14).rotation.z=pi/2
  for(let y of [-7.15,-6.05])box(scene,wood,side*9,y,0,24,.14,.08).rotation.y=pi/2
 }
 const rack=group(scene,-2,-5.12,-6.8);rack.rotation.z=.18
 for(let x of [-.43,.43])box(rack,pine,x,0,0,5.55,.085,.1).rotation.z=pi/2
 for(let i=-6;i<=6;i++)box(rack,pine,0,i*.39,0,.88,.064,.08)
 for(let i=0;i<10;i++)strut(scene,i%2?pine:wood,[-3-i*.15,-7.8,-5],[-3.7-i*.15,-3-i*.16,-6],.14,.085)
 for(let i=0;i<5;i++)hoop(scene,rope,.2+i*.024,-5.7,-7.66,.48+i*.012,.025).scale.y=1.6
 add(scene,new T.HemisphereLight(0xfff4e3,0xc0ad98,1.04))
}
function barnRope(){
 for(const [r,y] of [[.45,-.665],[.464,-.85],[.61,-1.52],[.625,-1.54]])hoop(swing,bronze,0,y,0,r,.005).rotation.x=pi/2
 box(tongue,iron,0,-1.55,0,.19,.14,.11)
 for(let x of [-.05,.05])cyl(tongue,iron,x,-1.55,.063,.021,.021,6).rotation.x=pi/2
 box(swing,iron,1.27,0,.59,.071,.07,1.24)
 hoop(swing,iron,1.27,0,1.19,.052,.014)
 cord.position.set(0,0,0)
 cyl(grip,rope,0,-3.15,0,.016,6.3)
 for(let i=0;i<5;i++)cyl(grip,rope,0,-.075-i*.025,0,.027,.023)
 hoop(grip,rope,0,-6.3,0,.087,.016).scale.y=2.15
}
function moveCord(){
 grip.position.set(1.27,-1.19*Math.sin(angle),1.19*Math.cos(angle))
}
// Mirrored local Y keeps a positive rest angle for the overhead pivots.
function smallHammer(side){
 const base=group(scene);base.rotation.y=side*.205
 const stand=group(base,-.95,-.96,0)
 box(stand,iron,0,.33,0,.064,.75,.064)
 strut(stand,iron,[0,.64,0],[-.56,.8,0],.066)
 cyl(stand,iron,0,0,0,.06,.153,12).rotation.x=pi/2
 const hinge=group(stand);hinge.scale.y=-1
 const arm=group(hinge)
 strut(arm,iron,[0,0,0],[-.215,.46,0],.039,.056)
 strut(arm,iron,[-.215,.46,0],[.24,.60,0],.046,.055)
 const r=side===1?.061:.053
 const head=ball(arm,iron,.288-r*.83,.632-r*.56,0,r)
 const face=[],v=head.geometry.attributes.position
 for(let i=0;i<v.count;i+=4)face.push(new V().fromBufferAttribute(v,i).add(head.position))
 arm.userData.face=face
 return arm
}
function barnViews(){
 document.title=document.querySelector('h1').textContent='Ertingen Bells'
 const names={belfry:'Middle bell',hammers:'Small hammers',wheel:'Rope lever',under:'Under the bell',floor:'Barn floor',outside:'Barn exterior'}
 for(const key in views)if(!names[key])delete views[key]
 $('view').replaceChildren(...Object.entries(names).map(([v,label])=>new Option(label,v)))
 Object.assign(views,{
  belfry:{yaw:-.11,pitch:-.39,x:.18,y:1,r:5,fov:43},
  hammers:{yaw:-.95,pitch:-.23,x:-.80,y:1.28,r:2.55,fov:38},
  wheel:{yaw:.83,pitch:-.26,x:.91,y:.62,r:3.72,fov:48},
  floor:{yaw:-.024,pitch:-.23,x:.45,y:3.52,r:6.9,fov:76},
  outside:{yaw:.56,pitch:-.10,x:0,y:2,r:32,fov:46}
 })
}
function barnCamera(aspect){
 const outside=exterior.visible
 pitch=T.MathUtils.clamp(pitch,view===views.under?-1.54:outside?-.38:-.78,outside?.12:.025)
 const r=outside?Math.max(20,view.r*zoom):Math.min(view.r*zoom,(5.35-Math.abs(view.x))/Math.max(.01,Math.abs(Math.sin(yaw))),7.3)
 camera.fov=Math.min(105,view===views.floor&&aspect<.8?81:view.fov*Math.max(1,Math.pow(.98/aspect,.79)))
 camera.updateProjectionMatrix()
 camera.position.set(view.x+r*Math.sin(yaw)*Math.cos(pitch),Math.max(-7.12,r*Math.sin(pitch)-view.y),r*Math.cos(yaw)*Math.cos(pitch))
 camera.lookAt(view.x,-view.y,0);camera.updateMatrixWorld()
}

// Workshop fittings visible around the ringing bay.
function workshop(){
 const paint=color=>new T.MeshStandardMaterial({color,roughness:.78})
 const blue=paint(0x246585),green=paint(0x306048),rust=paint(0x82341c)
 const enamel=paint(0xabaea2),dark=paint(0x252729),glass=paint(0x80939a)
 const lamp=paint(0xffe9ba);lamp.emissive.setHex(0xffe1ad)
 const tube=(m,points,r)=>mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new V(...v))),36,r,7,false),m)
 // Ties and bolted hangers over the opening
 for(const s of [-1,1]){
  for(let z of [-1.45,.82]){
   box(scene,iron,s*1.6,-.38,z,.58,.055,.1)
   for(let dx of [-.24,.24]){
    cyl(scene,iron,s*1.6+dx,-.18,z,.016,.68)
    cyl(scene,iron,s*1.6+dx,-.435,z,.035,.067,6)
    cyl(scene,iron,s*1.6+dx,-.4,z,.049,.015)
   }
  }
  for(const z of [-3,3]){
   box(scene,iron,s*1.58,-.87,z,.32,.12,.32)
   for(const y of [-.85,-1.92])axle(scene,iron,s*1.58,y,z,.057,.38,6)
  }
  for(let i=0;i<5;i++){
   const x=s*(2.18+i*.72)
   box(scene,wood,x,-.11,0,16,.21,.17).rotation.y=pi/2
  }
  for(let z of [-6,-3,0,3,6]){
   box(scene,wood,s*5.31,-4,z,7.7,.26,.23).rotation.z=pi/2
   strut(scene,wood,[s*5.3,-2.36,z],[s*3.26,-.49,z],.21)
   box(scene,glass,s*5.46,-5.22,z,.047,1.56,1.38)
   for(let dz of [-.73,0,.73])box(scene,wood,s*5.39,-5.22,z+dz,1.7,.093,.083).rotation.z=pi/2
   for(let y of [-6.03,-5.22,-4.41])box(scene,wood,s*5.39,y,z,.14,.08,1.53)
   box(scene,wood,s*5.3,-6.12,z,.36,.105,1.72)
  }
  for(const y of [-7.54,-3.65,-2.53])box(scene,wood,s*5.25,y,0,16,.17,.16).rotation.y=pi/2
  for(let z=-7;z<=7;z++)box(scene,wood,s*5.23,-3.12,z,1.2,.073,.075).rotation.z=pi/2
  for(let z of [-4.6,4.6]){
   cyl(scene,iron,s*3,-.67,z,.022,1.26)
   cyl(scene,dark,s*3,-1.32,z,.074,.16)
   mesh(scene,new T.CylinderGeometry(.085,.29,.17,24),green,s*3,-1.45,z)
   ball(scene,lamp,s*3,-1.55,z,.093)
  }
 }
 // Rear bench, drawers, vise, timber offcuts, shelves and tool rack
 for(const x of [-.24,3.98]){
  const bench=group(scene,x,-7.77,-6.54)
  for(const dx of [-1,1])for(const z of [-.39,.39])box(bench,green,dx,.72,z,1.45,.115,.115).rotation.z=pi/2
  for(const y of [.23,1.45])box(bench,wood,0,y,0,2.38,.14,1.06)
  for(let i=0;i<3;i++){
   box(bench,green,-.5,1.21-i*.27,0,.89,.24,.8)
   box(bench,iron,-.5,1.21-i*.27,.44,.28,.044,.08)
  }
  cyl(bench,iron,.6,1.58,.33,.2,.13)
  box(bench,blue,.6,1.75,.34,.31,.23,.47)
  for(const z of [.16,.54])box(bench,iron,.6,1.89,z,.35,.14,.1)
  axle(bench,iron,.6,1.71,.65,.022,.56)
  for(let i=0;i<4;i++)cyl(bench,[rust,enamel,green,iron][i],-.9+i*.24,1.69,-.23,.1,.33)
 }
 for(let y of [-4,-3.15,-2.3,-1.45]){
  box(scene,wood,-.9,y,-7.44,6.6,.089,.66)
  for(let j=0;j<7;j++){
   let x=-3.7+j*.85
   if((j+Math.floor(y))%3===0)continue
   box(scene,j%2?wood:green,x,y+.25,-7.45,.71,.415,.51)
   box(scene,enamel,x,y+.27,-7.18,.225,.093,.016)
  }
 }
 for(let i=0;i<11;i++){
  const z=-4+i*.7,y=-4.5-.22*Math.sin(i)
  cyl(scene,wood,-5.04,y-.6,z,.036,1.32)
  box(scene,iron,-5.04,y,z,.115,.127,.35)
  box(scene,iron,-5.12,y-.2,z,.33,.04,.05)
 }
 for(const [x,y,z,m] of [[-1,-5.13,-6.98,green],[3.57,-4.22,-7.14,blue],[-2.3,-6.78,-5.34,iron]]){
  axle(scene,wood,x,y+.58,z,.043,.33)
  for(let i=0;i<7;i++)hoop(scene,m,x+.035*Math.sin(i),y,z+i*.044,.39+.033*Math.cos(i),.023).scale.y=1.54
  tube(m,[[x+.36,y,z+.25],[x+.33,y-.45,z+.3],[x+.48,y-.97,z+.24],[x+.39,y-1.42,z+.3]],.026)
 }
 for(let i=0;i<9;i++){
  const x=2.4+i*.245
  strut(scene,i%3?wood:enamel,[x,-7.79,-4.1],[x+.47,-3.74+.7*Math.cos(i),-5.3],.19,.079)
 }
 for(const x of [-4,4]){
  for(let i=0;i<6;i++)strut(scene,wood,[x,-7.78,i*.32],[x+.45,-2.9+.3*i,i*.32+.35],.26,.085)
  for(let y of [-7.3,-6.8,-6.3])box(scene,wood,x,y,3.8,1.46,.49,.93)
 }
 // Painted clock linkage, feed rods and bearing bolts on the hammer side
 box(scene,iron,-1.44,-.58,0,.22,.52,.86)
 for(let z of [-.31,.31]){
  axle(scene,iron,-1.29,-.58,z,.076,.14,6)
  strut(scene,iron,[-1.42,-.8,z],[-.99,-.92,z*.65],.044)
  cyl(scene,enamel,-1.34,-1.04,z,.011,.59)
 }
 for(let z of [-3,3]){
  box(scene,wood,0,-.8,z,3.8,.14,.23)
  for(const x of [-1.58,1.58])cyl(scene,iron,x,-.79,z+.141,.065,.057,6).rotation.x=pi/2
 }
 for(let z of [-8.15,8.15]){
  for(const y of [-2.46,.02])box(scene,wood,0,y,z,11.44,.2,.15)
  for(const s of [-1,1]){
   strut(scene,wood,[s*5.65,.53,z],[0,3.61,z],.19)
   strut(scene,wood,[s*5.35,-2.4,z],[s*3.1,-.05,z],.145)
   box(scene,wood,s*5.54,-3.66,z,8.28,.19,.19).rotation.z=pi/2
  }
  box(scene,dark,0,1.29,z,1.32,1.58,.085)
  for(let i=0;i<8;i++)box(scene,wood,0,.62+i*.19,z*1.009,1.33,.115,.135).rotation.x=.4
 }
}
