'use strict'
document.body.classList.add('milan')
document.querySelector('h1').textContent=document.title='Duomo di Milano'
$('pull').remove()
$('home').textContent='Reset view'
$('view').replaceChildren(...['Piazza del Duomo','West façade','Rooftops','Cathedral nave','High altar','Santa Maria','Ambrogio & Barnaba','Terrace bell'].map((n,i)=>new Option(n,i)))
const nav=document.querySelector('nav')
nav.replaceChildren()
function control(parent,id,name,fn){
 const b=document.createElement('button')
 b.textContent=name;b.id=id;b.onclick=fn;parent.append(b);return b
}
const outside=group(scene),inside=group(scene),south=group(scene),east=group(scene),terrace=group(scene)
const rooms=[outside,outside,outside,inside,inside,south,east,terrace]
let dirty=true,view=0,pan=0,tilt=0,zoom=1,drag,program=[],time=0
const matte=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.86,...extra})
const marble=matte(0xfff4de),white=matte(0xfff6e8),rose=matte(0xdecfba),shadow=matte(0x514342),dark=matte(0x241e1b)
const gilt=matte(0xe4a533,{metalness:.72,roughness:.3})
const sun=add(scene,new T.DirectionalLight(0xfff6e8,2.25),-45,73,30)
const ambient=add(scene,new T.HemisphereLight(0xfff8f2,0xceadb1,1))
camera.far=1100
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
sun.castShadow=true
sun.position.set(-98,76,58)
sun.target=add(scene,new T.Object3D(),0,15,-58)
Object.assign(sun.shadow.camera,{left:-113,right:113,top:118,bottom:-118,near:1,far:360})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.00015;sun.shadow.normalBias=.08
const maps=[0,1].map(()=>{const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})
const art=document.createElement('script')
art.src='milan-art.js'
art.onload=()=>duomoArt.forEach((url,i)=>{
 const img=new Image()
 img.onload=()=>{maps[i].image=img;maps[i].needsUpdate=true;dirty=true}
 img.src=url
})
document.body.append(art)
const photo=i=>matte(0xfaf1ee,{map:maps[i],roughness:.92,emissiveMap:maps[i],emissive:i?0xf9e7d1:0x969da5})
const face=photo(0),altar=photo(1)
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
function pinnacle(p,x,y,z,h,r){
 column(p,marble,x,y+h*.17,z,r,.34*h)
 for(let j=0;j<4;j++){
  const a=j*pi/2
  column(p,white,x+r*Math.cos(a),y+h*.19,z+r*Math.sin(a),r*.17,.38*h)
  cap(p,white,x+r*Math.cos(a),y+h*.42,z+r*Math.sin(a),r*.29,h*.15)
 }
 cap(p,marble,x,y+h*.625,z,r*1.03,h*.59)
 for(let j=0;j<6;j++){
  const t=.335+j*.098
  column(p,white,x,y+h*t,z,r*(1.12-j*.17),.016*h)
  if(h>7)for(let k=0;k<4;k++){
   const a=k*pi/2,reach=r*(1.08-j*.17)
   cap(p,white,x+reach*Math.sin(a),y+h*(t+.014),z+reach*Math.cos(a),r*.155,.046*h)
  }
 }
 column(p,white,x,y+.94*h,z,r*.13,.13*h)
 shape(p,orb,white,x,y+h,z,r*.18,r*.23,r*.18)
}
// A pointed window with radiating lights, deep reveals and a sill.
const circle=new T.TorusGeometry(1,.084,4,12)
const glassLit=matte(0x1e313d,{roughness:.21,metalness:.28})
const lancet=new T.Shape()
lancet.moveTo(-.5,0);lancet.lineTo(-.5,.71)
lancet.quadraticCurveTo(-.5,.9,0,1);lancet.quadraticCurveTo(.5,.9,.5,.71)
lancet.lineTo(.5,0);lancet.closePath()
const lightShape=new T.ShapeGeometry(lancet,8)
function tracery(p,x,y,z,w,h){
 const frame=group(p,x,y-h/2,z)
 frame.scale.set(w,h*1.17,w)
 shape(frame,lightShape,glassLit,0,0,.022,1,1,1)
 for(const s of [-1,1]){
  for(let k=0;k<2;k++){
   const r=.5+k*.063
   column(frame,k?marble:white,s*r,.355,.053,r*.065,.71)
   let last=[s*r,.71,.053]
   for(let j=1;j<=7;j++){
    const t=j/7,next=[s*r*(1-t*t),.71+(.29+k*.02)*t*(1.31-.31*t),.053]
    bar(frame,k?marble:white,last,next,.034);last=next
   }
  }
 }
 for(let k=-2;k<=2;k++)block(frame,marble,k/6,.328,.04,.021,.656,.049)
 for(let j=0;j<4;j++)block(frame,rose,0,.136*(j+1),.035,1,.005,.03)
 for(const [u,v,r] of [[0,.815,.175],[-.29,.715,.137],[.29,.715,.137]]){
  shape(frame,circle,white,u,v,.052,r,r*w/(h*1.17),r)
  for(let k=0;k<4;k++){
   const t=k*pi/2
   shape(frame,circle,marble,u+.55*r*Math.sin(t),v+.55*r*Math.cos(t)*w/(h*1.17),.053,r*.44,r*.44*w/(h*1.17),r*.44)
  }
 }
 for(let j=-2;j<=2;j++)cap(frame,marble,j/6,.663,.06,.035,.086)
 block(frame,marble,0,-.013,.045,1.3,.03,.19)
}
const door=matte(0x302c22,{metalness:.58,roughness:.46})
const reliefBronze=matte(0x655339,{metalness:.72,roughness:.49})
function portal(x,w,h){
 const p=group(outside,x,0,.08)
 block(p,door,0,h/2,0,w,h,.14)
 for(let s of [-1,1]){
  block(p,marble,s*(w/2+.24),h/2,.12,.43,h,.52)
  column(p,white,s*(w/2+.52),h/2,.4,.127,h)
  block(p,rose,s*(w/2+.24),h,.18,.86,.37,.69)
  bar(p,marble,[s*(w*.5+.63),h+.22,.31],[0,h+1,.31],.23)
  for(let j=0;j<2;j++)for(let k=0;k<6;k++){
   const dx=s*w*(j+.5)/4,dy=(k+.5)*h/6
   block(p,reliefBronze,dx,dy,.084,w*.223,h*.145,.047)
   block(p,door,dx,dy,.107,w*.191,h*.123,.045)
   shape(p,orb,reliefBronze,dx,dy,.134,w*.055,h*.045,.068)
  }
 }
 block(p,marble,0,h,.18,w+1,.23,.69)
}
// Perspective registration of the portal photograph on five recessed bays.
function front(){
 for(let n=-2;n<=2;n++){
  const x=n*13.4,h=[39,29,21][Math.abs(n)]
  portal(x,n===0?5.5:4,n===0?6.3:4.7)
  const geo=new T.PlaneGeometry(13.4,h,48,100)
  const pos=geo.attributes.position,uv=geo.attributes.uv
  for(let i=0;i<pos.count;i++){
   const dx=pos.getX(i),y=pos.getY(i)+h/2
   const den=1+.011*y
   uv.setXY(i,.5+(x+dx)*11.15/760/den,1-(508-Math.max(0,y-3.1)*13.2/den*1.08)/511)
   pos.setZ(i,-Math.max(0,1-Math.abs(dx)/3.6)*.8)
  }
  mesh(outside,geo,face,x,h/2,.01)
  for(const level of [h-.22,h+.26]){
   block(outside,marble,x,level,.12,11.3,.24,.63)
  }
  for(let k=-5;k<=5;k++){
   block(outside,white,x+k,h-.58,.16,.28,.61,.57)
   cap(outside,marble,x+k,h+.74,.16,.21,.97)
  }
  block(outside,marble,x,h/2,-1.85,13.4,h,2)
  for(let j=-5;j<=5;j++){
   const rise=(6-Math.abs(j))*(n===0?.85:.58)
   pinnacle(outside,x+j*1.17,h,-.5,rise+1.4,.33)
   bar(outside,white,[x+j*1.17,h+rise*.66,-.5],[x+(j+1)*1.17,h+(6-Math.abs(j+1))*(n===0?.85:.58)*.66,-.5],.24)
  }
 }
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=s*(6.7+13.4*i),h=[40,30,22][i]
  block(outside,rose,x,h/2,.1,2.5,h,2.1)
  for(let j=-1;j<=1;j++){
   column(outside,marble,x+j*.9,h/2,1.26,.29,h)
   pinnacle(outside,x+j*1.18,h,.1,(i===1?j===0:j!==0)?13:7,.66)
  }
  for(const sign of [-1,1]){
   column(outside,white,x+sign*1.59,h/2,.67,.19,h)
   for(let y=5;y<h-2;y+=5){
    cap(outside,white,x+sign*1.59,y,.8,.42,1.65)
    block(outside,marble,x+sign*1.59,y-.91,.73,.77,.24,.94)
   }
  }
  for(let k=1;k<h;k+=4.2){
   block(outside,white,x,k,1.2,2.7,.3,.85)
   cap(outside,marble,x,k+2.9,1.6,.68,1.7)
   column(outside,marble,x,k+1.2,1.55,.29,1.7)
   shape(outside,orb,white,x,k+2.09,1.55,.26,.33,.26)
  }
 }
}
front()
for(let n=-2;n<=2;n++){
 const h=[38,29,21][Math.abs(n)]
 block(outside,marble,n*13.4,h/2,-73,13.4,h,141)
 for(let k=0;k<4;k++)block(outside,white,n*13.4,h+k*.45,-73,13.7-k*2,.52,141)
}
for(const s of [-1,1]){
 const flank=group(outside);flank.rotation.y=s*pi/2
 for(let j=0;j<14;j++){
  const z=-4-j*10
  // Place windows between the piers, including the clerestory.
  const bay=-s*(z-5)
  if(j<13&&(j<8||j>10))tracery(flank,bay,10.1,33.55,5.4,14.4)
  for(let tier=1;tier<=2;tier++)tracery(flank,bay,17.4+tier*8,33.55-13.4*tier,4.35,5)
  for(const h of [.4,1.1,2.1,20.1,21]){
   block(flank,white,bay,h,33.56,10,.23,.66)
  }
  for(const d of [-1,1])column(flank,white,-s*z+d*.78,10.5,34.34,.235,21)
  for(const y of [2.4,7.3,12.2,17.1]){
   block(flank,white,-s*z,y,34.34,2.18,.27,1)
   column(flank,marble,-s*z,y+1.3,34.49,.34,2.18)
   shape(flank,orb,white,-s*z,y+2.55,34.49,.27,.34,.27)
   cap(flank,marble,-s*z,y+3.46,34.49,.84,1.4)
  }
  for(let k=0;k<3;k++){
   const x=s*(33.5-k*13.4),h=22+8*k
   block(outside,rose,x,h/2,z,1.9,h,1.65)
   pinnacle(outside,x,h,z,9+k,1)
   if(k<2){
    bar(outside,white,[x,h+3,z],[x-s*13.4,h+10,z],.8)
    for(let n=1;n<9;n++)column(outside,marble,x-s*n*1.46,h+1.55+n*.39,z,.18,2.9+n*.78)
   }
  }
  for(let k=0;k<5;k++)pinnacle(outside,s*33.2,21,z-k*2,2.3,.28)
 }
 block(outside,marble,s*39,15,-97,12,30,26)
 for(let j=0;j<3;j++)tracery(flank,s*(89+j*8),13,45.1,5,20)
 for(const dir of [-1,1]){
  const end=group(outside,s*39,0,-97+dir*13.05)
  if(dir<0)end.rotation.y=pi
  tracery(end,0,13,.08,6.6,20)
  for(const y of [1,2,27,29.8])block(end,white,0,y,0,12.2,.35,.64)
  for(const x of [-5,5]){
   block(end,rose,x,15,.08,1.23,30,1.47)
   pinnacle(end,x,30,0,11,.83)
   column(end,white,x,15,.84,.29,30)
  }
  for(let j=-4;j<=4;j++)pinnacle(end,j,30,0,5-Math.abs(j)*.67,.37)
 }
}
for(let j=0;j<8;j++){
 const a=j*pi/4
 pinnacle(outside,13*Math.cos(a),44,-96+13*Math.sin(a),21,1.6)
 bar(outside,white,[13*Math.cos(a),54,-96+13*Math.sin(a)],[0,72,-96],1.6)
}
column(outside,marble,0,43,-96,14,20)
pinnacle(outside,0,53,-96,51,4)
cap(outside,gilt,0,105,-96,.85,3.8)
shape(outside,orb,gilt,0,107,-96,.39,.45,.39)
for(let k=0;k<7;k++)block(outside,marble,0,-.17*k-.1,2,78+k,.23,5+k*1.3)
const paving=matte(0x999e9e)
block(outside,paving,0,-1.31,20,182,.24,369)
for(let i=-8;i<=8;i++){
 block(outside,marble,i*8,-1.18,77,.36,.025,146)
 block(outside,marble,0,-1.18,75+8*i,130,.025,.36)
}
for(const side of [-1,1])for(let j=0;j<4;j++){
 const x=side*34,z=12+j*23
 column(outside,iron,x,3,z,.093,8.35)
 column(outside,iron,x,-.36,z,.24,1.65)
 for(let n=0;n<6;n++){
  const dx=1.13*Math.cos(n*pi/3),dz=1.13*Math.sin(n*pi/3)
  bar(outside,iron,[x,6.6,z],[x+dx*.74,7.37,z+dz*.74],.068)
  bar(outside,iron,[x+dx*.74,7.37,z+dz*.74],[x+dx,7.13,z+dz],.068)
  shape(outside,orb,white,x+dx,6.78,z+dz,.26,.33,.26)
  cap(outside,iron,x+dx,7.11,z+dz,.27,.25)
 }
 {
  const dx=0
  bar(outside,iron,[x,5.7,z],[x+dx,6.58,z],.086)
  shape(outside,orb,white,x+dx,6.86,z,.24,.36,.24)
  cap(outside,iron,x+dx,7.24,z,.26,.23)
 }
}
// Recessed porticoes along both sides of the piazza.
// Keep the flanking buildings in their own batches so the near side
// can be cut away without dropping any of the cathedral or far skyline.
const porticoes=[new T.Group(),new T.Group()]
const neighborhoods=[new T.Group(),new T.Group()]
const archCut=new T.Shape()
archCut.moveTo(-4,0);archCut.lineTo(-3.23,0)
archCut.absarc(0,0,3.23,pi,0,true)
archCut.lineTo(4,0);archCut.lineTo(4,3.8);archCut.lineTo(-4,3.8);archCut.closePath()
const arcade=new T.ExtrudeGeometry(archCut,{depth:1.04,bevelEnabled:false,curveSegments:12})
for(const s of [-1,1])for(let j=0;j<16;j++){
 const bay=group(porticoes[s>0?1:0],s*61,0,8*j+14);bay.rotation.y=-s*pi/2
 block(bay,rose,0,14.9,-6,8,15.8,11)
 block(bay,dark,0,3,-7,8,9,7)
 mesh(bay,arcade,marble,0,3.47,-.74)
 block(bay,marble,-3.99,1.08,-.24,1.54,4.78,1.19)
 for(const h of [-.8,3.4])block(bay,white,-3.99,h,-.2,1.96,.5,1.6)
 for(const h of [7.28,13.7,20.2,22.9])block(bay,marble,0,h,-.32,8,.44,1.28)
 for(let k=0;k<2;k++)for(const x of [-2,2]){
  const y=10.4+k*6.4
  block(bay,shadow,x,y,-.4,2.1,3.93,.29)
  block(bay,rose,x,y,-.18,.09,3.93,.15)
  block(bay,white,x,y-2,-.12,2.66,.25,.81)
  for(const sign of [-1,1]){
   column(bay,marble,x+sign*1.16,y,-.17,.145,4.1)
   bar(bay,white,[x+sign*1.43,y+2,-.06],[x,y+2.55,-.06],.24)
  }
 }
}
// Perforated gables connect the steeply stepped roofline.
for(let i=-2;i<=2;i++){
 const h=[39,29,21][Math.abs(i)]
 for(let j=0;j<20;j++){
  const t=(j+.5)/20,x=13.4*(i+t-.5)
  const rise=i===0?6*(1-Math.abs(t*2-1)):(i<0?t:1-t)*8.4
  block(outside,rose,x,h+rise*.35,-1.23,.68,rise*.7+.4,1.3)
  if(j%2===0)column(outside,marble,x,h+rise*.5,-.35,.17,rise+.5)
  if(j%2===0)cap(outside,marble,x,h+rise+.68,-.35,.39,1.5)
  block(outside,marble,x,h+rise,-.35,.79,.48,.64)
 }
}
for(let j=0;j<8;j++){
 const a=j*pi/4
 const wall=group(outside,13.2*Math.sin(a),42,-96+13.2*Math.cos(a));wall.rotation.y=a
 tracery(wall,0,1,1,7,10)
 for(let k=-2;k<=2;k++)pinnacle(wall,k*1.9,10,1,5,.43)
 for(let k=0;k<4;k++)pinnacle(wall,(k-1.5)*1.95,17,-6,9,.64)
}
block(outside,rose,0,-1.65,0,1500,.4,1500)
const slate=matte(0x756259),clay=matte(0xa5664d),cream=matte(0xe4c3a0)
const town=document.createElement('canvas')
town.width=512;town.height=512
const tc=town.getContext('2d')
tc.fillStyle='#ffe9cb';tc.fillRect(0,0,512,512)
for(let j=0;j<5;j++){
 tc.fillStyle='#b9ac9f';tc.fillRect(0,j*102,512,6)
 for(let i=0;i<6;i++){
  const x=i*85+23,y=j*102+18
  tc.fillStyle='#f9f4e5';tc.fillRect(x-4,y-4,48,70)
  tc.fillStyle='#515056';tc.fillRect(x,y,40,60)
  tc.fillStyle='#b9a994';tc.fillRect(x+19,y,2,60);tc.fillRect(x,y+21,40,3)
  tc.fillStyle='#8c7564';tc.fillRect(x-6,y+62,52,5)
 }
}
const townMap=new T.CanvasTexture(town);townMap.colorSpace=T.SRGBColorSpace
const houses=[0xdcbd9f,0xf5eddc,0xd7b5a7,0xb7b4ad].map(color=>matte(color,{map:townMap}))
for(let i=-15;i<=15;i++)for(let j=-13;j<=13;j++){
 if(Math.abs(i)<4&&j>=-8&&j<8)continue
 const n=Math.abs(Math.sin(i*37+j*84)),h=9+18*n
 const x=i*23,z=j*25,w=17+4*n,d=17+6*Math.abs(Math.cos(i*13+j))
 const lot=group(Math.abs(x)<160&&z>=-98&&z<168?neighborhoods[x>0?1:0]:outside,x,0,z)
 lot.rotation.y=.18*Math.sin(i*.72+j*.4)
 block(lot,houses[Math.abs(i*13+j*3)%4],0,h/2-1,0,w,h,d)
 block(lot,white,0,h-1,0,w+.45,.45,d+.45)
 const roof=n>.3?clay:slate
 for(const sign of [-1,1])block(lot,roof,0,h+.25,d*sign*.25,w+.3,.55,d*.54).rotation.x=.23*sign
 block(lot,cream,w*.33,h+1.6,1,1.3,3.8,1.1)
}
batch(outside)
for(const row of [...porticoes,...neighborhoods]){
 batch(row)
 outside.add(row)
}
// Dark bundled piers, carved capitals, ribbed vaults and marble inlay.
const pier=matte(0x706461),trim=matte(0xc8ac86),tile=matte(0xd0bca7),black=matte(0x302725)
const candle=matte(0xffedc4,{emissive:0xffae4a,emissiveIntensity:4})
const vault=matte(0x493932,{side:T.DoubleSide})
const pane=matte(0x8db7d1,{emissive:0x729abb,emissiveIntensity:1.6})
for(let i=-9;i<=9;i++)for(let j=0;j<34;j++){
 const x=i*3,z=6-j*3
 block(inside,tile,x,-.12,z,2.99,.23,2.99)
 block(inside,black,x,-.004,z,1.94,.008,1.94).rotation.y=pi/4
 block(inside,rose,x,0,z,1.53,.008,1.53).rotation.y=pi/4
 block(inside,tile,x,.004,z,1.06,.008,1.06)
}
function rib(a,b,rise){
 let last=a
 for(let j=1;j<=16;j++){
  const t=j/16
  const p=[a[0]+(b[0]-a[0])*t,a[1]+rise*Math.pow(1-Math.abs(2*t-1),.56),a[2]+(b[2]-a[2])*t]
  bar(inside,trim,last,p,.32);last=p
 }
}
for(let j=0;j<7;j++){
 const z=-2-j*12
 for(const s of [-1,1])for(const x of [s*8,s*19]){
  column(inside,pier,x,13,z,1.5,26)
  for(let k=0;k<12;k++){
   const a=k*pi/6,dx=Math.sin(a),dz=Math.cos(a)
   column(inside,pier,x+dx*1.35,11,z+dz*1.35,.35,22)
   const sx=x+dx*1.85,sz=z+dz*1.85
   column(inside,trim,sx,23,z+dz*1.85,.29,2.2)
   shape(inside,orb,trim,sx,24.3,sz,.23,.31,.23)
   cap(inside,gilt,sx,25,sz,.53,1.2)
  }
  for(const h of [.3,1,1.5,21,21.6,25.7,26.2])column(inside,h===21.6?gilt:pier,x,h,z,2.18,.44)
  if(j<6)rib([x,26,z],[x,26,z-12],8)
 }
 rib([-8,26,z],[8,26,z],16)
 if(j===6)break
 for(const s of [-1,1]){
  rib([8*s,26,z],[-8*s,26,z-12],16)
  block(inside,vault,18*s,35,z-6,21,1,12)
  block(inside,pier,27*s,17,z-6,1,36,12)
  block(inside,pane,26*s,17,z-6,.15,18,6)
  for(let k=-2;k<=2;k++)block(inside,black,25.8*s,17,z-6+k,.18,18,.1)
  for(let k=0;k<10;k++)block(inside,black,25.8*s,8+2*k,z-6,.15,.13,6)
  const g=new T.PlaneGeometry(8,12,24,1),v=g.attributes.position
  for(let k=0;k<v.count;k++){
   const t=v.getX(k)/8+.5
   v.setXYZ(k,8*s*t,26+16*Math.pow(1-t,.56),v.getY(k))
  }
  g.computeVertexNormals();mesh(inside,g,vault,0,.26,z-6)
  column(inside,gilt,6*s,6,z,.085,12)
  hoop(inside,gilt,s*6,7,z,.64,.06).rotation.x=pi/2
  for(let k=0;k<8;k++)column(inside,candle,s*6+.64*Math.cos(k*pi/4),7.2,z+.64*Math.sin(k*pi/4),.065,.36)
 }
}
const stained=document.createElement('canvas')
stained.width=192;stained.height=512
const cg=stained.getContext('2d')
cg.fillStyle='#171823';cg.fillRect(0,0,192,512)
for(let i=0;i<16;i++)for(let j=0;j<43;j++){
 cg.fillStyle=['#11305a','#b45138','#293e72','#edb951','#8b2827','#79a4d6','#f4e6b5'][Math.floor(Math.random()*7)]
 cg.fillRect(i*12,j*12,10,10)
}
const glass=new T.CanvasTexture(stained);glass.colorSpace=T.SRGBColorSpace
pane.emissiveMap=glass;pane.emissiveIntensity=2.4
const backdrop=new T.PlaneGeometry(58,38.9,100,30),vp=backdrop.attributes.position
for(let j=0;j<vp.count;j++)vp.setZ(j,.02*vp.getX(j)**2)
mesh(inside,backdrop,altar,0,19,-84)
for(let j=0;j<3;j++)block(inside,trim,0,.2+j*.24,-69-j,15-j,.25,7)
block(inside,rose,0,1.57,-69,5,1.4,1.9)
block(inside,white,0,2.35,-69,5.6,.24,2.3)
block(inside,gilt,0,4,-69,.1,3.8,.14)
block(inside,gilt,0,4.87,-69,1.86,.13,.14)
for(let s of [-1,1])for(let j=0;j<18;j++){
 const z=-6-j*3
 for(const h of [.57,1.2])block(inside,wood,s*4,h,z,5.2,.15,.6)
 for(let k of [-1,1])block(inside,wood,s*4+2.35*k,.62,z,.17,1.3,.57)
}
for(let j=0;j<4;j++)add(inside,new T.PointLight(0xffddbe,320,40),0,13,-8-19*j)
batch(inside)
const bells=[],picks=[]
const patina=bronze.clone();patina.color.setHex(0x71a29a);patina.metalness=.53;patina.roughness=.69
const rim=matte(0x7d9684,{metalness:.56}),frame=matte(0xaba595,{metalness:.26})
const specs=[['Santa Maria',2.12,206,1582],['Ambrogio',1.76,246.94,1577],['Barnaba',1.28,309,1515],['Terrace',.4,987.77,null]]
function chamber(p,items){
 if(p!==terrace){
 for(const s of [-1,1]){
  block(p,stone,s*3.1,1,0,.3,7,6)
  for(let j=-2;j<3;j++)block(p,frame,s*2.7,1.55,j,.15,5.6,.13)
  bar(p,frame,[s*2.7,-1,2.3],[s*2.7,3,-2],.18)
 }
 block(p,stone,0,-1.45,0,6,.3,7)
 block(p,stone,0,3.98,0,6,.25,7)
 for(let j=-2;j<=2;j++){
  block(p,frame,0,3.42,j,6,.22,.21)
  block(p,stone,j*1.28,1,-2.8,.47,6,.45)
 }
 for(let j=0;j<10;j++)block(p,frame,0,j*.48-1,-2.55,6,.085,.23)
 block(p,pane,0,1,-3,6,6,.18)
 add(p,new T.PointLight(0xffedd8,17,7),.9,.45,1.45)
 add(p,new T.PointLight(0xffe6c6,15,8),-1,2,2)
 }else{
  // Open terrace mount. Both feet are behind the clapper's swing plane.
  block(p,marble,0,-.12,0,12,.24,10)
  block(p,marble,0,.49,-2,10,.98,.44)
  for(let k=-5;k<=5;k++){
   column(p,marble,k*.85,1.22,-2,.11,.5)
   if(k%2!==0)pinnacle(p,k*.85,1.48,-2,2.4,.22)
  }
  block(p,white,0,1.48,-2,10,.09,.38)
  for(let k=-6;k<=6;k++){
   block(p,rose,k*2.7,-1.7,-9-Math.cos(k)*2,2.55,5.25+.6*Math.sin(k),3)
   block(p,clay,k*2.7,.98+.3*Math.sin(k),-9-Math.cos(k)*2,2.7,.12,3.2)
  }
  for(const s of [-1,1]){
   const x=s*.375
   block(p,marble,s*.59,1.48,-.17,.29,3.2,.51)
   for(let k=0;k<7;k++)block(p,rose,s*.59,k*.44,-.17,.303,.019,.525)
   block(p,frame,x,.98,-.085,.065,1.96,.08)
   block(p,iron,x,.035,-.085,.21,.07,.29)
   bar(p,iron,[x,1.56,-.085],[x,1.88,.15],.044)
   block(p,frame,x,1.9,.015,.082,.08,.37)
   for(let j=0;j<2;j++)ball(p,gilt,x,1.88+j*.045,.204,.014)
  }
  block(p,frame,0,1.925,0,.86,.069,.144)
  for(const x of [-.35,-.18,0,.18,.35])column(p,iron,x,1.5,-.51,.007,3)
  for(let k=0;k<7;k++)block(p,iron,0,.5+k*.31,-.51,1.17,.014,.017)
  const wire=new T.CatmullRomCurve3([[-.53,2.24,0],[-.314,1.99,.16],[-.27,1.58,.16],[-.31,1.38,.14],[-.46,1.13,.14]].map(a=>new V(...a)))
  mesh(p,new T.TubeGeometry(wire,32,.006,8,false),matte(0x184831))
  for(const s of [-1,1]){
   block(p,iron,s*.095,1.903,0,.023,.085,.153)
   cyl(p,iron,s*.095,1.951,0,.024,.027,6)
  }
 }
 for(const i of items){
  const [name,d,hz,year]=specs[i],x=[0,-1.18,1.14,0][i],y=i===3?1.79:2.78
  if(i!==3){
  for(let s of [-1,1]){
   block(p,frame,x+s*(.5*d+.12),1.22,0,.105,4.95,.16)
   block(p,frame,x+s*(.5*d+.12),3.16,0,.17,.26,4.6)
  }
  block(p,frame,x,3,0,d+.45,.25,.36)
  }
  const body=group(p,x,y,0);body.scale.setScalar(d)
  const profile=[[0,0],[.15,-.008],[.226,-.038],[.25,-.089],[.258,-.17],[.275,-.33],[.303,-.51],[.341,-.641],[.4,-.746],[.5,-.83],[.5,-.862],[.464,-.86],[.401,-.813],[.337,-.735],[.28,-.61],[.233,-.4],[.201,-.16],[.159,-.095],[0,-.077]]
  if(i===3){
   body.scale.y*=1.24
   body.position.y-=.01
  }
  const shell=mesh(body,new T.LatheGeometry(profile.reverse().map(a=>new T.Vector2(...a)),96),patina)
  shell.userData.id=i;picks.push(shell)
  for(const [h,r] of [[.09,.25],[.113,.254],[.25,.266],[.27,.269],[.65,.35],[.666,.357],[.748,.4],[.844,.5]])hoop(body,rim,0,-h,0,r,.005).rotation.x=pi/2
  for(let j=0;j<4;j++)hoop(body,patina,0,.036,0,.092,.019).rotation.y=j*pi/4
  for(let j=0;j<60;j++){
   const a=j*pi/30
   const o=block(body,rim,.261*Math.sin(a),-.182,.261*Math.cos(a),.011,.034,.006)
   o.rotation.y=a
  }
  const tongue=group(body,0,-.066,0)
  cyl(tongue,iron,0,-.47,0,.019,.9)
  ball(tongue,iron,0,-.69,0,.071)
  cyl(tongue,iron,0,-.92,0,.035,.075)
  const cable=bar(p,iron,[x,y-d,0],[x-1.6,-1.25,0],i===3?.005:.017)
  bells.push({name,hz,year,tongue,cable,x,y,d,t:0,side:1})
 }
}
chamber(south,[0]);chamber(east,[1,2]);chamber(terrace,[3])
block(terrace,iron,0,1.864,0,.27,.04,.13)
bells[3].tongue.parent.children[0].material=bronze

