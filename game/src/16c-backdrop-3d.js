
/* 3D backdrop (Level 1): city skyline, reactor, data-centre racks and GPU stations, drawn with three.js.
   Purely visual: everything sits where the 2D version drew it, so hit areas are unchanged. The camera's
   off-axis projection keeps the front plane (z=0) pinned to the 2D layout while the skyline behind
   drifts with a little parallax. Falls back to the 2D drawing if three.js or WebGL is unavailable.
   three.js is the same cdnjs file the site's hero warhead uses.

   Built for phones:
   - The WebGL canvas is its own layer UNDER the (now transparent) 2D game canvas. One render per frame,
     no copying pixels between canvases. The sky is a CSS background image on that layer, so the browser
     composites it for free instead of repainting it every frame.
   - The city is merged into a few big meshes (one draw call per material, not six per building). The
     front row stays one mesh too; a hit building is re-posed by rewriting just its vertices, and a
     vertex colour darkens it (the shader is patched so the colour also dims the window glow).
   - Racks, GPU stations, warning lights and debris are GPU-instanced: one draw call per part, any count.
   - Every shader is compiled while the scene is built, and the light count never changes, so the reactor
     coming online or the nuke going off never stalls a frame compiling a new shader.
   - Adaptive quality: the frame time is watched while playing; if the phone can't hold ~45fps for two
     seconds, resolution and detail step down (four tiers). Phones start one tier down, low-memory or
     low-core phones two. No antialiasing on high-density phone screens (the pixels are already tiny). */
const BD3_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const BD3_TIERS=[
  {pr:1.5,dpr2d:2,edges:true,rows:3,debris:10},
  {pr:1.25,dpr2d:1.75,edges:true,rows:3,debris:8},
  {pr:1,dpr2d:1.5,edges:false,rows:2,debris:6},
  {pr:0.8,dpr2d:1.25,edges:false,rows:1,debris:4}
];
var bd3Q=null; // quality state; a var so resize() can safely read it before this part has run
const bd3={state:'idle',scene:null,cam:null,W:0,H:0,d:0,t:0,flick:[],beacons:[],front:[],debris:[],reactor:null,nextFlick:0,
  layer:false,skyKey:'',skyUrl:'',shakeX:0,shakeY:0,actorsOn:false,rows:[],v2:null,frontMesh:null,edges:null,rackXs:[],
  reduce:!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)};
bd3QInit();

