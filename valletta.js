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
const dynamic=new Set(),towerSwings=[]
const rooms=[outside,inside,right,left,clockRoom,inside]
let dirty=true,view=0,pan=0,tilt=0,zoom=1,drag
const matte=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.84,...extra})
const mediterranean=daySky()
function ashlar(rows,cols,base){
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d')
 g.fillStyle=base>210?'#b8aa96':'#887962';g.fillRect(0,0,512,512)
 const w=512/cols,h=512/rows
 for(let y=0;y<rows;y++)for(let x=-1;x<cols;x++){
  const l=(x+.5*(y%2))*w,t=y*h
  const shade=base+Math.round(9*Math.sin(x*131+y*27))
  g.fillStyle='rgb('+shade+','+(shade-6)+','+(shade-14)+')'
  g.fillRect(l,t,w-.9,h-.9)
  g.fillStyle='#ffffff45';g.fillRect(l,t,w,1)
 }
 const pixels=g.getImageData(0,0,512,512)
 let state=123
 for(let j=0;j<pixels.data.length;j+=4){
  state=(Math.imul(1664525,state)+1013904223)>>>0
  const grit=17*(state/4294967296-.5)
  for(let k=0;k<3;k++)pixels.data[j+k]+=grit
 }
 g.putImageData(pixels,0,0)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
const marble=matte(0xe5c496,{map:ashlar(48,13,229)}),white=matte(0xd3b78e),dark=matte(0x291e1a),gilt=matte(0xe7a844,{metalness:.78,roughness:.32})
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
  if(!o.isMesh||dynamic.has(o))return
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
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const g=canvas.getContext('2d')
 g.translate(256,256);g.fillStyle='#fffae9';g.fillRect(-256,-256,512,512)
 g.fillStyle=g.strokeStyle='#242123';g.textAlign='center';g.textBaseline='middle'
 g.font='bold 44px Georgia, serif'
 for(const n of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
  g.fillText(n,0,-193);g.rotate(pi/6)
 }
 for(let j=0;j<60;j++){g.fillRect(-1.6,-242,3.2,j%5?8:15);g.rotate(pi/30)}
 for(const rad of [249,219,161]){g.beginPath();g.arc(0,0,rad,0,2*pi);g.lineWidth=3;g.stroke()}
 const dialTex=new T.CanvasTexture(canvas);dialTex.colorSpace=T.SRGBColorSpace
 mesh(p,new T.CircleGeometry(r,64),matte(0xffffff,{map:dialTex}),x,y,z)
 hoop(p,shadeStone,x,y,z-.085,r+.08,.135)
 ball(p,iron,x,y,z+.12,.087)
 hoop(p,gilt,x,y,z+.03,r,.065)
 for(const a of [angle,angle*3.4])bar(p,iron,[x,y,z+.09],[x+r*.62*Math.sin(a),y+r*.62*Math.cos(a),z+.09],.063)
}
// Nominal mouth diameters in scene metres. Shared by tower and playable models.
// Estimates from the opening proportions, historical weights and pitch classes.
const mouths=[2.24,1.85,1.56,1.45,1.32,1.20,.91,.77,1.34,1.04,.94]
const scaleOf=i=>mouths[i]/1.66
// Closed section from the crown through the lip to the inside of the shoulder.
const profile=[[0,1.235],[.21,1.23],[.33,1.201],[.402,1.165],[.431,1.126],
 [.45,1.07],[.461,.98],[.475,.86],[.497,.71],[.526,.57],[.559,.45],[.595,.358],
 [.636,.29],[.684,.246],[.735,.209],[.775,.164],[.802,.116],[.823,.048],[.83,.012],
 [.825,.002],[.81,0],[.711,.027],[.685,.065],[.647,.142],[.596,.211],[.542,.31],
 [.49,.45],[.451,.64],[.41,.94],[.384,1.054],[.32,1.107],[.22,1.138],[0,1.149]]
