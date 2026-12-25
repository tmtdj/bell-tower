'use strict'
;(()=>{
const body=document.body, menu=$('view'), main=document.querySelector('main')
const sites=[...$('site').options], index=$('site').selectedIndex
const outside=lagarde?'4':milan||valletta?'0':'outside'
const inside=lagarde?'0':milan?'5':valletta?'2':'belfry'
const query=new URLSearchParams(location.search)
let browsing=query.has('browse')||(!query.has('church')&&!query.has('view'))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const read=(k,max)=>{try{return Math.max(0,Math.min(max,parseInt(localStorage.getItem('bells.'+k))||0))}catch{return 0}}
const save=(k,v)=>{try{localStorage.setItem('bells.'+k,v)}catch{}}
let weather=read('weather',3),day=read('day',2),muted=!!read('mute',1),exposed=false
const paths={
 back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 hide:'M14 4h6v6M20 4l-6 6M10 20H4v-6M4 20l6-6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 cloud:'M6 14a4 4 0 1 1 0-8 6 6 0 0 1 11.6 1A3.5 3.5 0 1 1 18 14Z',
 bell:'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 20q2 2 4 0M12 2v2'
}
const icon=d=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
body.insertAdjacentHTML('beforeend',`
<canvas id="fall" aria-hidden="true"></canvas>
<section id="gallery" hidden>
 <div id="orbit"></div><div id="destination">
 <div id="chooser"><button id="prev" aria-label="Previous church">${icon(paths.back)}</button>
 <div><small>${['Austria','Germany','France','Italy','Malta'][index]}</small><strong>${milan?'Duomo di Milano':sites[index].text}</strong></div>
 <button id="next" aria-label="Next church">${icon(paths.next)}</button></div>
 <div id="dots">${sites.map((_,i)=>i===index?'<b></b>':'<i></i>').join('')}</div>
 <button id="enter">${icon(paths.bell)} Enter</button></div>
</section>
<div id="tools">
<button id="skyButton" aria-label="Weather and time" title="Weather and time" aria-expanded="false" aria-controls="conditions"></button>
<button id="hideUI" aria-label="Hide controls" title="Hide controls">${icon(paths.hide)}</button>
</div>
<section id="conditions" hidden aria-label="Weather settings">
<div id="seasons">${['Sunshine','Rain','Snow','Thunderstorm'].map((s,i)=>'<button data-w="'+i+'">'+s+'</button>').join('')}</div>
<div id="hours">${['Day','Dawn','Dusk'].map((s,i)=>'<button data-d="'+i+'">'+s+'</button>').join('')}</div>
<label>Weather sounds<input type="checkbox" id="ambience"></label>
</section>`)
const tools=$('tools'),panel=$('conditions'),orbit=$('orbit')
const toolbar=document.createElement('div')
toolbar.id='locationBar'
main.prepend(toolbar)
toolbar.innerHTML='<button id="back" aria-label="Back to churches" title="Back to churches">'+icon(paths.back)+'</button>'
toolbar.append($('site'),menu)
$('home').innerHTML=icon(paths.reset)
tools.insertBefore($('home'),$('hideUI'))
if(!milan&&!valletta){
 if(lagarde)$('bolt').innerHTML=icon('M13 2L5 14h6l-1 8 9-13h-7z')
 tools.insertBefore($('bolt'),$('home'))
}
panel.append($('credits'))
body.classList.add('web')
const fall=$('fall'),g=fall.getContext('2d')
const frac=x=>x-Math.floor(x)
const gust=t=>.72+.21*Math.sin(t*.52)+.13*Math.sin(t*1.17)+.11*Math.cos(t*.183)
let animation,last=-100
function precipitation(now){
 const snow=weather===2,storm=weather===3
 if(!reduced.matches)animation=requestAnimationFrame(precipitation)
 if(now-last<32)return
 last=now
 const t=now/1000,w=innerWidth,h=innerHeight,wind=(storm?.21:.1)+.065*Math.sin(t*.49)+.04*Math.sin(t*1.17)
 g.clearRect(0,0,w,h)
 g.fillStyle='#fff';g.strokeStyle='#e2f3ff'
 const n=Math.min(1100,w*h/(snow?1060:storm?310:510))
 for(let i=1;i<=n;i++){
  const depth=frac(i*.618034),near=depth*depth,speed=snow?23+near*94:390+near*1200
  const cycle=t*speed/(h+60)+frac(i*.317),origin=frac(i*i*.713+Math.floor(cycle)*.3583)
  const y=frac(cycle)*(h+60)-30,x=origin*(w+.38*h)+.04*h-y*wind
  if(snow){
   const shift=Math.sin(i+t*(.6+depth))*14+Math.sin(t*.32+i)*gust(t)*36
   g.globalAlpha=(.32+.46*depth)*(.82+.18*Math.cos(t*2+i))
   g.beginPath();g.arc(x+shift,y+Math.sin(i+t)*5,.6+near*2.9,0,Math.PI*2);g.fill()
  }else{
   const len=speed*(.006+.006*frac(i*.421)),dx=len*(wind+.035*Math.sin(i))
   g.globalAlpha=(.07+near*.27)*gust(t);g.lineWidth=.36+near*.76
   g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*.42,y-len*.42);g.stroke()
   g.globalAlpha*=.38;g.lineTo(x+dx,y-len);g.stroke()
  }
 }
}
function resizeFall(){
 cancelAnimationFrame(animation)
 fall.hidden=!weather||!exposed||document.hidden
 if(fall.hidden)return
 const dpr=Math.min(devicePixelRatio,1.5)
 fall.width=innerWidth*dpr;fall.height=innerHeight*dpr;g.scale(dpr,dpr)
 last=-100;precipitation(performance.now())
}
// Procedural stereo ambience, using the same noise filters as the iOS app.
const rate=22050,random=(a,b)=>a+(b-a)*Math.random()
function weatherLoop(snow){
 const n=14*rate,buf=audio.createBuffer(2,n,rate)
 for(let channel=0;channel<2;channel++){
  const out=buf.getChannelData(channel)
  let low=0,body=0,mid=0,impact=0,phase=0,pitch=0
  for(let i=0;i<n+rate;i++){
   const r=random(-1,1),t=i/rate
   low+=.008*(r-low);body+=.048*(r-body);mid+=.36*(r-mid)
   if(Math.random()>(snow?.9994:.996)){
    impact=(snow?.013:.048)*random(0,2);pitch=random(.14,.78);phase=0
   }
   phase+=pitch;impact*=snow?.986:.993
   const v=snow?(.66+.22*Math.sin(t*1.35)+.12*Math.sin(t*3.59+channel))*(body-low)*.32+impact*mid:
    (.78+.19*Math.sin(t*2.6+channel)+.12*Math.cos(t*.74))*(.14*(mid-low)+.026*r)+impact*(.48*Math.sin(phase)+r)*1.6
   if(i<n)out[i]=v
   else{
    const j=i-n,a=j*Math.PI/(2*rate)
    out[j]=out[j]*Math.sin(a)+v*Math.cos(a)
   }
  }
 }
 return buf
}
function accent(storm){
 const buf=audio.createBuffer(1,storm?132300:52920,rate),out=buf.getChannelData(0)
 let start=0
 const count=storm?10:Math.floor(random(3,8))
 for(let k=0;k<count;k++){
  const length=storm?61740:Math.floor(random(1800,4600))
  const base=random(2100,3900),sweep=random(-900,1800),power=storm?(k?.43:1):random(.031,.066)
  let lo=0,sub=0,mid=0,phase=0
  for(let i=0;i<length&&start+i<out.length;i++){
   const t=i/rate,u=i/length
   if(storm){
    const r=random(-1,1)
    mid+=.12*(r-mid);lo+=.052*(mid-lo);sub+=.012*(lo-sub)
    out[start+i]+=power*Math.min(1,t*(k?10:160))*Math.exp(-2.1*t)*(1-u)*(3.1*(lo-sub)+.62*mid*Math.exp(-8*t)+.22*r*Math.exp(-29*t))
   }else{
    phase+=(base+sweep*u+330*Math.sin(4.8*u)+82*Math.sin(36*u))*2*Math.PI/rate
    out[start+i]+=power*Math.sin(Math.PI*u)*(Math.sin(phase)+.09*Math.sin(2*phase))
   }
  }
  start+=Math.floor(storm?random(3800,9300):length+random(580,2800))
 }
 return buf
}
let bed,filter,volume,eventGain,eventSource,eventTimer,rollTimer,variation
const loops=new Map()
function shelter(){
 if(!filter)return
 const now=audio.currentTime
 filter.frequency.setTargetAtTime(exposed?16000:1150,now,.11)
 const level=muted||document.hidden?0:exposed?1:weather===2?.32:.65
 volume.gain.setTargetAtTime(level*Math.min(1,gust(performance.now()/1000)),now,.14)
 eventGain.gain.setTargetAtTime(muted||document.hidden?0:exposed?.84:.32,now,.09)
}
function updateBed(){
 if(!audio||audio.state==='closed')return
 if(!filter){
  filter=audio.createBiquadFilter();filter.Q.value=-4
  volume=audio.createGain();volume.gain.value=0
  eventGain=audio.createGain()
  volume.connect(filter).connect(audio.destination);eventGain.connect(filter)
 }
 shelter()
 const kind=muted||!weather||document.hidden?0:weather===2?2:1
 if((bed?.kind||0)===kind)return
 clearInterval(variation)
 if(bed){
  bed.fade.gain.setTargetAtTime(0,audio.currentTime,.065)
  bed.stop(audio.currentTime+.4);bed=null
 }
 if(!kind)return
 if(!loops.has(kind))loops.set(kind,weatherLoop(kind===2))
 bed=audio.createBufferSource();bed.kind=kind;bed.buffer=loops.get(kind)
 bed.loop=true;bed.fade=audio.createGain();bed.fade.gain.value=0
 bed.connect(bed.fade).connect(volume);bed.start()
 bed.fade.gain.setTargetAtTime(1,audio.currentTime,.14)
 let tick=0
 variation=setInterval(()=>{
  shelter()
  if(tick++%10===0)bed.playbackRate.setTargetAtTime(random(.94,1.05),audio.currentTime,1)
 },450)
}
function events(){
 clearTimeout(eventTimer);clearTimeout(rollTimer)
 eventSource?.stop();eventSource=null
 if(document.hidden)return
 const storm=weather===3
 if(!storm&&(day!==1||muted))return
 function play(){
  if(!eventGain||muted||audio.state!=='running')return
  const p=audio.createStereoPanner();p.pan.value=random(-.62,.62)
  eventSource=audio.createBufferSource();eventSource.buffer=accent(storm)
  eventSource.connect(p).connect(eventGain);eventSource.start()
 }
 function fire(){
  if(storm&&!reduced.matches)lightningStart=performance.now()
  rollTimer=setTimeout(play,storm?random(650,2600):0)
  eventTimer=setTimeout(fire,storm?random(11000,23500):random(3500,9000))
 }
 eventTimer=setTimeout(fire,1400)
}
function startSounds(){
 if(!muted&&(weather||day===1)&&(!filter||audio.state!=='running')){
  unlock();updateBed();events()
 }
}
for(const type of ['pointerup','touchend','keydown','click'])window.addEventListener(type,startSounds,true)
function conditions(){
 exposed=menu.value===outside||lagarde||(milan&&['1','2','7'].includes(menu.value))||
  (valletta&&['2','3','4'].includes(menu.value))||menu.value==='spire'
 skyWeather.value=weather;timeOfDay.value=day;outdoorWeather.value=exposed?weather:-1
 if(weather!==3||reduced.matches)lightningStart=-10000
 if(milan)pane.emissiveIntensity=weather===3?.28:weather===1?.54:weather===2?.94:day?.73:1.6
 if(lagarde)scene.fog.density=weather?.0047:.0032
 if(lagarde||milan||valletta)dirty=true
 $('skyButton').innerHTML=icon(weather?paths.cloud+['','M9 17l-2 4m6-4-2 4m6-4-2 4','M7 18v1m5 1v1m5-3v1','M13 14l-3 4h4l-3 4'][weather]:paths.sun)
 for(const b of panel.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.w!==undefined?+b.dataset.w===weather:+b.dataset.d===day))
 $('ambience').checked=!muted
 resizeFall();updateBed()
}
function settings(open){
 panel.hidden=!open;$('skyButton').setAttribute('aria-expanded',String(open))
}
$('skyButton').onclick=()=>settings(panel.hidden)
panel.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.w!==undefined)weather=+b.dataset.w
 else day=+b.dataset.d
 save('weather',weather);save('day',day)
 conditions();startSounds();events()
}
$('ambience').onchange=e=>{
 muted=!e.target.checked;save('mute',+muted)
 updateBed();startSounds();events()
}
document.addEventListener('pointerdown',e=>{
 if(!panel.hidden&&!panel.contains(e.target)&&!$('skyButton').contains(e.target))settings(false)
},true)
menu.addEventListener('change',conditions)
window.addEventListener('resize',resizeFall)
reduced.addEventListener('change',conditions)
document.addEventListener('visibilitychange',()=>{resizeFall();updateBed();events()})
function step(delta){
 const url=new URL(location.href)
 url.searchParams.set('church',sites[(index+delta+sites.length)%sites.length].value)
 url.searchParams.delete('view');url.searchParams.set('browse','1')
 location.replace(url)
}
function exterior(){
 if(!browsing)return
 menu.value=outside;menu.onchange()
 if(valletta){pan=0;tilt=.03;zoom=1;dirty=true}
 else if(lagarde){zoom=.76;dirty=true}
 else if(milan){tilt=.105;zoom=.96;dirty=true}
 else if(ertingen){pitch=.14;zoom=.9}
 else {pitch=-.085;zoom=innerWidth<innerHeight?1.2:1}
}
function display(browse,initial=false){
 browsing=browse
 body.classList.toggle('browse',browse)
 $('gallery').hidden=!browse
 main.hidden=browse
 settings(false)
 if(browse){
  if(!initial)$('stop').click()
  exterior()
 }else if(!initial){
  menu.value=inside;menu.onchange()
 }
 if(!browse&&$('pull'))placeGripBounds()
 if(!initial){
  const u=new URL(location.href)
  u.searchParams.delete('view');u.searchParams.set('church',sites[index].value)
  if(browse)u.searchParams.set('browse','1');else u.searchParams.delete('browse')
  history.replaceState(null,'',u)
 }
 conditions()
}
$('next').onclick=()=>step(1)
$('prev').onclick=()=>step(-1)
$('enter').onclick=()=>display(false)
$('back').onclick=()=>display(true)
addEventListener('resize',()=>{if(browsing)exterior()})
const fingers=new Map()
let drag,dist=0
const distance=()=>{
 const [a,b]=fingers.values()
 return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
}
orbit.onpointerdown=e=>{
 orbit.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,e)
 if(fingers.size>1){drag=null;dist=distance();return}
 drag={x:e.x,y:e.y,last:e,time:performance.now(),rotate:e.pointerType==='mouse'}
}
orbit.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 fingers.set(e.pointerId,e)
 if(fingers.size===2){
  const d=distance();canvas.onwheel({deltaY:1000*Math.log(dist/d)});dist=d;return
 }
 if(!drag)return
 const dx=e.x-drag.last.x,dy=e.y-drag.last.y
 if(!drag.rotate&&Math.abs(e.x-drag.x)<18&&(performance.now()-drag.time>160||Math.abs(e.y-drag.y)>14))drag.rotate=true
 if(!drag.rotate)return
 drag.last=e
 if(milan||valletta){
  const limit=valletta?.49:1
  pan=T.MathUtils.clamp(pan-dx*.005,-limit,limit)
  tilt=T.MathUtils.clamp(tilt+dy*.002,-.08,.32);dirty=true
 }else{
  yaw-=dx*.006
  pitch=T.MathUtils.clamp(pitch+dy*.002,lagarde?.04:-.26,lagarde?.48:.028)
  if(lagarde)dirty=true
 }
}
orbit.onpointerup=e=>{
 if(drag&&!drag.rotate&&Math.abs(e.x-drag.x)>44)step(e.x<drag.x?1:-1)
 drag=null;fingers.delete(e.pointerId)
}
orbit.onlostpointercapture=orbit.onpointercancel=e=>{drag=null;fingers.delete(e.pointerId)}
orbit.onwheel=e=>canvas.onwheel(e)
orbit.oncontextmenu=e=>e.preventDefault()
let reveal
$('hideUI').onclick=()=>{settings(false);body.classList.add('cinema')}
// Reserve a short single tap to restore the overlay. Keep drags and pinches live.
canvas.addEventListener('pointerdown',e=>{
 reveal=body.classList.contains('cinema')&&e.isPrimary?e:null
},true)
canvas.addEventListener('pointerup',e=>{
 if(reveal&&e.pointerId===reveal.pointerId&&Math.hypot(e.x-reveal.x,e.y-reveal.y)<9)body.classList.remove('cinema')
 reveal=null
},true)
addEventListener('keydown',e=>{
 if(e.key==='Escape'){settings(false);body.classList.remove('cinema')}
 if(!browsing||!panel.hidden||e.target.closest('button,select,input'))return
 if(e.key==='ArrowRight')step(1)
 if(e.key==='ArrowLeft')step(-1)
 if(e.key==='Enter')display(false)
})
display(browsing,true);events()
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('opening')))
})()