function bd3QInit(){
  const mm=function(q){try{return window.matchMedia(q).matches;}catch(e){return false;}};
  const coarse=mm('(pointer: coarse)');
  const mem=navigator.deviceMemory||4,cores=navigator.hardwareConcurrency||4;
  let tier=coarse?1:0;
  if(coarse&&(mem<=3||cores<=4))tier=2;
  bd3Q={tier:tier,start:tier,ema:16.7,jit:0,slow:0,fast:0,last:0,warm:0,lastFrame:-1e9,coarse:coarse};
}
function bd3Tier(){return BD3_TIERS[bd3Q.tier];}
/* 2D canvas resolution: the 3D layer's tier when it is running, otherwise the original (up to 2x). */
function bd3Dpr2d(){const dpr=window.devicePixelRatio||1;return Math.min(dpr,bd3Q&&bd3&&bd3.layer?BD3_TIERS[bd3Q.tier].dpr2d:2);}
function bd3Set2dRes(){
  const dpr=bd3Dpr2d(),w=Math.max(320,Math.floor(W*dpr)),h=Math.max(380,Math.floor(H*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.setTransform(dpr,0,0,dpr,0,0);
}

/* Called once per drawn frame while running. Steps quality down if frames stay slow, back up if they
   stay quick. A steady 30fps is treated as a refresh cap (iPhone Low Power Mode, battery savers), not as
   a slow phone: real overload shows up as uneven frame times. */
function bd3QMeasure(ts){
  const q=bd3Q,dt=ts-q.last;q.last=ts;
  if(!bd3.layer||S.paused||S.over||dt<=0||dt>250){q.warm=ts;q.slow=0;q.fast=0;return;}
  if(ts-q.warm<2500)return; // ignore the first moments after start, pauses and resizes
  q.ema+=(dt-q.ema)*0.08;
  q.jit+=(Math.abs(dt-q.ema)-q.jit)*0.08;
  const capped=q.ema>29&&q.ema<36&&q.jit<2.5;
  if(q.ema>21&&!capped)q.slow+=dt;else q.slow=Math.max(0,q.slow-dt);
  if(q.ema<17.5)q.fast+=dt;else q.fast=0;
  if(q.slow>2000&&q.tier<BD3_TIERS.length-1){q.tier++;q.slow=0;q.fast=0;q.ema=16.7;q.warm=ts;bd3ApplyTier();}
  else if(q.fast>10000&&q.tier>q.start){q.tier--;q.fast=0;q.warm=ts;bd3ApplyTier();}
}
function bd3ApplyTier(){
  const t=bd3Tier();
  if(bd3.edges)bd3.edges.visible=t.edges;
  for(let i=0;i<bd3.rows.length;i++)bd3.rows[i].visible=i<t.rows;
  bd3Set2dRes();
  bd3.skyKey='';
}

function bd3Load(){
  if(bd3.state!=='idle')return;
  if(window.THREE){bd3.state='ready';return;}
  bd3.state='loading';
  const s=document.createElement('script');
  s.src=BD3_URL;s.async=true;
  s.onload=function(){bd3.state=window.THREE?'ready':'failed';if(!S.running){try{draw();}catch(e){}}};
  s.onerror=function(){bd3.state='failed';};
  document.head.appendChild(s);
}

function bd3Rand(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}

/* One renderer for the whole page: the game can be opened many times, and browsers cap WebGL contexts. */
function bd3Renderer(){
  const T=window.THREE;
  let r=window.__LLM2WMD_BD3R;
  if(r&&r.getContext().isContextLost())return null;
  if(!r){
    const aa=!(bd3Q.coarse&&(window.devicePixelRatio||1)>=2);
    try{r=new T.WebGLRenderer({antialias:aa,alpha:true,stencil:false,powerPreference:'high-performance'});}catch(e){return null;}
    r.setClearColor(0x000000,0);
    window.__LLM2WMD_BD3R=r;
  }
  return r;
}

/* Put the WebGL canvas in this game's frame, under the 2D canvas. */
function bd3Mount(r){
  const el=r.domElement,wrap=canvas.parentNode;
  if(!wrap)return;
  if(el.parentNode!==wrap){wrap.insertBefore(el,canvas);bd3.skyKey='';}
  if(!bd3.layer){
    el.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block;background:#02060a no-repeat 0 0/100% 100%;';
    canvas.style.position='relative';
    canvas.style.background='transparent'; // the game canvas's own CSS background would hide the layer
    bd3.layer=true;bd3.skyKey='';
    bd3Set2dRes();
  }
}
function bd3Fail(e){
  bd3.state='failed';
  if(bd3.layer){const r=window.__LLM2WMD_BD3R;if(r)r.domElement.style.display='none';canvas.style.background='';bd3.layer=false;bd3Set2dRes();}
  if(e&&window.console)console.warn('3D backdrop off:',e);
}
/* The sky (gradient, grid, scanlines) as a CSS background on the 3D layer: encoded once per size, off the main loop. */
function bd3Sky(r){
  const key=W+'x'+H+'@'+bd3Dpr2d();
  if(bd3.skyKey===key)return;
  bd3.skyKey=key;
  const c=fxBackground();
  if(!c.toBlob){r.domElement.style.backgroundImage='url('+c.toDataURL()+')';return;}
  c.toBlob(function(b){
    if(!b||bd3.skyKey!==key)return;
    const u=URL.createObjectURL(b);
    r.domElement.style.backgroundImage='url('+u+')';
    if(bd3.skyUrl)URL.revokeObjectURL(bd3.skyUrl);
    bd3.skyUrl=u;
  });
}

function bd3Canvas(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);return c;}

/* Window grid: dark wall, some lit windows (phosphor green, a few sodium orange). Used as map and glow map. */
function bd3WindowTex(T){
  const rnd=bd3Rand(11);
  const t=new T.CanvasTexture(bd3Canvas(256,256,function(g){
    g.fillStyle='#0b170e';g.fillRect(0,0,256,256);
    for(let row=0;row<8;row++)for(let col=0;col<8;col++){
      const x=col*32+9,y=row*32+7,v=rnd();
      g.fillStyle=v<0.42?(v<0.07?'#ffb85a':'#5fd070'):(v<0.5?'#1f3a24':'#060c08');
      g.fillRect(x,y,14,18);
      if(v<0.42){g.fillStyle='rgba(255,255,255,0.25)';g.fillRect(x,y,14,3);}
    }
  }));
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}

function bd3GridTex(T){
  const t=new T.CanvasTexture(bd3Canvas(128,128,function(g){
    g.fillStyle='#050d07';g.fillRect(0,0,128,128);
    g.fillStyle='rgba(80,190,95,0.55)';g.fillRect(0,0,128,2);g.fillRect(0,0,2,128);
    g.fillStyle='rgba(80,190,95,0.18)';g.fillRect(0,64,128,1);g.fillRect(64,0,1,128);
  }));
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}

function bd3CircuitTex(T){
  const rnd=bd3Rand(7);
  const t=new T.CanvasTexture(bd3Canvas(512,64,function(g){
    g.fillStyle='#120a04';g.fillRect(0,0,512,64);
    for(let i=0;i<70;i++){
      const x=rnd()*512,y=rnd()*64,len=12+rnd()*70,hot=rnd()>0.85;
      g.strokeStyle=hot?'rgba(255,90,80,.95)':'rgba(255,190,90,'+(0.4+rnd()*0.6)+')';
      g.lineWidth=rnd()>0.7?2:1;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+len,y);g.lineTo(x+len+6,y+(rnd()>0.5?6:-6));g.stroke();
    }
    for(let d=0;d<4;d++){g.fillStyle='#ffcf7a';g.fillRect(56+d*128,22,16,20);}
  }));
  t.wrapS=T.RepeatWrapping;
  return t;
}

