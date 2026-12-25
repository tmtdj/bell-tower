'use strict'
document.body.classList.add('milan')
document.querySelector('h1').textContent=document.title="St John’s Co-Cathedral"
$('pull').remove()
$('hint').hidden=true
$('home').textContent='Reset view'
$('view').replaceChildren(...['St John’s Square','Nave','Southeast bells','Northwest bells','Clock chimes','High altar'].map((n,i)=>new Option(n,i)))
const nav=document.querySelector('nav')
nav.replaceChildren()
const outside=group(scene),inside=group(scene),right=group(scene),left=group(scene),clockRoom=group(scene)
const rooms=[outside,inside,right,left,clockRoom,inside]
let dirty=true,view=0,pan=0,tilt=0,zoom=1,drag
const matte=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.84,...extra})
const mediterranean=daySky()
function ashlar(rows,cols,base){
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d')
 g.fillStyle='#9e896f';g.fillRect(0,0,512,512)
 const w=512/cols,h=512/rows
 for(let y=0;y<rows;y++)for(let x=-1;x<cols;x++){
  const l=(x+.5*(y%2))*w,t=y*h
  const shade=base+Math.round(9*Math.sin(x*131+y*27))
  g.fillStyle='rgb('+shade+','+(shade-6)+','+(shade-14)+')'
  g.fillRect(l,t,w-.9,h-.9)
  g.fillStyle='#ffffff45';g.fillRect(l,t,w,1)
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
const marble=matte(0xe3bb87,{map:ashlar(38,11,220)}),white=matte(0xe4c89e),dark=matte(0x291e1a),gilt=matte(0xe7a844,{metalness:.78,roughness:.32})
const sun=add(scene,new T.DirectionalLight(0xffe6c6,3),-17,26,21)
const ambient=add(scene,new T.HemisphereLight(0xfff8ec,0xbb9075,.84))
sun.castShadow=true
sun.shadow.mapSize.set(1536,1536)
sun.shadow.bias=-.0002
renderer.shadowMap.autoUpdate=false
camera.far=460
const maps=[0,1,2].map(()=>{let t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})
const art=document.createElement('script')
art.src='valletta-art.js'
art.onload=()=>maltaArt.forEach((url,i)=>{
 const img=new Image()
 img.onload=()=>{maps[i].image=img;maps[i].needsUpdate=true;dirty=true
  if(i<2&&probes.has(inside)){
   probes.get(inside).dispose();probes.delete(inside)
   if(inside.visible)scene.environment=lighting(inside)
  }}
 img.src=url
})
document.body.append(art)
const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,10),point=new T.ConeGeometry(1,1,8),orb=new T.SphereGeometry(1,8,5)
function shape(p,g,m,x,y,z,w,h,d){
 const o=mesh(p,g,m,x,y,z);o.scale.set(w,h,d);return o
}
const block=(p,m,...a)=>shape(p,cube,m,...a)
const column=(p,m,x,y,z,r,h)=>shape(p,pole,m,x,y,z,r,h,r)
const cap=(p,m,x,y,z,r,h)=>shape(p,point,m,x,y,z,r,h,r)
function bar(p,m,a,b,w){
 const u=new V(...a),v=new V(...b),mid=u.clone().lerp(v,.5)
 const o=block(p,m,...mid.toArray(),w,u.distanceTo(v),w)
 o.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize())
 return o
}
// Consolidate repeated stonework into instanced draws for phone GPUs.
function batch(p){
 p.updateMatrixWorld(true)
 const buckets=new Map(),inverse=p.matrixWorld.clone().invert()
 p.traverse(o=>{
  if(!o.isMesh)return
  const key=o.geometry.id+'-'+o.material.id
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(o)
 })
 for(const list of buckets.values()){
  if(list.length<2)continue
  const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  list.forEach((o,i)=>{inst.setMatrixAt(i,inverse.clone().multiply(o.matrixWorld));o.removeFromParent()})
  inst.castShadow=inst.receiveShadow=true;p.add(inst)
 }
}
function mural(p,i,x,y,z,w,h,uv,angle=0){
 const g=new T.PlaneGeometry(w,h),a=g.attributes.uv
 const [l,t,r,b]=uv
 for(let j=0;j<a.count;j++)a.setXY(j,l+(r-l)*a.getX(j),1-b+(b-t)*a.getY(j))
 const m=matte(0xa88e70,{map:maps[i],emissiveMap:maps[i],emissive:0xd9c4a0,side:T.DoubleSide})
 const o=mesh(p,g,m,x,y,z);o.rotation.y=angle;return o
}
function arch(p,m,x,y,z,r,w,d){
 const g=new T.TorusGeometry(r,w,8,36,pi)
 const o=mesh(p,g,m,x,y,z);o.scale.z=d/w;return o
}
function opening(p,x,y,z,r,h){
 block(p,dark,x,y+h/2,z,2*r,h,.12)
 mesh(p,new T.CircleGeometry(r,36),dark,x,y+h,z+.067)
 arch(p,white,x,y+h,z+.1,r,.15,.18)
 for(const s of [-1,1])column(p,white,x+s*r,y+h/2,z+.12,.15,h)
}
function dial(p,x,y,z,r,angle){
 mesh(p,new T.CircleGeometry(r,64),white,x,y,z)
 hoop(p,gilt,x,y,z+.03,r,.065)
 for(let i=0;i<12;i++){
  const a=i*pi/6
  block(p,iron,x+.81*r*Math.sin(a),y+.81*r*Math.cos(a),z+.04,.05,r*.16,.04).rotation.z=-a
 }
 for(const a of [angle,angle*3.4])bar(p,iron,[x,y,z+.09],[x+r*.62*Math.sin(a),y+r*.62*Math.cos(a),z+.09],.063)
}
const profile=[[0,1.08],[.25,1.07],[.42,.97],[.48,.77],[.54,.48],[.66,.22],[.79,.09],[.83,.02],[.73,0],[.59,.13],[.47,.38],[.38,.73],[.33,.87],[0,.94]]
const casting=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),64)
function shell(p,x,y,z,r){
 const body=group(p,x,y,z);body.scale.setScalar(r)
 mesh(body,casting,bronze)
 for(const [rad,h] of [[.77,.1],[.69,.2],[.52,.62],[.47,.86],[.45,.94]])
  hoop(body,gilt,0,h,0,rad,.014).rotation.x=pi/2
 column(body,iron,0,1.12,0,.13,.2)
 return body
}
// Limestone front, paired belfries and the three dials of the clock.
const plaza=matte(0x99867c,{map:ashlar(18,9,214)})
plaza.map.wrapS=plaza.map.wrapT=T.RepeatWrapping;plaza.map.repeat.set(10,10)
block(outside,plaza,0,-.17,0,480,.3,480)
for(let i=0;i<7;i++)block(outside,white,0,.05+i*.13,3-i*.42,32,.14,1+i*.84)
block(outside,marble,0,9,-28,28,18,55)
block(outside,marble,0,10,-3,19,20,5.8)
for(const s of [-1,1]){
 const x=s*13
 block(outside,marble,x,11,-3.6,8,22,7)
 for(const z of [-6.6,-.46])for(const a of [-1,1]){
  block(outside,marble,x+a*3,25.9,z,1.88,8,1.05)
  column(outside,white,x+a*2.15,25,z+.54,.21,6)
 }
 for(const a of [-1,1])block(outside,marble,x+a*3.61,26,-3.5,.75,8,6)
 block(outside,marble,x,29.3,-3.5,8,1.25,7)
 arch(outside,white,x,26.35,.2,2.1,.35,.4)
 block(outside,wood,x,27,-1,5.2,.46,.54)
 shell(outside,x,23.76,-1,2.46)
 for(const h of [1.5,11,11.5,21.5,22,29.8,30.3])block(outside,white,x,h,-3.4,8.7,.32,7.9)
 for(const a of [-1,1])block(outside,white,x+a*3.5,11,.05,.54,20,.38)
 if(s>0){
  dial(outside,x,17.4,.15,2.1,-.9)
  for(const a of [-1,1])dial(outside,x+a*2,14.7,.16,.95,a*.7)
  for(const a of [-1,1])block(outside,marble,x+a*1.52,31.9,-2,.6,3.2,1.2)
  for(let j=0;j<3;j++){
   block(outside,iron,x,31.46+j*1.06,-2,3.4,.12,.34)
   shell(outside,x,30.52+j*1.06,-2,.78-j*.09)
  }
 }else{
  opening(outside,x,16,.14,.76,1.54)
  cap(outside,white,x,31.65,-3.4,2.6,3.1)
 }
 opening(outside,x,12.2,.16,.39,.86)
 column(outside,iron,x,34,-2.8,.075,2.5)
 block(outside,iron,x,34.65,-2.8,1.32,.11,.11)
 opening(outside,s*7,3,.06,.94,4)
 for(let j=0;j<9;j++){
  const z=-10-6*j
  block(outside,white,s*14,9,z,.72,18,.74)
 }
 for(let j=0;j<6;j++){
  const house=group(outside,s*32,0,-46+j*9)
  block(house,j%2?white:marble,0,7,0,8,14,8.97)
  for(let k=0;k<3;k++)for(let a=-1;a<=1;a++)block(house,dark,-s*4,3+k*4,2.6*a,.18,2,1.32)
 }
}
for(const h of [11,11.45,19.65])block(outside,white,0,h,.02,19,.32,.6)
for(const s of [-1,1]){
 bar(outside,white,[0,22.3,.15],[s*7,19.72,.15],.58)
 column(outside,white,3*s,5,.9,.57,8.2)
 for(const h of [1.4,8.55])block(outside,white,3*s,h,.9,1.6,.59,1.7)
}
opening(outside,0,.92,.16,2.42,4.46)
arch(outside,white,0,11,.19,4.19,.4,.44)
block(outside,white,0,9.12,.96,8.2,.62,2.3)
for(let i=-9;i<=9;i++)column(outside,white,i*.41,10,1.9,.09,1.1)
block(outside,white,0,10.6,1.9,8,.21,.23)
mural(outside,2,0,13,.25,6.6,4.2,[.433,.58,.57,.707])
const pediment=new T.Shape()
pediment.moveTo(-7,0);pediment.lineTo(0,2.58);pediment.lineTo(7,0)
mesh(outside,new T.ExtrudeGeometry(pediment,{depth:1,bevelEnabled:false}),white,0,19.72,-.98)
column(outside,iron,0,25,-.6,.045,6)
for(const s of [-1,1]){
 for(const x of [4.67,8.48])block(outside,white,s*x,10,.11,.44,19,.47)
 for(const x of [2.4,3.55])column(outside,white,s*x,8.06,1.31,.29,1.6)
 for(let j=0;j<15;j++)block(outside,white,s*(9.33+j*.53),21.13,.14,.24,.34,.49)
 for(let j=0;j<14;j++)block(outside,white,s*16.58,2+j*1.35,.17,.97,.56,.45)
 for(const h of [1.32,10.65,20.78,29.3])block(outside,marble,s*13,h,.15,8.6,.26,.72)
 for(let j=0;j<5;j++){
  const x=s*(23+j*7.95)
  block(outside,white,x,8,-58,8,16,7)
  for(let k=0;k<4;k++)for(let i=-1;i<=1;i++)block(outside,dark,x+i*2.35,2+k*3.7,-54.4,1.03,1.97,.24)
 }
}
batch(outside)
// A continuous barrel vault over the nave, with gilded ribs and side chapels.
const black=matte(0x261d1e,{roughness:.25}),porphyry=matte(0x883a23,{roughness:.32})
block(inside,black,0,-.16,-21,23,.3,58)
for(let j=0;j<21;j++)for(let i=-3;i<=3;i++){
 const x=i*2.18,z=3-j*2.12
 block(inside,white,x,0,z,2.1,.04,2.04)
 block(inside,(i+j)%2?porphyry:black,x,.034,z,1.96,.034,1.91)
 block(inside,gilt,x,.056,z,.12,.02,1.05)
 block(inside,gilt,x,.058,z+.24,.77,.02,.1)
}
for(let j=0;j<7;j++){
 const z=4-j*6.6
 const ceiling=mural(inside,1,0,10.8,z-3.3,1,1,[.24,.006,.76,.27])
 ceiling.geometry.dispose()
 const curve=new T.CylinderGeometry(8,8,6.6,56,1,true,pi/2,pi)
 curve.rotateX(pi/2)
 const uv=curve.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setXY(k,.24+.52*uv.getX(k),.73+.26*uv.getY(k))
 ceiling.geometry=curve
 for(const h of [-.22,0,.22])arch(inside,gilt,0,10.8,z+h,7.88,.113,.1)
 for(const s of [-1,1]){
  const side=group(inside,s*7.9,0,z-3.3);side.rotation.y=-s*pi/2
  block(side,porphyry,0,5.4,-1,6.61,10.8,1.25)
  mural(side,1,0,4.84,-.25,5.25,9.64,[.055,.33,.198,.823])
  for(const a of [-1,1]){
   column(side,gilt,a*2.78,4.93,.15,.25,9.86)
   for(let k=0;k<5;k++)column(side,k%2?gilt:black,a*2.78,9.1+k*.34,.15,.47,.3)
  }
  for(const r of [2.28,2.49])arch(side,gilt,0,6.35,.2,r,.075,.12)
  for(const y of [9.85,10.3,10.67])block(side,gilt,0,y,.24,6.61,.14,.56)
  const glass=mesh(side,new T.CircleGeometry(.84,32),matte(0xffefd6,{emissive:0xffe6bc,emissiveIntensity:2.2}),0,12.12,.39)
  glass.scale.y=1.26
  hoop(side,gilt,0,12.1,.42,.88,.095).scale.y=1.26
  if(j<6)for(let k=0;k<4;k++){
   const row=group(inside,s*3.94,0,z-1.6*k)
   block(row,wood,0,.52,0,4.67,.16,.46)
   block(row,wood,0,.88,.24,4.67,.41,.09)
   for(const a of [-2,0,2])block(row,wood,a,.45,.18,.12,.9,.16)
  }
 }
}
mural(inside,0,0,9.49,-42.08,16.5,19,[0,.08,1,.97])
block(inside,dark,0,10,-42.4,22,21,.44)
for(let j=0;j<5;j++)block(inside,white,0,.09+j*.13,-39-j*.48,14,.18,4.6)
block(inside,porphyry,0,1.33,-39,6,1.42,1.65)
for(const y of [.8,2.11])block(inside,gilt,0,y,-39,6.42,.15,1.9)
for(let j=0;j<6;j++){
 const z=-3-j*6.7
 add(inside,new T.PointLight(0xffc073,56,17),0,8,z)
 column(inside,gilt,0,13,z,.024,10)
 hoop(inside,gilt,0,8,z,.64,.06).rotation.x=pi/2
 for(let a=0;a<8;a++)column(inside,white,.62*Math.sin(a*pi/4),8.2,z+.62*Math.cos(a*pi/4),.065,.4)
}
batch(inside)
const notes=['G','A','B','C','D','E','A','C','C♯','F♯','G♯']
const hz=[98,110,123.47,130.81,146.83,164.81,220,261.63,138.59,185,207.65]
const rigs=[],dynamic=new Set()
for(const [room,start,count] of [[right,0,6],[left,6,2],[clockRoom,8,3]]){
 for(const s of [-1,1]){
  block(room,marble,4.5*s,2,-.4,1.5,8,4)
  block(room,white,4.5*s,3.8,-.4,1.7,.34,4.2)
 }
 block(room,marble,0,-10.48,0,10,18,5.93)
 block(room,stone,0,-1.23,0,10,.5,6)
 block(room,stone,0,-.8,-2,10,1,.54)
 if(room!==clockRoom)arch(room,marble,0,3.82,-.4,4.4,.62,1.76)
 for(let j=0;j<count;j++){
  const i=start+j,r=[1.43,1.26,1.13,1.06,.94,.85,1,.86,1.14,.91,.8][i]
  const x=count===6?(j%3-1)*2.52:(j-(count-1)*.5)*2.42
  const y=count===6&&j>=3?4.03:1.55
  block(room,wood,x,y+.21,0,2.56,.36,.53)
  for(const a of [-1,1])block(room,iron,x+a*.34,y+.19,0,.1,.54,.56)
  const bell=shell(room,x,y-1.19*r,0,r)
  const pivot=group(room,x,y-.34*r,0)
  const hammer=i>=8
  if(hammer){
   pivot.position.x+=1.26*r
   const px=pivot.position.x,py=pivot.position.y
   block(room,iron,px,py+.15,-.34,.12,.43,.83)
   block(room,iron,px,(py+y+.22)/2,-.68,.13,y+.22-py,.13)
   block(room,iron,px,y+.22,-.35,.13,.14,.81)
   cyl(room,gilt,px,py,0,.088,.29).rotation.x=pi/2
  }
  column(pivot,iron,0,-.41*r,0,.041*r,.82*r)
  ball(pivot,iron,0,-.79*r,0,.15*r)
  const line=column(room,rope,0,0,0,.028,1)
  rigs.push({pivot,line,r,hammer,x,y,bell,start:-10000})
  pivot.traverse(o=>{if(o.isMesh)dynamic.add(o)})
  dynamic.add(line)
 }
 for(let i=-8;i<=8;i++){
  const h=3+Math.sin(i*31)*1.6
  block(room,marble,i*4,-15+h/2,-13,3.96,h+20,4)
  for(let k=-1;k<=1;k++)block(room,dark,i*4+k,-5+h-.9,-10.96,.48,1,.1)
 }
}
function vallettaAudio(ctx){
 const bus=ctx.createGain(),limit=ctx.createDynamicsCompressor()
 limit.threshold.value=-14;limit.ratio.value=5;limit.attack.value=.003
 // Leave ordinary strikes linear and catch coincident transients during compressor attack.
 const guard=ctx.createWaveShaper()
 guard.curve=Float32Array.from({length:4097},(_,i)=>{
  const x=i/2048-1
  return Math.abs(x)<=.72?x:Math.sign(x)*(.72+.21*Math.tanh((Math.abs(x)-.72)/.21))
 })
 bus.gain.value=.42;bus.connect(limit).connect(guard).connect(ctx.destination)
 const echo=ctx.createConvolver(),ir=ctx.createBuffer(2,ctx.sampleRate*3,ctx.sampleRate)
 for(let k=0;k<2;k++){
  const data=ir.getChannelData(k)
  for(let i=0;i<data.length;i++)data[i]=(2*Math.random()-1)*Math.exp(-7*i/data.length)
 }
 echo.buffer=ir;echo.connect(bus)
 return {strike(i){
  const voice=ctx.createStereoPanner(),send=ctx.createGain(),t=ctx.currentTime
  voice.pan.value=rigs[i].x*.19
  voice.connect(bus);voice.connect(send).connect(echo)
  send.gain.value=view===1||view===5?.86:.22
  const scale=view===1||view===5?.49:view===0?.73:1
  for(const [ratio,amp,decay] of [[.5,.18,10],[1,.37,8],[1.003,.1,7],[1.19,.18,5],[1.502,.1,4],[2.005,.24,5],[2.676,.084,2],[3.16,.06,1.4],[4.12,.06,.6],[5.49,.045,.23],[8.93,.05,.083]]){
   const tone=ctx.createOscillator(),env=ctx.createGain()
   tone.frequency.value=hz[i]*ratio*(1+.002*Math.sin(i*ratio))
   const end=t+decay*Math.sqrt(98/hz[i])
   env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(scale*amp,t+.005)
   env.gain.exponentialRampToValueAtTime(.00001,end)
   tone.connect(env).connect(voice);tone.start(t);tone.stop(end+.02)
  }
 }}
}
const auto=$('auto'),peal=document.createElement('button')
peal.id='coronation';peal.textContent='Coronation';$('programs').append(peal)
let program=null,next=0,index=0
function stop(){
 program=null
 for(const el of [auto,peal])el.setAttribute('aria-pressed','false')
}
function play(el,sequence){
 const was=el.getAttribute('aria-pressed')==='true'
 stop();if(was)return
 unlock();program=sequence;index=0;next=0;el.setAttribute('aria-pressed','true')
}
auto.onclick=()=>play(auto,[0,3,1,5,2,4,0,6,3,7,5,1])
peal.onclick=()=>play(peal,[7,6,5,4,3,2,1,0])
function pull(i){
 const rig=rigs[i]
 if(performance.now()-rig.start<160)return
 rig.start=performance.now();rig.pending=true;dirty=true
}
for(const [i,rig] of rigs.entries()){
 const b=document.createElement('button')
 b.textContent=notes[i];b.id='note'+i
 b.onclick=()=>{unlock();stop();pull(i)}
 nav.append(b);rig.button=b
}
const brake=document.createElement('button')
brake.textContent='Stop';brake.id='stop';brake.onclick=stop;nav.append(brake)
const poses=[[0,15,0,54,-.22,.025,46,1.02],[0,6,-14,18,0,-.224,68,.79],[0,1.22,0,9,.04,-.15,47,1.07],[0,.65,0,5,.06,-.21,48,1.14],[0,.8,0,7,.16,-.15,49,1.32],[0,5,-40,14,0,-.21,56,.79]]
const probes=new Map()
function lighting(room){
 if(room===outside||!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))return env
 if(probes.has(room))return probes.get(room).texture
 const capture=new T.WebGLCubeRenderTarget(64,{type:T.HalfFloatType})
 const eye=new T.CubeCamera(.08,room===inside?70:22,capture)
 eye.position.set(0,room===inside?4:1.55,room===inside?-26:.1)
 const hidden=rigs.filter(r=>r.bell.parent===room).flatMap(r=>[r.bell,r.line,r.pivot])
 const old=scene.background,shadows=renderer.shadowMap.enabled
 const pmrem=new T.PMREMGenerator(renderer)
 try{
  hidden.forEach(o=>o.visible=false)
  scene.environment=env
  scene.background=room===inside?new T.Color(0x301907):env
  renderer.shadowMap.enabled=false
  eye.update(renderer,scene)
  probes.set(room,pmrem.fromCubemap(capture.texture))
 }finally{
  renderer.shadowMap.enabled=shadows
  hidden.forEach(o=>o.visible=true)
  scene.background=old
  pmrem.dispose();capture.dispose()
 }
 return probes.get(room).texture
}
function reset(){
 view=+$('view').value;pan=0;tilt=0;zoom=1
 const room=rooms[view]
 for(const o of rooms)o.visible=o===room
 for(const [i,rig] of rigs.entries())rig.button.hidden=view===4?i<8:view===3?i<6||i>=8:i>=6
 const indoor=room===inside,ext=room===outside
 scene.background=indoor?new T.Color(0x211505):mediterranean
 scene.fog=indoor?new T.FogExp2(0x56372a,.012):new T.FogExp2(0xb9c6d5,.003)
 sun.intensity=indoor?0:2.1;ambient.intensity=indoor?.46:.46
 scene.environment=lighting(room)
 const w=ext?39:9
 Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:.1,far:110})
 sun.target.position.set(0,ext?13:1,0);sun.target.updateMatrixWorld()
 sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
 dirty=true
}
function place(){
 const [x,y,z,dist,a,h,fov,ratio]=poses[view]
 const d=dist*(rooms[view]===inside?1:Math.max(1,ratio/camera.aspect))
 const yaw=a+pan,p=h+tilt
 camera.position.set(x+d*Math.sin(yaw)*Math.cos(p),Math.max(1.1,y+d*Math.sin(p)),z+d*Math.cos(yaw)*Math.cos(p))
 camera.lookAt(x,y,z);camera.fov=fov*zoom;camera.updateProjectionMatrix()
}
$('view').onchange=reset;$('home').onclick=reset
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,a:pan,b:tilt}
}
canvas.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)<8&&!drag.moved)return
 drag.moved=true
 const limit=[.49,.33,.72,.72,.72,.38][view]
 pan=T.MathUtils.clamp(drag.a-dx*.004,-limit,limit)
 tilt=T.MathUtils.clamp(drag.b+dy*.003,-.2,.36);dirty=true
}
canvas.onpointerup=e=>{
 if(drag&&!drag.moved){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
  const hit=rigs.find(r=>r.bell.parent.visible&&ray.intersectObjects([r.bell,r.line],true).length)
  if(hit)hit.button.click()
 }
 drag=null
}
canvas.onpointercancel=()=>drag=null
enablePinch(()=>drag=null,()=>zoom,z=>{zoom=z;dirty=true},.51,1.36)
canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(.001*e.deltaY),.51,1.36);dirty=true}
const draw=buildPipeline({dynamic,cut:()=>view,radius:()=>view===0?1.62:rooms[view]===inside?.52:.16})
function size(){
 camera.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(1500000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false);dirty=true
}
function frame(){
 requestAnimationFrame(frame)
 const now=performance.now()
 if(program&&now>=next){
  pull(program[index]);index=(index+1)%program.length
  next=now+(index===0?1100:program.length===8?385:570)
 }
 for(const [i,r] of rigs.entries()){
  const t=(now-r.start)/1000
  if(r.pending&&t>=.115){sound?.strike(i);r.pending=false}
  if(t>.65&&r.rest)continue
  r.rest=t>.65
  const motion=t<.115?Math.sin(t/.115*pi/2):Math.exp(-8*(t-.115))*Math.cos((t-.115)*12)
  r.pivot.rotation.z=(r.hammer?-.65:.77)*(r.rest?0:motion)
  r.button.classList.toggle('active',t<.29)
  const tip=r.pivot.localToWorld(new V(0,-.79*r.r,0)),anchor=new V(r.x+.88,-1,1.3)
  r.line.position.copy(tip).lerp(anchor,.5)
  r.line.scale.y=tip.distanceTo(anchor)
  r.line.quaternion.setFromUnitVectors(new V(0,1,0),anchor.sub(tip).normalize())
  if(r.pivot.parent.visible){dirty=true;renderer.shadowMap.needsUpdate=true}
 }
 if(dirty)place()
 draw(dirty);dirty=false
}
window.addEventListener('resize',size)
for(const tex of [oak,rock,sky]){const old=tex.userData.ready;tex.userData.ready=()=>{old?.();dirty=true}}
size();reset();frame()