const casting=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),72)
const patina=matte(0x675337,{metalness:.76,roughness:.48})
const castingMetal=matte(0xc59365,{metalness:.71,roughness:.43})
const ornament=matte(0xc3945e,{metalness:.68,roughness:.45})
const fillets=[[.824,.052],[.819,.068],[.649,.28],[.639,.294],[.63,.308],[.466,.973],[.46,1.01],[.45,1.062]]
const rings=fillets.map(([r,y])=>new T.TorusGeometry(r,.005,5,64))
const lug=new T.TorusGeometry(.098,.031,7,18,pi)
function shell(p,x,y,z,i){
 const r=scaleOf(i),body=group(p,x,y,z);body.scale.setScalar(r,r*(i===0?1.04:1),r)
 const metal=i===2?castingMetal:i>=8?patina:bronze
 mesh(body,casting,metal)
 for(const [k,[,h]] of fillets.entries())mesh(body,rings[k],i===2?ornament:patina,0,h,0).rotation.x=pi/2
 column(body,metal,0,1.236,0,.24,.055)
 for(const a of [-1,0,1])mesh(body,lug,metal,0,1.25,a*.118)
 block(body,iron,0,1.328,0,.09,.062,.44)
 if(p!==outside&&i<6){
  for(const a of [-1,1]){
   const relief=group(body);relief.rotation.y=a===1?0:pi
   shape(relief,orb,patina,0,.732,.489,.097,.127,.016)
   for(let j=0;j<4;j++){
    const radial=group(relief,0,.737,.506);radial.rotation.z=pi/2*j
    for(const s of [-1,1])block(radial,ornament,s*.012,.034,0,.016,.063,.009).rotation.z=-s*.32
   }
  }
 }
 return body
}
// Limestone front, paired belfries and the three dials of the clock.
const paving=ashlar(16,10,205)
const plaza=matte(0xb79c82,{map:paving,roughness:.98})
plaza.defines={...plaza.defines,POROUS_PAVING:1}
// Contact falloff in metres from the steps, side walls and street frontage.
plaza.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 squareXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 squareXZ=(modelMatrix*vec4(position,1.)).xz;`)
 shader.fragmentShader='varying vec2 squareXZ;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 p=vec2(abs(squareXZ.x),squareXZ.y);
 float steps=length(max(vec2(p.x-17.5,p.y-5.8),0.));
 float street=length(max(vec2(28.-p.x,p.y-3.5),0.));
 float gap=min(steps,street);
 outgoingLight*=1.-.52*exp(-gap*2.7)-.21*exp(-gap*.38);
 #include <opaque_fragment>`)
}
plaza.map.wrapS=plaza.map.wrapT=T.RepeatWrapping;plaza.map.repeat.set(22,22)
block(outside,plaza,0,-.17,0,480,.3,480)
const riser=matte(0x947456),edging=matte(0xceba9d)
for(let i=0;i<6;i++){
 const front=5.8-i*.66,w=35-i*.26
 block(outside,riser,0,.05+i*.16,front/2-.15,w,.16,front+.3)
 block(outside,edging,0,.123+i*.16,front/2-.12,w+.04,.05,front+.32)
}
const lantern=matte(0xffdb94,{emissive:0xffae56,emissiveIntensity:1.55})
for(const side of [-1,1]){
 // The drainage strip turns the corner and follows the tower walls.
 block(outside,dark,side*9.5,-.014,7.88,19,.02,.17)
 block(outside,riser,side*9.5,-.008,8.17,19,.03,.38)
 block(outside,dark,side*19,-.014,-20,.17,.02,55.92)
 block(outside,riser,side*19.28,-.008,-20,.38,.03,56.54)
 for(const x of [5,8,11,14,17]){
  column(outside,iron,side*x,.43,7.3,.14,.86)
  column(outside,iron,side*x,.11,7.3,.22,.25)
  shape(outside,orb,iron,side*x,.89,7.3,.17,.17,.17)
 }
 const x=18.6*side,z=6.9
 column(outside,iron,x,2.52,z,.103,5.1)
 column(outside,iron,x,.69,z,.23,1.38)
 for(const h of [.12,1.36,4.76])column(outside,iron,x,h,z,.29,.16)
 for(const a of [-1,1]){
  bar(outside,iron,[x,4.45,z],[x+a*.66,5.1,z],.085)
  block(outside,lantern,x+a*.66,5.49,z,.43,.75,.43)
  cap(outside,iron,x+a*.66,6,z,.47,.35)
  for(const e of [-1,1])block(outside,iron,x+a*.66+e*.22,5.49,z+.22,.046,.8,.046)
 }
}
// Terraced blocks behind the square. Keep the entire front camera arc clear.
const facades=[0xbf926a,0xe3c292,0xcaa783,0xe0b383,0xb7a692].map(color=>matte(color,{map:ashlar(27,8,232)}))
const shutters=[0x234d46,0x653c32,0x344653,0x557366].map(c=>matte(c))
const glazing=matte(0x282e2d,{roughness:.36}),shadeStone=matte(0x998365)
function townhouse(x,z,rotation,id){
 const p=group(outside,x,0,z);p.rotation.y=rotation
 const floors=3+id%3,h=3.35*floors+.66,m=facades[id%5],paint=shutters[id%4]
 block(p,m,0,h/2,-4.5,9,h,9)
 for(const y of [.4,3.54,h-.38,h])block(p,edging,0,y,-4.5,9.12,.19,9.65)
 block(p,m,0,h+.39,-.06,9,.65,.29)
 block(p,m,1.3,h+.85,-5,3.1,1.7,3)
 for(const x of [-4.3,4.3])block(p,white,x,h/2,.08,.28,h,.23)
 for(let row=0;row<floors;row++)for(const x of [-2.85,0,2.85]){
  const y=1.54+3.35*row
  block(p,edging,x,y,.07,1.56,2.51,.18)
  block(p,glazing,x,y,.19,1.24,2.22,.11)
  block(p,edging,x,y+1.29,.21,1.84,.16,.51)
  block(p,edging,x,y-1.17,.23,1.7,.16,.53)
  if(row===0){
   block(p,paint,x,y+.83,.57,1.9,.13,1.12).rotation.x=.32
   continue
  }
  block(p,paint,x,y,.28,.07,2.23,.08)
  block(p,paint,x,y+.28,.28,1.27,.08,.08)
  if(x===0&&row<=2){
   block(p,paint,x,y-.82,.76,2.44,.84,1.38)
   block(p,glazing,x,y+.34,.77,2.35,1.56,1.25)
   for(let j=-2;j<=2;j++){
    block(p,paint,x+j*.58,y+.34,1.43,.094,1.67,.11)
    if(j<2)block(p,paint,x+j*.58+.29,y-.82,1.48,.46,.54,.11)
   }
   for(const dy of [-1.23,-.33,.52,1.16])block(p,paint,x,y+dy,.77,2.54,.12,1.54)
   for(const a of [-1,1])block(p,edging,x+a*.91,y-1.47,.56,.23,.55,1.06)
  }else for(const a of [-1,1])block(p,paint,x+a*.94,y,.21,.46,2.2,.19)
 }
}
for(const s of [-1,1]){
 for(let j=0;j<7;j++)townhouse(s*32.5,-j*9,-s*pi/2,j+(s>0?1:4))
 for(let j=0;j<6;j++)townhouse(s*(33+j*9),8.6,0,j+7)
 for(let j=0;j<3;j++)townhouse(s*(14+j*9),-59,0,j+3)
}
let townSeed=4729
const rnd=()=>((townSeed=Math.imul(townSeed,1664525)+1013904223>>>0)/4294967296)
for(let j=0;j<16;j++)for(let k=-22;k<=22;k++){
 const x=k*10+2*rnd(),z=1-j*11
 if(Math.abs(x)<40&&z>-72)continue
 const h=10+8*rnd()+Math.sin(k*.46+j*.3)*3+j*.52
 const m=facades[Math.floor(rnd()*5)]
 block(outside,m,x,h/2,z,9.7,h,10.6)
 block(outside,edging,x,h,z,10,.39,11)
 if(rnd()>.45)block(outside,m,x+5*rnd()-2.5,h+.81,z-2,2+4*rnd(),1.63,3)
 if(rnd()>.5)block(outside,shadeStone,x-3,h+1,z+3,.52,2,.61)
 if(j<9)for(let l=-1;l<=1;l++)block(outside,glazing,x+l*2.35,h-1.85,z+5.32,1,1.92,.1)
}
for(const [x,z,r] of [[-54,-90,6.1],[82,-103,5.4],[-112,-52,4.2]]){
 column(outside,white,x,13,z,r,26)
 column(outside,edging,x,26,z,r*1.07,.6)
 shape(outside,new T.SphereGeometry(1,32,14,0,2*pi,0,pi/2),shadeStone,x,26,z,r,r*1.1,r)
 column(outside,white,x,27+r,z,1.12,3.2)
 cap(outside,shadeStone,x,29+r,z,1.37,1.85)
 column(outside,iron,x,30+r,z,.08,2)
}
// Clusters of small evergreen crowns around the edges of the pedestrian square.
const greens=[0x536331,0x7d8f46,0x8c9649,0x374929].map(c=>matte(c))
const leaves=document.createElement('canvas')
leaves.width=leaves.height=128
const brush=leaves.getContext('2d')
for(let j=0;j<900;j++){
 const a=rnd()*2*pi,r=58*Math.sqrt(rnd()),c=90+Math.floor(rnd()*165)
 brush.fillStyle='rgb('+c+','+c+','+c+')'
 brush.beginPath();brush.ellipse(64+r*Math.cos(a),64+r*Math.sin(a),1.6,4.7,a+rnd(),0,pi*2);brush.fill()
}
const leafMap=new T.CanvasTexture(leaves)
for(const m of greens){m.map=leafMap;m.alphaTest=.38;m.side=T.DoubleSide}
const crown=new T.PlaneGeometry(2,2)
for(const s of [-1,1])for(let i=0;i<5;i++){
 const x=s*(21.6+rnd()*2.2),z=5-i*10
 column(outside,shadeStone,x,.34,z,1.14,.69)
 column(outside,wood,x,2.04,z,.2,3.87)
 for(let j=0;j<82;j++){
  const a=rnd()*pi*2,r=2.21*Math.sqrt(rnd()),d=.52+.71*rnd()
  shape(outside,crown,greens[j%4],x+Math.cos(a)*r,4.7+1.52*rnd()-r*.45,z+Math.sin(a)*r,d,d*.89,d).rotation.set(rnd()*1.8-.9,a,rnd()*pi)
 }
}
// Deep stone returns around the belfry apertures, with projecting arch courses.
function archCourse(p,x,y,z,r,thickness,depth){
 const curve=new T.Shape()
 curve.moveTo(r,0);curve.absarc(0,0,r,0,pi,false)
 curve.lineTo(-r-thickness,0);curve.absarc(0,0,r+thickness,pi,0,true)
 curve.closePath()
 mesh(p,new T.ExtrudeGeometry(curve,{depth,bevelEnabled:false,curveSegments:26}),edging,x,y,z)
}
function belfryOpening(x){
 const spandrel=new T.Shape()
 spandrel.moveTo(-2.1,0);spandrel.absarc(0,0,2.1,pi,0,true)
 spandrel.lineTo(2.1,2.6);spandrel.lineTo(-2.1,2.6)
 spandrel.closePath()
 mesh(outside,new T.ExtrudeGeometry(spandrel,{depth:1.04,bevelEnabled:false}),white,x,26.35,-.96)
 archCourse(outside,x,26.35,.075,2.09,.24,.31)
 archCourse(outside,x,26.35,.06,2.36,.1,.18)
 block(outside,edging,x,28.58,.26,.4,.6,.36)
 for(const a of [-1,1]){
  const u=x+a*2.23
  block(outside,white,u,24.27,.22,.33,4.16,.33)
  for(const h of [22.52,26.23,26.41])block(outside,edging,u,h,.26,.69,.15,.57)
  block(outside,white,x+a*3.67,25.9,.15,.47,7.27,.31)
  for(const h of [22.67,28.99,29.28])block(outside,edging,x+a*3.67,h,.21,.79,.24,.58)
 }
 for(const [h,w] of [[21.1,8.35],[21.5,8.65],[21.87,8.96],[29.02,8.45],[29.48,8.92],[30.13,9.14]])
  block(outside,edging,x,h,-3.49,w,.17,w-1)
 block(outside,shadeStone,x,29.97,-3.49,8.58,.42,7.65)
 for(let j=-7;j<=7;j++)block(outside,white,x+j*.51,29.63,.37,.31,.36,.33)
}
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
 belfryOpening(x)
 const index=s>0?0:6,r=scaleOf(index)
 const top=s>0?26.49:25.89,base=top-1.36*r*(index===0?1.04:1)
 // The square shows one representative moving bell per tower. Keep its
 // yoke, bronze and tongue out of the static architectural instances.
 const axleY=top+.15
 const yoke=group(outside,x,axleY,-1.47)
 block(yoke,wood,0,0,0,1.54*r,.3,.49)
 const shaft=cyl(outside,iron,x,axleY,-1.47,.087,4.52,12)
 shaft.rotation.z=pi/2
 for(const a of [-1,1]){
  block(outside,wood,x+1.79*a,24.46,-1.47,.21,4.52,.32)
  bar(outside,wood,[x+a*1.79,top-.94,-1.47],[x+a*.98,top,-1.47],.16)
 }
 block(outside,wood,x,22.64,-1.47,4.27,.23,.44)
 block(outside,shadeStone,x,24.68,-6.41,4.45,5.72,.47)
 const bell=shell(yoke,0,base-axleY,0,index)
 const tongue=group(yoke,0,-.15-.3*r,0)
 column(tongue,iron,0,-.7*r,0,.045*r,1.4*r)
 ball(tongue,iron,0,-1.13*r,0,.13*r)
 for(const a of [-1,1])block(yoke,iron,a*.34*r,-.04,0,.09,.48,.56)
 yoke.traverse(o=>{if(o.isMesh)dynamic.add(o)})
 towerSwings[index===0?0:1]={yoke,tongue,bell,index,omega:index===0?3.5:5.1,
  max:index===0?.20:.29,angle:0,speed:0,last:0,active:false}
 for(const h of [1.5,11,11.5,21.5,22,29.8,30.3])block(outside,white,x,h,-3.4,8.7,.32,7.9)
 for(const a of [-1,1])block(outside,white,x+a*3.5,11,.05,.54,20,.38)
 if(s>0){
  dial(outside,x,17.4,.15,2.1,-.9)
  for(const a of [-1,1])dial(outside,x+a*2,14.7,.16,.95,a*.7)
  for(const a of [-1,1])block(outside,marble,x+a*1.52,31.9,-2,.6,3.2,1.2)
  for(let j=0;j<3;j++){
   block(outside,iron,x,31.46+j*1.06,-2,3.4,.12,.34)
   shell(outside,x,31.42+j*1.06-1.36*scaleOf(j+8),-2,j+8)
  }
 }else{
  opening(outside,x,16,.14,.76,1.54)
  cap(outside,white,x,31.65,-3.4,2.6,3.1)
 }
 opening(outside,x,12.2,.16,.39,.86)
 column(outside,iron,x,34,-2.8,.075,2.5)
 block(outside,iron,x,34.65,-2.8,1.32,.11,.11)
 block(outside,shadeStone,s*7,4.96,.07,1.94,4.23,.12)
 block(outside,edging,s*7,4.92,.17,1.68,4.12,.13)
 mesh(outside,new T.CircleGeometry(.96,28,0,pi),shadeStone,s*7,7.06,.165)
 archCourse(outside,s*7,7.06,.15,.96,.16,.19)
 for(const a of [-1,1])block(outside,white,s*7+a*1.04,4.92,.17,.17,4.3,.27)
 for(let j=0;j<9;j++){
  const z=-10-6*j
  block(outside,white,s*14,9,z,.72,18,.74)
 }
 for(let j=0;j<7;j++){
  const z=-10-6.46*j
  const side=group(outside,s*14.04,0,z);side.rotation.y=pi*s/2
  block(side,edging,0,15,.07,6.51,.34,.54)
  block(side,edging,0,18,.07,6.51,.55,.72)
  block(side,white,0,18.86,.02,6.51,1.36,.41)
  block(side,edging,0,19.59,.02,6.51,.17,.58)
  block(side,glazing,0,12.25,.25,2.1,3.8,.22)
  for(const a of [-1,1])block(side,white,a*1.14,12.31,.45,.21,4.14,.36)
  for(const h of [10.26,14.31])block(side,edging,0,h,.38,2.8,.27,.54)
  for(let k=-1;k<=1;k++)block(side,iron,k*.5,12.25,.38,.06,3.78,.09)
 }
}
for(let j=0;j<10;j++)block(outside,edging,0,18.17,-8-j*5,27.7,.26,.38)
for(const s of [-1,1])block(outside,shadeStone,s*9,18.17,-29,.66,.28,47)
for(const h of [11,11.45,19.65])block(outside,white,0,h,.02,19,.32,.6)
for(const s of [-1,1]){
 bar(outside,white,[0,22.3,.15],[s*7,19.72,.15],.58)
 column(outside,white,3*s,5,.9,.57,8.2)
 for(const h of [1.4,8.55])block(outside,white,3*s,h,.9,1.6,.59,1.7)
}
opening(outside,0,.92,.16,2.42,4.46)
archCourse(outside,0,11,.17,4.07,.27,.36)
archCourse(outside,0,11,.16,4.43,.14,.23)
archCourse(outside,0,5.38,.29,2.47,.23,.36)
for(const sign of [-1,1]){
 const leaf=sign*1.14
 block(outside,wood,leaf,3.15,.28,2.24,4.38,.13)
 for(const offset of [-.51,.51])for(let row=0;row<4;row++){
  const x=leaf+offset,y=1.53+row*1.04
  block(outside,dark,x,y,.36,.91,.94,.06)
  block(outside,wood,x,y,.4,.77,.78,.08)
 }
 ball(outside,gilt,sign*.31,2.91,.54,.11)
 for(const h of [1.73,2,7.95,8.22])column(outside,edging,3*sign,h,.9,.72,.16)
 for(let j=0;j<3;j++)block(outside,edging,sign*(1.09+j*1.16),8.36,.95,.46,.91,1.6)
 for(let j=0;j<12;j++)block(outside,white,sign*(j+.5)*.34,8.94,2,.19,.25,.32)
}
block(outside,white,0,9.12,.96,8.2,.62,2.3)
for(let i=-9;i<=9;i++){
 column(outside,white,i*.41,10,1.9,.09,1.1)
 shape(outside,orb,white,i*.41,9.91,1.9,.16,.28,.16)
 block(outside,edging,i*.41,9.55,1.9,.27,.17,.29)
}
block(outside,white,0,10.6,1.9,8,.21,.23)
mural(outside,2,0,13,.25,6.6,4.2,[.433,.58,.57,.707])
const pediment=new T.Shape()
pediment.moveTo(-7,0);pediment.lineTo(0,2.58);pediment.lineTo(7,0)
mesh(outside,new T.ExtrudeGeometry(pediment,{depth:1,bevelEnabled:false}),white,0,19.72,-.98)
column(outside,iron,0,25,-.6,.045,6)
const verdigris=matte(0x50766a,{metalness:.36,roughness:.6})
shape(outside,orb,verdigris,0,20.72,.14,.56,.63,.17)
for(const s of [-1,1]){
 for(let j=0;j<6;j++)shape(outside,orb,verdigris,s*(.42+.114*j),20.31+j*.09,.13,.17,.22,.11).rotation.z=s*.48
 bar(outside,edging,[0,21.94,.17],[s*5.63,19.92,.17],.14)
}
for(let j=0;j<4;j++){
 const ray=group(outside,0,20.74,.34);ray.rotation.z=pi*.5*j
 for(const a of [-1,1])block(ray,white,a*.07,.17,0,.08,.32,.035).rotation.z=-a*.4
}
for(const s of [-1,1]){
 for(const x of [4.67,8.48])block(outside,white,s*x,10,.11,.44,19,.47)
 for(const x of [2.4,3.55])column(outside,white,s*x,8.06,1.31,.29,1.6)
 for(let j=0;j<15;j++)block(outside,white,s*(9.33+j*.53),21.13,.14,.24,.34,.49)
 for(const h of [10.65,11.3,19.48,19.88])block(outside,edging,s*4.64,h,.16,9.26,.15,.61)
 for(let j=0;j<3;j++)block(outside,edging,s*4.67,19.2+j*.24,.27,1+j*.14,.16,.52)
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
// Estimated strike registers. The hum is one octave below the perceived note.
const hz=[196,220,246.94,261.63,293.66,329.63,440,523.25,277.18,369.99,415.30]
const rigs=[]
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
  // Pinto and Carola Francisca share the lower beam.
  const i=count===6?[0,2,1,3,4,5][j]:start+j,r=scaleOf(i)
  const x=(j%(count===6?3:count)-(count===2?.5:1))*2.5
  const y=count===6&&j>=3?4.03:1.55
  block(room,wood,x,y+.18,0,count===2?5:2.5,.36,.53)
  for(const a of [-1,1]){
   block(room,iron,x+a*.24*r,y+.14,0,.071,.51,.56)
   cyl(room,iron,x+a*.24*r,y+.18,.29,.068,.07,8).rotation.x=pi/2
  }
  const bell=shell(room,x,y-1.36*r*(i===0?1.04:1),0,i)
  const pivot=group(room,x,y-.31*r,0)
  const hammer=i>=8
  if(hammer){
   pivot.position.x+=1.26*r
   const px=pivot.position.x,py=pivot.position.y
   block(room,iron,px,py+.15,-.34,.12,.43,.83)
   block(room,iron,px,(py+y+.22)/2,-.68,.13,y+.22-py,.13)
   block(room,iron,px,y+.22,-.35,.13,.14,.81)
   cyl(room,gilt,px,py,0,.088,.29).rotation.x=pi/2
  }
  const reach=hammer?1.02:i===0?1.41:1.32
  column(pivot,iron,0,-reach*r/2,0,.032*r,reach*r)
  ball(pivot,iron,0,-(i===0?1.1:1.02)*r,0,.112*r)
  const tipLength=reach*r
  const guide=new V(x+(hammer?.58:j>=3?.99:.16),j>=3?2.16:-.92,j>=3?1.39:1.24)
  const line=column(room,hammer?iron:rope,0,0,0,hammer?.016:.021,1)
  if(!hammer){
   hoop(pivot,iron,0,-tipLength,0,.061*r,.015*r)
   if(j>=3){
    block(room,iron,guide.x,2.1,.77,.081,.09,1.49)
    cyl(room,patina,guide.x,guide.y,guide.z,.09,.09).rotation.z=pi/2
    column(room,rope,guide.x,.59,guide.z+.075,.021,3.14)
   }
   column(room,iron,guide.x,-.961,guide.z,.103,.057)
  }
  rigs[i]={pivot,line,tipLength,guide,r,hammer,x,y,bell,start:-10000}
  pivot.traverse(o=>{if(o.isMesh)dynamic.add(o)})
  dynamic.add(line)
 }
 for(let i=-8;i<=8;i++){
  const h=5+Math.sin(i*31)*1.8
  block(room,facades[(i+8)%5],i*4,-15+h/2,-13,3.96,h+20,4)
  block(room,edging,i*4,h-5,-13,4,.2,4.4)
  for(let k=-1;k<=1;k++)block(room,dark,i*4+k,-5+h-.9,-10.96,.48,1,.1)
 }
}
function vallettaAudio(ctx){
 const master=ctx.createGain(),limit=ctx.createDynamicsCompressor()
 limit.threshold.value=-12;limit.knee.value=8;limit.ratio.value=5
 limit.attack.value=.002;limit.release.value=.36
 master.gain.value=.78
 const guard=ctx.createWaveShaper()
 guard.curve=Float32Array.from({length:4097},(_,i)=>{
  const x=i/2048-1
  return Math.abs(x)<=.72?x:Math.sign(x)*(.72+.21*Math.tanh((Math.abs(x)-.72)/.21))
 })
 master.connect(limit).connect(guard).connect(ctx.destination)
 const sourceData=window.vallettaStrikes || (typeof lagardeStrikes==='undefined'?[]:
  [0,2,1].map((n,i)=>[[438.2,389.8,519.2][i],lagardeStrikes[n]]))
 const samples=sourceData.map(([pitch,encoded])=>{
  const raw=atob(encoded),buf=ctx.createBuffer(1,raw.length/2,window.vallettaStrikes?24000:22050)
  const data=buf.getChannelData(0)
  for(let j=0;j<data.length;j++){
   const word=raw.charCodeAt(2*j)+256*raw.charCodeAt(2*j+1)
   data[j]=(word>=32768?word-65536:word)/32768
  }
  return {pitch,buf}
 })
 // A shared stereo field per acoustic space. Density builds gradually, with
 // longer low-frequency decay and independent diffusion in the two ears.
 const spaces=new Map()
 function room(id){
  if(spaces.has(id))return spaces.get(id)
  const [rt,delay,level]=[[4.8,.038,.86],[7.1,.032,1.25],[3.3,.012,.6]][id]
  const echo=ctx.createConvolver(),rate=ctx.sampleRate
  const impulse=ctx.createBuffer(2,Math.ceil(rt*rate),rate)
  let seed=55221+id
  for(let k=0;k<2;k++){
   const data=impulse.getChannelData(k)
   let low=0,energy=0
   const pole=1-Math.exp(-2*Math.PI*3200/rate)
   for(let j=Math.floor(delay*rate);j<data.length;j++){
    const t=j/rate-delay
    const noise=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
    low+=pole*(noise-low)
    const v=(low+.46*(noise-low)*Math.exp(-8*t/rt))*Math.min(1,t/.052)*Math.exp(-6.91*t/rt)
    data[j]=v;energy+=v*v
   }
   const norm=level/Math.sqrt(energy)
   for(let j=0;j<data.length;j++)data[j]*=norm
  }
  echo.normalize=false;echo.buffer=impulse;echo.connect(master)
  spaces.set(id,echo)
  return echo
 }
 return {strike(i){
  if(!samples.length){$('enable').hidden=false;return}
  const id=view===0?0:view===1||view===5?1:2
  const field=room(id),pitch=hz[i],clock=i>=8
  const source=samples[[2,2,1,1,2,2,0,0,1,1,0][i]]
  const src=ctx.createBufferSource(),voice=ctx.createStereoPanner()
  const tone=ctx.createBiquadFilter(),level=ctx.createGain(),send=ctx.createGain()
  voice.pan.value=id===0?(i===6||i===7?-.33:.33):rigs[i].x*(id===1?.06:.16)
  tone.type='highshelf';tone.frequency.value=1850; tone.gain.value=(clock?2:0)+[-3,-5,0][id]
  src.buffer=source.buf;src.playbackRate.value=pitch/source.pitch
  const gain=[.53,.39,.61][id]*(.96+.04*Math.random())
  level.gain.value=gain
  src.connect(tone).connect(level)
  level.connect(voice).connect(master)
  // The wet signal branches before panning so the whole space responds.
  level.connect(send).connect(field)
  const t=ctx.currentTime
  send.gain.setValueAtTime(.6,t);send.gain.linearRampToValueAtTime(1.25,t+.22)
  src.onended=()=>{src.disconnect();tone.disconnect();level.disconnect();voice.disconnect();send.disconnect()}
  src.start(t)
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
function driveTower(i,now){
 if(i>=8)return
 const swing=towerSwings[i<6?0:1]
 const {angle,speed,max,omega}=swing
 const direction=Math.abs(speed)>.12?Math.sign(speed):angle>0?-1:1
 swing.speed=direction*omega*Math.sqrt(Math.max(0,max*max-angle*angle))
 swing.last=now;swing.active=true
}
function updateTowers(now){
 for(const s of towerSwings){
  if(!s.active)continue
  const dt=(now-s.last)/1000
  s.last=now
  // Analytic damped pendulum keeps its phase even on slow frames.
  const w=s.omega,d=1.65,a=s.angle,b=(s.speed+d*a)/w
  const fade=Math.exp(-d*dt),cs=Math.cos(w*dt),sn=Math.sin(w*dt)
  s.angle=fade*(a*cs+b*sn)
  s.speed=fade*w*(b*cs-a*sn)-d*s.angle
  if(Math.abs(s.angle)+Math.abs(s.speed/w)<.008){
   s.angle=s.speed=0;s.active=false
  }
  s.yoke.rotation.z=s.angle
  s.tongue.rotation.z=T.MathUtils.clamp(-s.angle*.72-s.speed*.092,-.46,.46)
  if(outside.visible){dirty=true;renderer.shadowMap.needsUpdate=true}
 }
}
function pull(i){
 const rig=rigs[i]
 if(performance.now()-rig.start<160)return
 rig.start=performance.now();rig.pending=true;dirty=true
 driveTower(i,rig.start)
}
for(const [i,rig] of rigs.entries()){
 const b=document.createElement('button')
 b.textContent=notes[i];b.id='note'+i
 b.onclick=()=>{unlock();stop();pull(i)}
 nav.append(b);rig.button=b
}
const brake=document.createElement('button')
brake.textContent='Stop';brake.id='stop';brake.onclick=stop;nav.append(brake)
const poses=[[0,15.7,0,60,-.19,-.068,46,1.02],[0,6,-14,18,0,-.224,68,.79],[0,1.45,0,8.35,.04,-.15,47,1.13],[0,1,0,4.7,.06,-.21,48,1.07],[0,.8,0,7,.16,-.15,49,1.32],[0,5,-40,14,0,-.21,56,.79]]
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
 scene.fog=indoor?new T.FogExp2(0x56372a,.012):new T.FogExp2(0xb9c6d5,ext?.0038:.003)
 sun.intensity=indoor?0:2.1;ambient.intensity=.46
 scene.environment=lighting(room)
 const w=ext?39:9
 Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:.1,far:110})
 sun.target.position.set(0,ext?13:1,0);sun.target.updateMatrixWorld()
 sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
 dirty=true
}
function place(){
 const [x,y,z,dist,a,h,fov,ratio]=poses[view]
 const d=(view===0&&camera.aspect<1?51:dist)*(rooms[view]===inside?1:Math.max(1,ratio/camera.aspect))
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
  if(outside.visible){
   const tower=towerSwings.find(s=>ray.intersectObject(s.yoke,true).length)
   if(tower)rigs[tower.index].button.click()
  }
  const hit=rigs.find(r=>r.bell.parent.visible&&ray.intersectObjects([r.bell,r.line],true).length)
  if(hit)hit.button.click()
 }
 drag=null
}
canvas.onpointercancel=()=>drag=null
enablePinch(()=>drag=null,()=>zoom,z=>{zoom=z;dirty=true},.51,1.36)
canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(.001*e.deltaY),.51,1.36);dirty=true}
const draw=buildPipeline({dynamic,cut:()=>view,radius:()=>view===0?.68:rooms[view]===inside?.52:.16})
function size(){
 camera.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(1500000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false);dirty=true
}
function frame(){
 requestAnimationFrame(frame)
 const now=performance.now()
 updateTowers(now)
 if(program&&now>=next){
  pull(program[index]);index=(index+1)%program.length
  next=now+(index===0?1100:program.length===8?385:570)
 }
 for(const [i,r] of rigs.entries()){
  const t=(now-r.start)/1000
  const impact=r.pending&&t>=.115
  if(impact){sound?.strike(i);r.pending=false}
  if(!impact&&t>.65&&r.rest)continue
  r.rest=!impact&&t>.65
  const motion=impact?1:t<.115?Math.sin(t/.115*pi/2):Math.exp(-12*(t-.115))*Math.cos((t-.115)*9)
  if(r.hammer)r.pivot.rotation.z=r.rest?0:-.38*motion
  else r.pivot.rotation.x=r.rest?0:-.48*motion
  r.button.classList.toggle('active',t<.29)
  const tip=r.pivot.localToWorld(new V(0,-r.tipLength,0)),anchor=r.guide.clone()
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