function bd3RackTex(T){
  return new T.CanvasTexture(bd3Canvas(140,68,function(g){
    const gr=g.createLinearGradient(0,0,0,68);gr.addColorStop(0,'#3a2a14');gr.addColorStop(1,'#1c130a');
    g.fillStyle=gr;g.fillRect(0,0,140,68);
    g.strokeStyle='rgba(255,159,45,0.9)';g.lineWidth=2.4;g.strokeRect(1.5,1.5,137,65);
    for(let r=0;r<4;r++){g.fillStyle='#0a0d12';g.fillRect(10,10+r*14,104,8);g.fillStyle='rgba(255,159,45,0.35)';g.fillRect(10,10+r*14,104,1);}
  }));
}

/* Box whose UVs repeat the texture every `cell` world units, so windows stay one size on every building. */
function bd3Box(T,w,h,dp,cell){
  const g=new T.BoxGeometry(w,h,dp);
  const uv=g.attributes.uv,fw=[dp,dp,w,w,w,w],fh=[h,h,dp,dp,h,h];
  for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*fw[f]/cell,uv.getY(i)*fh[f]/cell);}
  uv.needsUpdate=true;
  return g;
}

/* Merge small static parts into one geometry: [[geometry, matrix], ...] -> one non-indexed geometry. */
function bd3Merge(T,list){
  const gs=list.map(function(p){const c=p[0].index?p[0].toNonIndexed():p[0].clone();c.applyMatrix4(p[1]);return c;});
  const out=new T.BufferGeometry();
  for(const name of['position','normal','uv']){
    if(!gs.every(function(g){return g.attributes[name];}))continue;
    const size=gs[0].attributes[name].itemSize;
    let n=0;for(const g of gs)n+=g.attributes[name].array.length;
    const arr=new Float32Array(n);let o=0;
    for(const g of gs){arr.set(g.attributes[name].array,o);o+=g.attributes[name].array.length;}
    out.setAttribute(name,new T.BufferAttribute(arr,size));
  }
  for(const g of gs)g.dispose();
  return out;
}
function bd3Mat4(T,x,y,z,rx,ry,rz,sx,sy,sz){
  const o=new T.Object3D();o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);o.scale.set(sx||1,sy||1,sz||1);o.updateMatrix();return o.matrix;
}

/* Lets a vertex/instance colour dim the emissive glow too (three only multiplies the lit colour). */
function bd3TintEmissive(m){
  m.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)\ntotalEmissiveRadiance*=vColor;\n#endif');};
  return m;
}

/* A row of buildings merged into one mesh: one group (draw call) per wall material plus one for roofs.
   list items: {x,y,z,w,h,dp,mi} (centre). Returns the mesh; with keep, each item gets its vertex block. */
