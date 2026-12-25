// Mieders study. Elevation coordinates in proportion to the supplied photo.
// In this local frame the eaves are at 0, the ground at -306 and the
// tower 75 units wide. Positive Z faces the viewer in the reference.
function mieders(parent){
 const building=group(parent,0,3,0)
 building.scale.setScalar(64/306)
 const material=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness})
 const lime=material(0xfaf5e9),trim=material(0xd5cfc3),dark=material(0x171d1f),green=material(0x344c40)
 const brass=material(0xe4ac42,.41),snow=material(0xfffaf0),grass=material(0x82933f)
 const bark=material(0x564738),pine=material(0x344d19),leaves=material(0x526925),edge=material(0x512d23)
 function tiles(colors,rows,cols){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d')
  let seed=9703
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  g.fillStyle=colors[0];g.fillRect(0,0,512,512)
  const w=512/cols,h=512/rows
  for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
   g.fillStyle=colors[Math.floor(random()*colors.length)]
   g.fillRect((i+j%2*.5)*w,j*h,w-.45,h-1)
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
  block(p,dark,x,y+(h-r)/2,z,w,h-r,.8)
  disc(p,dark,x,y+h-r,z,r)
  for(let j=.8;j<h-.5;j+=2.1){
   const half=Math.sqrt(r*r-Math.max(0,j-h+r)**2)
   block(p,green,x,y+j,z+.47,half*1.93,1.58,.81).rotation.x=-.26
  }
  block(p,trim,x,y-.6,z,w+2,1.25,2.1)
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
 // Long nave and lower chancel set back behind the bell tower.
 function nave(x,width,eaves,rise,depth,z){
  const p=group(building,x,-306,z)
  block(p,lime,0,eaves/2,0,width,eaves,depth)
  const run=depth/2+6
  for(let s of [-1,1]){
   const gable=panel(p,lime,[[s*width/2,eaves,-depth/2],[s*width/2,eaves,depth/2],[s*width/2,eaves+rise,0]],s<0?[0,1,2]:[2,1,0])
   const plane=group(p,0,eaves+rise/2,s*run/2);plane.rotation.x=s*Math.atan2(rise,run)
   block(plane,greyTile,0,0,0,width+10,2.2,Math.hypot(run,rise)+2)
   block(plane,edge,0,-1,s*Math.hypot(run,rise)/2,width+10,2,1.5)
   block(plane,dark,0,1.55,0,width+8,.7,1.1)
  }
  block(p,trim,0,eaves-2,0,width+4,4,depth+4)
  for(let xx=-width/2+17;xx<width/2-5;xx+=43){
   opening(p,xx,16,depth/2+.8,14,eaves-22)
   block(p,trim,xx-12,eaves/2,depth/2+1,4,eaves,3)
  }
 }
 nave(-72,338,78,114,159,-71)
 nave(118,138,53,66,119,-72)
 // Ground and churchyard.
 grass.map=wood.map;grass.color.setHex(0xbde879)
 block(building,grass,0,-308,0,2400,4,2400)
 let seed=724
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function tree(x,z,h){
  cyl(building,bark,x,-306+h*.3,z,3,h*.6,9)
  for(let i=0;i<42;i++){
   const t=i/42,a=i*2.4,r=h*.14*(1-t*t)
   const crown=mesh(building,new T.SphereGeometry(h*(.08+rand()*.044)*(1-.66*t),12,9),i%4?pine:leaves,x+r*Math.cos(a),-306+h*(.19+.78*t),z+r*Math.sin(a))
   crown.scale.y=1.85
   const points=crown.geometry.attributes.position
   for(let j=0;j<points.count;j++){
    const scale=.8+.42*rand()
    points.setXYZ(j,points.getX(j)*scale,points.getY(j)*scale,points.getZ(j)*scale)
   }
   crown.geometry.computeVertexNormals()
  }
 }
 tree(-115,47,146);tree(88,63,188);tree(176,-16,110);tree(-227,-53,90)
 for(let x=-270;x<=272;x+=6){
  if(Math.abs(x)<20)continue
  block(building,bark,x,-289,129,4.1,34,3)
  cyl(building,bark,x,-271,129,2.15,3,4)
 }
 for(const s of [-1,1]){
  for(let y of [-300,-282])block(building,bark,s*144,y,127,254,3,4)
  block(building,pine,s*146,-284,106,237,44,21)
 }
}
