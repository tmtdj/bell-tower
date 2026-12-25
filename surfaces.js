// Linear HDR daylight. The direct solar disk is limited because a shadowed
// directional light accounts for the sun separately.
function daylight(){
 const rgb=new Uint16Array(Uint8Array.from(atob(radiance),c=>c.charCodeAt(0)).buffer)
 const rgba=new Uint16Array(512*256*4)
 for(let i=0,j=0;i<rgb.length;){rgba[j++]=rgb[i++];rgba[j++]=rgb[i++];rgba[j++]=rgb[i++];rgba[j++]=15360}
 const t=new T.DataTexture(rgba,512,256,T.RGBAFormat,T.HalfFloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
function surfaces(){
 let seed=14231
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function field(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
 function tile(c){
  let t=new T.CanvasTexture(c.canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }
 function finish(m,source,n,strength,kind){
  const g=field(n,n)
  g.drawImage(source,0,0,n,n)
  const base=g.getImageData(0,0,n,n),a=base.data,height=new Float32Array(n*n)
  const packed=field(n,n),norm=field(n,n),p=packed.createImageData(n,n),d=norm.createImageData(n,n)
  for(let i=0;i<n*n;i++){
   let l=a[i*4+1]/255,x=i%n,y=i/n|0
   let relief=l,rough=.68+.29*(1-l),metal=0
   if(kind==='timber'){
    a[i*4]=a[i*4]*.84+10;a[i*4+1]=a[i*4+1]*.92+9;a[i*4+2]=a[i*4+2]*.94+16
   }
   if(kind==='alloy'||kind==='iron'||kind==='brass'){
    let band=!ertingen&&kind==='alloy'&&y/n>.15&&y/n<.213
    let wear=Math.sin(y*.95)*.025+rand()*.07
    let oxide=Math.min(1,Math.max(0,(.42-l)*8))
    let k=.53+l*.89+wear
    let col=kind==='iron'?[103,96,88]:kind==='brass'?[217,157,83]:ertingen?[165,156,141]:[153,125,89]
    if(band&&a[4*i]>234){k=1.27;relief+=.28}
    for(let j=0;j<3;j++)a[4*i+j]=col[j]*k*(1-oxide)+[45,77,69][j]*oxide
    rough=.51-l*.47+oxide*.31+wear;metal=.94-oxide*.66
   }
   height[i]=relief
   p.data.set([255,rough*255,metal*255,255],4*i)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let i=y*n+x,dx=(height[y*n+(x+n-1)%n]-height[y*n+(x+1)%n])*strength
   let dy=(height[(y+1)%n*n+x]-height[(y+n-1)%n*n+x])*strength
   let k=127/Math.sqrt(1+dx*dx+dy*dy)
   d.data.set([128+dx*k,128+dy*k,128+k,255],i*4)
  }
  g.putImageData(base,0,0);packed.putImageData(p,0,0);norm.putImageData(d,0,0)
  m.map=tile(g);m.map.colorSpace=T.SRGBColorSpace;m.normalMap=tile(norm);m.roughnessMap=tile(packed)
  m.roughness=1
  if(m.metalness){m.metalnessMap=m.roughnessMap;m.metalness=1}
  m.needsUpdate=true
 }
 function noise(n,cloth){
  let g=field(n,n)
  g.fillStyle='#888';g.fillRect(0,0,n,n)
  for(let size=64;size>=1;size/=2){
   let s=n/size,t=field(s,s),im=t.createImageData(s,s)
   for(let i=0;i<s*s;i++){
    let v=rand()*255
    im.data.set([v,v,v,255],i*4)
   }
   t.putImageData(im,0,0);g.globalAlpha=size>4?.37:.25;g.drawImage(t.canvas,0,0,n,n)
  }
  g.globalAlpha=1
  if(cloth){
   for(let i=-n;i<n*2;i+=16){g.strokeStyle='#ffffff88';g.lineWidth=7;g.beginPath();g.moveTo(i,0);g.lineTo(i+n,n);g.stroke()}
  }
  return g
 }
 const make=(color,metal=0)=>new T.MeshStandardMaterial({color,metalness:metal,roughness:.7})
 const wood=make(0xbeb9b5),stone=make(0x918a87),bronze=make(0xfff9ef,1),iron=make(0xefe9e5,1),gold=make(0xfff9ec,1),red=make(0xec2136),rope=make(0xffdfad)
 function loaded(t,fn){if(t.image)fn();else t.userData.ready=fn}
 loaded(oak,()=>finish(wood,oak.image,1024,1.35,'timber'))
 loaded(rock,()=>finish(stone,rock.image,512,2.1,'stone'))
 const forged=noise(256)
 finish(iron,forged.canvas,256,.69,'iron');finish(gold,forged.canvas,256,.42,'brass')
 const weave=noise(128,true)
 finish(rope,weave.canvas,128,1.3,'cloth');finish(red,weave.canvas,128,.75,'cloth')
 const g=noise(1024)
 g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=2
 if(!ertingen)for(let i=0;i<24;i++){
  g.save();g.translate(i*1024/24,184)
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(13,-15,29,15,43,0);g.stroke()
  for(let s of [-1,1]){
   g.beginPath();g.ellipse(20,12*s,9,4,s*.64,0,2*pi);g.fill()
   g.beginPath();g.arc(0,0,4,0,2*pi);g.fill()
  }
  g.restore()
 }
 finish(bronze,g.canvas,1024,.59,'alloy')
 return {wood,stone,bronze,iron,gold,red,rope}
}
// Bevels catch the window light. Map timber in metres rather than stretching
// a single image over beams with very different aspect ratios.
function beamGeometry(w,h,d,m){
 const g=new T.BoxGeometry(w,h,d,3,3,3),pos=g.attributes.position,normal=g.attributes.normal,uv=g.attributes.uv
 const size=[w,h,d],rad=Math.min(m===wood?.016:.009,Math.min(...size)*.14)
 const along=size.indexOf(Math.max(...size))
 for(let i=0;i<pos.count;i++){
  let a=new V().fromBufferAttribute(pos,i).toArray(),face=new V().fromBufferAttribute(normal,i).toArray().findIndex(x=>x!==0)
  const n=a.map((v,k)=>Math.abs(v)>size[k]*.4?Math.sign(v):0)
  let len=Math.hypot(...n)
  a=a.map((v,k)=>Math.sign(v)*(size[k]/2-rad)+n[k]*rad/len)
  pos.setXYZ(i,...a);normal.setXYZ(i,...n.map(x=>x/len))
  let u=along===face?(face+1)%3:along,v=3-u-face
  if(m===stone){u=face===0?2:0;v=3-face-u}
  let scale=m===wood?1.12:m===stone?3:.82
  uv.setXY(i,a[u]/scale+w*.32,a[v]/scale+h*.77)
 }
 return g
}
