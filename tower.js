'use strict'
const sun=add(scene,new T.DirectionalLight(0xffdca0,9.5),-1.85,2.35,-5)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-3,right:3,bottom:-3,top:3,near:.1,far:14});sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.004;sun.shadow.bias=-.00015
add(scene,new T.HemisphereLight(0xc3d3ee,0x755847,.19))
add(scene,new T.DirectionalLight(0xffedce,1.72),3,1.15,3.8)
// Stone arcade
// Land Tirol 0.5 m surface minus terrain at the spire gives ~52 m.
// Estimate the axle in the lower paired openings, not at the roofline.
const towerHeight=52.3/.56, floorY=ertingen?-7.8:-35.4,eyeY=floorY+2.85
const houses=[],grounds=group(scene)
const shaft=group(scene),exterior=group(scene)
const interior=group(scene,180,0,0),art=tex(sanctuaryArt)
const walls=[]
if(!ertingen){
mieders(exterior)
buildNave(interior)
const door=wood.clone();door.color.setHex(0x584137)
for(let side=0;side<4;side++){
 const bay=group(shaft)
 bay.rotation.y=side*pi/2
 for(let level=0;level<5;level++){
  const y=-3.4-level*6.4,bottom=y-6.4
  const entrance=level===4&&side===2
  const width=entrance?2.45:.73,height=entrance?4.05:2.55
  const sill=bottom+(entrance?0:1.55)
  // Deep reveals in the wall leave real openings for daylight.
  if(level>0 && !entrance && (side!==0 && side!==2 || level===1)){
   box(bay,stone,0,y-3.2,-4,8,6.42,.55)
  }else if(level>0){
   for(const s of [-1,1]){
    box(bay,stone,s*(2+width/4),y-3.2,-4,4-width/2,6.42,.55)
   }
   if(!entrance)box(bay,stone,0,bottom+.775,-4,width,1.56,.55)
   const lintel=y-sill-height
   box(bay,stone,0,y-lintel/2,-4,width,lintel+.01,.55)
   if(entrance){
    for(let n=0;n<10;n++)box(bay,door,(n-4.5)*.245,sill+2,-4.16,4.04,.24,.14).rotation.z=pi/2
   }else{
    box(bay,iron,0,sill+height/2,-4,.048,height,.05)
    box(bay,iron,0,sill+height*.56,-4,width,.06,.05)
   }
  }else box(bay,stone,0,-8.92,-4,8,1.82,.55)
  // Timber ring beams with knee braces and an open rope well.
  box(bay,wood,0,y,-3.04,7.44,.32,.28)
  box(bay,wood,0,y+.19,-3.32,7.48,.10,.76)
  for(const x of [-2.95,2.95]){
   box(bay,wood,x,y-3.2,-3.1,6.42,.22,.23).rotation.z=pi/2
   box(bay,wood,x*.8,y-.68,-3.04,1.81,.16,.17).rotation.z=Math.sign(x)*-.79
   box(bay,iron,x,y-.22,-3.03,.27,.39,.29)
   cyl(bay,iron,x,y-.24,-2.86,.058,.07,6).rotation.x=pi/2
  }
  if(side===3){
   for(const x of [-.42,.42])box(bay,wood,x,y-3.2,-2.77,6.42,.1,.11).rotation.z=pi/2
   for(let j=0;j<16;j++)box(bay,wood,0,y-j*.4,-2.76,.86,.066,.075)
  }
 }
}
cyl(shaft,rope,1.66,(-6+floorY)/2,1.326,.024,-floorY-6)

for(let i=0;i<4;i++){
 let wall=group(scene);walls.push(wall);wall.rotation.y=i*pi/2
 for(let s of [-1,1]){
 box(wall,stone,3.15*s,0,-4,2.1,7,.55)
 box(wall,wood,0,2.4*s,-3.6,8,.28,.32)
 }
 box(wall,stone,0,-5.05,-4,8,6,.55)
 for(let y of [-2.08,-3.55,-5.7])box(wall,wood,0,y,-3.55,8,.21,.23)
 for(let x of [-3.45,-1.9,1.9,3.45])box(wall,wood,x,-3.7,-3.53,4.5,.19,.21).rotation.z=pi/2
 for(let k=0;k<19;k++){
 let a=(k+.5)*pi/19
 box(wall,stone,2.3*Math.cos(a),.18+2.3*Math.sin(a),-4,.47,.39,.62).rotation.z=a
 }
 box(wall,stone,0,3,-4,4.2,1.1,.55)
}
for(let s of [-1,1]){
 for(let i=-6;i<=6;i++)box(scene,wood,0,(s>0?3:floorY),i*.64,8,.1,.633)
 let x=s<0?-1.68:1.22
 box(scene,wood,x,-1.42,0,3.15,.24,.31).rotation.z=pi/2
 for(let t of [-1,1]){
 let beam=group(scene,x,-1.39,t*.85);beam.rotation.x=-t*.54
 box(beam,wood,0,0,0,3.35,.24,.28).rotation.z=pi/2
 for(let y of [1.32,-1.3])axle(beam,iron,0,y,0,.056,.29,6)
 }
 box(scene,iron,x,0,0,.29,.28,.34)
 axle(scene,iron,x,0,0,.175,.325)
 box(scene,wood,x,-2.65,0,.35,.32,4)
}
for(let x of [-3,-2,-1,0,1,2,3])box(scene,wood,x,2.7,0,8,.36,.25).rotation.y=pi/2
for(let x of [-1.68,1.12]){
 box(scene,wood,x,-2.73,0,.34,.32,7.3)
 for(let z of [-3.25,3.25])box(scene,wood,z>0?Math.sign(x)*2.12:x,-4.35,z,3.4,.28,.3).rotation.z=pi/2
}
// Bolt plates, braced gallery and a coiled spare rope.
for(const x of [-1.85,1.68])box(scene,wood,x,-2.91,3.3,x<0?.73:1.37,.21,.33)
for(const x of [-1.68,1.22]){
 for(const y of [-.213,-2.42]){
  box(scene,iron,x,y,0,.257,.117,.327)
  for(const s of [-1,1])cyl(scene,iron,x+s*.072,y,.18,.029,.045,6).rotation.x=pi/2
 }
 for(const z of [-1.65,1.65]){
  box(scene,iron,x,-2.65,z,.366,.336,.145)
  axle(scene,iron,x,-2.65,z,.052,.408,6)
 }
}
for(const x of [-1.68,1.12]){
 let brace=group(scene,x,-3.43,-2.52)
 brace.rotation.x=.79
 box(brace,wood,0,0,0,1.94,.165,.20).rotation.z=pi/2
 for(let y of [-.76,.76])axle(brace,iron,0,y,0,.06,.24,6)
}
for(let i=0;i<8;i++){
 const coil=mesh(scene,new T.TorusGeometry(.325+.026*Math.sin(i),.024,7,48),rope,.39+.024*Math.cos(i),-4.56,-3.2+i*.038)
 coil.scale.y=1.65
}
cyl(scene,iron,.39,-4.06,-3.23,.047,.79).rotation.x=pi/2
box(scene,wood,.39,-4.07,-3.53,.61,.22,.21)
for(let x of [-.22,.22])cyl(scene,iron,.39+x,-4.06,-3.39,.039,.096,6).rotation.x=pi/2
const ladder=group(scene,-.91,-4.24,-2.23);ladder.rotation.x=-.24
for(let x of [-.36,.36])box(ladder,wood,x,0,0,4.4,.08,.12).rotation.z=pi/2
for(let y=-1.85;y<2;y+=.38)box(ladder,wood,0,y,0,.72,.07,.08)
}
const swing=group(scene)
if(ertingen)buildBarn()
else {
axle(swing,iron,0,0,0,.104,3.74)
box(swing,wood,0,.06,0,1.92,.34,.43)
for(let i=0;i<4;i++)box(swing,iron,0,.28+i*.084,0,1.12,.077,.37)
for(let s of [-1,1]){
 for(let z of [-.167,.167]){
 box(swing,iron,s*.42,.16,z,.084,.79,.119)
 cyl(swing,iron,s*.42,.59,z,.064,.073,6)
 }
 box(swing,iron,s*.42,.54,0,.09,.04,.47)
 // Two pairs of cast ears with iron crosspins and retaining straps.
 for(const z of [-.079,.079]){
  const arch=new T.CatmullRomCurve3([new V(s*.065,-.266,z),new V(s*.095,-.154,z),new V(s*.18,-.135,z),new V(s*.248,-.167,z),new V(s*.274,-.28,z)])
  mesh(swing,new T.TubeGeometry(arch,22,.031,10,false),bronze)
 }
 cyl(swing,iron,s*.174,-.188,0,.026,.555).rotation.x=pi/2
 for(const z of [-.24,.24]){
  box(swing,iron,s*.174,.032,z,.064,.505,.039)
  cyl(swing,iron,s*.174,-.188,z*1.155,.036,.027,6).rotation.x=pi/2
 }
 box(swing,iron,s*.174,.25,0,.068,.04,.5)
 const ear=new T.CatmullRomCurve3([new V(0,-.26,s*.052),new V(0,-.149,s*.108),new V(0,-.146,s*.195),new V(0,-.269,s*.248)])
 mesh(swing,new T.TubeGeometry(ear,20,.034,10,false),bronze)
 for(let x of [.43,.83])cyl(swing,iron,x*s,.06,.24,.045,.045,6).rotation.x=pi/2
}
cyl(swing,bronze,0,-.222,0,.088,.097)
}
const profile=[[.035,-.25],[.24,-.26],[.32,-.28],[.374,-.318],[.403,-.365],[.422,-.425],[.437,-.52],[.451,-.68],[.463,-.85],[.482,-1.05],[.505,-1.19],[.532,-1.31],[.567,-1.42],[.61,-1.515],[.662,-1.592],[.735,-1.671],[.818,-1.74],[.85,-1.767],[.85,-1.79],[.782,-1.79],[.713,-1.745],[.641,-1.696],[.576,-1.635],[.53,-1.55],[.491,-1.43],[.452,-1.22],[.427,-1.05],[.402,-.76],[.385,-.53],[.37,-.43],[.34,-.383],[.29,-.35],[.035,-.326]]
mesh(swing,new T.LatheGeometry(profile.slice().reverse().map(p=>new T.Vector2(...p)),160),bronze)
if(!ertingen)for(let [r,y] of [[.421,-.43],[.436,-.52],[.447,-.65],[.451,-.68],[.568,-1.42],[.58,-1.45],[.821,-1.746]])hoop(swing,gold,0,y,0,r,.009).rotation.x=pi/2
const tongue=group(swing,0,-.325,0)
cyl(tongue,iron,0,-.69,0,.033,1.38);ball(tongue,iron,0,-1.38,0,.112)
cyl(tongue,iron,0,-1.525,0,.029,.21)
const cord=group(scene,1.66,0,1.326)
const grip=group(cord)
if(ertingen)barnRope()
else {
const wheel=group(swing,1.66,0,0)
for(let x of [-.049,.049])hoop(wheel,wood,x,0,0,1.29,.049).rotation.y=pi/2
hoop(wheel,rope,0,0,0,1.326,.032).rotation.y=pi/2
for(let i=0;i<4;i++){
 const g=group(wheel);g.rotation.x=i*pi/4
 box(g,wood,0,0,0,2.54,.087,.109).rotation.z=pi/2
 for(let s of [-1,1])axle(g,iron,0,s*1.28,0,.035,.203,6)
}
axle(wheel,iron,0,0,0,.188,.23);axle(wheel,gold,0,0,0,.084,.27,8)
for(let i=0;i<3;i++){
 const path=[]
 for(let k=0;k<=540;k++){
  const theta=i*2*pi/3+k*.41
  path.push(new V(.014*Math.cos(theta),-k/90,.014*Math.sin(theta)))
 }
 mesh(cord,new T.TubeGeometry(new T.CatmullRomCurve3(path),540,.0145,6,false),rope)
}
cyl(grip,red,0,0,0,.067,.74)
for(let i=-17;i<=17;i++)mesh(grip,new T.TorusGeometry(.064,.006,5,24),red,0,i*.021,0).rotation.x=pi/2
for(let s of [-1,1])for(let i=0;i<3;i++)cyl(grip,rope,0,s*(.37+.018*i),0,.054-i*.009,.019)
box(scene,wood,-1.36,-2.65,0,.66,.32,1.22)
}
const arms=ertingen?[smallHammer(-1),smallHammer(1)]:[makeHammer(-.27,1),makeHammer(.27,.86)]
let strikes=0
function chime(kind,power,side){
 strikes++
 sound?.strike(kind,power,side)
}
const contact=[false,false],waiting=[false,false]
let angle=0,speed=0,clap=0,cv=0,brake=false,cool=0,timers=[0,0],drag=null
// SI units. Integrate thin annuli through the bell profile about the axle.
const unit=.56,gravity=9.81
let mass=0,moment=0,inertia=0
for(let h=.2505;h<1.79;h+=.001){
 const cuts=[]
 profile.forEach(([x,y],i)=>{
 const [u,v]=profile[(i+1)%profile.length]
 if((y<-h)!=(v<-h))cuts.push((x+(u-x)*(-h-y)/(v-y))*unit)
 })
 cuts.sort((a,b)=>a-b)
 const [a,b]=cuts,dm=8750*pi*(b*b-a*a)*.001*unit
 mass+=dm;moment+=dm*h*unit;inertia+=dm*((h*unit)**2+(a*a+b*b)/4)
}
// Assumed masses for the counterweight, stock, fittings and spoked wheel
const pivot=.325*unit, radius=1.326*unit, m=mass*.019,L=1.19*unit
const A=ertingen?gravity*(moment+m*pivot)/8.28:inertia+220*(.41*unit)**2+52*radius**2*.72+9+m*pivot**2
const B=m*L*1.35*unit,C=m*L*pivot,G=gravity*(moment-(ertingen?0:220*.41*unit+40*.06*unit)+m*pivot)
const limit=.34
let pulling=false,effort=0,opposing=false,notice='',hold=0
const energy=()=>speed**2+2*G/A*(1-Math.cos(angle))
// Seconds in the Ertingen reference. Start at its first clock strike.
const clockTimes=[9.08,12.32,15.33,18.67,21.8,24.93,27.99,31.05,34.25,37.38,40.53,43.69,46.86,50.06,53.3,56.53,
 60.31,63.86,67.21,70.49,73.85,77.18,80.49,83.81,87.22,90.4,93.52,96.8]