function milanAudio(ctx){
 // One aligned recorded attack and a quieter, individually tuned bronze tail.
 const samples=(window.vallettaStrikes||[]).map(([pitch,encoded])=>{
  const raw=atob(encoded),buf=ctx.createBuffer(1,raw.length/2,24000)
  const data=buf.getChannelData(0)
  for(let j=0;j<data.length;j++){
   const word=raw.charCodeAt(2*j)+256*raw.charCodeAt(2*j+1)
   data[j]=(word>=32768?word-65536:word)/32768
  }
  return {pitch,buf}
 })
 const master=ctx.createDynamicsCompressor(),out=ctx.createGain(),guard=ctx.createWaveShaper()
 master.threshold.value=-11;master.knee.value=9;master.ratio.value=5
 master.attack.value=.002;master.release.value=.38;out.gain.value=.86
 guard.curve=Float32Array.from({length:4097},(_,i)=>{
  const x=i/2048-1
  return Math.abs(x)<=.72?x:Math.sign(x)*(.72+.2*Math.tanh((Math.abs(x)-.72)/.2))
 })
 master.connect(out).connect(guard).connect(ctx.destination)
 // A strike keeps its acoustic space through camera cuts. Lazy construction
 // avoids setting up unused convolvers on the first gesture.
 const spaces=new Map()
 function field(id){
  if(spaces.has(id))return spaces.get(id)
  const [rt,delay]=[[4.8,.051],[8.6,.035],[3.25,.014]][id]
  const space=ctx.createConvolver(),rate=ctx.sampleRate
  const impulse=ctx.createBuffer(2,Math.ceil(rate*rt),rate)
  const pole=1-Math.exp(-2*Math.PI*2600/rate)
  let seed=381+id
  for(let c=0;c<2;c++){
   const data=impulse.getChannelData(c)
   let low=0,energy=0
   for(let j=Math.ceil(delay*rate);j<data.length;j++){
    const t=j/rate-delay
    const noise=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
    low+=pole*(noise-low)
    const v=(low+.65*(noise-low)*Math.exp(-7*t/rt))*Math.min(1,t/.045)*Math.exp(-6.91*t/rt)
    data[j]=v;energy+=v*v
   }
   const norm=1/Math.sqrt(energy)
   for(let j=0;j<data.length;j++)data[j]*=norm
  }
  space.normalize=false;space.buffer=impulse;space.connect(master)
  spaces.set(id,space)
  return space
 }
 // Individual modeled castings. Only the nominal notes are documented.
 // Ratios, mode splitting and decay times are estimates.
 const voices=[
  [[.492,1,1.176,1.473,1.997,2.573,2.973,3.86,4.14,5.25,6.41,7.88,9.12],.41,1.18,1],
  [[.505,1,1.204,1.508,2.012,2.665,3.052,3.97,4.27,5.49,6.78,8.16,9.57],.66,.97,.94],
  [[.498,1,1.187,1.485,2.007,2.619,3.015,3.91,4.21,5.38,6.58,8.04,9.39],.87,.82,.86],
  [[.51,1,1.21,1.51,2.02,2.71,3.06,4.03,4.4,5.47,6.8,8.1,9.5],1.2,.36,.53]
 ]
 return {strike(i){
  const hz=specs[i][2],space=field(view===3||view===4?1:view===5||view===6?2:0)
  const t=ctx.currentTime+.004,pan=ctx.createStereoPanner()
  pan.pan.value=[0,-.32,.32,0][i]
  const color=ctx.createBiquadFilter(),dry=ctx.createGain(),send=ctx.createGain()
  color.type='highshelf';color.frequency.value=2700
  color.gain.value=[-1,0,-1,-2,-2,2,2,1][view]
  dry.gain.value=[.52,.55,.57,.39,.38,.65,.65,.59][view]
  // Give the direct impact a short lead over the diffuse field.
  const wet=[.48,.46,.34,.65,.69,.32,.32,.39][view]
  send.gain.setValueAtTime(wet*.58,t)
  send.gain.linearRampToValueAtTime(wet,t+.21)
  color.connect(dry).connect(pan).connect(master)
  color.connect(send).connect(space)
  const [modes,split,decay,level]=voices[i]
  const sample=samples[[1,2,0,0][i]]
  if(sample){
   const src=ctx.createBufferSource(),gain=ctx.createGain()
   src.buffer=sample.buf;src.playbackRate.value=hz/sample.pitch
   gain.gain.value=level
   src.connect(gain).connect(color);src.start(t)
  }
  const amplitudes=[.055,.052,.082,.022,.097,.026,.037,.021,.022,.018,.014,.012,.009]
  const seconds=[18,14,12,8,9,5,4.6,3.8,2.4,1.8,1.3,.79,.43]
  modes.forEach((ratio,k)=>{
   const attack=t+(sample?.085:k<2?.018:.002)
   const end=t+seconds[k]*decay
   for(const side of [-1,1]){
    const osc=ctx.createOscillator(),gain=ctx.createGain()
    const offset=side*split*.5*Math.sqrt(ratio)*(1+.23*Math.cos(k*5+i))
    osc.frequency.value=ratio*hz+offset
    const peak=level*amplitudes[k]*(side<0?.69:.36)*(sample?.47:1.75)
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(peak,attack)
    gain.gain.exponentialRampToValueAtTime(peak*.001,end)
    gain.gain.linearRampToValueAtTime(0,end+.01)
    osc.connect(gain).connect(color);osc.start(t);osc.stop(end+.02)
   }
  })
 }}
}
function toll(i){
 const b=bells[i]
 if(!b.t){b.t=.88;b.side*=-1}
}
function stop(){
 program=[]
 $('auto').textContent='Auto';$('coronation').textContent='Coronation'
 for(const id of ['auto','coronation'])$(id).setAttribute('aria-pressed','false')
 for(const b of bells){b.t=0;b.tongue.rotation.z=0;b.button.classList.remove('active')}
 dirty=true
}
function play(id){
 unlock()
 const playing=$(id).getAttribute('aria-pressed')==='true'
 stop()
 if(playing)return
 time=0
 $(id).setAttribute('aria-pressed','true')
 $(id).textContent=id==='auto'?'Stop auto':'Stop coronation'
 if(id==='coronation'){
  // A ceremonial interpretation for the three fixed tiburio bells.
  // Allow the heavier clappers more time, then breathe after Santa Maria.
  let at=0
  for(let round=0;round<6;round++){
   for(const i of [2,1,0]){
    program.push([at,i])
    at+=pi*Math.sqrt(.69*specs[i][1]/9.81)
   }
   at+=.56
  }
 }else{
  for(let i=0;i<3;i++)for(let j=0;j<18;j++)program.push([i*4.8+j*[3.74,3.21,2.77][i],i])
  program.sort((a,b)=>a[0]-b[0])
 }
}
$('auto').onclick=()=>play('auto')
control($('programs'),'coronation','Coronation',()=>play('coronation'))
bells.forEach((b,i)=>b.button=control(nav,'bell'+i,b.name,()=>{unlock();toll(i)}))
control(nav,'stop','Stop',stop)
const settings=[
 [0,26,-7,112,-.21,-.19,43,1.02],
 [0,26,0,85,0,.035,41,1.04],
 [0,52,-83,146,.91,.29,54,1.1],
 [0,11,-38,42,0,-.19,64,.55],
 [0,7,-73,17,0,-.22,57,.83],
 [0,1.72,0,2.64,.24,-.46,58,.93],
 [-.14,1.83,0,2.9,0,-.32,64,1.36],
 [0,1.56,0,.92,.13,-.23,47,.62]]
