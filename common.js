'use strict'
const T=THREE,pi=Math.PI,V=T.Vector3,$=id=>document.getElementById(id)
const ertingen=new URLSearchParams(location.search).get('church')==='ertingen'
const milan=new URLSearchParams(location.search).get('church')==='milan'
const lagarde=new URLSearchParams(location.search).get('church')==='lagarde'
$('site').value=milan?'milan':lagarde?'lagarde':ertingen?'ertingen':'mieders'
$('site').onchange=()=>{
 const next=new URL(location.href)
 next.searchParams.set('church',$('site').value)
 if(milan||lagarde||['milan','lagarde'].includes($('site').value))next.searchParams.delete('view')
 else next.searchParams.set('view',$('view').value)
 location.assign(next)
}
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:lagarde||milan}),scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.04,90)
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
  sound=milan?milanAudio(audio):lagarde?carillonAudio(audio):bellAudio(audio)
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
