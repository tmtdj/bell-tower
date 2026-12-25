// Mieders study. Elevation coordinates in proportion to the supplied photo.
// In this local frame the eaves are at 0, the ground at -306 and the
// tower 75 units wide. Positive Z faces the viewer in the reference.
function mieders(parent){
 let building=group(parent,0,floorY+306*towerHeight/604,0)
 building.scale.setScalar(towerHeight/604)
 const material=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness})
 let seed=724
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function detailTexture(plant){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d')
  g.fillStyle=plant?'#789148':'#eeeae1';g.fillRect(0,0,512,512)
  for(let n=0;n<57000;n++){
   const x=rand()*512,y=rand()*512
   const size=n<160?60:n<3600?9:1.6
   g.globalAlpha=size>2?.085:plant?.58:.19
   g.fillStyle=plant?['#374218','#a3ac4e','#dbce7a','#4d751e'][n%4]:n%2?'#ffffff':'#ab9b88'
   g.fillRect(x,y,size,size*(plant?2.4:1))
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  t.wrapS=t.wrapT=T.RepeatWrapping
  return t
 }
 const lime=material(0xfaf5e9),trim=material(0xd5cfc3),dark=material(0x171d1f),green=material(0x344c40)
 const brass=material(0xe4ac42,.41),snow=material(0xfffaf0),grass=material(0x82933f)
 const bark=material(0x564738),pine=material(0x344d19),leaves=material(0x526925),edge=material(0x512d23)
 lime.map=detailTexture(false);lime.bumpMap=lime.map;lime.bumpScale=.1
 trim.map=lime.map;trim.color.setHex(0xd1cabc)
 green.color.setHex(0x41574b)
 function tiles(colors,rows,cols){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d')
  let seed=9703
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  g.fillStyle=colors[0];g.fillRect(0,0,512,512)
  const w=512/cols,h=512/rows
  for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
   g.fillStyle=colors[Math.floor(random()*colors.length)]
   const x=(i+j%2*.5)*w,y=j*h
   g.fillRect(x,y,w-.45,h-1)
   g.fillStyle='#21160d44';g.fillRect(x,y,w,1.3)
   g.fillStyle='#fff4cc55';g.fillRect(x,y+h-1.6,w,.65)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.89,bumpMap:map,bumpScale:.035})
 }
 const redTile=tiles(['#903d28','#ad482e','#c45c38','#98402b','#b44c30','#d07145'],54,8)
 const greyTile=tiles(['#57504c','#847871','#9e9387','#776d65','#8a8176'],42,90)
 function block(p,m,x,y,z,w,h,d){
  return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
 }
 function panel(p,m,points,indices){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(points.length===3?[0,0,1,0,.5,1]:[0,0,1,0,1,1,0,1],2))
  geo.setIndex(indices);geo.computeVertexNormals()
  return mesh(p,geo,m)
 }
 function disc(p,m,x,y,z,r){
  cyl(p,m,x,y,z,r,.55,36).rotation.x=pi/2
 }
 function opening(p,x,y,z,w,h){
  const r=w/2
  for(let s of [-1,1])block(p,trim,x+s*(r+.56),y+(h-r)/2,z+.19,1.1,h-r,2.1)
  mesh(p,new T.TorusGeometry(r+.52,.74,6,24,Math.PI),trim,x,y+h-r,z+.43)
  block(p,dark,x,y+(h-r)/2,z,w,h-r,.8)
  disc(p,dark,x,y+h-r,z,r)
  for(let j=.8;j<h-.5;j+=2.1){
   const half=Math.sqrt(r*r-Math.max(0,j-h+r)**2)
   block(p,green,x,y+j,z+.47,half*1.93,1.58,.81).rotation.x=-.26
  }
  block(p,trim,x,y-.6,z,w+2,1.25,2.5)
  block(p,lime,x,y-.21,z+.52,w+2.6,.59,3.2)
 }
 for(let side=0;side<4;side++){
  const face=group(building)
  face.rotation.y=side*pi/2
  block(face,lime,0,-153,36,75,306,3)
  panel(face,lime,[[-37.5,0,37.5],[37.5,0,37.5],[0,64,37.5]],[0,1,2])
  for(const s of [-1,1]){
   for(let j=0;j<43;j++){
    const width=j%2?5:9
    block(face,trim,s*(37.5-width/2),-4-j*7.1,37.86,width,6.65,.85)
   }
   for(const [y,w,h] of [[10,6.9,15.8],[-34,11.9,28],[-82,12.4,37]])opening(face,s*(w/2+.63),y,38.2,w,h)
   // Curved timber fascias under the four steep dormer gables.
   const curve=new T.CatmullRomCurve3([new V(s*41,-1,38.2),new V(s*33,6,38.2),new V(s*21,25,38.2),new V(0,64,38.2)])
   mesh(face,new T.TubeGeometry(curve,24,1.3,6,false),edge)
   // Fold the tile skirt behind the white gable into the octagonal spire.
   const wing=panel(face,redTile,[[0,64,37.35],[s*37.42,0,37.35],[s*37.42,54,37.32],[s*29.8,63,12.4]],s>0?[0,1,2,0,2,3]:[2,1,0,3,2,0])
   wing.geometry.attributes.uv.setXY(0,0,.99);wing.geometry.attributes.uv.setXY(2,1,.85)
  }
  block(face,trim,0,-42,37.95,30,1,1.2)
  const clockFace=group(face,0,-110,38.1)
  disc(clockFace,snow,0,0,0,17.1)
  for(let r of [7,11,17])hoop(clockFace,dark,0,0,.46,r,.52)
  for(let i=0;i<12;i++){
   const tick=group(clockFace);tick.rotation.z=i*pi/6
   block(tick,dark,0,13.8,.66,.85,5,.31)
   block(tick,brass,0,8.4,.65,1.8,2.7,.35)
  }
  for(const [a,len] of [[-.94,9],[.83,14]]){
   const hand=group(clockFace);hand.rotation.z=a
   block(hand,dark,0,len*.41,.96,1.25,len,.38)
  }
  ball(clockFace,brass,0,0,1,2.1)
  for(const y of [-155,-207,-259])opening(face,0,y,38,y===-155?3:8,15)
  block(face,trim,0,-300,37.7,76,12,2)
  cyl(face,edge,37.3,57,37.3,.66,9)
  ball(face,brass,37.3,62.2,37.3,1.22)
 }
 function roof(base,top,r0,r1,n){
  const g=new T.CylinderGeometry(r1,r0,top-base,n,1,true,Math.PI/n)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*n)
  mesh(building,g,redTile,0,(base+top)/2,0)
 }
 roof(0,54,51.9,51.8,4)
 roof(54,63,52,32.5,4)
 roof(60,277,32.8,.42,8)
 for(let i=0;i<8;i++){
  const seam=group(building);seam.rotation.y=i*pi/4+pi/8
  block(seam,edge,16.61,168.5,0,.54,219.4,.56).rotation.z=.148
 }
 ball(building,brass,0,278,0,3.35)
 cyl(building,brass,0,288,0,.47,21)
 block(building,brass,0,294,0,9,.78,.9)
 ball(building,brass,3,296,0,1.6)
 // The bell room shares its surrounding geometry with the outdoor views.
 // Only the tower shell itself would mask the arched openings.
 building=group(grounds,0,floorY+306*towerHeight/604,0)
 building.scale.setScalar(towerHeight/604)
 // Long nave and lower chancel set back behind the bell tower.
 function nave(x,width,eaves,rise,depth,z){
  const p=group(building,x,-306,z)
  block(p,lime,0,eaves/2,0,width,eaves,depth)
  for(const sign of [-1,1]){
   const end=group(p,sign*(width/2+.8),0,0);end.rotation.y=sign*pi/2
   opening(end,0,eaves+13,0,9,21)
   opening(end,0,0,0,23,39)
   block(end,bark,0,13,1.1,22,26,1)
   block(end,edge,0,13,1.8,.7,26,.6)
   for(const offset of [-1,1])opening(end,offset*depth*.31,15,0,13,eaves-24)
  }
  const run=depth/2+6
  for(let s of [-1,1]){
   panel(p,lime,[[s*width/2,eaves,-depth/2],[s*width/2,eaves,depth/2],[s*width/2,eaves+rise,0]],s<0?[0,1,2]:[2,1,0])
   const plane=group(p,0,eaves+rise/2,s*run/2);plane.rotation.x=s*Math.atan2(rise,run)
   block(plane,greyTile,0,0,0,width+10,2.2,Math.hypot(run,rise)+2)
   block(plane,edge,0,-1,s*Math.hypot(run,rise)/2,width+10,2,1.5)
   block(plane,dark,0,1.55,0,width+8,.7,1.1)
  }
  for(let n=0;n<2;n++){
   const dx=(n-.5)*width*.47
   block(p,edge,dx,eaves+rise*.66,depth*.194,13,10,9)
   block(p,dark,dx,eaves+rise*.66,depth*.194+4.62,9,7,.55)
   block(p,greyTile,dx,eaves+rise*.66+5,depth*.194,16,1.2,12).rotation.x=.13
  }
  for(const x of [-width*.47,width*.47]){
   cyl(p,brass,x,eaves+rise+3,0,.62,9)
   ball(p,brass,x,eaves+rise+7,0,1.27)
  }
  block(p,trim,0,eaves-2,0,width+4,4,depth+4)
  for(let xx=-width/2+17;xx<width/2-5;xx+=43){
   opening(p,xx,16,depth/2+.8,14,eaves-22)
   block(p,trim,xx-12,eaves/2,depth/2+1,4,eaves,3)
  }
 }
 nave(-72,338,78,114,159,-71)
 nave(118,138,53,66,119,-72)
 // Map-local metres. Reserve each roof perimeter before planting.
 const roofs=[[0,0,84,84,0],[-72,-71,350,175,0],[118,-72,151,134,0]]
 const perMetre=604/52.3
 const russet=tiles(['#864937','#744639','#905344','#79493a'],24,40)
 const shutter=material(0x653d27)
 for(const [i,[cx,cz,length,depth,degrees,height]] of village.entries()){
  const x=cx*perMetre,z=cz*perMetre,a=degrees*pi/180
  const w=length*.91,d=depth*.91
  roofs.push([x,z,(w+2)*perMetre,(d+2)*perMetre,a])
  const p=group(building,x,-306,z)
  p.scale.setScalar(perMetre);p.rotation.y=-a
  p.userData={x:cx/.56,z:cz/.56,radius:Math.hypot(w,d)/1.12}
  houses.push(p)
  const rise=Math.min(height*.41,d*(i===0?.65:.27)),e=height-rise
  const tile=i%3===1?russet:greyTile
  block(p,lime,0,e/2,0,w,e,d)
  const run=d/2+.73,slope=Math.atan2(rise,d/2)
  for(const sign of [-1,1]){
   const g=group(p,sign*w/2,0,0);g.rotation.y=sign*pi/2
   panel(g,i%2?shutter:lime,[[-d/2,e,0],[d/2,e,0],[0,height,0]],[0,1,2])
   block(p,tile,0,height-run/2*Math.tan(slope),sign*run/2,w+1.35,.24,run/Math.cos(slope)+.16).rotation.x=sign*slope
   const face=group(p,0,0,sign*d/2);face.rotation.y=sign<0?pi:0
   for(const [wall,span] of [[face,w],[g,d]]){
    const count=Math.max(1,Math.floor(span/3))
    for(let j=0;j<count;j++)for(let y=1.5;y<e-.68;y+=2.95){
     const u=((j+.5)/count-.5)*span
     block(wall,dark,u,y,.035,1.04,1.38,.13)
     block(wall,trim,u,y,.12,.064,1.38,.05)
     block(wall,trim,u,y-.71,.1,1.29,.1,.25)
     if(i%2)for(const s of [-1,1])block(wall,shutter,u+s*.77,y,.042,.41,1.36,.1)
    }
    if(e>5&&wall===g){
     block(wall,shutter,0,3.38,.6,span*.7,.21,1.35)
     block(wall,shutter,0,4.27,1.2,span*.7,.1,.1)
     for(let u=-span*.34;u<span*.35;u+=.24)block(wall,shutter,u,3.86,1.2,.15,.84,.09)
    }
   }
  }
  if(i)block(p,trim,w*.24,height-.3,.64,.62,2.34,.62)
 }
 function clearOfBuildings(x,z,r){
  return roofs.every(([cx,cz,w,d,a])=>{
   const u=(x-cx)*Math.cos(a)+(z-cz)*Math.sin(a)
   const v=(z-cz)*Math.cos(a)-(x-cx)*Math.sin(a)
   return Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Math.abs(v)-d/2))>r+2
  })
 }

 grass.map=detailTexture(true);grass.color.setHex(0xdaedbf);grass.map.repeat.set(94,94)
 grass.bumpMap=grass.map;grass.bumpScale=.19
 block(building,grass,0,-308,0,8000,4,8000)
 // Three crossed foliage planes and a trunk per tree. Alpha testing keeps
 // the silhouette and its shadow intact when viewed from the side.
 const needles=new T.MeshStandardMaterial({map:foliage,alphaTest:.47,side:T.DoubleSide,
  roughness:1,emissiveMap:foliage,emissive:0x858585})
 function tree(x,z,h){
  if(!clearOfBuildings(x,z,h*.28))return
  cyl(building,bark,x,-306+h*.056,z,Math.min(3,h*.017),h*.112,9)
  for(let i=0;i<3;i++){
   const foliageCard=mesh(building,new T.PlaneGeometry(h*.56,h),needles,x,-306+h/2,z)
   foliageCard.rotation.y=i*Math.PI/3
  }
 }
 tree(-115,64,146);tree(130,38,132);tree(237,-16,110);tree(-285,-53,90)
 for(let i=0;i<115;i++){
  const a=i/64*Math.PI*2,r=355+rand()*500
  if(Math.cos(a)<.48)tree(Math.sin(a)*r,Math.cos(a)*r,40+rand()*112)
 }
 // A distant belt beyond the longest orbit breaks up the meadow edge.
 for(let i=0;i<470;i++){
  const a=rand()*2*pi,r=1440+rand()*245
  tree(Math.sin(a)*r,Math.cos(a)*r,85+rand()*145)
 }
 for(let x=-270;x<=272;x+=6){
  if(Math.abs(x)<20)continue
  block(building,bark,x,-293,129,3.9,26,2.3)
  mesh(building,new T.CylinderGeometry(.05,2.77,3.7,4),bark,x,-278.2,129).rotation.y=Math.PI/4
 }
 for(const s of [-1,1]){
  for(let y of [-300,-287])block(building,bark,s*144,y,127,254,2.7,3)
  for(let x=28;x<264;x+=8)tree(s*x,105+rand()*5,32+rand()*16)
 }
 // Flagstone approach and inset wooden door behind the churchyard gate.
 opening(building,0,-305,38.55,20,34)
 for(let i=0;i<8;i++)block(building,bark,(i-3.5)*2.3,-294,40,2.1,23,.66)
 for(let i=0;i<4;i++)block(building,trim,0,-305.8+.5*i,52-3*i,28,1,3)
 const path=material(0xcabda6);path.map=lime.map
 for(let row=0;row<28;row++){
  const z=55+row*9.5,x=6*Math.sin(row*.064)
  for(let col=0;col<3;col++)block(building,path,x+(col-1)*9,-305.91,z,8.94,.18,9.42)
 }
 const petals=[material(0xffddd8),material(0xa41f51),material(0xffcf54)]
 for(let i=0;i<115;i++){
  const x=(i%2?1:-1)*(22+rand()*204)
  if(!clearOfBuildings(x,144,10))continue
  const shrub=mesh(building,new T.SphereGeometry(3+rand()*2.5,6,5),i%4?pine:leaves,x,-302+rand()*2,141+rand()*6)
  mesh(building,new T.SphereGeometry(1.7,5,4),petals[i%3],x,shrub.position.y+4,shrub.position.z)
 }
}