function bd3City(T,list,mats,roof,keep){
  const nb=list.length,pos=new Float32Array(nb*72),nor=new Float32Array(nb*72),uv=new Float32Array(nb*48);
  const groups=mats.map(function(){return[];});groups.push([]);
  for(let i=0;i<nb;i++){
    const b=list[i],g=bd3Box(T,b.w,b.h,b.dp,64);
    const p=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index.array;
    for(let k=0;k<24;k++){pos[i*72+k*3]=p[k*3]+b.x;pos[i*72+k*3+1]=p[k*3+1]+b.y;pos[i*72+k*3+2]=p[k*3+2]+b.z;}
    nor.set(n,i*72);uv.set(g.attributes.uv.array,i*48);
    for(let f=0;f<6;f++){const dst=(f===2||f===3)?groups[mats.length]:groups[b.mi];for(let k=0;k<6;k++)dst.push(ix[f*6+k]+i*24);}
    if(keep){b.lp=p.slice();b.ln=n.slice();b.vi=i*24;}
    g.dispose();
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(nor,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  if(keep){const col=new Float32Array(nb*72);col.fill(1);geo.setAttribute('color',new T.BufferAttribute(col,3));}
  const idx=[];let start=0;
  groups.forEach(function(gr,mi){if(gr.length){geo.addGroup(start,gr.length,mi);for(const v of gr)idx.push(v);start+=gr.length;}});
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return new T.Mesh(geo,mats.concat([roof]));
}

function bd3Dispose(){
  if(!bd3.scene)return;
  const seen=new Set();
  bd3.scene.traverse(function(o){
    if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}
    if(o.isInstancedMesh)o.dispose();
    const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
    for(const m of ms){if(seen.has(m))continue;seen.add(m);if(m.map)m.map.dispose();if(m.emissiveMap&&m.emissiveMap!==m.map)m.emissiveMap.dispose();m.dispose();}
  });
  bd3.scene=null;
}

/* An instanced part: one draw call for every copy. */
function bd3Inst(T,scene,geo,mat,cap,colored){
  const im=new T.InstancedMesh(geo,mat,cap);
  im.frustumCulled=false;im.count=0;
  im.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if(colored){const c=new T.Color(1,1,1);for(let i=0;i<cap;i++)im.setColorAt(i,c);}
  scene.add(im);
  return im;
}

function bd3Build(r){
  const T=window.THREE;
  bd3Dispose();
  const scene=new T.Scene();
  scene.matrixAutoUpdate=false;
  const fov=40,d=(H/2)/Math.tan(fov*Math.PI/360);
  const cam=new T.PerspectiveCamera(fov,W/H,10,d+3000);
  bd3.scene=scene;bd3.cam=cam;bd3.d=d;bd3.W=W;bd3.H=H;
  bd3.flick=[];bd3.beacons=[];bd3.front=[];bd3.debris=[];bd3.rows=[];
  bd3.dummy=new T.Object3D();bd3.col=new T.Color();bd3.v2=new T.Vector2();
  scene.fog=new T.Fog(0x041009,d+60,d+1250);
  scene.add(new T.AmbientLight(0x5f8a68,0.85));
  const moon=new T.DirectionalLight(0xa8dcff,0.5);moon.position.set(-0.5,1,0.7);scene.add(moon);
  const X=function(x){return x-W/2;},Y=function(y){return H/2-y;},GY=-H/2;

  // Ground: a phosphor grid receding into the fog.
  const gt=bd3GridTex(T);gt.repeat.set(W*5/64,2600/64);
  const ground=new T.Mesh(new T.PlaneGeometry(W*5,2600),new T.MeshLambertMaterial({color:0x0b1a0e,emissive:0xffffff,emissiveMap:gt,emissiveIntensity:0.35}));
  ground.rotation.x=-Math.PI/2;ground.position.set(0,GY,-1250);scene.add(ground);

  // City. Each layer shares four window materials; flickering one dims scattered buildings at once.
  const win=bd3WindowTex(T);
  const roof=new T.MeshLambertMaterial({color:0x0e1d11});
  const layerMats=function(base,tint,vc){
    const out=[];
    for(let i=0;i<4;i++){
      const m=new T.MeshLambertMaterial({color:tint,map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:base*(0.75+i*0.12),vertexColors:!!vc});
      if(vc)bd3TintEmissive(m);
      out.push(m);bd3.flick.push({m:m,base:m.emissiveIntensity,cur:m.emissiveIntensity});
    }
    return out;
  };
  // Front row: the same block pattern the 2D city used, tiled across any width; plus the darker row just behind.
  const blocks=[[0,32,26],[32,18,22],[58,36,18],[80,22,22],[106,40,16],[126,23,22],[154,30,28],[188,18,20],[212,30,22],[238,36,20],[264,24,26],[296,32,18],[318,16,20],[342,28,22],[366,23,26],[396,34,18],[418,22,20],[442,30,28],[474,24,24],[504,34,22],[532,18,24],[560,26,20]];
  const frontMats=layerMats(0.8,0x9ab8a0,true),backMats=layerMats(0.5,0x7f9c86,false);
  const rf=bd3Rand(5),front=[],back=[];
  for(let off=-1168;off<W+1168;off+=1168){
    for(const[x0,h0,w0]of blocks){
      const x=x0*2+off,w=w0*2,h=h0*2;
      if(x+w<-200||x>W+200)continue;
      const bh=h*1.35,bdp=30+rf()*30;
      back.push({x:X(x+14+w/2),y:GY+bh/2,z:-46-bdp/2,w:w,h:bh,dp:bdp,mi:Math.floor(rf()*4)});
      const dp=26+rf()*24;
      front.push({x:X(x+w/2),y:GY+h/2,z:-dp/2,w:w,h:h,dp:dp,mi:Math.floor(rf()*4),cx:x+w/2,wx:X(x+w/2),y0:GY+h/2,dmg:0,tm:0,dir:1,sink:0,rz:0});
    }
  }
  scene.add(bd3City(T,back,backMats,roof,false));
  const fm=bd3City(T,front,frontMats,roof,true);scene.add(fm);
  bd3.frontMesh=fm;bd3.front=front;
  // Phosphor outlines on the front row: one line mesh, re-posed with the buildings.
  const eLocal=[];
  for(const b of front){const g=new T.EdgesGeometry(new T.BoxGeometry(b.w,b.h,b.dp));b.le=g.attributes.position.array.slice();b.ei=eLocal.length/3;for(const v of b.le)eLocal.push(v);g.dispose();}
  const eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(new Float32Array(eLocal.length),3));
  bd3.edges=new T.LineSegments(eg,new T.LineBasicMaterial({color:0x82eb8c,transparent:true,opacity:0.28}));
  bd3.edges.frustumCulled=false;scene.add(bd3.edges);
  for(const b of front)bd3Pose(b);
  fm.geometry.computeBoundingSphere();

  // Skyline rows further back, taller, fading into the fog: one merged mesh per row. Wide enough for the edges in perspective.
  const rowDefs=[{D:260,hMin:0.10,hMax:0.24,b:0.42,tint:0x5a7660},{D:620,hMin:0.14,hMax:0.36,b:0.30,tint:0x4a6450},{D:1100,hMin:0.20,hMax:0.55,b:0.22,tint:0x3c5442}];
  const rs=bd3Rand(23),tall=[];
  for(const row of rowDefs){
    const mats=layerMats(row.b,row.tint,false),list=[];
    const half=(W/2+120)*(d+row.D)/d;
    for(let x=-half;x<half;){
      const w=34+rs()*80,h=H*(row.hMin+Math.pow(rs(),1.8)*(row.hMax-row.hMin)),dp=40+rs()*80;
      list.push({x:x+w/2,y:GY+h/2,z:-row.D-dp/2,w:w,h:h,dp:dp,mi:Math.floor(rs()*4)});
      tall.push({x:x+w/2,z:-row.D-dp/2,h:h});
      x+=w+rs()*26;
    }
    const m=bd3City(T,list,mats,roof,false);scene.add(m);bd3.rows.push(m);
  }
  // Red aircraft-warning lights on the tallest towers (instanced).
  tall.sort(function(a,b){return b.h-a.h;});
  bd3.beaconIM=bd3Inst(T,scene,new T.BoxGeometry(5,5,5),new T.MeshBasicMaterial({color:0xff3b30,fog:false}),8,false);
  for(let i=0;i<Math.min(8,tall.length);i++)bd3.beacons.push({x:tall[i].x,y:GY+tall[i].h+4,z:tall[i].z,p:i*1.7,row:tall[i].z<-900?2:(tall[i].z<-500?1:0)});

  // Debris (instanced pool).
  bd3.debrisIM=bd3Inst(T,scene,new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0x2c3a2f,emissive:0x0c140e}),40,false);
  for(let i=0;i<40;i++)bd3.debris.push({x:0,y:0,z:0,vx:0,vy:0,vr:0,rx:0,rz:0,sx:1,sy:1,life:0});

  // Reactor: on a support tower, glass containment with a turning circuit band, a pulsing core, two rings.
  const core=getReactorPosition();
  const re=new T.Group();re.position.set(X(core.x),Y(core.y),-30);re.visible=false;scene.add(re);
  const bronze=new T.MeshLambertMaterial({color:0x4a3418,emissive:0x2a1606});
  const tower=new T.Mesh(new T.BoxGeometry(26,Y(core.y+8)-GY,26),new T.MeshLambertMaterial({color:0x1a140c}));
  tower.position.set(0,(GY-Y(core.y+8))/2-8,0);re.add(tower);
  const ped=new T.Mesh(bd3Merge(T,[[new T.BoxGeometry(74,12,52),bd3Mat4(T,0,-2,0)],[new T.CylinderGeometry(25,25,4,32),bd3Mat4(T,0,44,0)],[new T.CylinderGeometry(25,25,4,32),bd3Mat4(T,0,5,0)]]),bronze);re.add(ped);
  const bright=new T.MeshBasicMaterial({color:0xffb347});
  const trim=new T.Mesh(new T.BoxGeometry(76,2,54),bright);trim.position.set(0,4.5,0);re.add(trim);
  const glass=new T.Mesh(new T.CylinderGeometry(22,22,38,32,1,true),new T.MeshBasicMaterial({color:0xffb060,transparent:true,opacity:0.10,side:T.DoubleSide,depthWrite:false}));
  glass.position.set(0,24,0);re.add(glass);
  const ct=bd3CircuitTex(T);ct.repeat.set(2,1);
  const band=new T.Mesh(new T.CylinderGeometry(22.6,22.6,8,32,1,true),new T.MeshBasicMaterial({map:ct,transparent:true,opacity:0.9,side:T.DoubleSide}));
  band.position.set(0,12,0);re.add(band);
  const coreM=new T.Mesh(new T.IcosahedronGeometry(9,1),new T.MeshBasicMaterial({color:0xfff2d0}));coreM.position.set(0,18,0);re.add(coreM);
  const ringMat=new T.MeshBasicMaterial({color:0xffa640});
  const ring1=new T.Mesh(new T.TorusGeometry(16,1.1,6,40),ringMat);ring1.position.copy(coreM.position);re.add(ring1);
  const ring2=new T.Mesh(new T.TorusGeometry(13,0.9,6,40),ringMat);ring2.position.copy(coreM.position);re.add(ring2);
  // Lights live at the scene root and are never removed, so shaders never need recompiling mid-game.
  const glow=new T.PointLight(0xffa040,0,420);scene.add(glow);
  bd3.reactor={g:re,core:coreM,band:band,r1:ring1,r2:ring2,light:glow};

  // Data-centre racks (up to 6), instanced: body (front face textured), legs, status LEDs.
  const rackFront=bd3RackTex(T);
  const rackGeo=new T.BoxGeometry(70,34,44);rackGeo.clearGroups();rackGeo.addGroup(0,24,1);rackGeo.addGroup(24,6,0);rackGeo.addGroup(30,6,1);
  bd3.rackIM=bd3Inst(T,scene,rackGeo,[new T.MeshLambertMaterial({map:rackFront,emissive:0xffffff,emissiveMap:rackFront,emissiveIntensity:0.35}),new T.MeshLambertMaterial({color:0x2a1d0e,emissive:0x140a02})],6,false);
  bd3.legIM=bd3Inst(T,scene,bd3Merge(T,[[new T.BoxGeometry(4,68,4),bd3Mat4(T,8,-68,-22)],[new T.BoxGeometry(4,68,4),bd3Mat4(T,62,-68,-22)]]),new T.MeshLambertMaterial({color:0x17110a}),6,false);
  bd3.ledIM=bd3Inst(T,scene,new T.BoxGeometry(3,4,2),new T.MeshBasicMaterial({color:0xffffff}),24,true);

  // GPU stations (up to 18), instanced: card, cyan strip, heatsink, spinning fan.
  const cyan=new T.MeshBasicMaterial({color:0x5fd8ff});
  bd3.cardIM=bd3Inst(T,scene,new T.BoxGeometry(22,8,14),new T.MeshLambertMaterial({color:0x1a2c36,emissive:0x061820}),18,false);
  bd3.stripIM=bd3Inst(T,scene,new T.BoxGeometry(22.4,1.2,14.4),cyan,18,false);
  bd3.sinkIM=bd3Inst(T,scene,new T.BoxGeometry(12,4,10),new T.MeshLambertMaterial({color:0x7be3ff,emissive:0x1d6c8c}),18,false);
  const fanParts=[[new T.TorusGeometry(3,0.5,4,12),bd3Mat4(T)]];
  for(let k=0;k<3;k++)fanParts.push([new T.BoxGeometry(5.4,1.1,0.4),bd3Mat4(T,0,0,0,0,0,k*Math.PI/3)]);
  bd3.fanIM=bd3Inst(T,scene,bd3Merge(T,fanParts),cyan,18,false);

  bd3NukeBuild(T,scene);
  bd3aBuild();
  // Compile every shader now (hidden parts included), not in the middle of play.
  cam.updateProjectionMatrix();
  try{r.compile(scene,cam);if(bd3a.scene)r.compile(bd3a.scene,cam);}catch(e){}
  bd3ApplyTier();
}

