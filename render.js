// Merge geometry only within the same rigid body. Each batch has a single
// previous transform, so the wheel, clapper, hammers and rope can move independently.
function batches(){
 const roots=new Set([scene,shaft,grounds,interior,exterior,...houses,...walls,swing,tongue,grip,...arms])
 const list=[]
 scene.updateMatrixWorld(true)
 for(const root of roots){
  const inv=root.matrixWorld.clone().invert(),sets=new Map()
  function visit(o){
   for(const c of o.children){
    if(roots.has(c))continue
    if(c.isMesh){
     if(!sets.has(c.material))sets.set(c.material,[])
     sets.get(c.material).push(c)
    }else visit(c)
   }
  }
  visit(root)
  for(const [mat,parts] of sets){
   const geo=new T.BufferGeometry(),indices=[]
   let offset=0
   for(const part of parts)part.geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,part.matrixWorld))
   for(const key of ['position','normal','uv']){
    const dim=key==='uv'?2:3
    const a=new Float32Array(parts.reduce((n,p)=>n+p.geometry.attributes[key].array.length,0))
    let i=0
    for(const part of parts){
     const attr=part.geometry.attributes[key]
     a.set(attr.array,i);i+=attr.array.length
    }
    geo.setAttribute(key,new T.BufferAttribute(a,dim))
   }
   for(const part of parts){
    for(const index of part.geometry.index.array)indices.push(offset+index)
    offset+=part.geometry.attributes.position.count
    part.removeFromParent();part.geometry.dispose()
   }
   geo.setIndex(indices)
   const obj=mesh(root,geo,mat.clone())
   obj.userData.prev={value:new T.Matrix4()}
   list.push(obj)
  }
 }
 return list
}
function localProbe(){
 // Capture stationary room geometry at the bell in linear half float.
 const target=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType})
 const capture=new T.CubeCamera(.08,18,target)
 capture.position.y=-1.05
 const hidden=[swing,...arms,grip,shaft,grounds,interior,exterior]
 const visibility=hidden.map(o=>o.visible)
 hidden.forEach(o=>o.visible=false)
 const saved=walls.map(w=>w.visible)
 walls.forEach(w=>w.visible=true)
 scene.background=env
 capture.update(renderer,scene)
 const pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromCubemap(target.texture).texture
 pmrem.dispose();target.dispose()
 hidden.forEach((o,i)=>o.visible=visibility[i])
 walls.forEach((w,i)=>w.visible=saved[i])
 scene.background=null
}
function motionOutput(batch){
 batch.material.onBeforeCompile=shader=>{
  shader.uniforms.previousMVP=batch.userData.prev
  shader.vertexShader='uniform mat4 previousMVP; varying vec4 prevClip; varying vec4 thisClip;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  #include <project_vertex>
  prevClip=previousMVP*vec4(transformed,1.);
  thisClip=gl_Position;`)
  shader.fragmentShader='layout(location=1) out vec4 motionDepth; varying vec4 prevClip; varying vec4 thisClip;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  #include <opaque_fragment>
  motionDepth=vec4((thisClip.xy/thisClip.w-prevClip.xy/max(.01,prevClip.w))*.5,thisClip.w,prevClip.w);`)
 }
 batch.material.needsUpdate=true
}
// Static instances share a previous camera transform. Articulated parts
// instead carry the previous world transform of their own rigid body.
function installMotion(dynamic){
 const prior={value:new T.Matrix4()},parts=[],done=new Set()
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
  if(!o.isMesh)return
  const moving=dynamic.has(o)
  if(moving)o.material=o.material.clone()
  const mat=o.material
  if(done.has(mat))return
  done.add(mat)
  if(mat.isShaderMaterial){
   mat.fragmentShader='layout(location=1) out vec4 motionDepth;\n'+mat.fragmentShader.replace('void main(){','void main(){motionDepth=vec4(0.);')
   mat.needsUpdate=true
   return
  }
  const prev=moving?{value:new T.Matrix4()}:prior
  if(moving)parts.push([o,prev.value])
  const setup=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+(moving?'rigid':'stationary')
  mat.onBeforeCompile=function(shader,gl){
   setup.call(this,shader,gl)
   shader.uniforms.previousMVP=prev
   shader.vertexShader='uniform mat4 previousMVP; varying vec4 prevClip; varying vec4 thisClip;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 localPoint=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    localPoint=instanceMatrix*localPoint;
   #endif
   prevClip=previousMVP*${moving?'':'modelMatrix*'}localPoint;
   thisClip=gl_Position;`)
   shader.fragmentShader='layout(location=1) out vec4 motionDepth; varying vec4 prevClip; varying vec4 thisClip;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   #include <opaque_fragment>
   motionDepth=vec4((thisClip.xy/thisClip.w-prevClip.xy/max(.01,prevClip.w))*.5,thisClip.w,prevClip.w);`)
  }
  mat.needsUpdate=true
 })
 return vp=>{
  prior.value.copy(vp)
  for(const [o,m] of parts)m.multiplyMatrices(vp,o.matrixWorld)
 }
}
function buildPipeline(config=null){
 const advanced=renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float')
 const size=new T.Vector2(),vp=new T.Matrix4()
 let ready=false,objects=[],width=0,height=0,frameID=0,still=0,last=0,old='',lastJitter=new T.Vector2()
 const opts={type:T.HalfFloatType,depthBuffer:false}
 const buffer=advanced?new T.WebGLMultipleRenderTargets(1,1,2,{type:T.HalfFloatType}):null
 if(buffer){buffer.texture[1].minFilter=buffer.texture[1].magFilter=T.NearestFilter}
 let hist=new T.WebGLRenderTarget(1,1,opts),resolved=hist.clone(),glow=hist.clone(),blur=hist.clone()
 const uni={}
 for(const key of ['terrainTex','outdoors','colorTex','velTex','historyTex','glowTex','shaftTex','worldRay','lightMatrix','eye','flash','skyTex','px','shift','skyUV','weight','shutter','phase','focus'])uni[key]={value:null}
 const fullscreen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=mesh(fullscreen,new T.PlaneGeometry(2,2),null);quad.frustumCulled=false
 function pass(code){
  const m=new T.ShaderMaterial({uniforms:uni,depthWrite:false,depthTest:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;
   uniform mat4 worldRay,lightMatrix; uniform vec3 eye; uniform float outdoors,flash; uniform sampler2D terrainTex,shaftTex; uniform sampler2D colorTex,velTex,historyTex,glowTex,skyTex;
   uniform vec2 px,shift,focus;uniform vec4 skyUV;
   uniform float weight,shutter,phase;
   `+code})
  return target=>{quad.material=m;renderer.setRenderTarget(target);renderer.render(fullscreen,cam)}
 }
 const scatter=new T.WebGLRenderTarget(1,1,opts)
 const shafts=pass(`
 void main(){
   float z=texture2D(velTex,v).z;
   vec4 farPoint=worldRay*vec4(v*2.-1.,1.,1.);
   vec3 ray=farPoint.xyz-eye*farPoint.w;
   vec3 a=(lightMatrix*vec4(eye,1.)).xyz;
   vec3 b=(lightMatrix*vec4(ray,0.)).xyz;
   float t0=max(0.,focus.x-2.85),t1=min(z<.01?100.:z,focus.x+3.1);
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))+phase*.01));
   float sum=0.;
   for(int i=0;i<16;i++){
    vec3 q=a+b*mix(t0,t1,(float(i)+jitter)/16.);
    if(min(q.x,q.y)>.0&&max(q.x,q.y)<1.&&q.z>0.){
     float d=dot(texture2D(shaftTex,q.xy),vec4(5.93718e-8,.000015199,.00389099,.99609375));
     float radial=1.-smoothstep(.19,.51,length(q.xy-.5));
     sum+=step(q.z,d)*radial;
    }
   }
   gl_FragColor=vec4(vec3(sum*max(0.,t1-t0)/16.),1.);
 }`)
 const resolve=pass(config?`
 void main(){
  vec4 motion=texture2D(velTex,v);
  float z=motion.z;
  vec4 raw=texture2D(colorTex,v);
  vec3 c=raw.rgb;
  if(raw.a<.5)c=outdoors>.5?texture2D(skyTex,v).rgb:vec3(.012,.009,.007);
  vec3 lo=c,hi=c;
  for(int j=0;j<4;j++){
   vec2 axis=j<2?vec2(1,0):vec2(0,1);
   vec3 k=texture2D(colorTex,v+axis*px*(j%2==0?1.:-1.)).rgb;
   lo=min(lo,k);hi=max(hi,k);
  }
  if(z>.01){
   float radius=clamp(focus.x/z,px.y*3.,.063);
   float occ=0.;
   for(int i=0;i<6;i++){
    float a=2.4*float(i)+phase;
    vec2 off=vec2(cos(a)*px.x/px.y,sin(a))*radius*(float(i)+.65)/6.;
    float l=texture2D(velTex,v-off).z,r=texture2D(velTex,v+off).z;
    float dz=max(z-l,z-r)/focus.x;
    float edge=max(0.,2.*z-l-r)/focus.x;
    occ+=smoothstep(.025,.43,edge)*(1.-smoothstep(.6,2.4,dz));
   }
   c*=exp(-occ*.205);lo*=.52;
  }
  vec2 old=v-motion.xy+shift;
  vec4 prev=texture2D(historyTex,old);
  float blend=weight;
  if(flash<.5&&(any(lessThan(old,vec2(0)))||any(greaterThan(old,vec2(1)))||abs(prev.a-motion.w)>max(.025,motion.w*.005)))blend=0.;
  gl_FragColor=vec4(mix(c,mix(clamp(prev.rgb,lo-.012,hi+.012),prev.rgb,flash),blend),z);
 }`:`
 vec3 valleyColor(vec2 uv){
  vec4 farPoint=worldRay*vec4(uv*2.-1.,1.,1.);
  vec3 ray=normalize(farPoint.xyz/farPoint.w-eye);
  float heading=atan(ray.x,-ray.z);
  float angle=asin(clamp(ray.y,-1.,1.));
  float u=.5+heading/6.2831853;
  float t=clamp(angle+.36+outdoors*.00072*max(0.,eye.y+28.),.003,.997);
  vec4 terrain=texture2D(terrainTex,vec2(u,t));
  vec3 ridge=terrain.rgb;
  float opacity=terrain.a;
  vec2 st=vec2(.5-.48*sin(heading),clamp(.82+.34*angle,.78,.99));
  vec3 air=texture2D(skyTex,st).rgb;
  air=mix(air*1.65,air*.87+vec3(.034,.042,.049),outdoors);
  air=mix(air,vec3(.69,.80,.91),.54*exp(-2.6*max(angle,0.)));
  ${ertingen?'return mix(vec3(.21,.29,.15),air,smoothstep(-.04,.025,angle));':''}
  ridge=mix(ridge,vec3(.48,.62,.75),.068+.075*(1.-opacity));
  ridge=ridge*mix(vec3(1.47,1.31,1.19),vec3(1.),outdoors);
  vec3 foothills=texture2D(terrainTex,vec2(u,.35+.015*sin(heading*7.))).rgb;
  ridge=mix(foothills,ridge,smoothstep(.16,.37,t));
  return mix(air,ridge,opacity);
 }
 vec3 readColor(vec2 uv,vec3 sky){
  vec4 c=texture2D(colorTex,uv);
  if(c.a<.5){

   if(flash>0.){
    float line=.245+.075*uv.y+.018*sin(uv.y*63.)+.006*sin(uv.y*200.)+.002*sin(uv.y*550.);
    float d=abs(uv.x-line);
    sky+=flash*vec3(.49,.73,1.)*(1.15+36.*exp(-d*690.)+3.*exp(-d*39.));
   }
   return sky;
  }
  return c.rgb;
 }
 void main(){
  vec4 m=texture2D(velTex,v);
  float z=m.z;
  // Sample once before depth branches so texture derivatives stay
  // continuous across the far clip plane and foliage silhouettes.
  vec3 landscape=valleyColor(v);
  vec3 c=readColor(v,landscape),lo=c,hi=c;
  for(int j=0;j<4;j++){
   vec2 axis=j<2?vec2(1,0):vec2(0,1);
   vec3 k=readColor(v+axis*px*(j%2==0?1.:-1.),landscape);
   lo=min(lo,k);hi=max(hi,k);
  }
  float occ=0.;
  if(z>.01){
   // Opposed samples cancel the first-order gradient on sloped surfaces.
   float radius=clamp(.24/z,px.y*3.,.066);
   for(int i=0;i<6;i++){
    float a=2.4*float(i)+phase;
    vec2 off=vec2(cos(a),sin(a))*vec2(px.x/px.y,1.)*radius*(float(i)+.7)/6.;
    float l=texture2D(velTex,v-off).z,r=texture2D(velTex,v+off).z;
    float dz=max(z-l,z-r);
    float edge=max(0.,2.*z-l-r);
    occ+=smoothstep(.012+outdoors*.15,.115+outdoors*.23,edge)*(1.-smoothstep(.12+outdoors*.65,.67+outdoors*1.35,dz));
   }
   float shade=exp(-occ*.145);
   c*=shade;lo*=.55;
   float haze=outdoors>.5?.012:min(.26,1.-exp(-.006*max(0.,z-1./focus.y)))*(1.-smoothstep(165.,265.,z));
   vec3 fog=mix(vec3(.27,.295,.33),vec3(.71,.81,.94),outdoors)*haze;
   c=c*(1.-haze)+fog;hi+=fog;lo*=1.-haze;
   if(outdoors>.5 || z>180.){
    // Fade only the meadow. Trees and roof silhouettes must stay opaque.
    vec4 farClip=worldRay*vec4(v*2.-1.,1.,1.);
    float height=eye.y+z*(farClip.y-eye.y*farClip.w);
    float fade=smoothstep(269.,334.,length(eye.xz+z*(farClip.xz-eye.xz*farClip.w)))*(1.-smoothstep(${floorY+.15},${floorY+.55},height));
    vec3 hills=landscape;
    c=mix(c,hills,fade);hi=max(hi,c);lo=min(lo,c);
   }
  }
  vec3 light=(1.-outdoors)*texture2D(glowTex,v).r*mix(vec3(.077,.048,.024),vec3(.18,.28,.52),flash);
  c+=light;lo+=light*.75;hi+=light*1.25;
  vec2 old=v-m.xy+shift;
  vec4 hist=texture2D(historyTex,old);
  float blend=weight*(1.-flash);
  if(any(lessThan(old,vec2(0)))||any(greaterThan(old,vec2(1)))||abs(hist.a-m.w)>max(.044,m.w*.006))blend=0.;
  vec3 prev=clamp(hist.rgb,lo-.012,hi+.012);
  gl_FragColor=vec4(mix(c,prev,blend),z);
 }`)
 const bright=pass(`
 void main(){
  vec3 c=vec3(0);
  for(int i=0;i<4;i++){
   vec2 o=vec2(i%2,i/2)*2.-1.;
   vec3 t=texture2D(colorTex,v+px*o).rgb;
   c+=t*smoothstep(.72,2.5,max(max(t.r,t.g),t.b));
  }
  gl_FragColor=vec4(c*.25,1);
 }`)
 function smear(axis){return pass(`
 void main(){
  vec2 o=px*4.*`+axis+`;
  vec3 c=.227*texture2D(glowTex,v).rgb;
  for(int s=-1;s<=1;s+=2){
    c+=.316*texture2D(glowTex,v+float(s)*o*1.385).rgb;
    c+=.0705*texture2D(glowTex,v+float(s)*o*3.23).rgb;
  }
  gl_FragColor=vec4(c,1);
 }`)}
 const horizontal=smear('vec2(1.,0.)'),vertical=smear('vec2(0.,1.)')
 const finish=pass(`
 void main(){
  vec4 base=texture2D(colorTex,v);
  vec2 vel=(texture2D(velTex,v).xy-shift)*shutter;
  vec3 c=base.rgb;
  if(base.a>0.&&length(vel/px)>1.){
   vel/=max(1.,length(vel)/.022);
   float sum=1.;
   for(int i=1;i<=5;i++){
    vec4 p=texture2D(colorTex,v-vel*float(i)/5.);
    float k=1.-smoothstep(.075,.3,abs(p.a-base.a));
    c+=p.rgb*k;sum+=k;
   }
   c/=sum;
  }
  vec3 neighbors=texture2D(colorTex,v+vec2(px.x,0)).rgb+texture2D(colorTex,v-vec2(px.x,0)).rgb+texture2D(colorTex,v+vec2(0,px.y)).rgb+texture2D(colorTex,v-vec2(0,px.y)).rgb;
  c=max(c*.78,c+.19*(base.rgb-neighbors*.25));
  c+=texture2D(glowTex,v).rgb*.125;
  vec2 q=(v-.5)*1.6;
  c*=1.-${config?".17":".32"}*dot(q,q);
  float luminance=dot(c,vec3(.21,.72,.07));
  c=mix(c*vec3(.78,.89,1.07),c,smoothstep(.01,.29,luminance));
  c=mix(vec3(luminance),c,1.07);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`)
 const jitter=[[0,-.1667],[-.25,.1667],[.25,-.389],[-.375,-.056],[.125,.278],[-.125,-.278],[.375,.056],[-.4375,.389]]
 let record
 return function draw(changed=true){
  if(config){
   if(!advanced){if(changed)renderer.render(scene,camera);return}
   if(!ready){record=installMotion(config.dynamic);ready=true}
   if(draw.lastCut!==config.cut()){draw.lastCut=config.cut();frameID=0;changed=true}
   still=changed?0:still+1
   if(still>8)return
  }else{
  if(!ready){
   if(!art.image||!relief.image||!oak.image||!rock.image||!sky.image||!valley.image||!foliage.image)return
   objects=batches()
   if(advanced){localProbe();objects.forEach(motionOutput)}
   ready=true
  }
  if(draw.lastCut!==cameraCut){frameID=0;draw.lastCut=cameraCut}
  const state=[cameraCut,storm,angle.toFixed(5),clap.toFixed(5),...timers,yaw,pitch,zoom,innerWidth,innerHeight].join(',')
  still=state===old?still+1:0;old=state
  if(still>9)return
  if(!advanced){renderer.render(scene,camera);return}
  }
  renderer.getDrawingBufferSize(size)
  if(config){
   if(still>=2){draw.slow=0;draw.reduced=false}
   else if(changed&&performance.now()-last>34&&last)draw.slow=(draw.slow||0)+1
   else if(changed)draw.slow=0
   if(draw.slow>=4)draw.reduced=true
   if(draw.reduced)size.multiplyScalar(.72).floor()
  }
  const w=size.x,h=size.y
  if(width!==w||height!==h){
   width=w;height=h;frameID=0
   for(const rt of [buffer,hist,resolved])rt.setSize(w,h)
   scatter.setSize(Math.ceil(w/3),Math.ceil(h/3))
   for(const rt of [glow,blur])rt.setSize(Math.ceil(w/4),Math.ceil(h/4))
   uni.px.value=new T.Vector2(1/w,1/h)
   uni.skyUV.value=new T.Vector4(sky.repeat.x,sky.repeat.y,sky.offset.x,sky.offset.y)
  }
  const now=performance.now(),dt=(now-last)/1000;last=now
  const j=jitter[frameID%8],x=j[0]/w,y=j[1]/h
  const proj=camera.projectionMatrix.elements,ox=proj[8],oy=proj[9]
  proj[8]=ox-2*x;proj[9]=oy-2*y
  camera.updateMatrixWorld()
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  function remember(){if(record)return record(vp);for(const o of objects)o.userData.prev.value.multiplyMatrices(vp,o.matrixWorld)}
  if(!frameID){scene.updateMatrixWorld(true);remember()}
  renderer.setClearColor(0,0)
  renderer.shadowMap.autoUpdate=false
  if(!config)renderer.shadowMap.needsUpdate=!still
  const background=scene.background
  if(config)scene.background=null
  renderer.setRenderTarget(buffer);renderer.render(scene,camera)
  remember()
  proj[8]=ox;proj[9]=oy;scene.background=background
  uni.colorTex.value=buffer.texture[0];uni.velTex.value=buffer.texture[1]
  if(config){
   uni.outdoors.value=background?.isTexture?1:0
   uni.skyTex.value=background?.isTexture?background:sky
   uni.historyTex.value=hist.texture
   uni.flash.value=still?1:0
   uni.focus.value=size.set(config.radius(),0)
   uni.phase.value=frameID%8*1.21
   uni.weight.value=frameID?Math.min(frameID/(frameID+1),still?.86:.68):0
  }else{
  uni.terrainTex.value=relief
  uni.skyTex.value=exterior.visible?valley:sky;uni.historyTex.value=hist.texture
  uni.phase.value=(frameID%32)*1.21;uni.weight.value=frameID?Math.min(frameID/(frameID+1),still?.86:.72):0
  const distance=camera.position.distanceTo(new V(0,-1,0))
  uni.focus.value=new T.Vector2(distance,1/(distance-2.4))
  uni.flash.value=storm;uni.outdoors.value=exterior.visible?1:0
  uni.shaftTex.value=sun.shadow.map.texture;uni.lightMatrix.value=sun.shadow.matrix
  uni.eye.value=camera.position
  uni.worldRay.value=new T.Matrix4().multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
  shafts(scatter);uni.glowTex.value=scatter.texture
  }
  uni.shutter.value=frameID?Math.min(.5,.008/Math.max(.001,dt)):0
  uni.shift.value=new T.Vector2(x-lastJitter.x,y-lastJitter.y);lastJitter.set(x,y)
  resolve(resolved)
  uni.colorTex.value=resolved.texture;bright(glow)
  uni.glowTex.value=glow.texture;horizontal(blur)
  uni.glowTex.value=blur.texture;vertical(glow)
  uni.glowTex.value=glow.texture;finish(null)
  const swap=hist;hist=resolved;resolved=swap;frameID++
 }
}
