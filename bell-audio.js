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
// Stationary middle bell at 22–44 s. Moving strikes share these resonances.
const barnModes=[
 [197.9,19,1.6,.24,.31,1.32],[395,13,2,1.12,1.27,1.04],
 [464,14,1.45,1.22,1.35,1.24],[591.6,6,.45,.21,.23,.14],
 [770.1,9,1,2.14,2.18,.91],[955.3,4,.85,.39,.33,.2],
 [1054.3,3,.6,.36,.25,.12],[1155.8,6,.8,.69,.52,.57],
 [1165.2,4,6.4,.31,.38,.72],[1218.5,4,.8,.18,.16,.12],
 [1604.7,5.5,4.5,.97,.88,.37],[1614.8,4,6.3,.52,.45,.24],
 [2101.8,4, .55,1.48,1.35,.33],[2632.8,3,.9,.68,.56,.14],
 [3184.2,2.4,.8,.84,.74,.1],[4336.5,1.8,1,.46,.39,.08]
]
// Hammer II plays the lower clock strikes beginning at 60.31 seconds.
// Each row holds frequency, decay, doublet separation and excitation.
const lowClockModes=[
 [164.3,18,.6,.75],[331.45,14,1.1,1.57],[386.25,15,.7,2.4],
 [491.9,8,.55,.18],[640.4,10,.8,.82],[885.8,6,.6,.17],
 [962.4,7,.4,.76],[1095.3,5,.9,.16],[1335.9,6,.7,.62],
 [1746.1,4,1.3,.36],[2189.4,3.8,1.1,.55],[2649.2,2.6,2,.29]
]
// Measured high-frequency energy by 1 kHz band, in 10 ms frames.
// Synthesize the short impact from noise, with separate clapper sides.
const attackBands=[[[255,255,229,77,71,91,23,55,40,21,13,16],[255,255,96,56,22,28,20,17,17,13,7,9],[255,255,95,53,26,22,32,28,13,6,6,10],[255,255,142,40,24,24,16,13,11,10,7,9],[255,255,128,43,18,16,17,15,13,8,7,11],[255,255,91,50,22,21,15,14,7,8,4,10],[255,255,96,42,11,14,12,10,5,5,5,7],[255,255,91,41,12,18,15,9,6,3,5,9],[255,255,111,56,13,20,9,5,6,3,6,8],[255,255,96,32,10,13,8,7,4,5,3,8],[255,243,116,50,18,22,7,6,6,3,3,5],[255,255,119,28,9,8,6,6,4,1,2,4],[255,251,74,29,7,6,5,2,2,3,3,4],[255,255,66,37,10,9,5,3,4,2,3,3],[255,255,40,36,15,14,6,5,9,3,3,4],[255,205,35,29,13,10,3,3,5,3,1,3],[255,227,31,36,8,9,1,4,2,2,2,3],[255,213,43,33,7,8,2,3,2,2,2,2],[255,210,35,23,5,6,2,2,2,2,1,3],[255,199,26,35,5,5,3,2,1,2,1,3],[255,178,33,27,6,4,3,1,2,1,1,2],[255,191,39,25,3,6,3,1,2,1,1,2],[255,166,43,22,5,4,2,1,1,1,1,2],[255,177,49,11,4,5,2,2,2,0,1,2],[255,202,49,17,5,7,2,2,2,0,1,2],[255,203,40,16,4,2,1,1,1,0,1,2],[255,199,38,16,4,4,1,1,1,0,1,1],[255,194,33,15,3,4,1,1,1,1,1,1],[255,195,52,15,3,2,1,1,1,1,1,2],[255,179,49,15,4,5,2,3,2,2,1,1]],[[255,169,255,60,30,42,10,7,13,1,12,6],[255,186,175,60,24,25,6,1,12,1,11,5],[255,255,108,51,25,17,9,4,16,4,6,5],[255,242,151,51,11,25,14,10,14,12,5,5],[255,255,129,71,13,20,24,7,10,11,3,4],[212,243,86,56,10,22,8,8,6,9,6,2],[226,254,80,42,11,17,13,9,8,7,5,1],[255,255,81,34,10,17,13,7,8,6,5,2],[255,202,95,26,5,13,10,6,6,4,4,2],[255,190,114,39,9,14,5,5,5,4,1,2],[255,243,78,34,6,12,6,4,4,4,2,1],[255,231,85,35,12,11,5,5,4,5,1,1],[255,200,128,31,6,10,6,4,3,2,3,0],[255,123,113,28,6,9,5,4,3,2,1,0],[255,110,53,24,6,9,4,2,2,2,1,0],[255,255,59,32,5,12,5,3,3,1,1,0],[255,113,77,40,7,7,5,3,3,2,1,0],[255,220,39,27,6,8,4,2,1,2,1,0],[255,233,55,20,4,10,4,2,1,1,1,0],[255,129,102,23,4,12,3,1,1,2,1,0],[255,255,101,22,5,10,2,1,1,2,1,0],[255,196,64,19,7,7,4,3,0,2,1,1],[244,165,50,26,6,9,7,3,0,1,1,1],[250,210,48,19,6,10,5,6,2,2,1,1],[255,119,44,16,8,7,2,4,3,1,1,1],[220,144,46,14,4,6,3,4,2,2,1,1],[245,131,28,14,5,7,3,3,3,1,1,1],[255,107,23,17,3,8,3,3,1,1,0,1],[255,109,41,14,4,7,3,2,1,1,1,1],[255,120,40,15,5,5,4,2,1,2,1,1]],[[101,45,38,43,30,17,10,16,15,16,23,9],[205,65,70,43,42,27,12,23,22,22,15,10],[115,40,40,23,18,18,6,13,10,7,8,5],[144,37,41,18,14,18,6,12,14,6,7,3],[117,46,22,12,13,8,4,11,8,8,4,3],[110,37,16,22,12,9,5,6,3,5,3,3],[115,37,25,14,14,8,4,4,3,4,3,2],[102,35,20,13,9,5,3,3,3,2,3,1],[92,31,18,17,13,4,2,7,3,1,2,1],[82,30,16,11,9,5,4,4,2,1,1,1],[77,26,18,11,8,4,2,4,2,1,1,1],[48,19,21,11,4,3,2,3,2,1,1,1],[39,33,16,12,5,2,3,2,1,1,1,1],[27,36,12,13,5,1,2,2,1,1,1,0],[38,35,16,13,5,2,2,2,1,1,1,0],[27,36,8,10,4,2,1,2,1,1,0,0],[22,28,6,9,5,4,1,1,1,0,0,0],[24,13,8,9,4,3,1,1,1,0,0,0],[40,12,7,8,5,4,1,2,1,1,0,0],[39,15,5,6,3,2,1,2,0,0,0,0],[38,11,7,6,3,2,1,1,0,1,0,0],[50,20,6,6,2,1,1,2,1,0,0,0],[54,35,10,5,3,2,1,0,0,0,0,0],[65,22,7,4,3,1,1,1,0,0,0,0],[74,22,5,4,2,1,0,0,0,0,0,0],[84,9,8,3,3,1,0,1,0,0,0,0],[55,15,8,4,2,1,1,1,0,0,0,0],[38,16,4,5,2,1,1,0,0,0,0,0],[43,15,4,5,2,2,1,0,0,0,0,0],[64,21,4,3,1,1,0,0,0,0,0,0]],[[57,21,6,3,4,3,1,1,1,1,1,1],[225,53,21,20,10,12,6,8,5,3,4,4],[148,58,36,18,9,6,6,3,5,3,3,2],[87,60,35,13,7,9,4,4,5,5,1,0],[151,52,29,10,10,7,3,4,4,3,1,1],[127,40,21,12,6,7,3,4,3,3,2,1],[88,33,21,10,4,4,2,2,3,2,2,1],[119,35,23,10,3,4,2,2,2,2,1,1],[91,27,12,9,3,4,1,1,1,2,1,0],[89,50,13,6,3,3,1,1,1,1,1,0],[62,45,16,5,2,4,1,1,1,0,1,0],[56,39,12,4,2,2,1,1,1,0,0,0],[58,38,12,5,3,1,1,1,0,0,0,0],[66,30,11,4,2,2,1,0,1,0,0,0],[80,23,8,5,2,2,0,0,1,0,0,0],[92,22,15,5,2,1,1,0,0,0,0,0],[88,16,13,3,2,1,0,0,0,0,0,0],[90,15,10,4,1,1,0,0,0,0,0,0],[90,12,11,5,1,1,0,0,0,0,0,0],[81,21,8,4,1,1,0,0,0,0,0,0],[65,30,7,3,1,1,0,0,0,0,0,0],[67,26,7,3,1,1,0,0,0,0,0,0],[48,19,4,4,1,1,0,0,0,0,0,0],[38,8,4,5,1,1,0,0,0,0,0,0],[51,14,6,3,1,1,0,0,0,0,0,0],[50,12,3,3,1,1,0,0,0,0,0,0],[33,5,6,3,2,0,0,1,1,1,1,1],[19,7,4,1,0,0,0,0,0,0,0,0],[60,9,4,1,1,0,0,0,0,0,0,0],[74,12,4,1,1,0,0,0,0,0,0,0]]]
function barnAttack(ctx,index){
 const buffer=ctx.createBuffer(1,441*30,44100),data=buffer.getChannelData(0)
 for(let band=0;band<12;band++){
  const w=2*Math.PI*(3500+1000*band)/44100
  const k=2*.93*Math.cos(w)
  let a=0,b=0
  for(let i=0;i<data.length;i++){
   const j=i/441|0,t=i/441-j
   const level=attackBands[index][j][band]*(1-t)+(attackBands[index][j+1]?.[band]||0)*t
   const v=Math.random()-.5+k*a-.93*.93*b
   b=a;a=v
   data[i]+=level*v*.00028*Math.sin(w)*Math.min(1,i/40)
  }
 }
 return buffer
}
function bellAudio(ctx){
 const impacts=ertingen?attackBands.map((_,i)=>barnAttack(ctx,i)):null
 const bus=ctx.createGain(),delay=ctx.createDelay(.05),shade=ctx.createBiquadFilter()
 delay.delayTime.value=.009
 shade.type='highshelf';shade.frequency.value=720
 const direct=ctx.createGain(),main=ctx.createDynamicsCompressor()
 main.threshold.value=-12;main.knee.value=6;main.ratio.value=5
 if(ertingen){
  const output=ctx.createGain()
  output.gain.value=.78
  main.connect(output).connect(ctx.destination)
 }else main.connect(ctx.destination)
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
 send.gain.value=ertingen?.28:.63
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
  const attack=(ertingen?[.0012,.0016,.003]:[.0011,.0045,.0017])[kind]/hardness
  const strength=(ertingen?[.70,.74,1.24]:[.71,.95,1.65])[kind]*power*vary(.055)
  const lowClock=ertingen&&kind===1
  const resonances=lowClock?lowClockModes:ertingen?barnModes:modes
  for(const [hz,life,split,...weights] of resonances){
   // A heavier, softer second hammer favours the octave-low hum.
   const damping=!ertingen && kind===1 && hz>500 ? .14 : 1
   const bright=damping*(hz>500?(.36+.64*power)*hardness:1)*vary(.085)
   const balance=lowClock?(hz===386.25?-.31:.08):ertingen?(hz===770.1||hz===464||hz===1604.7?-.38:-.09):(kind===2?side:kind?1:-1)*.14*Math.sin(hz*.09)*vary(.22)
   for(const dir of [-1,1]){
    const osc=ctx.createOscillator(),env=ctx.createGain()
    osc.frequency.value=(hz+dir*split*.5)*(ertingen?1:2**((kind===2?11:3)/12))
    const rolloff=ertingen&&kind<2?1/Math.sqrt(1+(hz/2700)**4):1
    const peak=.087*rolloff*strength*weights[lowClock?0:kind]*bright*(.5+dir*(.18+balance))
    env.gain.setValueAtTime(0,now)
    env.gain.linearRampToValueAtTime(peak,now+attack)
    env.gain.exponentialRampToValueAtTime(peak*.001,now+life)
    env.gain.linearRampToValueAtTime(0,now+life+.015)
    osc.connect(env).connect(voice);osc.start(now);osc.stop(now+life+.02)
   }
  }
  if(ertingen){
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=impacts[kind<2?kind:side>0?2:3]
   gain.gain.value=power*(kind<2?.24:1)
   source.connect(gain).connect(voice);source.start(now)
   return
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