/* Write one front-row building's vertices (and outline) at its current sink/tilt, and its colour. */
function bd3Pose(f){
  const geo=bd3.frontMesh.geometry,P=geo.attributes.position.array,N=geo.attributes.normal.array,C=geo.attributes.color.array;
  const c=Math.cos(f.rz),s=Math.sin(f.rz),cx=f.wx,cy=f.y0-f.sink,cz=f.z;
  for(let k=0;k<24;k++){
    const lx=f.lp[k*3],ly=f.lp[k*3+1],lz=f.lp[k*3+2],o=(f.vi+k)*3;
    P[o]=lx*c-ly*s+cx;P[o+1]=lx*s+ly*c+cy;P[o+2]=lz+cz;
    const nx=f.ln[k*3],ny=f.ln[k*3+1];N[o]=nx*c-ny*s;N[o+1]=nx*s+ny*c;
    const ruin=f.dmg?1:0;C[o]=ruin?0.55:1;C[o+1]=ruin?0.32:1;C[o+2]=ruin?0.22:1;
  }
  geo.attributes.position.needsUpdate=true;geo.attributes.normal.needsUpdate=true;geo.attributes.color.needsUpdate=true;
  const E=bd3.edges.geometry.attributes.position.array;
  for(let k=0;k<f.le.length/3;k++){
    const lx=f.le[k*3],ly=f.le[k*3+1],lz=f.le[k*3+2],o=(f.ei+k)*3;
    E[o]=lx*c-ly*s+cx;E[o+1]=lx*s+ly*c+cy;E[o+2]=lz+cz;
  }
  bd3.edges.geometry.attributes.position.needsUpdate=true;
}