// Course heights are in metres. Project in world space so instanced
// piers, walls and sills share the same scale regardless of box size.
function dressedStone(){
 const n=512,albedo=new Uint8Array(n*n*4),normal=albedo.slice(),pack=albedo.slice(),height=new Float32Array(n*n)
 let seed=6841
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tones=Array.from({length:128},()=>random())
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const p=j*n+i,row=j>>5,x=(i+32*(row%2))%n,variation=tones[row*8+(x>>6)]
  const edge=Math.min(x%64,63-x%64,j%32,31-j%32)
  const vein=Math.sin(.0736*i+.0982*j+1.6*Math.sin(i*.06136)+Math.sin(.0859*j))
  const grain=random()-.5,mortar=edge===0?.56:edge===1?.86:1
  const shade=(184+46*variation+grain*21+vein*9-19*Math.pow(Math.abs(vein),22))*mortar
  height[p]=mortar*.32+grain*.022+vein*.022
  albedo.set([shade,shade*(.96+.04*variation),shade*.962,255],4*p)
  pack.set([255,175+55*(1-variation)+grain*29,0,255],4*p)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const p=j*n+i,dx=height[j*n+(i+n-1)%n]-height[j*n+(i+1)%n],dy=height[(j+n-1)%n*n+i]-height[(j+1)%n*n+i]
  const k=127/Math.hypot(dx,dy,.4)
  normal.set([128+dx*k,128+dy*k,128+.4*k,255],4*p)
 }
 return [albedo,normal,pack].map((data,index)=>{
  const t=new T.DataTexture(data,n,n)
  if(!index)t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
  return t
 })
}
const [stoneColor,stoneNormal,stoneRough]=dressedStone()
for(const m of [marble,rose,white,paving,pier,trim,tile,black,vault]){
 m.map=stoneColor;m.normalMap=stoneNormal;m.roughnessMap=stoneRough
 m.normalScale.setScalar(m===tile?.21:.7)
 m.roughness=m===tile||m===black?.37:.89
 m.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
  #include <uv_vertex>
  vec4 stonePosition=vec4(position,1.);
  vec3 axis=normal;
  #ifdef USE_INSTANCING
   stonePosition=instanceMatrix*stonePosition;
   axis=mat3(instanceMatrix)*normal;
  #endif
  vec3 coord=(modelMatrix*stonePosition).xyz;
  axis=abs(mat3(modelMatrix)*axis);
  vec2 surface=axis.y>max(axis.x,axis.z)?coord.xz:(axis.x>axis.z?coord.zy:coord.xy);
  vMapUv=surface*.114;
  vNormalMapUv=vMapUv;
  vRoughnessMapUv=vMapUv;`)
 }
}
for(const m of [frame,rim,door,reliefBronze,gilt,glassLit]){
 m.normalMap=iron.normalMap;m.roughnessMap=iron.roughnessMap;m.normalScale.setScalar(.38)
}
frame.color.setHex(0xb6ac98)
patina.color.setHex(0xb5cfc2);patina.roughness=.91;patina.metalness=.45
// Lift weathered limestone in linear light while preserving the recesses.
face.emissive.setHex(0x606465)
face.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float lightness=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
 float stone=smoothstep(.005,.095,lightness);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.96,.79)*pow(vec3(lightness),vec3(.66))*1.47,stone);`)
}
face.normalMap=stoneNormal;face.normalScale.setScalar(.27);face.roughnessMap=stoneRough
const probes=new Map()
function lighting(room){
 // Capture the stationary space once, excluding the moving hardware
 // and the bell itself. PMREM filters the cube for each roughness level.
 if(room===outside||!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))return env
 if(probes.has(room))return probes.get(room).texture
 const capture=new T.WebGLCubeRenderTarget(64,{type:T.HalfFloatType})
 const eye=new T.CubeCamera(.08,room===inside?125:18,capture)
 eye.position.set(0,room===inside?3:1.55,room===inside?-41:0)
 const hidden=[]
 for(const b of bells)if(b.tongue.parent.parent===room)hidden.push(b.tongue.parent,b.cable)
 hidden.forEach(o=>o.visible=false)
 const old=scene.background
 scene.environment=env
 scene.background=room===terrace?env:new T.Color(0x322d27)
 const shadowState=renderer.shadowMap.enabled
 renderer.shadowMap.enabled=false
 eye.update(renderer,scene)
 renderer.shadowMap.enabled=shadowState
 const pmrem=new T.PMREMGenerator(renderer)
 const filtered=pmrem.fromCubemap(capture.texture)
 pmrem.dispose();capture.dispose()
 hidden.forEach(o=>o.visible=true)
 scene.background=old
 probes.set(room,filtered)
 return filtered.texture
}
const haze=daySky(),skyCanvas=haze.image
const skyBand=skyCanvas.cloneNode()
const sk=skyBand.getContext('2d'),fade=sk.createLinearGradient(0,0,0,512)
fade.addColorStop(0,'#6895bf');fade.addColorStop(.24,'#d8d8d1');fade.addColorStop(1,'#d8d8d1')
sk.fillStyle=fade;sk.fillRect(0,0,1024,512)
haze.image=skyBand;haze.colorSpace=T.SRGBColorSpace;haze.needsUpdate=true
const cielo=new T.CanvasTexture(skyCanvas);cielo.colorSpace=T.SRGBColorSpace
function reset(){
 view=+$('view').value;pan=tilt=0;zoom=1
 for(const room of [outside,inside,south,east,terrace])room.visible=rooms[view]===room
 bells[3].button.hidden=view!==7
 const ext=outside.visible
 scene.background=view===2?haze:ext||view===7?cielo:new T.Color(0x1c1514)
 scene.fog=ext?new T.Fog(0xd8d8d1,view===2?150:186,view===2?340:435):inside.visible?new T.FogExp2(0x3e3029,.008):null
 sun.intensity=ext?4.1:view===7?2.5:0;renderer.shadowMap.needsUpdate=true
 ambient.intensity=ext?.46:inside.visible?.56:.91
 scene.environment=lighting(rooms[view])
 $('hint').textContent=view>=5?'Tap the bronze to strike · Drag to look around':'Tap a bell below · Drag to look around'
 dirty=true
}
function place(){
 const [x,y,z,r,a,h,lens,ratio]=settings[view]
 const d=r*Math.max(1,ratio/camera.aspect/(outside.visible?1.8:1))
 const yaw=a+pan,pitch=(view===6&&camera.aspect<1?-.115:h)+tilt
 const target=new V(x,y,z)
 camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(d).add(target)
 if(inside.visible||view>=5){
  camera.position.z=Math.min(view===6?3.14:view>=5?2.84:view===3?4:-55,camera.position.z)
  camera.position.x=T.MathUtils.clamp(camera.position.x,view>=5?-2.4:-5,view>=5?2.4:5)
 }
if(outside.visible){
  for(const i of [0,1]){
   const side=camera.position.x*(i===0?-1:1)
   porticoes[i].visible=side<55||camera.position.z<6
   neighborhoods[i].visible=side<68
  }
 }
 camera.position.y=Math.max(view>=5?-.82:1.75,camera.position.y)
 camera.fov=Math.min(view===6?119:105,lens*zoom*(inside.visible||view>=5?Math.min(view===6?1.85:1.63,Math.max(1,ratio/camera.aspect)):Math.min(1.8,Math.max(1,ratio/camera.aspect))))
 camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function size(){
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio,Math.sqrt(1800000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;dirty=true
}
$('home').onclick=reset;$('view').onchange=reset
window.addEventListener('resize',size)
const ray=new T.Raycaster()
canvas.onpointerdown=e=>{
 if(drag||e.button!==0)return
 unlock();canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:pan,b:tilt}
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(e.pointerType==='touch'?10:6))return
 drag.moved=true
 const c=T.MathUtils.clamp,limit=[1,.52,1.78,.11,.21,.65,.52,.7][view]
 pan=c(drag.a-(e.clientX-drag.x)*.004,-limit,limit)
 tilt=c(drag.b+(e.clientY-drag.y)*.003,-.22,view<3?.42:.24)
 dirty=true
}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(!drag.moved&&view>=5&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(e.pointerType==='touch'?10:6)){
  ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
  const hit=ray.intersectObjects(picks.filter(o=>bells[o.userData.id].tongue.parent.parent===rooms[view]),false)[0]
  if(hit)toll(hit.object.userData.id)
 }
 drag=null
}
canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null
enablePinch(()=>{drag=null},()=>zoom,z=>{zoom=z;dirty=true},.48,1.28)
canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.48,1.28);dirty=true}
const dynamic=new Set()
for(const b of bells){
 b.tongue.traverse(o=>{if(o.isMesh)dynamic.add(o)})
 dynamic.add(b.cable)
}
const drawMilan=buildPipeline({dynamic,cut:()=>view,radius:()=>view<3?2.9:view<5?.67:view===7?.055:.25})
const clock=new T.Clock()
function renderMilan(){
 requestAnimationFrame(renderMilan)
 const dt=Math.min(.5,clock.getDelta())
 time+=dt
 while(program.length&&time>=program[0][0])toll(program.shift()[1])
 for(const [i,b] of bells.entries()){
  if(!b.t&&!dirty)continue
  if(b.t){
   const prev=b.t
   b.t=Math.max(0,b.t-dt)
   if(prev>.57&&b.t<=.57)sound?.strike(i)
   const f=b.t>.57?1-Math.cos((.88-b.t)/.31*pi/2):Math.pow(b.t/.57,2)*Math.cos((.57-b.t)*8)
   b.tongue.rotation.z=b.side*.38*f
   b.button.classList.toggle('active',b.t>0)
   if(b.tongue.parent.parent===rooms[view])dirty=true
  }
  const pos=b.tongue.localToWorld(new V(0,-.92,0)),end=i===3?new V(-.44,1.16,.09):new V(b.x-1.6,-1.25,0)
  b.cable.position.copy(pos).lerp(end,.5);b.cable.scale.y=pos.distanceTo(end)
  b.cable.quaternion.setFromUnitVectors(new V(0,1,0),end.sub(pos).normalize())
 }
 if(!program.length&&!bells.some(b=>b.t)&&($('auto').getAttribute('aria-pressed')==='true'||$('coronation').getAttribute('aria-pressed')==='true'))stop()
 const changed=dirty||time<.4
 if(changed){
  place()
  renderer.toneMappingExposure=[1.16,1.16,.98,1.39,1.28,1.23,1.23,1][view]
 }
 drawMilan(changed);dirty=false
}
for(const tex of [oak,rock]){
 const bake=tex.userData.ready
 tex.userData.ready=()=>{bake?.();dirty=true}
}
scene.traverse(o=>{
 if(o.material?.isMeshStandardMaterial)o.material.envMapIntensity=o.material.metalness>.3?.74:.22
})
size();reset();renderMilan()