let programTime=null,clockIndex=0
function automatic(on){
 programTime=on?(ertingen?8.92:0):null
 clockIndex=0
 $('auto').textContent=on?'Stop auto':'Auto'
 $('auto').setAttribute('aria-pressed',String(on))
 timers.fill(0);waiting.fill(false);contact.fill(false)
}
$('auto').onclick=()=>{
 if(programTime!==null){$('stop').click();return}
 unlock();releasePull();automatic(true)
 brake=ertingen
}
function runProgram(dt){
 programTime+=dt
 if(ertingen&&clockIndex<clockTimes.length&&programTime>=clockTimes[clockIndex]-.16){
  timers[clockIndex<16?0:1]=.38
  clockIndex++
 }
 const start=ertingen?106.8:0,end=ertingen?202:48
 if(programTime<start)return
 if(programTime>=end){automatic(false);brake=true;return}
 // Restore lost energy on the downswing only.
 brake=false
 const amplitude=(ertingen?1.32:1.04)*Math.min(1,.52+(programTime-start)*.14)
 if(speed>=0&&angle<.22&&energy()<2*G/A*(1-Math.cos(amplitude)))speed+=dt*5
}
function beginPull(){
 if(programTime!==null)automatic(false)
 unlock()
 brake=false
 pulling=true
 hold=0
}
function releasePull(){
 if(opposing){notice='Against the swing · momentum lost';hold=.85}
 pulling=false;effort=0;opposing=false
}
$('ring').onclick=()=>{
 if(programTime!==null)automatic(false)
 unlock();releasePull();brake=false
 speed=(speed<0?-1:1)*Math.sqrt(Math.max(0,2*G/A*(Math.cos(angle)-Math.cos(ertingen?1.32:1.02))))
 notice='Manual override';hold=1.3
}
$('stop').onclick=()=>{automatic(false);releasePull();brake=true}
const buttons=[$('one'),$('two')]
buttons.forEach((b,i)=>b.onclick=()=>{unlock();if(!timers[i])timers[i]=.38})
function step(dt){
 if(programTime!==null)runProgram(dt)
 const d=angle-clap,H=C*Math.cos(d),det=A*B-H*H
 // The rope always applies torque in one direction. Power = torque * speed,
 // so pulling on the return takes energy out even at the swing limit.
 effort=pulling?Math.min(1,effort+dt/.36):0
 opposing=pulling&&speed<-.055
 const torque=(speed<0||energy()<2*G/A*(1-Math.cos(1.32)))?(ertingen?860*Math.cos(angle):570)*radius*effort:0
 hold-=dt
 const f=torque-G*Math.sin(angle)-C*Math.sin(d)*cv**2-A*(brake?7:.09)*speed
 const q=-m*gravity*L*Math.sin(clap)+C*Math.sin(d)*speed**2-B*(brake?6:.13)*(cv-speed)
 speed+=(B*f-H*q)/det*dt;cv+=(A*q-H*f)/det*dt
 angle+=speed*dt;clap+=cv*dt;cool-=dt
 if(Math.abs(clap-angle)>limit){
 let sign=Math.sign(clap-angle),hit=(cv-speed)*sign
 clap=angle+sign*limit
 if(hit>0){
 if(hit>.24&&cool<=0){
  // Combine the speed of the clapper relative to the shell with swing
  // energy, including the potential energy carried at each turning point.
  const swingLevel=Math.min(1,Math.sqrt(energy()/(2*G/A*(1-Math.cos(1.32)))))
  const impact=hit/(hit+1.4)
  chime(2,Math.min(1,(.13+.92*swingLevel)*(.46+.94*impact)),sign)
  cool=.12
 }
 const impulse=1.24*hit*sign/(A+B+2*H)
 speed+=(B+H)*impulse;cv-=(A+H)*impulse
 }
 }
 if(brake&&energy()<.001&&Math.abs(cv)+Math.abs(clap)<.04){angle=speed=clap=cv=0;brake=false}
 timers.forEach((t,i)=>{
  if(t<=0)return
  if(t>.22 && t-dt<=.22){
   // Hold the cocked hammer until the soundbow comes back into reach.
   if(Math.abs(angle)>.15 || strikeAngle(arms[i],angle)===null){
    waiting[i]=true
    timers[i]=.22+1e-6
    return
   }
   waiting[i]=false
   chime(i,1)
   contact[i]=true
  }
  timers[i]=Math.max(0,t-dt)
 })
}
// Orbit centre, distance and field of view are independent of the physics.
const views={
 belfry:{yaw:.29,pitch:-.225,x:.39,y:1.15,r:5.65,fov:39},
 hammers:{yaw:.53,pitch:.085,x:-.8,y:1.55,r:3.85,fov:40},
 wheel:{yaw:.88,pitch:-.15,x:.91,y:.55,r:5.5,fov:43},
 under:{yaw:-.17,pitch:-1.28,x:0,y:1.1,r:3.38,fov:56},
 inside:{yaw:0,pitch:-.177,fov:57},
 floor:{yaw:0,pitch:-1.50,fov:29},
 outside:{yaw:.062,pitch:-.164,x:-3,y:-1,r:158,fov:45},
 spire:{yaw:.085,pitch:-.155,x:0,y:-27,r:116,fov:41}
}
if(ertingen)barnViews()
let view,yaw,pitch,zoom,cameraCut=0
function selectView(){
 view=views[$('view').value]
 $('credits').hidden=ertingen||(view!==views.outside&&view!==views.spire)
 $('credits').open=false
 const portrait=!ertingen&&view===views.belfry&&innerWidth<innerHeight
 yaw=portrait?-.09:view.yaw;pitch=portrait?-.12:view.pitch;zoom=1;cameraCut++
}
const requestedView=new URLSearchParams(location.search).get('view')
if(Object.hasOwn(views,requestedView))$('view').value=requestedView
$('view').onchange=selectView
$('home').onclick=selectView
selectView()
function placeCamera(){
 const aspect=camera.aspect,wide=view===views.belfry
 exterior.visible=view===views.outside||view===views.spire
 interior.visible=view===views.inside
 shaft.visible=view===views.floor
 grounds.visible=!shaft.visible&&!interior.visible
 camera.far=exterior.visible?560:grounds.visible?310:90
 camera.near=exterior.visible?.45:.04
 if(sun.userData.exterior!==exterior.visible){
  sun.userData.exterior=exterior.visible
  const extent=exterior.visible?74:3
  Object.assign(sun.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:.1,far:exterior.visible?300:14})
  sun.shadow.camera.updateProjectionMatrix()
  if(exterior.visible)sun.position.set(92,88,57)
  else sun.position.set(-1.85,2.35,-5)
  sun.shadow.normalBias=exterior.visible?.026:.004
 }
 if(ertingen)return barnCamera(aspect)
 if(interior.visible){
  yaw=T.MathUtils.clamp(yaw,-.66,.66)
  pitch=T.MathUtils.clamp(pitch,-1.2,.35)
  camera.far=38
  camera.fov=Math.min(105,(aspect<.8?85:57)*zoom)
  camera.updateProjectionMatrix()
  camera.position.set(180,1.6,11.8)
  camera.lookAt(180-Math.sin(yaw)*Math.cos(pitch),1.6-Math.sin(pitch),11.8-Math.cos(yaw)*Math.cos(pitch))
  camera.updateMatrixWorld()
  return
 }
 if(view===views.floor){
  // Stay at standing eye height. Zoom changes the lens, not the height.
  camera.fov=(aspect<.8?40:29)*zoom
  camera.updateProjectionMatrix()
  camera.position.set(.56,eyeY,2.52)
  camera.lookAt(.56-Math.sin(yaw)*Math.cos(pitch),eyeY-Math.sin(pitch),2.52-Math.cos(yaw)*Math.cos(pitch))
  camera.updateMatrixWorld()
  return
 }
 const y=wide?Math.min(2.62,.92/aspect+.57):view.y
 let r=zoom*(wide?Math.max(5.65,5.95/aspect):view.r)
 // Constrain the actual orbit after zoom, including wheel input without a drag.
 if(exterior.visible)pitch=T.MathUtils.clamp(pitch,Math.max(-.26,Math.asin((floorY+2.85+y)/r)),view===views.spire?-.05:.028)
 if(!exterior.visible){
  // Keep the eye below the headstock ceiling and above the lower gallery.
  const ceiling=Math.asin(Math.min(1,(y+1.35)/r))
  pitch=T.MathUtils.clamp(pitch,view===views.under?-1.55:-.66,Math.min(.025,ceiling))
  for(const house of houses)house.visible=true
 }
 if(!exterior.visible&&pitch<0)r=Math.min(r,(7.48-y)/-Math.sin(pitch))
 const fov=wide?view.fov:Math.min(91,view.fov*Math.max(1,Math.sqrt(.99/aspect)))
 camera.fov=exterior.visible?view.fov:fov;camera.updateProjectionMatrix()
 camera.position.set(view.x+r*Math.sin(yaw)*Math.cos(pitch),r*Math.sin(pitch)-y,r*Math.cos(yaw)*Math.cos(pitch))
 if(exterior.visible){
  // Cut away foreground homes only where they obscure the church.
  for(const house of houses){
   const {x,z,radius}=house.userData
   const along=x*Math.sin(yaw)+z*Math.cos(yaw)
   const lateral=Math.abs(x*Math.cos(yaw)-z*Math.sin(yaw))
   house.visible=along<18 || lateral>radius+14 || camera.position.y>floorY+22+along*.48
  }
 }
 camera.lookAt(view.x,-y,0);camera.updateMatrixWorld()
}
const flashLight=add(scene,new T.DirectionalLight(0xb9d8ff,0),-1,2,-4)
let boltTime=-10000,storm=0
$('bolt').onclick=()=>{
 if(performance.now()-boltTime>2600)boltTime=performance.now()
}
const pipeline=buildPipeline()
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 sky.repeat.set(Math.min(1,camera.aspect/1.78),Math.min(1,1.78/camera.aspect));sky.offset.set((1-sky.repeat.x)/2,(1-sky.repeat.y)/2)
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(2100000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight)
}
resize();window.onresize=resize
const pull=$('pull')
const thumbGrip=matchMedia('(pointer:coarse) and (max-width:1024px)')
let gripMin,gripMax,gripLeft,gripRight
function placeGripBounds(){
 gripMin=$('programs').getBoundingClientRect().bottom+32
 gripMax=document.querySelector('nav').getBoundingClientRect().top-(innerHeight<=500?35:63)
 const padding=getComputedStyle(document.querySelector('main'))
 gripLeft=Math.max(61,parseFloat(padding.paddingLeft)+56)
 gripRight=innerWidth-Math.max(61,parseFloat(padding.paddingRight)+56)
}
placeGripBounds()
window.addEventListener('resize',placeGripBounds)
function project(y){return (ertingen?new V(1.27,y,1.19*Math.cos(angle)):new V(1.66,y,1.326)).project(camera)}
for(const el of [canvas,pull]){
 el.onpointerdown=e=>{
  if(drag||e.button!==0)return
  const pt=project(ertingen?grip.position.y:0),end=project(ertingen?grip.position.y-6.3:view===views.floor?eyeY+.5:-5)
  const dx=(end.x-pt.x)*innerWidth/2,dy=(pt.y-end.y)*innerHeight/2
  const x=e.clientX-(1+pt.x)*innerWidth/2,y=e.clientY-(1-pt.y)*innerHeight/2
  const u=T.MathUtils.clamp((x*dx+y*dy)/Math.max(1,dx*dx+dy*dy),0,1)
  const rope=el===pull||!exterior.visible&&!interior.visible&&Math.hypot(x-u*dx,y-u*dy)<30
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,rope}
  el.setPointerCapture(e.pointerId)
  if(rope)beginPull()
 }
 el.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||drag.rope)return
  yaw-=(e.clientX-drag.x)*.006
  pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*(view===views.floor&&!ertingen?.0015:.005),exterior.visible?-.42:-1.566,exterior.visible?.028:.48)
  drag.x=e.clientX;drag.y=e.clientY
 }
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return
  if(drag.rope)releasePull()
  drag=null
 }
}
pull.oncontextmenu=e=>e.preventDefault()
pull.onkeydown=e=>{
 if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)beginPull()}
}
pull.onkeyup=e=>{if(e.code==='Space'||e.code==='Enter')releasePull()}
pull.onblur=()=>{if(!drag)releasePull()}
window.onblur=()=>{drag=null;releasePull()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){drag=null;releasePull()}})
enablePinch(()=>{if(drag?.rope)releasePull();drag=null},()=>zoom,z=>{zoom=z},.58,1.35)
canvas.onwheel=e=>zoom=T.MathUtils.clamp(zoom*Math.exp(.001*e.deltaY),.58,1.35)
const clock=new T.Clock()
function frame(){
 let dt=Math.min(.15,clock.getDelta())
 while(dt>0){let s=Math.min(dt,1/180);step(s);dt-=s}
 sound?.move(angle,Math.cos(yaw)*Math.cos(pitch),undefined,-Math.sin(pitch))
 swing.rotation.x=angle;tongue.rotation.x=clap-angle
 if(ertingen)moveCord()
 else grip.position.y=view===views.floor?eyeY+8-angle*1.326:T.MathUtils.clamp(-(camera.aspect<.8?3.16:1.88)-angle*1.326,-4.3,-.39)
 let moving=energy()>.01||brake||pulling
 arms.forEach((g,i)=>{
 let t=timers[i]
 const rest=ertingen?.10:.18
 const wind=Math.max(0,(t-.22)/.16)
 const hit=contact[i] || (t>0 && t<=.22)
 const limit=hit && Math.abs(angle)<.24 ? strikeAngle(g,angle) : null
 if(hit){
  const recoil=contact[i]?0:1-(t/.22)**4
  g.rotation.z=limit===null?rest:limit+(rest-limit)*recoil
 }else if(t>0){
  const approach=waiting[i]?0:Math.max(0,1-wind*3)
  const target=approach && Math.abs(angle)<.24?strikeAngle(g,angle):null
  g.rotation.z=rest+.18*Math.sin(pi*wind)+(target===null?0:(target-rest)*approach)
 }else g.rotation.z=rest
 contact[i]=false
 buttons[i].disabled=t>0
 })
 placeCamera()
 walls.forEach((wall,i)=>wall.visible=!exterior.visible&&camera.position.dot(new V(-Math.sin(i*pi/2),0,-Math.cos(i*pi/2)))<3.45)
 const age=(performance.now()-boltTime)/1000
 storm=age<1.6?Math.min(age*18,1)*Math.exp(-2.95*age):0
 flashLight.intensity=storm*23
 sun.intensity=(ertingen?3.5:exterior.visible?2.05:interior.visible?.85:9.5)*(1-storm)
 pipeline()
 // The grip travels with the wheel but the target stays put between pulls.
 const pt=project(ertingen?-2.65:camera.aspect<.8?-3.16:-1.88)
 pull.style.left=(!thumbGrip.matches&&(view===views.belfry||ertingen&&view===views.floor)?T.MathUtils.clamp((1+pt.x)*innerWidth/2,gripLeft,gripRight):gripRight)+'px'
 pull.style.top=T.MathUtils.clamp(thumbGrip.matches?gripMax-10:view===views.belfry?(1-pt.y)*innerHeight/2:innerHeight*.69,Math.min(gripMin,gripMax),gripMax)+'px'
 pull.classList.toggle('active',pulling)
 pull.classList.toggle('against',opposing)
 $('fill').style.transform='scaleX('+effort+')'
 const label=pulling?'Effort '+Math.round(effort*100)+'%':'Hold to pull'
 if($('label').textContent!==label)$('label').textContent=label
 const hint=waiting.some(Boolean)?'Hammer ready · waiting for the bell':brake?'Slowing down…':opposing?'Pulling against the swing · slowing down':pulling?'Release as the rope starts to rise':hold>0?notice:moving?'Hold as the rope falls · Release as it rises':exterior.visible||interior.visible?'':'Hold the rope to pull · Drag elsewhere to orbit'
 if($('hint').textContent!==hint)$('hint').textContent=hint
 requestAnimationFrame(frame)
}
frame()