function bd3Debris(f,count){
  let n=0;
  count=Math.min(count,bd3Tier().debris);
  for(const d of bd3.debris){
    if(d.life>0)continue;
    const sz=2+Math.random()*4;
    d.sx=sz;d.sy=sz*(0.6+Math.random());
    d.x=f.wx+(Math.random()-0.5)*f.w;d.y=-H/2+f.h*(0.6+Math.random()*0.4);d.z=4+Math.random()*10;
    d.vx=(Math.random()-0.5)*0.16+(f.nuked?f.dir*0.12:0);d.vy=0.06+Math.random()*0.14;d.vr=(Math.random()-0.5)*0.02;d.rx=0;d.rz=0;d.life=1;
    if(++n>=count)break;
  }
}

/* City impacts: the nearest front building sinks and tilts, goes dark and sheds debris,
   then is quietly rebuilt. Impacts are the explosions the game places at ground level. */
function bd3Ruins(dt){
  for(const e of S.explosions){
    if(e.bd3seen)continue;
    e.bd3seen=1;
    if(e.y<H-45)continue;
    let best=null,bd=1e9;
    for(const f of bd3.front){const dd=Math.abs(f.cx-e.x);if(dd<bd){bd=dd;best=f;}}
    if(!best||bd>80)continue;
    if(best.dmg===0)best.dir=Math.random()<0.5?-1:1;
    best.dmg=1;best.tm=0;
    bd3Debris(best,10);
  }
  for(const f of bd3.front){
    if(!f.dmg)continue;
    f.tm+=dt;
    // 0-450ms collapse, hold to 7s, rebuild over 2.5s. Nuked buildings stay down.
    let k=f.tm<450?f.tm/450:(f.tm<7000||f.nuked?1:Math.max(0,1-(f.tm-7000)/2500));
    k=k*k*(3-2*k);
    f.sink=f.h*(f.nuked?0.62:0.42)*k;f.rz=f.dir*(f.nuked?0.38:0.13)*k;
    if(!f.nuked&&f.tm>=9500){f.dmg=0;f.sink=0;f.rz=0;}
    if(dt>0||f.tm===0)bd3Pose(f);
  }
  const im=bd3.debrisIM,dm=bd3.dummy;let n=0;
  for(const d of bd3.debris){
    if(d.life<=0)continue;
    d.vy-=0.0006*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.rx+=d.vr*dt;d.rz+=d.vr*dt*0.7;
    if(d.y<-H/2){d.life=0;continue;}
    dm.position.set(d.x,d.y,d.z);dm.rotation.set(d.rx,0,d.rz);dm.scale.set(d.sx,d.sy,d.sx);dm.updateMatrix();
    im.setMatrixAt(n++,dm.matrix);
  }
  im.count=n;if(n)im.instanceMatrix.needsUpdate=true;
}

