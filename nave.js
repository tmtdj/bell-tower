// The sanctuary is a painted relief. The barrel vault, nave and furnishings
// are independent geometry, scaled in metres around a standing viewer.
function buildNave(room){
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.79})
 const cream=mat(0xffefd8),mould=mat(0xeee7d6),sage=mat(0xadb4a1),tile=mat(0xaca59d),pale=mat(0xddd4c8)
 const light=mat(0xfff5dc);light.emissive.setHex(0xfff3d9);light.emissiveIntensity=2
 const block=(m,x,y,z,w,h,d)=>mesh(room,new T.BoxGeometry(w,h,d),m,x,y,z)
 const panel=new T.PlaneGeometry(12,9.6,140,70)
 const pos=panel.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=Math.abs(pos.getX(i)),y=pos.getY(i)
  pos.setZ(i,.065*x*x+.14*Math.max(y-1,0)**2+.17*Math.cos(x*3))
 }
 panel.computeVertexNormals()
 mesh(room,panel,new T.MeshStandardMaterial({map:art,emissiveMap:art,emissive:0xaaaaaa,roughness:1}),0,5.08,-1.25)
 for(let i=0;i<3;i++)block(pale,0,.05+i*.1,1.15-i*.36,12,.1,5-i*.72)
 for(let x=-7;x<7;x++)for(let j=4;j<22;j++)block((x+j)%2?tile:pale,(x+.5)*.84,-.06,(j+.5)*.84,.837,.12,.837)
 const vault=new T.CylinderGeometry(6,6,20,64,1,true,-pi/2,pi)
 vault.scale(1,1,.62)
 cream.side=T.DoubleSide
 mesh(room,vault,cream,0,6.1,8.5).rotation.x=-pi/2
 for(let z of [1.32,5.8,10.28,14.76]){
  for(let [r,size,m] of [[5.87,.17,mould],[5.65,.048,sage],[5.57,.026,gold]]){
   mesh(room,new T.TorusGeometry(r,size,8,64,pi),m,0,6.1,z).scale.y=.62
  }
  for(const s of [-1,1]){
   block(mould,s*5.87,3,z,.49,6,.56)
   for(let y of [.23,.4,5.76,5.93,6.08])block(y===5.93?sage:mould,s*5.81,y,z,.78,.14,.86)
  }
 }
 for(const s of [-1,1]){
  block(cream,s*6.07,3,8.5,.18,6.3,20)
  for(const z of [3.55,8.04,12.5]){
   block(light,s*5.96,3.8,z,.08,3.2,1.54)
   axle(room,light,s*5.96,5.4,z,.77,.08)
   for(let y=2.2;y<5.7;y+=.8)block(sage,s*5.9,y,z,.04,.035,1.56)
   block(mould,s*5.91,2.14,z,.3,.14,1.81)
   block(sage,s*5.9,4.14,z,.04,3.95,.04)
  }
  for(let i=0;i<10;i++){
   const z=5+i*1.08,x=s*2.85
   block(wood,x,.48,z,3.6,.105,.5)
   block(wood,x,.67,z+.25,3.6,.66,.085).rotation.x=.1
   block(wood,x,1,z+.28,3.68,.09,.13)
   for(const dx of [-1.77,1.77]){
    block(wood,x+dx,.44,z,.12,.88,.64)
    block(wood,x+dx,.87,z,.16,.08,.69)
   }
  }
  for(let j=0;j<3;j++){
   const x=s*(1.07+j*.34)
   cyl(room,gold,x,.54,1.74,.043,.48)
   cyl(room,gold,x,.34,1.74,.13,.09)
   cyl(room,mould,x,.99,1.74,.051,.47)
   ball(room,light,x,1.26,1.74,.031).scale.y=1.9
  }
 }
 block(sage,0,.7,1.2,1.92,.8,.83)
 block(mould,0,1.15,1.2,2.48,.13,1.16)
 block(gold,0,.77,1.64,.045,.53,.04)
 block(gold,0,.87,1.64,.32,.045,.04)
}
