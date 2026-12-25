// One bronze shell. Each row gives frequency, approximate 60 dB decay time,
// doublet separation, then excitation by hammer I, hammer II and the clapper.
const modes=[
 [98.6,15,.31, .042,1.68,.27],
 [196.2,11,.54, .118,.58,.73],
 [234.8,12,.73, .16,.33,.98],
 [294.9,6,.94, .26,.32,.28],
 [392.4,8,1.08, 1.14,.32,1.31],
 [522.3,4,1.8, .33,.27,.12],
 [588.6,5,1.46, .79,.76,.56],
 [805.7,4.4,2.1, .68,.82,.39],
 [1053,3.8,2.7, .4,.58,.29],
 [1320,2.9,3.6, .24,.41,.19],
 [1618,2.2,4.8, .08,.36,.15],
 [1950,1.75,5.6, .055,.25,.13],
 [2305,1.25,7, .025,.23,.09],
 [2696,.94,9, .02,.16,.07],
 [3120,.61,10, .013,.14,.044],
 [3590,.42,12, .009,.09,.033],
 [4063,.31,15, .005,.065,.018]
]
function bellAudio(ctx){
 const bus=ctx.createGain(),delay=ctx.createDelay(.05),shade=ctx.createBiquadFilter()
 delay.delayTime.value=.009
 shade.type='highshelf';shade.frequency.value=720
 const direct=ctx.createGain(),main=ctx.createDynamicsCompressor()
 main.threshold.value=-12;main.knee.value=6;main.ratio.value=5
 main.connect(ctx.destination)
 bus.connect(delay).connect(shade).connect(direct).connect(main)
 // Sparse first reflections from beams and masonry, then a diffuse stereo tail.
 const room=ctx.createConvolver(),rate=ctx.sampleRate
 const ir=ctx.createBuffer(2,Math.floor(rate*2.35),rate)
 for(let channel=0;channel<2;channel++){
  const data=ir.getChannelData(channel)
  let smooth=0
  for(let n=0;n<data.length;n++){
   smooth=.73*smooth+.27*(2*Math.random()-1)
   if(n>rate*.034)data[n]=smooth*.023*Math.exp(-3.2*n/rate)
  }
  ;[.013,.024,.039,.057,.086].forEach((t,i)=>{
   data[Math.floor(rate*(t+.0024*channel*(i%2?1:-1)))]=.31*Math.pow(-.78,i)
  })
 }
 room.normalize=false;room.buffer=ir
 // Early reflections stay audible when the mouth turns away.
 const send=ctx.createGain()
 send.gain.value=.63
 delay.connect(send).connect(room).connect(main)
 function move(a,view,now=ctx.currentTime,down=0){
  // Project the mouth axis onto the listener direction. Travel time changes
  // pitch continuously, while the open mouth radiates more treble forward.
  const facing=down*Math.cos(a)-view*Math.sin(a)
  delay.delayTime.setTargetAtTime(.009-.0027*facing,now,.035)
  shade.gain.setTargetAtTime(-2+6*facing,now,.045)
  direct.gain.setTargetAtTime(.78+.36*facing,now,.04)
 }
 function strike(kind,power,side=1,now=ctx.currentTime){
  const voice=ctx.createStereoPanner()
  voice.pan.value=[-.21,-.13,.055*side][kind]
  voice.connect(bus)
  // Vary the contact and the mixture of modes, keeping the casting in tune.
  const vary=amount=>1+amount*(2*Math.random()-1)
  const hardness=vary(.16)
  const attack=[.0011,.0045,.0017][kind]/hardness
  const strength=[.71,.95,1.65][kind]*power*vary(.055)
  for(const [hz,life,split,...weights] of modes){
   // A heavier, softer second hammer favours the octave-low hum.
   const damping=kind===1 && hz>500 ? .14 : 1
   const bright=damping*(hz>500?(.36+.64*power)*hardness:1)*vary(.085)
   const balance=(kind===2?side:kind?1:-1)*.14*Math.sin(hz*.09)*vary(.22)
   for(const dir of [-1,1]){
    const osc=ctx.createOscillator(),env=ctx.createGain()
    osc.frequency.value=(hz+dir*split*.5)*2**((kind===2?11:3)/12)
    const peak=.087*strength*weights[kind]*bright*(.5+dir*(.18+balance))
    env.gain.setValueAtTime(0,now)
    env.gain.linearRampToValueAtTime(peak,now+attack)
    env.gain.exponentialRampToValueAtTime(peak*.001,now+life)
    env.gain.linearRampToValueAtTime(0,now+life+.015)
    osc.connect(env).connect(voice);osc.start(now);osc.stop(now+life+.02)
   }
  }
  // Short, non-pitched contact sound. The heavier internal striker has a
  // lower knock, the small outside hammer a harder metal tick.
  const source=ctx.createBufferSource(),buf=ctx.createBuffer(1,Math.floor(rate*.105),rate)
  const data=buf.getChannelData(0),cut=[3700,640,940][kind]*hardness,decay=[145,235,96][kind]*vary(.14)
  let low=0
  for(let n=0;n<data.length;n++){
   let t=n/rate
   low+=(1-Math.exp(-2*Math.PI*cut/rate))*(Math.random()*2-1-low)
   data[n]=strength*(low*.25*Math.exp(-decay*t)+.115*Math.sin(2*Math.PI*[685,137,182][kind]*t)*Math.exp(-decay*.76*t))
  }
  source.buffer=buf;source.connect(voice);source.start(now)
 }
 return {strike,move}
}