function bd3Place(im,i,x,y,z,rz){const dm=bd3.dummy;dm.position.set(x,y,z);dm.rotation.set(0,0,rz||0);dm.scale.set(1,1,1);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);}

/* Renders the 3D layer. Returns true if it drew (so the 2D versions are skipped). */
function bd3Draw(frameDt){
  if(bd3.state==='idle'||bd3.state==='loading'){bd3Load();if(bd3.state!=='ready')return false;}
  if(bd3.state!=='ready'||!W||!H)return false;
  const r=bd3Renderer();
  if(!r){bd3Fail();return false;}
  const dark=bd3CineBlackout();
  try{
    bd3Mount(r);
    if(!bd3.scene||bd3.W!==W||bd3.H!==H)bd3Build(r);
    const pr=Math.min(window.devicePixelRatio||1,bd3Tier().pr);
    if(r.getPixelRatio()!==pr)r.setPixelRatio(pr);
    r.getSize(bd3.v2);
    if(bd3.v2.x!==W||bd3.v2.y!==H)r.setSize(W,H,false);
    bd3Sky(r);
    bd3.t+=frameDt||0;
    const t=bd3.t,cam=bd3.cam;
    // Camera drift: off-axis, so the front plane stays put and only the skyline moves.
    const sx=bd3.reduce?0:Math.sin(t*0.00011)*Math.min(46,W*0.035);
    const cy=H*0.06+(bd3.reduce?0:Math.sin(t*0.00007)*8);
    bd3CineCamera(cam,sx,cy);
    // Window flicker, scaled by the cinematic boost (wave surge, nuke blackout).
    if(t>=bd3.nextFlick){
      const f=bd3.flick[Math.floor(Math.random()*bd3.flick.length)];
      if(f)f.cur=f.base*(0.55+Math.random()*0.65);
      bd3.nextFlick=t+(bd3.reduce?2400:500+Math.random()*900);
    }
    const boost=bd3CineWindowBoost();
    for(const f of bd3.flick)f.m.emissiveIntensity=f.cur*boost;
    let nb=0;const rows=bd3Tier().rows;
    for(const b of bd3.beacons)if(!dark&&b.row<rows&&Math.sin(t*0.0035+b.p)>0.55)bd3Place(bd3.beaconIM,nb++,b.x,b.y,b.z);
    bd3.beaconIM.count=nb;bd3.beaconIM.instanceMatrix.needsUpdate=true;
    bd3Ruins(frameDt||0);
    bd3CineUpdate();
    // Reactor.
    const rc=bd3.reactor;
    rc.g.visible=!!S.reactorBuilt;
    const rise=bd3CineReactor(frameDt);
    if(S.reactorBuilt){
      const core=getReactorPosition();
      rc.g.position.x=core.x-W/2;
      rc.g.position.y=H/2-core.y+rise.y;
      const pulse=0.75+(Math.sin(S.tick*0.008)+1)*0.12,sp=rise.spin;
      rc.core.scale.setScalar(0.9+pulse*0.2);
      rc.core.rotation.y=sp*0.0012;rc.core.rotation.x=sp*0.0007;
      rc.band.rotation.y=sp*0.0006;
      rc.r1.rotation.set(Math.PI/2.4,sp*0.0013,0);
      rc.r2.rotation.set(sp*0.0017,Math.PI/3,0);
      rc.light.position.set(rc.g.position.x,rc.g.position.y+18,-22);
      rc.light.intensity=(1.0+pulse*0.5)*rise.burst;
    }else rc.light.intensity=0;
    // Racks: same places as the 2D version.
    const xs=bd3.rackXs;xs.length=0;
    if(!dark){
      if(!S.reactorBuilt){for(let i=0;i<Math.min(S.dcs,6);i++)xs.push(W-78-i*84);}
      else{xs.push(W*0.14-35,W*0.30-35,W*0.62-35,W*0.78-35);}
    }
    const ry=H/2-(H-102),col=bd3.col;
    for(let i=0;i<xs.length;i++){
      const x=xs[i]-W/2;
      bd3Place(bd3.rackIM,i,x+35,ry-17,-22);
      bd3Place(bd3.legIM,i,x,ry,0);
      for(let k=0;k<4;k++){
        const on=Math.sin(S.tick*0.005+k*1.9+xs[i])>-0.35;
        bd3Place(bd3.ledIM,i*4+k,x+61.5,ry-(6+k*7+2),1);
        bd3.ledIM.setColorAt(i*4+k,col.setHex(on?(k%2?0x7dffb2:0xffb347):0x3a2a14));
      }
    }
    bd3.rackIM.count=bd3.legIM.count=xs.length;bd3.ledIM.count=xs.length*4;
    bd3.rackIM.instanceMatrix.needsUpdate=bd3.legIM.instanceMatrix.needsUpdate=bd3.ledIM.instanceMatrix.needsUpdate=true;
    if(bd3.ledIM.instanceColor)bd3.ledIM.instanceColor.needsUpdate=true;
    // GPU stations.
    const st=S.gpuStations||[],ng=dark?0:Math.min(18,st.length),gy=H/2-(H-51);
    for(let i=0;i<ng;i++){
      const x=st[i].x-W/2;
      bd3Place(bd3.cardIM,i,x,gy+4,-7);bd3Place(bd3.stripIM,i,x,gy+7.6,-7);bd3Place(bd3.sinkIM,i,x,gy+10,-7);bd3Place(bd3.fanIM,i,x,gy+4,0.4,-t*0.02);
    }
    for(const im of[bd3.cardIM,bd3.stripIM,bd3.sinkIM,bd3.fanIM]){im.count=ng;im.instanceMatrix.needsUpdate=true;}
    r.render(bd3.scene,cam);
    // Missiles, drones, parachutes, weapons and fireballs: a second pass in the same frame, always in front.
    bd3.actorsOn=false;
    if(!bd3CineHideActors()&&bd3aSync()){
      r.autoClear=false;r.clearDepth();r.render(bd3a.scene,cam);r.autoClear=true;
      bd3.actorsOn=true;
    }
  }catch(e){
    bd3Fail(e);
    return false;
  }
  // Glow sprites on top, as the 2D version had.
  if(!dark){
    for(const x of bd3.rackXs)fxGlow(x+35,H-70,52,'255,159,45',0.2);
    const st=S.gpuStations||[];
    for(let i=0;i<Math.min(18,st.length);i++)fxGlow(st[i].x,H-55,20,'51,204,255',0.28);
  }
  if(S.reactorBuilt){const core=getReactorPosition();const pulse=0.75+(Math.sin(S.tick*0.008)+1)*0.12;fxGlow(core.x,core.y-18,70,'255,170,70',0.35*pulse);}
  return true;
}
bd3Load();
