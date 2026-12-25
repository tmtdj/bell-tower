'use strict'
// Saint-Rémy, Lagarde. Sizes, weights and names from Carillons en Pays d’Oc.
// Front faces +Z, heights are relative to the gallery deck.
document.body.classList.add('lagarde')
document.title=document.querySelector('h1').textContent='Lagarde Bells'
$('pull').remove()
$('bolt').textContent='Flash'
$('home').textContent='Reset view'
$('view').replaceChildren(...['Bell wall','Turning bells','Carillon','Gallery','Church exterior','Lauragais view'].map((n,i)=>new Option(n,i)))
const nav=document.querySelector('nav')
nav.replaceChildren()
const turns=document.createElement('div')
turns.id='turns';nav.before(turns)
function button(parent,id,label,action){
 const el=document.createElement('button')
 el.id=id;el.textContent=label;el.onclick=action;parent.append(el);return el
}
const fixed=group(scene),bells=[],picks=[],clamp=T.MathUtils.clamp
const mat=(color,roughness=.85)=>new T.MeshStandardMaterial({color,roughness})
function grain(color,size,strength){
 const m=mat(color),c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d')
 g.fillStyle='#eeeae5';g.fillRect(0,0,512,512)
 let seed=127
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<38000;i++){
  const k=i<400?28:i<3000?6:1.6
  g.globalAlpha=strength*(k>8?.07:.23)
  g.fillStyle=i%2?'#ffffff':'#635037'
  g.fillRect(rnd()*512,rnd()*512,k,k*rnd()*2)
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.setScalar(size);map.colorSpace=T.SRGBColorSpace
 m.map=m.roughnessMap=map;m.normalMap=iron.normalMap;m.normalScale.setScalar(.23)
 return m
}
const lime=grain(0xe4c28c,.58,1.25),tile=grain(0xa34b2c,1,.95),grass=grain(0x90904e,.15,1.7)
const brick=[0xbf7046,0xc88961,0xa85c39,0xd18f64].map(c=>mat(c))
const steel=mat(0x4d382b,.58),patina=mat(0x635749),trim=mat(0xd0a76c)
bronze.color.setHex(0xb9c9d6);bronze.metalness=.68
const sun=add(scene,new T.DirectionalLight(0xffdca9,2.7),-10,6,7)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-8,near:.1,far:38})
sun.shadow.normalBias=.009;sun.shadow.bias=-.0002;sun.shadow.camera.updateProjectionMatrix()
add(scene,new T.HemisphereLight(0xeaf4ff,0xb59a7d,.38))
scene.fog=new T.FogExp2(0xb6c4cf,.0047)
scene.background=new T.Color(0xc6d4db)
const skyDome=mesh(scene,new T.SphereGeometry(558,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;
 float hash(vec2 p){return fract(sin(dot(p,vec2(17.31,97.23)))*4381.5);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 n=normalize(dir);vec2 p=n.xz*4./(max(.0,n.y)+.22);
 float c=noise(p)*.54+noise(p*2.)*.26+noise(p*5.)*.13+noise(p*13.)*.07;
 vec3 sky=mix(vec3(.68,.77,.84),vec3(.078,.26,.56),smoothstep(.0,.56,n.y));
 gl_FragColor=vec4(mix(sky,vec3(.94,.91,.85),.48*smoothstep(.43,.82,c)*smoothstep(.0,.19,n.y)),1.);
 #include <colorspace_fragment>
 }`
}))
skyDome.castShadow=false;skyDome.receiveShadow=false
const blocks=new Map()
function block(m,x,y,z,w,h,d,az=0,ax=0){
 if(!blocks.has(m))blocks.set(m,[])
 blocks.get(m).push(new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(ax,0,az)),new V(w,h,d)))
}
function bake(){
 for(const [m,transforms] of blocks){
  const obj=add(fixed,new T.InstancedMesh(new T.BoxGeometry(),m,transforms.length))
  transforms.forEach((v,i)=>obj.setMatrixAt(i,v));obj.castShadow=obj.receiveShadow=true
 }
}
function solid(shape,m,d,z){
 const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:32})
 return mesh(fixed,geo,m,0,0,z)
}
const wall=new T.Shape()
wall.moveTo(-4.15,-10);wall.lineTo(4.15,-10);wall.lineTo(4.15,4.35);wall.lineTo(0,7.94);wall.lineTo(-4.15,4.35);wall.closePath()
function arch(x,y,r,bottom){
 const opening=new T.Path()
 opening.moveTo(x-r,bottom);opening.lineTo(x-r,y);opening.absarc(x,y,r,pi,0,true);opening.lineTo(x+r,bottom);opening.closePath()
 wall.holes.push(opening)
 for(let i=0;i<35;i++){
  const a=pi*(i+.5)/35
  for(const z of [.025,-.825])block(brick[(i*7+Math.floor(i/4))%4],x+(r+.139)*Math.cos(a),y+(r+.139)*Math.sin(a),z,.277,(r+.12)*pi/36,.061,a)
 }
 for(let s of [-1,1])block(trim,x+s*(r+.15),y-.02,0,.37,.09,.16)
}
arch(-2.56,2.65,.76,.065);arch(0,2.65,.92,.065);arch(2.56,2.65,.76,.065);arch(0,6.14,.52,4.64)
solid(wall,lime,.8,-.8)
for(const s of [-1,1]){
 block(lime,s*4.68,-3.53,-.42,1.23,13.07,1.5)
 block(lime,s*4.48,4.12,-.54,1.03,2.52,1.05)
 block(tile,s*4.68,3.04,-.42,1.32,.19,1.59)
 block(tile,s*4.45,3.56,-.44,1.19,.13,1.95,0,.57)
 mesh(fixed,new T.ConeGeometry(.86,1.18,4),tile,s*4.48,5.95,-.54).rotation.y=pi/4
 block(steel,s*4.48,6.77,-.54,.034,.93,.034)
 block(steel,s*4.48,6.94,-.54,.44,.03,.03)
 block(tile,s*2.08,6.19,-.4,5.64,.15,1.03,-s*.714)
 for(let i=0;i<36;i++){
  const x=s*(i+.5)*.117,h=.05+.34*(1+Math.sin(i*12.32+s))
  block(i%2?trim:brick[1],x,7.92-Math.abs(x)*.86-h/2,.006,.081,h,.015)
 }
 // Side frames carry the two small turning bells.
 for(let dx of [-.61,.61])for(let z of [.43,1.59])block(steel,4.51*s+dx,1.26,z,.045,2.54,.045)
 for(let z of [.43,1.59])for(let y of [.34,1.18,2.53])block(steel,s*4.51,y,z,1.27,.048,.045)
 for(let dx of [-.61,.61])for(let y of [1.18,2.53])block(steel,s*4.51+dx,y,1.02,.051,.056,1.2)
}
block(steel,0,8.35,-.4,.046,1.1,.046);block(steel,0,8.53,-.4,.59,.046,.046)
for(let i=0;i<39;i++)block(wood,(i-19)*.269,0,.99,.263,.103,2.02)
for(let y of [.1,1.13])block(steel,0,y,2,10.48,.036,.035)
for(let i=0;i<14;i++){
 const x=(i-6.5)*.744
 for(let s of [-1,1])block(steel,x,.615,2,.021,1.25,.021,s*.621)
 block(steel,x,.62,2,.09,.09,.039,pi/4)
 block(steel,x-.372,.58,2,.034,1.11,.034)
}
for(const x of [-2.12,-.98])block(steel,x,2.67,.82,.057,5.34,.056)
for(const y of [1.18,4.48,5.33])block(steel,-1.55,y,.82,1.19,.071,.061)
for(let i=0;i<14;i++)block(patina,-1.92+i*.055,2.88,.8,.009,5.22,.009)
// Nave, terracotta tiles, farmland and distant tree lines
block(lime,0,-6.79,10.72,9.52,6.5,20.8)
for(let s of [-1,1]){
 block(tile,2.52*s,-2.61,10.76,5.62,.16,21.6,-s*.447)
 for(let i=0;i<34;i++)block(brick[i%4],s*(i+.5)*.15,-1.33-i*.072,10.76,.083,.073,21.6,-s*.447)
 for(let j=0;j<6;j++){
  const z=2.3+j*3.35
  block(trim,4.76*s,-6.84,z,.58,6.34,.46)
  block(steel,4.77*s,-6,z+1.48,.16,2.7,.98)
 }
}
for(const z of [1.35,21.1]){
 const g=new T.Shape();g.moveTo(-4.8,-3.62);g.lineTo(0,-1.39);g.lineTo(4.8,-3.62);g.closePath();solid(g,lime,.12,z)
}

// West portal, archivolts, oculus and horizontal brick courses.
block(wood,0,-8.33,-.91,2.1,3.3,.24)
for(let i=0;i<20;i++)block(wood,(i-9.5)*.103,-8.33,-1.05,.098,3.28,.08)
for(const y of [-7.3,-9.27])block(steel,0,y,-1.1,2.13,.062,.07)
for(let s of [-1,1])block(trim,s*1.21,-8.32,-.96,.28,3.37,.31)
for(let i=0;i<31;i++){
 let a=(i+.5)*pi/31
 block(brick[i%4],1.22*Math.cos(a),-6.69+1.22*Math.sin(a),-.97,.34,.117,.37,a)
}
for(const [y,r] of [[-6.7,1.06],[-3.63,.69]]){
 cyl(fixed,y<-5?wood:steel,0,y,-.92,r,.19,48).rotation.x=pi/2
 if(y>-5)hoop(fixed,trim,0,y,-1.04,r,.122)
}
for(const y of [-.21,-.51,-9.59])block(trim,0,y,-.88,10.58,.138,.23)
for(const s of [-1,1])for(let j=0;j<6;j++){
 const z=3.78+j*3.35
 for(let k=0;k<15;k++){
  const a=(k+.5)*pi/15
  block(brick[k%4],4.91*s,-4.65+.55*Math.sin(a),z+.55*Math.cos(a),.128,.137,.116,0,-a)
 }
 cyl(fixed,steel,s*4.8,-4.65,z,.49,.11).rotation.z=pi/2
 for(let y of [-7.34,-5.95,-4.65])block(trim,4.89*s,y,z,.114,.065,1.04)
 block(trim,4.89*s,-5.95,z,.096,2.77,.048)
}
$('credits').hidden=false
$('credit').textContent='© OpenStreetMap contributors'
renderer.toneMappingExposure=.78
const road=mat(0xb9a892),shutter=mat(0x394342)
const stucco=[0xc9ae88,0xe3c8a9,0xc0ad95,0xdfb07d].map(c=>mat(c))
function oriented(m,x,y,z,w,h,d,angle,tilt=0){
 if(!blocks.has(m))blocks.set(m,[])
 blocks.get(m).push(new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(tilt,angle,0,'YXZ')),new V(w,h,d)))
}
function elevation(x,z){
 const r=Math.hypot(x,z)
 return -10+clamp((r-42)/115,0,1)*(-8+4*Math.sin(x*.035+z*.014)+5*Math.cos(z*.051)+3*Math.sin((x-z)*.08))+clamp((r-170)/160,0,1)*(16+9*Math.sin(x*.023)*Math.cos(z*.037))
}
// Continuous ground with irregular furrows and subdued autumn plots.
const terrain=new T.PlaneGeometry(1000,1000,200,200)
terrain.rotateX(-pi/2)
const pos=terrain.attributes.position,colors=[]
const autumn=[0xa27b48,0xb38b55,0x877044,0x8e914c,0x6c783d,0x826042].map(c=>new T.Color(c))
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),r=Math.hypot(x,z)
 const a=Math.floor((x+.4*z+8*Math.sin(.033*z))/37),b=Math.floor((z-x*.19)/24)
 const color=autumn[Math.abs(7*a+11*b+a*b)%autumn.length].clone()
 color.lerp(new T.Color(0x90904e),1-clamp((r-24)/38,0,1)).multiplyScalar(.76+.17*Math.sin(i*17.53))
 colors.push(...color.toArray())
 pos.setY(i,elevation(x,z))
}
terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals()
const earth=mesh(fixed,terrain,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));earth.castShadow=false
for(const [x,z,u,v,width] of roads){
 const n=Math.ceil(Math.hypot(x-u,z-v)/4)
 for(let i=0;i<n;i++){
  const a=x+(u-x)*i/n,b=z+(v-z)*i/n,c=a+(u-x)/n,d=b+(v-z)/n
  const y=elevation(a,b),h=elevation(c,d),len=Math.hypot(c-a,d-b)
  oriented(road,(a+c)/2,(y+h)/2+.035,(b+d)/2,width,.074,Math.hypot(len,h-y)+.26,Math.atan2(c-a,d-b),-Math.atan2(h-y,len))
 }
}
const gableShape=new T.Shape()
gableShape.moveTo(-.5,0);gableShape.lineTo(0,1);gableShape.lineTo(.5,0);gableShape.closePath()
const gableGeo=new T.ExtrudeGeometry(gableShape,{depth:1,bevelEnabled:false})
gableGeo.translate(0,0,-.5);gableGeo.rotateY(pi/2)
const gables=add(fixed,new T.InstancedMesh(gableGeo,stucco[0],homes.length))
gables.receiveShadow=true
for(const [i,[x,z,w,d,a]] of homes.entries()){
 const y=elevation(x,z),h=w*d<54?3.2:5.7
 const cx=Math.cos(a),sz=Math.sin(a)
 function part(m,u,v,t,l,k,b,tilt=0){oriented(m,x+u*cx+t*sz,y+v,z-u*sz+t*cx,l,k,b,a,tilt)}
 part(stucco[i%4],0,h/2-1,0,w,h+2,d)
 const slope=Math.min(.39,4/d)
 for(const s of [-1,1]){
  part(tile,0,h+d*.25*Math.tan(slope),s*d*.25,w+.3,.2,d*.5/Math.cos(slope)+.32,s*slope)
  if(Math.hypot(x,z)<116){
   for(let j=0;j<Math.floor(w/2.5);j++){
    for(let k=h-1.42;k>1;k-=2.56)part(shutter,(j+.5)*w/Math.floor(w/2.5)-w/2,k,s*(.5*d+.02),.88,1.26,.08)
   }
  }
 }
 gables.setMatrixAt(i,new T.Matrix4().compose(new V(x,y+h,z),new T.Quaternion().setFromAxisAngle(new V(0,1,0),a),new V(w,d*.5*Math.tan(slope),d)))
 part(stucco[i%4],w*.25,h+d*.48*Math.tan(slope),.38,.54,1.5,.51)
}
// Nave clock in the north wall
const dial=document.createElement('canvas');dial.width=dial.height=256
const g=dial.getContext('2d');g.translate(128,128);g.fillStyle='#efe6d3';g.fillRect(-128,-128,256,256);g.fillStyle='#31271d';g.font='bold 25px Georgia';g.textAlign='center'
for(let i=1;i<=12;i++)g.fillText(i,95*Math.sin(i*pi/6),9-95*Math.cos(i*pi/6))
for(const [angle,length] of [[-.95,65],[1.04,92]]){g.save();g.rotate(angle);g.fillRect(-4,-length,8,length+12);g.restore()}
const clockFace=new T.CanvasTexture(dial);clockFace.colorSpace=T.SRGBColorSpace
axle(fixed,steel,4.82,-4.92,1.29,.59,.22)
mesh(fixed,new T.CircleGeometry(.526,48),new T.MeshStandardMaterial({map:clockFace}),4.945,-4.92,1.29).rotation.y=pi/2
const spruce=new T.MeshStandardMaterial({map:foliage,alphaTest:.42,side:T.DoubleSide,roughness:1})
const treeBatch=add(fixed,new T.InstancedMesh(new T.PlaneGeometry(),spruce,1800))
treeBatch.count=0;treeBatch.castShadow=true
for(let i=0;i<900;i++){
 let a=i*2.4,r=18+Math.pow(i/900,1.3)*186,x=Math.cos(a)*r,z=Math.sin(a)*r
 if(Math.abs(x)<9&&z>0||homes.some(([u,v,w,d])=>Math.hypot(x-u,z-v)<Math.hypot(w,d)*.5+1.7))continue
 if(roads.some(([u,v,j,k,width])=>{
  const t=clamp(((x-u)*(j-u)+(z-v)*(k-v))/Math.max(.001,(u-j)**2+(v-k)**2),0,1)
  return Math.hypot(x-u-t*(j-u),z-v-t*(k-v))<width*.5+1
 }))continue
 const h=4+2.7*Math.sin(i*7)
 for(let n=0;n<2;n++)treeBatch.setMatrixAt(treeBatch.count++,new T.Matrix4().compose(new V(x,elevation(x,z)+h/2-.16,z),new T.Quaternion().setFromEuler(new T.Euler(0,n*pi/2+i,0)),new V(h*.65,h,1)))
}
const inventory=[
 ['Sol3','St Rémy',1000,650,389.8],['La3','St Paul',820,323,439.1],['Si3','Marie',795,300,494],['Do4','Marie-Pierre',765,291,523.25],['Ré4','Julienne',670,160,583.2],['Mi4','Jeanne',567,101,656.6],
 ['Fa4','Anne-Laure',539,95,698],['Fa♯4','Angélique',515,85,740],['Sol4','Aurore',496,78,784],['Sol♯4','Élisabeth',477,72,831],['La4','Andrée',460,66,880],['La♯4','Danielle',442,60,932],['Si4','Michel',426,55,988],['Do5','Odile',409,50,1046],['Ré5','Germaine',378,42,1175],['Mi5','Étienne',360,39,1319],['Fa5','Geneviève',340,35,1397],['Fa♯5','Albertine',326,32,1480],['Sol5','Cécile',325,30,1568]]
const rotating=[5,1,0,2,4]
const positions=[[0,1.51,-.37],[-2.56,1.51,-.37],[2.56,1.51,-.37],[0,5.83,-.4],[4.51,1.18,1],[-4.51,1.18,1],
 [-1,6,.34],[1,6,.34],[-1.69,5.67,.34],[1.69,5.67,.34],[-2.35,5.17,.34],[2.35,5.17,.34],
 [-.22,4.52,.34],[.36,4.44,.34],[-.76,4.4,.34],[.94,4.29,.34],[-1.29,4.21,.34],[1.46,4.08,.34],[-1.8,3.98,.34]]
const profile=[[0,-.17],[.17,-.18],[.235,-.215],[.267,-.29],[.282,-.49],[.319,-.69],[.389,-.852],[.5,-.937],[.5,-.96],[.44,-.96],[.363,-.899],[.32,-.818],[.25,-.6],[.224,-.31],[.187,-.25],[0,-.228]]
function bell(i){
 const [note,name,diam,kg,hz]=inventory[i], [x,y,z]=positions[i],d=diam/1000
 const pivot=group(scene,x,y,z),body=group(pivot)
 body.scale.setScalar(d)
 const turn=rotating.includes(i),big=i===0
 const offset=big?.48:turn?0:.03
 body.position.y=offset
 const shell=mesh(body,new T.LatheGeometry(profile.slice().reverse().map(v=>new T.Vector2(...v)),64),bronze)
 shell.userData.index=i;picks.push(shell)
 for(const [r,h] of [[.265,-.29],[.278,-.43],[.38,-.84],[.481,-.927]])hoop(body,bronze,0,h,0,r,.005).rotation.x=pi/2
 const clapper=group(body,0,-.23,0)
 cyl(clapper,iron,0,-.37,0,.019,.76,12);ball(clapper,iron,0,-.65,0,.071)
 if(big){
  const bow=new T.CatmullRomCurve3([[-.85,0],[-.69,.01],[-.53,.32],[0,.58],[.53,.32],[.69,.01],[.85,0]].map(([x,y])=>new V(x,y,0)))
  mesh(body,new T.TubeGeometry(bow,48,.046,8,false),iron,0,-offset,0)
  mesh(body,new T.ConeGeometry(.263,.29,12),iron,0,.019,0)
  cyl(body,iron,0,-.153,0,.112,.127)
  for(const s of [-1,1]){
   cyl(body,iron,s*.137,-.104,0,.025,.201,8)
   cyl(body,iron,s*.137,-.181,0,.041,.045,6)
  }
  hoop(body,iron,0,.21,0,.083,.029)
  for(const s of [-1,1])axle(pivot,iron,s*.81,0,0,.054,.27)
 }else{
  const w=i===3?1.06:turn?Math.abs(x)>4?1.24:1.55:d*1.38
  axle(pivot,iron,0,0,0,.04,w)
  box(body,wood,0,0,0,w/d,.236,.26)
  if(turn||i===3){
   const h=i===3?.46:1.02
   const outline=new T.Shape()
   outline.moveTo(-.49,.08);outline.lineTo(.49,.08)
   outline.bezierCurveTo(.12,.22,.21,h*.76,.47,h*.81)
   outline.lineTo(.47,h);outline.lineTo(-.47,h);outline.lineTo(-.47,h*.81)
   outline.bezierCurveTo(-.21,h*.76,-.12,.22,-.49,.08)
   mesh(body,new T.ExtrudeGeometry(outline,{depth:.28,bevelSize:.014,bevelThickness:.018,bevelSegments:2}),wood,0,0,-.14)
   for(let dx of [-.16,-.05,.05,.16]){
    box(body,iron,dx,h/2,.168,.021,h+.21,.022)
    cyl(body,iron,dx,h+.038,0,.035,.075,6)
   }
  }else{
   for(let s of [-1,1])block(steel,x+s*d*.57,y-.04,z/2,.039,.081,z+.09)
  }
  cyl(body,iron,0,-.14,0,.11,.158)
 }
 // Fixed strikers pivot independently of the rotating headstock.
 const stand=group(scene,x,y+offset,z)
 stand.scale.setScalar(d)
 const hammers=(turn?[-1,1]:[1]).map(side=>{
  const mount=group(stand)
  mount.scale.x=side
  box(mount,iron,.625,-.22,0,.043,.47,.055)
  const arm=group(mount,.625,-.43,0)
  box(arm,steel,-.091,-.192,0,.032,.432,.04).rotation.z=-.445
  ball(arm,side===1?iron:steel,-.182,-.384,0,.066)
  ball(mount,steel,.625,-.43,.03,.044)
  arm.rotation.z=.36
  return {arm,t:0,pending:false}
 })
 const b={i,hammers,pivot,clapper,hz,note,name,kg,x,a:0,w:0,run:false,brake:false,c:0,v:0,cool:0,turn,hit:0}
 bells.push(b)
}
inventory.forEach((_,i)=>bell(i));bake()
// Individual partials in Hz estimated from the supplied recording.
// Overlapping and indistinct modes fall back to approximate ratios.
const spectra={
 0:[195.4,389.8,465.2,584,773.6,null,1151.6,1593.6],
 1:[219,438.2,527,656,878.8,1145,1313.6,1810,2357,2940],
 2:[245.8,491.6,586.8,735,987.8,1294,1490,2019],
 3:[259.6,519.2,623.8,780,1038,1361.8,1554,2147.6,2650.4,2796],
 4:[291.6,583.2,693.4,874,1166.4,1454,1755.8,2425.4],
 5:[327.8,654,785.2,982,1312],
 8:[391.4,775.6,933.6,1182,1557,1992.6,2329,3213.4]
}
// Use one tuning reference for the fixed keyboard. Scale the measured
// resonances together with the recording so the two layers stay in tune.
const keyboardSteps={3:0,6:5,7:6,8:7,9:8,10:9,11:10,12:11,13:12,14:14,15:16,16:17,17:18,18:19}
function carillonAudio(ctx){
 const samples=(typeof lagardeStrikes!=="undefined"?lagardeStrikes:[]).map(encoded=>{
  const raw=atob(encoded),buf=ctx.createBuffer(1,raw.length/2,22050)
  const data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++){
   const word=raw.charCodeAt(2*i)+256*raw.charCodeAt(2*i+1)
   data[i]=(word>=32768?word-65536:word)/32768
  }
  return buf
 })
 const master=ctx.createDynamicsCompressor()
 // Broad stone-wall reflections, shared across every strike.
 const space=ctx.createConvolver(),wet=ctx.createGain()
 const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.65),ctx.sampleRate)
 for(let channel=0;channel<2;channel++){
  const data=impulse.getChannelData(channel)
  let noise=0
  for(let n=0;n<data.length;n++){
   const time=n/ctx.sampleRate
   noise=.73*noise+.27*(Math.random()*2-1)
   if(time>.028)data[n]=noise*Math.exp(-4.3*time)
  }
  for(const [ms,level] of [[37,2],[65,-1.3],[116,.9]])data[Math.floor((ms+channel*9)*ctx.sampleRate/1000)]=level
 }
 space.normalize=false;space.buffer=impulse;wet.gain.value=.028
 space.connect(wet).connect(master)
 master.threshold.value=-14;master.ratio.value=5
 const output=ctx.createGain();output.gain.value=.78
 master.connect(output).connect(ctx.destination)
 return {hit(b,power,hammer=-1){
  const voice=ctx.createStereoPanner();voice.pan.value=b.x*.13;voice.connect(master);voice.connect(space)
  const t=ctx.currentTime,life=Math.sqrt(550/b.hz)
  const fixedBell=keyboardSteps[b.i]!==undefined
  const pitch=fixedBell?519.2*2**(keyboardSteps[b.i]/12):spectra[b.i][1]
  // The actual impact and early decay carry most of the sound. Quiet
  // longer modes keep each bell's own tuning as the recorded strike fades.
  if(samples.length){
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain()
   const sample=[2,0,1,1,3,3][b.i]??1
   source.buffer=samples[sample]
   source.playbackRate.value=pitch/[438.2,519.2,389.8,583.2][sample]
   filter.type='lowpass'
   filter.frequency.value=hammer===0?b.hz*3.1:hammer===1?9500:6100
   filter.Q.value=-3
   level.gain.value=(fixedBell?.285:hammer===0?.37:.32)*power
   if(fixedBell){
    // Tame the recording's loud tierce so the strike note is easy to hear.
    const tierce=ctx.createBiquadFilter()
    tierce.type='peaking';tierce.frequency.value=pitch*623.8/519.2
    tierce.Q.value=9;tierce.gain.value=-9
    source.connect(tierce).connect(filter)
   }else source.connect(filter)
   filter.connect(level).connect(voice)
   source.start(t)
  }
  for(const [k,[ratio,amp,time]] of [[.5,1.1,10],[1,1.15,8],[1.189,.71,5],[1.5,.28,4],[1.986,1,3.8],[2.67,.38,2.4],[3.02,.36,1.6],[4.06,.22,.95],[5.41,.13,.42],[6.68,.083,.23]].entries()){
   const hz=fixedBell?(spectra[3][k]/519.2)*pitch:spectra[b.i]?.[k]??b.hz*ratio
   const color=hammer===0?Math.max(.18,1.42-.21*k):hammer===1?.59+.18*k:1
   const accent=fixedBell?(k===1?2.45:k===0?3.5:.38):[1,3,4].includes(b.i)&&k===6?2.45:k===2?1.26:1

    const osc=ctx.createOscillator(),gain=ctx.createGain(),end=t+time*life
    osc.frequency.value=hz
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime((samples.length?.014:.06)*amp*power*color*accent,t+(hammer===0?.006:.002))
    gain.gain.exponentialRampToValueAtTime(.00001,end)
    osc.connect(gain).connect(voice);osc.start(t);osc.stop(end+.01)
  }
 }}
}
let chosen=0,drag=null,flash=0,noticeUntil=0
function strike(b,power){
 sound?.hit(b,power);b.hit=.18
}
function select(i){
 chosen=i
 for(const j of rotating)bells[j].button.setAttribute('aria-pressed',j===i)
 $('hint').textContent=bells[i].name+' · '+bells[i].kg+' kg · '+bells[i].note
 noticeUntil=performance.now()+2200
 if($('view').value==='3')reset()
}
function gravity(b){return 3.8*Math.pow(650/b.kg,.31)}
function push(b,dir){
 // One finite impulse. Follow the moving bell unless a swipe specifies direction.
 const scale=Math.sqrt(gravity(b))
 const direction=dir||Math.sign(b.w)||1
 b.run=true;b.brake=false
 b.w=clamp(b.w+direction*scale*1.32,-3.15*scale,3.15*scale)
}
function hammer(b,k){
 b.hammers[k].pending=true
 dirty=true
}
function brake(b){
 b.run=false;b.brake=true
 for(const h of b.hammers)h.pending=false
}
for(const i of rotating){
 const b=bells[i]
 b.button=button(turns,'note'+i,b.note,()=>{unlock();select(i);push(b)})
 b.button.title='Push '+b.name+' · '+b.kg+' kg'
}
button(nav,'one','Push',()=>{unlock();push(bells[chosen])})
button(nav,'two','Hammer I',()=>{unlock();hammer(bells[chosen],0)}).title='Softer, darker strike'
button(nav,'hard','Hammer II',()=>{unlock();hammer(bells[chosen],1)}).title='Harder, brighter strike'
button(nav,'ring','Push all',()=>{unlock();for(const i of rotating)push(bells[i])})
// Seven fixed bells across the upper arch, from the highest to the tenor.
const pealBells=[11,10,9,8,7,6,3]
let peal=[],elapsed=0
const coronation=button($('programs'),'coronation','Coronation',()=>{
 unlock()
 if(peal.length){endPeal();return}
 if(autoTime!==null)stopAuto()
 // Four identical descending rounds with a breath after the tenor.
 elapsed=0
 const beat=.57
 for(let round=0;round<4;round++){
  pealBells.forEach((i,j)=>peal.push({i,at:(round*8+j)*beat}))
 }
 coronation.textContent='Stop coronation'
 coronation.setAttribute('aria-pressed','true')
 dirty=true
})

function endPeal(){
 peal=[]
 coronation.textContent='Coronation'
 coronation.setAttribute('aria-pressed','false')
}
endPeal()
// Reference times in seconds. Stagger the five entries, sustain the
// rotating plenum, then let the upper bells answer the dying swings.
const runs=[[1,63.2,351],[2,80,321],[4,83,353],[5,100,325],[0,108,334]]
const closing=[
 [0,[55.5]],
 [8,[356.58,357.84,359.8,361.04,362.7,364.36,365.56,367.16,368.42,370.34,371.86,373.14,375.38,377.1,379.26]],
 [3,[381.84,383.58,384.64,385.88,387.72,389.18,390.68,392.4,393.28,394.44,395.58,397.32,399.14,401.76,403.82,405.56,407.32,409.24,410.98,411.94,415.22,416.76,418.22]]
].flatMap(([i,times])=>times.map(at=>({i,at})))
let autoTime=null,nextHit=0
function stopAuto(){
 autoTime=null
 $('auto').textContent='Auto'
 $('auto').setAttribute('aria-pressed','false')
 rotating.forEach(i=>brake(bells[i]))
}
$('auto').onclick=()=>{
 if(autoTime!==null){$('stop').click();return}
 unlock();endPeal()
 autoTime=55.4;nextHit=0
 $('auto').textContent='Stop auto'
 $('auto').setAttribute('aria-pressed','true')
}
function runProgram(dt){
 const previous=autoTime
 autoTime+=dt
 for(const [i,start,end] of runs){
  const b=bells[i]
  if(previous<start&&autoTime>=start)push(b,i%2?-1:1)
  if(previous<end&&autoTime>=end)brake(b)
  if(autoTime<start||autoTime>=end)continue
  const g=gravity(b),dir=i%2?-1:1
  const target=Math.sqrt(g*(2+2*Math.cos(b.a)+.68))
  if(dir*b.w<target)b.w+=dir*Math.min(target-dir*b.w,dt*4)
 }
 while(nextHit<closing.length&&autoTime>=closing[nextHit].at-.08)hammer(bells[closing[nextHit++].i],0)
 if(autoTime>419)stopAuto()
}
button(nav,'stop','Stop all',()=>{
 endPeal();stopAuto()
 for(const b of bells)if(!b.turn){
  const h=b.hammers[0]
  h.pending=false;h.t=0;h.arm.rotation.z=.36
 }
 dirty=true
})
function advance(b,dt){
 b.hit=Math.max(0,b.hit-dt);b.cool-=dt
 b.hammers.forEach((h,k)=>{
  // Aim for the next upright pass so the head meets the sound bow.
  if(h.pending&&h.t===0&&Math.cos(b.a+.078*b.w)>.994){h.t=.24;h.pending=false}
  if(!h.t)return
  const prev=h.t
  h.t=Math.max(0,h.t-dt)
  if(prev>.16&&h.t<=.16)sound?.hit(b,1,b.turn?k:-1)
  h.arm.rotation.z=.36*(h.t>.16?(h.t-.16)/.08:1-(h.t/.16)**2)
 })
 if(!b.turn||(!b.run&&!b.brake))return
 const g=gravity(b)
 if(b.run&&Math.abs(b.w)<.06&&Math.cos(b.a)>.998){b.brake=true;b.run=false}
 b.w-=dt*(g*Math.sin(b.a)+(b.brake?3.9:.19)*b.w)
 b.a+=b.w*dt
 b.v+=dt*(-15*Math.sin(b.c)-.36*(b.v-b.w))
 b.c+=b.v*dt
 const relative=b.c-b.a,sign=Math.sign(relative)
 if(Math.abs(relative)>.456){
  const impact=(b.v-b.w)*sign
  b.c=b.a+sign*.456
  if(impact>.45&&b.cool<0){strike(b,Math.min(1,.32+impact*.13));b.cool=.23}
  if(impact>0)b.v=b.w-.32*impact*sign
 }
 if(b.brake){
  const rest=Math.round(b.a/(2*pi))*2*pi
  b.w+=(rest-b.a)*dt*6
  if(Math.abs(rest-b.a)+Math.abs(b.w)<.018){b.a=b.w=b.v=b.c=0;b.brake=false}
 }
 b.pivot.rotation.x=b.a;b.clapper.rotation.x=b.c-b.a
}
let yaw,pitch,r,target,fov,zoom,dirty=true
function reset(){
 const [x,y,z,dist,angle,tilt,lens]=[
  [0,3.54,0,19.7,.05,.024,38],
  [0,1.71,0,11.8,0,.052,36],
  [0,5.25,.25,7.6,.03,.021,37],
  [bells[chosen].x,1.52,positions[chosen][2],5.1,-.18,.026,40],
  [0,-1.7,6,36,1.04,.28,46],[0,2,2.25,1,0,.045,54]
 ][+$('view').value]
 target=new V(x,y,z);r=dist;yaw=angle;pitch=tilt;fov=lens;zoom=1;dirty=true
}
function size(){
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(1800000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight;camera.far=620
 reset()
}
function place(){
 if($('view').value==='5'){
  pitch=clamp(pitch,-.38,.56)
  camera.position.set(0,2.3,2.22)
  camera.lookAt(Math.sin(yaw),2.3-Math.tan(pitch),2.22+Math.cos(yaw))
  skyDome.position.copy(camera.position);camera.fov=54*zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld();return
 }
 const outside=$('view').value==='4'
 pitch=clamp(pitch,outside?.04:-.08,outside?.56:.41)
 if(!outside)yaw=clamp(yaw,-1.02,1.02)
 const ratio=[.88,1.65,1.2,.83,1.26][+$('view').value]
 const d=r*zoom*Math.max(1,ratio/camera.aspect)*(innerHeight<501?1.12:1)
 // Clear nearby roofs when orbiting the village at low elevation.
 if(outside)pitch=Math.max(pitch,Math.asin(Math.min(.55,14/d)))
 camera.fov=fov;camera.updateProjectionMatrix()
 // Reserve room for the instrument controls beneath the gallery.
 if(camera.aspect>1){
  camera.projectionMatrix.elements[9]=innerHeight>500?-.135:-.18
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(d).add(target)
 camera.position.y=Math.max(-8.1,camera.position.y)
 skyDome.position.copy(camera.position);camera.lookAt(target);camera.updateMatrixWorld()
}
$('view').onchange=reset;$('home').onclick=reset
$('bolt').onclick=()=>flash=1
window.addEventListener('resize',size);size();select(0)
const ray=new T.Raycaster()
canvas.onpointerdown=e=>{
 if(drag||e.button!==0)return
 unlock()
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 const pick=ray.intersectObjects(picks,false)[0]
 let i=pick?.object.userData.index
 // Keep small or inverted bells reachable on touch screens.
 if(i===undefined&&['0','1','3'].includes($('view').value)){
  let nearest=23
  for(const j of rotating){
   const point=bells[j].pivot.position.clone().project(camera)
   const distance=Math.hypot((point.x+1)*innerWidth/2-e.clientX,(1-point.y)*innerHeight/2-e.clientY)
   if(distance<nearest){i=j;nearest=distance}
  }
 }
 const b=$('view').value==='5'?undefined:bells[i]
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,b,moved:false}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?10:4))return
 drag.moved=true
 if(drag.b?.turn){
  const delta=Math.abs(dy)>Math.abs(dx)?dy:dx
  if(delta&&!drag.pushed){select(drag.b.i);push(drag.b,Math.sign(delta));drag.pushed=true}
 }else{
  yaw-=dx*.006;pitch+=dy*.004
 }
 drag.x=e.clientX;drag.y=e.clientY;dirty=true
}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(!drag.moved&&drag.b){
  const b=drag.b
  if(b.turn){select(b.i);push(b)}
  else{hammer(b,0);$('hint').textContent=b.name+' · '+b.note;noticeUntil=performance.now()+2000}
 }
 drag=null
}
canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null
enablePinch(()=>{drag=null},()=>zoom,z=>{zoom=z;dirty=true},.72,1.6)
canvas.onwheel=e=>{zoom=clamp(zoom*Math.exp(.001*e.deltaY),.72,1.6);dirty=true}
const dynamic=new Set()
for(const b of bells){
 for(const root of [b.pivot,...b.hammers.map(h=>h.arm)])root.traverse(o=>{if(o.isMesh)dynamic.add(o)})
}
const drawLagarde=buildPipeline({dynamic,cut:()=>$('view').value,radius:()=>+$('view').value===4?.91:.21})
const clock=new T.Clock()
function frame(){
 requestAnimationFrame(frame)
 let dt=Math.min(.14,clock.getDelta())
 const moving=autoTime!==null||peal.length>0||bells.some(b=>b.run||b.brake||b.hit>0||b.hammers.some(h=>h.t||h.pending))
 if(performance.now()>noticeUntil)$('hint').textContent='Tap a note to push · Tap again for speed'
 if(!moving&&!dirty&&flash===0&&clock.elapsedTime>1){drawLagarde(false);return}
 renderer.shadowMap.needsUpdate=moving||dirty
 dirty=false
 while(dt>0){
  const step=Math.min(dt,1/180)
  if(autoTime!==null)runProgram(step)
  if(peal.length){
   elapsed+=step
   while(peal.length&&elapsed>=peal[0].at)hammer(bells[peal.shift().i],0)
   if(!peal.length)endPeal()
  }
  bells.forEach(b=>advance(b,step));dt-=step
 }
 for(const i of rotating)bells[i].button.classList.toggle('spinning',bells[i].run)
 flash=Math.max(0,flash-.052);sun.intensity=3.45+flash*9
 place();drawLagarde(true)
}
foliage.userData.ready=()=>{dirty=true}
const woodLoaded=oak.userData.ready
oak.userData.ready=()=>{woodLoaded?.();dirty=true}
frame()
