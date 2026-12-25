'use strict'
const T=THREE,pi=Math.PI,V=T.Vector3,$=id=>document.getElementById(id)
const ertingen=new URLSearchParams(location.search).get('church')==='ertingen'
const valletta=new URLSearchParams(location.search).get('church')==='valletta'
const milan=new URLSearchParams(location.search).get('church')==='milan'
const lagarde=new URLSearchParams(location.search).get('church')==='lagarde'
$('site').value=valletta?'valletta':milan?'milan':lagarde?'lagarde':ertingen?'ertingen':'mieders'
$('site').onchange=()=>{
 const next=new URL(location.href)
 next.searchParams.set('church',$('site').value)
 if(valletta||milan||lagarde||['valletta','milan','lagarde'].includes($('site').value))next.searchParams.delete('view')
 else next.searchParams.set('view',$('view').value)
 location.assign(next)
}
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:lagarde||milan||valletta}),scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.04,90)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.04
const loader=new T.TextureLoader()
function tex(src,n=1,m=1){
 const t=loader.load(src,img=>img.userData.ready?.());t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,m);t.anisotropy=4;return t
}
const sky=tex(assets.sky),oak=tex(assets.wood),rock=tex(assets.stone,2,2)
const relief=tex(reliefMap),valley=tex(mountains),foliage=tex(yew)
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

// Start media during the gesture itself. On iOS a touch pointerdown alone
// may not activate playback, and an interruption is distinct from suspension.
let audio,sound
function unlock(){
 if(!audio||audio.state==='closed'){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  audio=new (window.AudioContext||window.webkitAudioContext)()
  sound=valletta?vallettaAudio(audio):milan?milanAudio(audio):lagarde?carillonAudio(audio):bellAudio(audio)
  audio.onstatechange=()=>{$('enable').hidden=audio.state==='running'||document.hidden}
 }
 if(audio.state!=='running'){
  audio.resume().catch(()=>{$('enable').hidden=false})
  const prime=audio.createBufferSource()
  prime.buffer=audio.createBuffer(1,1,audio.sampleRate)
  prime.connect(audio.destination);prime.start()
  setTimeout(()=>{$('enable').hidden=audio.state==='running'||document.hidden},400)
 }
}
$('enable').onclick=unlock
for(const event of ['touchend','pointerup','click','keydown']){
 window.addEventListener(event,()=>{if(audio&&audio.state!=='running')unlock()},true)
}
function restoreAudio(){if(!document.hidden&&audio&&audio.state!=='running')unlock()}
document.addEventListener('visibilitychange',restoreAudio)
window.addEventListener('pageshow',restoreAudio)

// Capture only canvas contacts, leaving the independent controls usable.
function enablePinch(cancelDrag,getZoom,setZoom,min,max){
 const fingers=new Map()
 let pinching=false,startDistance=0,startZoom=1
 function distance(){
  const [a,b]=fingers.values()
  return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))
 }
 function anchor(){startDistance=distance();startZoom=getZoom()}
 function handle(e){
  if(e.pointerType!=='touch')return
  const id=e.pointerId
  if(e.type==='pointerdown'){
   fingers.set(id,{x:e.clientX,y:e.clientY})
   canvas.setPointerCapture(id)
   if(fingers.size===2){
    cancelDrag();pinching=true;anchor()
   }
  }else if(!fingers.has(id))return
  if(pinching)e.stopImmediatePropagation()
  if(e.type==='pointermove'){
   fingers.set(id,{x:e.clientX,y:e.clientY})
   if(fingers.size===2)setZoom(T.MathUtils.clamp(startZoom*startDistance/distance(),min,max))
  }else if(e.type!=='pointerdown'){
   fingers.delete(id)
   if(fingers.size===2)anchor()
   if(!fingers.size)pinching=false
  }
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])
  canvas.addEventListener(type,handle,true)
 function resetGesture(){
  fingers.clear();pinching=false;cancelDrag()
 }
 window.addEventListener('blur',resetGesture)
 window.addEventListener('orientationchange',resetGesture)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)resetGesture()})
}

function daySky(){
const skyCanvas=document.createElement('canvas')
skyCanvas.width=1024;skyCanvas.height=512
const skyCtx=skyCanvas.getContext('2d'),gradient=skyCtx.createLinearGradient(0,0,0,512)
gradient.addColorStop(0,'#237dd0');gradient.addColorStop(.62,'#d7e9ef');gradient.addColorStop(1,'#eedfce')
skyCtx.fillStyle=gradient;skyCtx.fillRect(0,0,1024,512)
let cloudSeed=808
const cloudRandom=()=>((cloudSeed=Math.imul(cloudSeed,1664525)+1013904223>>>0)/4294967296)
// Layer coherent noise once at startup for a broken high cloud bank.
const clouds=document.createElement('canvas')
clouds.width=1024;clouds.height=512
const layer=clouds.getContext('2d')
for(let n=6;n<=384;n*=2){
 const field=document.createElement('canvas')
 field.width=n;field.height=n
 const g=field.getContext('2d'),im=g.createImageData(n,n)
 for(let i=0;i<im.data.length;i+=4){
  im.data[i]=im.data[i+1]=im.data[i+2]=255*cloudRandom()
  im.data[i+3]=255
 }
 g.putImageData(im,0,0)
 layer.globalAlpha=n===6?1:.42*Math.pow(12/n,.44)
 layer.drawImage(field,0,0,1024,512)
}
const pixels=layer.getImageData(0,0,1024,512)
for(let i=0;i<pixels.data.length;i+=4){
 const t=T.MathUtils.smoothstep(pixels.data[i],133,202)
 pixels.data[i+3]=t*129
 pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255
}
layer.putImageData(pixels,0,0);skyCtx.drawImage(clouds,0,0)
const haze=new T.CanvasTexture(skyCanvas)
haze.colorSpace=T.SRGBColorSpace;return haze
}
