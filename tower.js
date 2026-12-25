'use strict'
const T=THREE,pi=Math.PI,V=T.Vector3,$=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:false}),scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.04,90)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.04
const loader=new T.TextureLoader()
function tex(src,n=1,m=1){
 const t=loader.load(src,img=>img.userData.ready?.());t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,m);t.anisotropy=4;return t
}
const sky=tex(assets.sky),oak=tex(assets.wood),rock=tex(assets.stone,2,2)
scene.background=sky
const env=daylight()
scene.environment=env
const {wood,iron,gold,stone,rope,red,bronze}=surfaces()
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...xyz){return add(p,new T.Group(),...xyz)}
function mesh(p,g,m,...xyz){let o=add(p,new T.Mesh(g,m),...xyz);o.castShadow=o.receiveShadow=true;return o}
function box(p,m,x,y,z,w,h,d){return mesh(p,beamGeometry(w,h,d,m),m,x,y,z)}
function cyl(p,m,x,y,z,r,h,n=32){return mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z)}
function hoop(p,m,x,y,z,r,s){return mesh(p,new T.TorusGeometry(r,s,12,120),m,x,y,z)}
function ball(p,m,x,y,z,r){return mesh(p,new T.SphereGeometry(r,32,20),m,x,y,z)}
function axle(p,m,x,y,z,r,h,n){let o=cyl(p,m,x,y,z,r,h,n);o.rotation.z=pi/2;return o}
const sun=add(scene,new T.DirectionalLight(0xffdca0,9.5),-1.85,2.35,-5)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-3,right:3,bottom:-3,top:3,near:.1,far:14});sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.004;sun.shadow.bias=-.00015
add(scene,new T.HemisphereLight(0xc3d3ee,0x755847,.19))
add(scene,new T.DirectionalLight(0xffedce,1.72),3,1.15,3.8)
// Stone arcade
const walls=[]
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
 for(let i=-6;i<=6;i++)box(scene,wood,0,(s>0?3:-7.9),i*.64,8,.1,.633)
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
const swing=group(scene)
axle(swing,iron,0,0,0,.104,3.74)
box(swing,wood,0,.06,0,1.92,.34,.43)
for(let i=0;i<4;i++)box(swing,iron,0,.28+i*.084,0,1.12,.077,.37)
for(let s of [-1,1]){
 for(let z of [-.167,.167]){
 box(swing,iron,s*.42,.16,z,.084,.79,.119)
 cyl(swing,iron,s*.42,.59,z,.064,.073,6)
 }
 box(swing,iron,s*.42,.54,0,.09,.04,.47)
 hoop(swing,bronze,s*.23,-.187,0,.15,.046)
 for(let x of [.43,.83])cyl(swing,iron,x*s,.06,.24,.045,.045,6).rotation.x=pi/2
}
const profile=[[.035,-.25],[.24,-.26],[.32,-.28],[.374,-.318],[.403,-.365],[.422,-.425],[.437,-.52],[.451,-.68],[.463,-.85],[.482,-1.05],[.505,-1.19],[.532,-1.31],[.567,-1.42],[.61,-1.515],[.662,-1.592],[.735,-1.671],[.818,-1.74],[.85,-1.767],[.85,-1.79],[.782,-1.79],[.713,-1.745],[.641,-1.696],[.576,-1.635],[.53,-1.55],[.491,-1.43],[.452,-1.22],[.427,-1.05],[.402,-.76],[.385,-.53],[.37,-.43],[.34,-.383],[.29,-.35],[.035,-.326]]
mesh(swing,new T.LatheGeometry(profile.slice().reverse().map(p=>new T.Vector2(...p)),160),bronze)
for(let [r,y] of [[.421,-.43],[.436,-.52],[.447,-.65],[.451,-.68],[.568,-1.42],[.58,-1.45],[.821,-1.746]])hoop(swing,gold,0,y,0,r,.009).rotation.x=pi/2
const tongue=group(swing,0,-.325,0)
cyl(tongue,iron,0,-.69,0,.033,1.38);ball(tongue,iron,0,-1.38,0,.112)
cyl(tongue,iron,0,-1.525,0,.029,.21)
const wheel=group(swing,1.66,0,0)
for(let x of [-.049,.049])hoop(wheel,wood,x,0,0,1.29,.049).rotation.y=pi/2
hoop(wheel,rope,0,0,0,1.326,.032).rotation.y=pi/2
for(let i=0;i<4;i++){
 const g=group(wheel);g.rotation.x=i*pi/4
 box(g,wood,0,0,0,2.54,.087,.109).rotation.z=pi/2
 for(let s of [-1,1])axle(g,iron,0,s*1.28,0,.035,.203,6)
}
axle(wheel,iron,0,0,0,.188,.23);axle(wheel,gold,0,0,0,.084,.27,8)
const cord=group(scene,1.66,0,1.326)
for(let i=0;i<3;i++){
 const path=[]
 for(let k=0;k<=540;k++){
  const theta=i*2*pi/3+k*.41
  path.push(new V(.014*Math.cos(theta),-k/90,.014*Math.sin(theta)))
 }
 mesh(cord,new T.TubeGeometry(new T.CatmullRomCurve3(path),540,.0145,6,false),rope)
}
const grip=group(cord)
cyl(grip,red,0,0,0,.067,.74)
for(let i=-17;i<=17;i++)mesh(grip,new T.TorusGeometry(.064,.006,5,24),red,0,i*.021,0).rotation.x=pi/2
for(let s of [-1,1])for(let i=0;i<3;i++)cyl(grip,rope,0,s*(.37+.018*i),0,.054-i*.009,.019)
box(scene,wood,-1.36,-2.65,0,.66,.32,1.22)
const arms=[makeHammer(-.27,1),makeHammer(.27,.86)]
let audio,sound,strikes=0
function unlock(){
 if(!audio){audio=new AudioContext();sound=bellAudio(audio)}
 if(audio.state==='suspended')audio.resume()
}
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
const A=inertia+220*(.41*unit)**2+52*radius**2*.72+9+m*pivot**2
const B=m*L*1.35*unit,C=m*L*pivot,G=gravity*(moment-220*.41*unit-40*.06*unit+m*pivot)
const limit=.34
let pulling=false,effort=0,opposing=false,notice='',hold=0
const energy=()=>speed**2+2*G/A*(1-Math.cos(angle))
function beginPull(){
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
 unlock();releasePull();brake=false
 speed=(speed<0?-1:1)*Math.sqrt(Math.max(0,2*G/A*(Math.cos(angle)-Math.cos(1.02))))
 notice='Manual override';hold=1.3
}
$('stop').onclick=()=>{releasePull();brake=true}
const buttons=[$('one'),$('two')]
buttons.forEach((b,i)=>b.onclick=()=>{unlock();if(!timers[i])timers[i]=.38})
function step(dt){
 const d=angle-clap,H=C*Math.cos(d),det=A*B-H*H
 // The rope always applies torque in one direction. Power = torque * speed,
 // so pulling on the return takes energy out even at the swing limit.
 effort=pulling?Math.min(1,effort+dt/.36):0
 opposing=pulling&&speed<-.055
 const torque=(speed<0||energy()<2*G/A*(1-Math.cos(1.32)))?570*radius*effort:0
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
let yaw=-.22,pitch=-.335,zoom=1
$('home').onclick=()=>{yaw=.42;pitch=-.205;zoom=1}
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
function project(y){return new V(1.66,y,1.326).project(camera)}
for(const el of [canvas,pull]){
 el.onpointerdown=e=>{
  if(drag||e.button!==0)return
  const pt=project(0),end=project(-5)
  const u=(1-2*e.clientY/innerHeight-pt.y)/(end.y-pt.y)
  const lineX=pt.x+u*(end.x-pt.x)
  const rope=el===pull||(Math.abs(e.clientX-(1+lineX)*innerWidth/2)<34&&u>=0&&u<=1.2)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,rope}
  el.setPointerCapture(e.pointerId)
  if(rope)beginPull()
 }
 el.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||drag.rope)return
  yaw-=(e.clientX-drag.x)*.006
  pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.005,-1.25,.48)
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
canvas.onwheel=e=>zoom=T.MathUtils.clamp(zoom*Math.exp(.001*e.deltaY),.58,1.35)
const clock=new T.Clock()
function frame(){
 let dt=Math.min(.15,clock.getDelta())
 while(dt>0){let s=Math.min(dt,1/180);step(s);dt-=s}
 sound?.move(angle,Math.cos(yaw)*Math.cos(pitch),undefined,-Math.sin(pitch))
 swing.rotation.x=angle;tongue.rotation.x=clap-angle
 grip.position.y=T.MathUtils.clamp(-(camera.aspect<.8?3.16:1.88)-angle*1.326,-4.3,-.39)
 let moving=energy()>.01||brake||pulling
 arms.forEach((g,i)=>{
 let t=timers[i]
 const rest=.18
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
 let target=Math.min(2.62,.92/camera.aspect+.57)
 let r=zoom*Math.max(5.65,5.95/camera.aspect)
 camera.position.set(r*Math.sin(yaw)*Math.cos(pitch)+.39,r*Math.sin(pitch)-target,r*Math.cos(yaw)*Math.cos(pitch))
 camera.lookAt(.39,-target,0);camera.updateMatrixWorld()
 walls.forEach((wall,i)=>wall.visible=camera.position.dot(new V(-Math.sin(i*pi/2),0,-Math.cos(i*pi/2)))<3.45)
 const age=(performance.now()-boltTime)/1000
 storm=age<1.6?Math.min(age*18,1)*Math.exp(-2.95*age):0
 flashLight.intensity=storm*23
 sun.intensity=9.5*(1-storm)
 pipeline()
 // The grip travels with the wheel but the target stays put between pulls.
 const pt=project(camera.aspect<.8?-3.16:-1.88)
 pull.style.left=T.MathUtils.clamp((1+pt.x)*innerWidth/2,61,innerWidth-61)+'px'
 pull.style.top=T.MathUtils.clamp((1-pt.y)*innerHeight/2,110,innerHeight-147)+'px'
 pull.classList.toggle('active',pulling)
 pull.classList.toggle('against',opposing)
 $('fill').style.transform='scaleX('+effort+')'
 const label=pulling?'Effort '+Math.round(effort*100)+'%':'Hold to pull'
 if($('label').textContent!==label)$('label').textContent=label
 const hint=waiting.some(Boolean)?'Hammer ready · waiting for the bell':brake?'Slowing down…':opposing?'Pulling against the swing · slowing down':pulling?'Release as the rope starts to rise':hold>0?notice:moving?'Hold as the rope falls · Release as it rises':'Hold the rope to pull · Drag elsewhere to orbit'
 if($('hint').textContent!==hint)$('hint').textContent=hint
 requestAnimationFrame(frame)
}
frame()
