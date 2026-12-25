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
// -1 is sheltered, 0 is direct sunlight.
const outdoorWeather={value:-1},skyWeather={value:0},timeOfDay={value:0}
let lightningStart=-10000
function weatherSurface(shader){
 if(!shader.fragmentShader.includes('#include <normal_fragment_begin>'))return
 shader.uniforms.outdoorMode=outdoorWeather
 shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`
 if(outdoorMode==1.||outdoorMode==3.){
   float wet=smoothstep(.35,.91,inverseTransformDirection(normal,viewMatrix).y);
   #ifdef POROUS_PAVING
    roughnessFactor=max(.74,roughnessFactor*.91);
   #else
    roughnessFactor=mix(roughnessFactor,.24,wet*.72);
   #endif
 }
 #include <lights_physical_fragment>`)
 shader.fragmentShader='uniform float outdoorMode;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 if(outdoorMode>.5){
   float exposed=smoothstep(.33,.86,inverseTransformDirection(normal,viewMatrix).y);
   float lightLevel=dot(outgoingLight,vec3(.21,.72,.07));
   if(outdoorMode==2.){
     vec3 snowLight=vec3(.78,.89,1.)*(.25+.8*sqrt(max(0.,lightLevel)));
     outgoingLight=mix(outgoingLight,snowLight,.94*exposed);
   }else{
     outgoingLight*=1.-.3*exposed;
     #ifndef POROUS_PAVING
      outgoingLight+=vec3(.09,.13,.16)*exposed*pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
     #endif
   }
 }
 #include <opaque_fragment>`)
}
function motionOutput(batch){
 batch.material.onBeforeCompile=shader=>{
  weatherSurface(shader)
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
   weatherSurface(shader)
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
// Shared tileable microrelief for untextured trim and secondary stonework.
// Author-supplied surface maps always take precedence.
function completeMaterials(){
 const n=128,heights=new Float32Array(n*n)
 let seed=513
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let k=8;k<=n;k*=2){
  const grid=Float32Array.from({length:k*k},random)
  const sample=(x,y)=>grid[(x%k)+(y%k)*k]
  for(let i=0;i<n*n;i++){
   const u=(i%n)*k/n,v=Math.floor(i/n)*k/n,x=Math.floor(u),y=Math.floor(v)
   const row=j=>sample(x,j)*(1-u+x)+sample(x+1,j)*(u-x)
   heights[i]+=(row(y)*(1-v+y)+row(y+1)*(v-y)-.5)*Math.sqrt(32/k)
  }
 }
 const normals=new Uint8ClampedArray(n*n*4),rough=new Uint8ClampedArray(n*n*4)
 const at=(x,y)=>heights[(x+n)%n+(y+n)%n*n]
 for(let i=0;i<n*n;i++){
  const x=i%n,y=Math.floor(i/n)
  const v=new V(at(x-1,y)-at(x+1,y),at(x,y-1)-at(x,y+1),1).normalize()
  normals.set([128+127*v.x,128+127*v.y,128+127*v.z,255],4*i)
  rough.set([255,226+26*heights[i],255,255],4*i)
 }
 function tile(bytes){
  const t=new T.DataTexture(new Uint8Array(bytes.buffer),n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3)
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
  return t
 }
 const normalMap=tile(normals),roughnessMap=tile(rough)
 const seen=new Set()
 scene.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.uv)return
  for(const m of [].concat(o.material)){
   if(!m?.isMeshStandardMaterial||m.transparent||seen.has(m))continue
   seen.add(m)
   if(!m.normalMap&&!m.bumpMap){
    m.normalMap=normalMap;m.normalScale.setScalar(m.defines?.POROUS_PAVING?.012:m.metalness>.35?.085:.23)
   }
   if(!m.roughnessMap)m.roughnessMap=roughnessMap
   m.needsUpdate=true
  }
 })
}
function buildPipeline(config=null){
 let detailed=false
 const advanced=renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float')
 const size=new T.Vector2(),vp=new T.Matrix4()
 let ready=false,objects=[],width=0,height=0,frameID=0,still=0,last=0,old='',lastJitter=new T.Vector2()
 const opts={type:T.HalfFloatType,depthBuffer:false}
 const buffer=advanced?new T.WebGLMultipleRenderTargets(1,1,2,{type:T.HalfFloatType}):null
 if(buffer){buffer.texture[1].minFilter=buffer.texture[1].magFilter=T.NearestFilter}
 let hist=new T.WebGLRenderTarget(1,1,opts),resolved=hist.clone(),glow=hist.clone(),blur=hist.clone()
 const uni={skyMode:skyWeather,daytime:timeOfDay,lightning:{value:0},outdoorMode:outdoorWeather,weatherTime:{value:0},downRay:{value:new T.Vector3()}}
 for(const key of ['terrainTex','outdoors','colorTex','velTex','historyTex','glowTex','shaftTex','worldRay','lightMatrix','eye','flash','skyTex','px','shift','skyUV','weight','shutter','phase','focus'])uni[key]={value:null}
 const fullscreen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=mesh(fullscreen,new T.PlaneGeometry(2,2),null);quad.frustumCulled=false
 function pass(code){
  const m=new T.ShaderMaterial({uniforms:uni,depthWrite:false,depthTest:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;
   uniform mat4 worldRay,lightMatrix; uniform vec3 eye; uniform float outdoors,flash; uniform sampler2D terrainTex,shaftTex; uniform sampler2D colorTex,velTex,historyTex,glowTex,skyTex;
   uniform vec2 px,shift,focus;uniform vec4 skyUV;
   uniform float weight,shutter,phase,skyMode,daytime,lightning;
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
 const cloudSky=`
 uniform float outdoorMode;
 float cloudHash(vec2 q){
  vec3 p=fract(q.xyx*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float billow(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(cloudHash(i),cloudHash(i+vec2(1,0)),f.x),
             mix(cloudHash(i+vec2(0,1)),cloudHash(i+1.),f.x),f.y);
 }
 vec3 cloudCover(vec3 air,vec3 ray){
  if(skyMode==0.){
   if(daytime>0.){
    vec3 horizon=daytime==1.?vec3(1.38,.68,.39):vec3(1.1,.33,.15);
    vec3 high=daytime==1.?vec3(.11,.23,.49):vec3(.054,.065,.185);
    return mix(horizon,high,smoothstep(-.04,.43,ray.y))+.09*air;
   }

   // Sky direction stays fixed in world space while the camera turns.
   vec2 q=ray.xz*2.7/max(.18,.22+ray.y);
   float mass=.54*billow(q)+.26*billow(q*2.1)+.14*billow(q*4.4)+.06*billow(q*9.);
   float sunward=pow(max(0.,dot(ray,normalize(vec3(-.72,.59,.56)))),8.);
   vec3 zenith=mix(vec3(.54,.74,1.),vec3(.034,.185,.50),smoothstep(-.075,.46,ray.y));
   vec3 fair=mix(zenith,vec3(1.05,1.,.92),smoothstep(.48,.75,mass)*.72);
   return mix(air,fair,.91)+sunward*vec3(.35,.25,.13);
  }
  vec2 p=ray.xz*2.7/max(.18,.28+ray.y)+vec2(13.5,7.2)*skyMode;
  float n=0.,a=.54;
  for(int j=0;j<6;j++){
   n+=a*billow(p);
   p=mat2(1.63,1.22,-1.22,1.63)*p+5.1;
   a*=.5;
  }
  float d=smoothstep(.22,.79,n+.08*ray.y);
  vec3 layer=skyMode==2.?mix(vec3(1.06,1.13,1.19),vec3(.28,.34,.41),d):
                             mix(vec3(.58,.65,.72),vec3(.049,.064,.088),d);
  layer=mix(layer,vec3(.61,.68,.73),.52*exp(-5.*max(0.,ray.y)));
  if(daytime>.5)layer*=mix(vec3(1.,.65,.53),vec3(.54,.56,.72),smoothstep(.0,.37,ray.y));
  return layer*(skyMode==3.?.42:1.);
 }`
 const resolve=pass(cloudSky+(config?`
 void main(){
  vec4 motion=texture2D(velTex,v);
  float z=motion.z;
  vec4 raw=texture2D(colorTex,v);
  vec3 c=raw.rgb;
  if(raw.a<.5||(${lagarde?"true":"false"}&&z==0.)){
   vec4 farPoint=worldRay*vec4(v*2.-1.,1.,1.);
   vec3 air=outdoors>.5?texture2D(skyTex,v).rgb:raw.rgb;
   c=outdoorMode>=0.?cloudCover(air,normalize(farPoint.xyz/farPoint.w-eye)):vec3(.012,.009,.007);
   if(outdoorMode<0.&&(outdoors>.5||${lagarde?"true":"false"}))c=cloudCover(air,normalize(farPoint.xyz/farPoint.w-eye));
  }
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
   c*=exp(-occ*.31*(1.-smoothstep(130.,270.,z)));lo*=.35;
   float haze=outdoors*.16*smoothstep(80.,290.,z);
   c=mix(c,vec3(.39,.55,.72),haze);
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
  air=mix(air*.94,air*.87+vec3(.034,.042,.049),outdoors);
  air=mix(air,vec3(.69,.80,.91),.54*exp(-2.6*max(angle,0.)));
  air=cloudCover(air,ray);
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
   float shade=exp(-occ*.225);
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
  vec3 light=(skyMode>.5?flash:daytime>.5?.38:1.)*(1.-outdoors)*texture2D(glowTex,v).r*mix(vec3(.077,.048,.024),vec3(.18,.28,.52),flash);
  c+=light;lo+=light*.75;hi+=light*1.25;
  vec2 old=v-m.xy+shift;
  vec4 hist=texture2D(historyTex,old);
  float blend=weight*(1.-flash);
  if(any(lessThan(old,vec2(0)))||any(greaterThan(old,vec2(1)))||abs(hist.a-m.w)>max(.044,m.w*.006))blend=0.;
  vec3 prev=clamp(hist.rgb,lo-.012,hi+.012);
  gl_FragColor=vec4(mix(c,prev,blend),z);
 }`))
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
 uniform float outdoorMode, weatherTime;
 uniform vec3 downRay;
 // Small scattered impacts only on surfaces facing the sky.
 float splash(float z){
  vec3 p=vec3((v*2.-1.)*downRay.xy,-1.)*z;
  vec3 n=normalize(cross(dFdx(p),dFdy(p))+vec3(1e-8));
  float slope=dot(n,vec3(0.,cos(downRay.z),sin(downRay.z)));
  if(z<.1||z>94.||slope<.62)return 0.;
  vec2 grid=v/(px*vec2(49.,26.));
  vec2 tile=floor(grid);
  float seed=fract(52.982*fract(dot(tile,vec2(.06711,.00584))));
  float time=weatherTime*(1.+seed)+seed*13.;
  vec2 center=.28+.44*fract(vec2(seed*79.,seed*241.)+floor(time)*vec2(.38,.57));
  float age=fract(time)*2.8;
  vec2 uv=fract(grid)-center;
  float ring=abs(length(uv*vec2(1.,1.62))-.21*age);
  float spray=length((uv-vec2(0.,age*.23))*vec2(2.,.84));
  return (1.-smoothstep(34.,94.,z))*(1.-smoothstep(.0,1.,age))*(1.-smoothstep(.0,.06,min(ring,spray)));
 }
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
  // Near-field contact occlusion with opposing taps to reject planar slopes.
  if(base.a>.01){
   float radius=max(.018,base.a*.013),cavity=0.;
   for(int j=0;j<2;j++){
    vec2 d=(j==0?vec2(px.x,0.):vec2(0.,px.y))*2.;
    float l=texture2D(colorTex,v-d).a,r=texture2D(colorTex,v+d).a;
    float dz=max(base.a-l,base.a-r)/radius;
    cavity+=smoothstep(.06,.68,(2.*base.a-l-r)/radius)*(1.-smoothstep(.9,3.,dz));
   }
   c*=exp(-.235*cavity);
  }
  c+=texture2D(glowTex,v).rgb*.14;
  vec2 q=(v-.5)*1.6;
  c*=1.-${config?".17":".32"}*dot(q,q);
  float luminance=dot(c,vec3(.21,.72,.07));
  c=mix(c*vec3(.78,.89,1.07),c,smoothstep(.01,.29,luminance));
  // Exposure-preserving contrast around middle grey, with a soft highlight rolloff.
  float k=smoothstep(.018,.56,luminance);
  c=mix(vec3(luminance),c,1.08);
  c=max(c,vec3(0.))*mix(vec3(.67,.70,.78),vec3(1.09,1.04,.98),k);
  c*=1.-.19*smoothstep(.9,3.8,luminance);
  c+=vec3(.002,.0025,.004);
  if(outdoorMode>.5){
   float snow=outdoorMode==2.?1.:0.;
   float distanceFog=base.a<=0.?1.:smoothstep(90.,400.,base.a);
   vec3 haze=mix(vec3(.21,.265,.32),vec3(.6,.69,.8),snow);
   c=mix(c,vec3(luminance),.51)*vec3(.78,.91,1.)*mix(.64,.98,snow);
   c=mix(c,haze,.028+(base.a<=0.?.17:.32)*distanceFog);
   if(outdoorMode==1.||outdoorMode==3.)c+=vec3(.118,.144,.172)*splash(base.a);
  }else if(outdoorMode==0.){
   // Cooler skylight in shade, warm highlights in direct sun.
   c*=mix(vec3(.92,.99,1.08),vec3(1.09,1.035,.95),smoothstep(.07,.67,luminance));
  }
  if(outdoorMode<0.&&skyMode>.5){
   // Weather beyond the tower openings, never in front of the bell.
   c=mix(c,vec3(luminance),.23)*vec3(.81,.9,1.)*(skyMode==2.?1.:.82);
   if(base.a<=0.&&${config?'false':'true'}){
    bool flakes=skyMode==2.;
    vec2 p=v/(px*(flakes?vec2(48.):vec2(27.,49.)));
    p.x-=p.y*.19;
    float seed=fract(sin(floor(p.x)*43.72)*117.3);
    p.y+=weatherTime*(flakes?2.:15.)*(.55+seed);
    vec2 uv=fract(p)-.5;
    uv.x+=.37*sin(floor(p.y)*7.+seed*129.+(flakes?weatherTime:0.));
    float a=length(uv*(flakes?vec2(13.):vec2(22.,5.)));
    c+=vec3((flakes?.4:.115)*(1.-smoothstep(.05,1.,a)));
   }
  }
  if(daytime>.5){
   vec3 tint=daytime==1.?vec3(1.2,.89,.75):vec3(.89,.59,.56);
   vec3 cool=daytime==1.?vec3(.61,.69,.88):vec3(.41,.5,.75);
   vec3 grade=mix(cool,tint,smoothstep(.045,.65,luminance));
   c*=mix(vec3(1.),grade,outdoorMode<0.?.48:.93);
  }
  if(skyMode==3.){
   c=c*.83+vec3(.008,.011,.016);
   c+=lightning*vec3(.61,.72,1.)*(.06+c+(base.a<=0.?.37:0.));
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`)
 const jitter=[[0,-.1667],[-.25,.1667],[.25,-.389],[-.375,-.056],[.125,.278],[-.125,-.278],[.375,.056],[-.4375,.389]]
 let record
 function idleRain(){
  // Reuse the resolved frame and depth while the geometry is stationary.
  const now=performance.now()
  const wet=outdoorWeather.value===1||skyWeather.value===3
  const windows=!config&&outdoorWeather.value<0&&skyWeather.value!==0
  if(!(wet||windows)||matchMedia('(prefers-reduced-motion: reduce)').matches||now-last<48)return
  last=now
  uni.weatherTime.value=now*.001
  finish(null)
 }
 return function draw(changed=true){
  const age=(performance.now()-lightningStart)*.001
  uni.lightning.value=age<1.6?Math.min(age*18,1)*Math.exp(-age*4.8):0
  const mode=100*timeOfDay.value+10*skyWeather.value+outdoorWeather.value
  if(draw.weather!==mode){
   draw.weather=mode
   frameID=0;still=0;old='';changed=true
  }
  if(!detailed&&(config||oak.image&&rock.image)){completeMaterials();detailed=true}
  if(config){
   if(!advanced){if(changed)renderer.render(scene,camera);return}
   if(!ready){record=installMotion(config.dynamic);ready=true}
   if(draw.lastCut!==config.cut()){draw.lastCut=config.cut();frameID=0;changed=true}
   still=changed?0:still+1
   if(still>8)return idleRain()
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
  if(still>9)return advanced&&idleRain()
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
  const direct=sun.intensity
  const cloudy=skyWeather.value>0
  sun.intensity*=cloudy?(skyWeather.value===2?.31:skyWeather.value===3?.065:.15):
   timeOfDay.value===2?.32:timeOfDay.value===1?.71:outdoorWeather.value===0?1.26:1
  renderer.setRenderTarget(buffer);renderer.render(scene,camera)
  sun.intensity=direct
  uni.weatherTime.value=now*.001
  uni.downRay.value.set(1/proj[0],1/proj[5],Math.asin(camera.matrixWorld.elements[9]))
  remember()
  proj[8]=ox;proj[9]=oy;scene.background=background
  uni.colorTex.value=buffer.texture[0];uni.velTex.value=buffer.texture[1]
  uni.eye.value=camera.position
  uni.worldRay.value=new T.Matrix4().multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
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
