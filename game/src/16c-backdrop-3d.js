
/* 3D backdrop (Level 1): city skyline, reactor, data-centre racks and GPU stations, drawn with
   three.js into an offscreen WebGL canvas and copied onto the game canvas right after the sky.
   Purely visual: everything sits where the 2D version drew it, so hit areas are unchanged.
   The camera's off-axis projection keeps the front plane (z=0) pinned to the 2D layout while
   the skyline behind drifts with a little parallax. Falls back to the 2D drawing if three.js
   or WebGL is unavailable. three.js is the same cdnjs file the site's hero warhead uses. */
const BD3_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const bd3={state:'idle',scene:null,cam:null,W:0,H:0,d:0,t:0,flick:[],beacons:[],racks:[],gpus:[],reactor:null,nextFlick:0,
  reduce:!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)};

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
    try{r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch(e){return null;}
    r.setClearColor(0x000000,0);
    window.__LLM2WMD_BD3R=r;
  }
  return r;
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

function bd3Dispose(){
  if(!bd3.scene)return;
  bd3.scene.traverse(function(o){
    if(o.geometry)o.geometry.dispose();
    const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
    for(const m of ms){if(m.map)m.map.dispose();if(m.emissiveMap&&m.emissiveMap!==m.map)m.emissiveMap.dispose();m.dispose();}
  });
  bd3.scene=null;
}

function bd3Build(){
  const T=window.THREE;
  bd3Dispose();
  const scene=new T.Scene();
  const fov=40,d=(H/2)/Math.tan(fov*Math.PI/360);
  const cam=new T.PerspectiveCamera(fov,W/H,10,d+3000);
  bd3.scene=scene;bd3.cam=cam;bd3.d=d;bd3.W=W;bd3.H=H;
  bd3.flick=[];bd3.beacons=[];bd3.racks=[];bd3.gpus=[];bd3.front=[];bd3.debris=[];
  scene.fog=new T.Fog(0x041009,d+60,d+1250);
  scene.add(new T.AmbientLight(0x5f8a68,0.85));
  const moon=new T.DirectionalLight(0xa8dcff,0.5);moon.position.set(-0.5,1,0.7);scene.add(moon);
  const X=function(x){return x-W/2;},Y=function(y){return H/2-y;},GY=-H/2;

  // Ground: a phosphor grid receding into the fog.
  const gt=bd3GridTex(T);gt.repeat.set(W*5/64,2600/64);
  const ground=new T.Mesh(new T.PlaneGeometry(W*5,2600),new T.MeshLambertMaterial({color:0x0b1a0e,emissive:0xffffff,emissiveMap:gt,emissiveIntensity:0.35}));
  ground.rotation.x=-Math.PI/2;ground.position.set(0,GY,-1250);scene.add(ground);

  // City. Each layer shares a few window materials; flickering one dims scattered buildings at once.
  const win=bd3WindowTex(T);
  const roof=new T.MeshLambertMaterial({color:0x0e1d11});
  const edge=new T.LineBasicMaterial({color:0x82eb8c,transparent:true,opacity:0.28});
  const layerMats=function(base,tint){
    const out=[];
    for(let i=0;i<4;i++){
      const m=new T.MeshLambertMaterial({color:tint,map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:base*(0.75+i*0.12)});
      out.push(m);bd3.flick.push({m:m,base:m.emissiveIntensity});
    }
    return out;
  };
  const addBuilding=function(mats,rnd,cx,w,h,dp,z,edges){
    const wall=mats[Math.floor(rnd()*mats.length)];
    const geo=bd3Box(T,w,h,dp,64);
    const b=new T.Mesh(geo,[wall,wall,roof,roof,wall,wall]);
    b.position.set(cx,GY+h/2,z-dp/2);scene.add(b);
    if(edges){const e=new T.LineSegments(new T.EdgesGeometry(geo),edge);b.add(e);}
    return b;
  };
  // Front row: the same block pattern the 2D city used, tiled across any width.
  const blocks=[[0,32,26],[32,18,22],[58,36,18],[80,22,22],[106,40,16],[126,23,22],[154,30,28],[188,18,20],[212,30,22],[238,36,20],[264,24,26],[296,32,18],[318,16,20],[342,28,22],[366,23,26],[396,34,18],[418,22,20],[442,30,28],[474,24,24],[504,34,22],[532,18,24],[560,26,20]];
  const frontMats=layerMats(0.8,0x9ab8a0),backMats=layerMats(0.5,0x7f9c86);
  const rf=bd3Rand(5);
  for(let off=-1168;off<W+1168;off+=1168){
    for(const[x0,h0,w0]of blocks){
      const x=x0*2+off,w=w0*2,h=h0*2;
      if(x+w<-200||x>W+200)continue;
      addBuilding(backMats,rf,X(x+14+w/2),w,h*1.35,30+rf()*30,-46,false);
      const fb=addBuilding(frontMats,rf,X(x+w/2),w,h,26+rf()*24,0,true);
      bd3.front.push({b:fb,cx:x+w/2,w:w,h:h,y0:fb.position.y,mats:fb.material,dmg:0,tm:0,dir:1});
    }
  }
  // Skyline rows further back, taller, fading into the fog. Wide enough to cover the edges in perspective.
  const rows=[{D:260,hMin:0.10,hMax:0.24,b:0.42,tint:0x5a7660},{D:620,hMin:0.14,hMax:0.36,b:0.30,tint:0x4a6450},{D:1100,hMin:0.20,hMax:0.55,b:0.22,tint:0x3c5442}];
  const rs=bd3Rand(23),tall=[];
  for(const row of rows){
    const mats=layerMats(row.b,row.tint);
    const half=(W/2+120)*(d+row.D)/d;
    for(let x=-half;x<half;){
      const w=34+rs()*80,h=H*(row.hMin+Math.pow(rs(),1.8)*(row.hMax-row.hMin));
      const b=addBuilding(mats,rs,x+w/2,w,h,40+rs()*80,-row.D,false);
      tall.push({b:b,h:h,w:w});
      x+=w+rs()*26;
    }
  }
  // Red aircraft-warning lights on the tallest towers.
  tall.sort(function(a,b){return b.h-a.h;});
  const red=new T.MeshBasicMaterial({color:0xff3b30,fog:false});
  for(let i=0;i<Math.min(8,tall.length);i++){
    const tb=tall[i];
    const l=new T.Mesh(new T.BoxGeometry(5,5,5),red);
    l.position.set(0,tb.h/2+4,0);tb.b.add(l);
    bd3.beacons.push({m:l,p:i*1.7});
  }

  // Ruined look for buildings hit by an impact, and a pool of falling debris.
  bd3.ruinMats=[new T.MeshLambertMaterial({color:0x4a4034,map:win,emissive:0xff5a20,emissiveMap:win,emissiveIntensity:0.3}),roof];
  const debrisGeo=new T.BoxGeometry(1,1,1),debrisMat=new T.MeshLambertMaterial({color:0x2c3a2f,emissive:0x0c140e});
  for(let i=0;i<40;i++){const m=new T.Mesh(debrisGeo,debrisMat);m.visible=false;scene.add(m);bd3.debris.push({m:m,vx:0,vy:0,vr:0,life:0});}

  // Reactor: on a support tower, glass containment with a turning circuit band, a pulsing core, two rings.
  const core=getReactorPosition();
  const re=new T.Group();re.position.set(X(core.x),Y(core.y),-30);scene.add(re);
  const bronze=new T.MeshLambertMaterial({color:0x4a3418,emissive:0x2a1606});
  const tower=new T.Mesh(new T.BoxGeometry(26,Y(core.y+8)-GY,26),new T.MeshLambertMaterial({color:0x1a140c}));
  tower.position.set(0,(GY-Y(core.y+8))/2-8,0);re.add(tower);
  const ped=new T.Mesh(new T.BoxGeometry(74,12,52),bronze);ped.position.set(0,-2,0);re.add(ped);
  const trim=new T.Mesh(new T.BoxGeometry(76,2,54),new T.MeshBasicMaterial({color:0xffb347}));trim.position.set(0,4.5,0);re.add(trim);
  const glass=new T.Mesh(new T.CylinderGeometry(22,22,38,40,1,true),new T.MeshBasicMaterial({color:0xffb060,transparent:true,opacity:0.10,side:T.DoubleSide,depthWrite:false}));
  glass.position.set(0,24,0);re.add(glass);
  const capT=new T.Mesh(new T.CylinderGeometry(25,25,4,40),bronze);capT.position.set(0,44,0);re.add(capT);
  const capB=new T.Mesh(new T.CylinderGeometry(25,25,4,40),bronze);capB.position.set(0,5,0);re.add(capB);
  const ct=bd3CircuitTex(T);ct.repeat.set(2,1);
  const band=new T.Mesh(new T.CylinderGeometry(22.6,22.6,8,40,1,true),new T.MeshBasicMaterial({map:ct,transparent:true,opacity:0.9,side:T.DoubleSide}));
  band.position.set(0,12,0);re.add(band);
  const coreM=new T.Mesh(new T.IcosahedronGeometry(9,1),new T.MeshBasicMaterial({color:0xfff2d0}));coreM.position.set(0,18,0);re.add(coreM);
  const ringMat=new T.MeshBasicMaterial({color:0xffa640});
  const ring1=new T.Mesh(new T.TorusGeometry(16,1.1,8,48),ringMat);ring1.position.copy(coreM.position);re.add(ring1);
  const ring2=new T.Mesh(new T.TorusGeometry(13,0.9,8,48),ringMat);ring2.position.copy(coreM.position);re.add(ring2);
  const glow=new T.PointLight(0xffa040,1.4,420);glow.position.set(0,18,8);re.add(glow);
  bd3.reactor={g:re,core:coreM,band:band,r1:ring1,r2:ring2,light:glow};

  // Data-centre racks (up to 6), on legs so they read as standing on the ground.
  const rackFront=bd3RackTex(T);
  const rackFrontMat=new T.MeshLambertMaterial({map:rackFront,emissive:0xffffff,emissiveMap:rackFront,emissiveIntensity:0.35});
  const rackSide=new T.MeshLambertMaterial({color:0x2a1d0e,emissive:0x140a02});
  const ledOn=[new T.MeshBasicMaterial({color:0xffb347}),new T.MeshBasicMaterial({color:0x7dffb2})];
  const ledOff=new T.MeshBasicMaterial({color:0x3a2a14});
  const legMat=new T.MeshLambertMaterial({color:0x17110a});
  const legH=68; // from rack bottom (H-68) to the ground
  for(let i=0;i<6;i++){
    const g=new T.Group();g.visible=false;scene.add(g);
    const body=new T.Mesh(new T.BoxGeometry(70,34,44),[rackSide,rackSide,rackSide,rackSide,rackFrontMat,rackSide]);
    body.position.set(35,-17,-22);g.add(body);
    for(const lx of[8,62]){const leg=new T.Mesh(new T.BoxGeometry(4,legH,4),legMat);leg.position.set(lx,-34-legH/2,-22);g.add(leg);}
    const leds=[];
    for(let r=0;r<4;r++){const l=new T.Mesh(new T.BoxGeometry(3,4,2),ledOff);l.position.set(61.5,-(6+r*7+2),1);g.add(l);leds.push(l);}
    bd3.racks.push({g:g,leds:leds,on:ledOn,off:ledOff});
  }

  // GPU stations (up to 18): a small card with a heatsink and a spinning fan, cyan accents.
  const cardMat=new T.MeshLambertMaterial({color:0x1a2c36,emissive:0x061820});
  const cyan=new T.MeshBasicMaterial({color:0x5fd8ff});
  const sinkMat=new T.MeshLambertMaterial({color:0x7be3ff,emissive:0x1d6c8c});
  for(let i=0;i<18;i++){
    const g=new T.Group();g.visible=false;scene.add(g);
    const card=new T.Mesh(new T.BoxGeometry(22,8,14),cardMat);card.position.set(0,4,-7);g.add(card);
    const strip=new T.Mesh(new T.BoxGeometry(22.4,1.2,14.4),cyan);strip.position.set(0,7.6,-7);g.add(strip);
    const sink=new T.Mesh(new T.BoxGeometry(12,4,10),sinkMat);sink.position.set(0,10,-7);g.add(sink);
    const fan=new T.Group();fan.position.set(0,4,0.4);g.add(fan);
    const hub=new T.Mesh(new T.TorusGeometry(3,0.5,6,16),cyan);fan.add(hub);
    for(let k=0;k<3;k++){const bl=new T.Mesh(new T.BoxGeometry(5.4,1.1,0.4),cyan);bl.rotation.z=k*Math.PI/3;fan.add(bl);}
    bd3.gpus.push({g:g,fan:fan});
  }
}

function bd3Debris(f,count){
  let n=0;
  for(const d of bd3.debris){
    if(d.life>0)continue;
    const sz=2+Math.random()*4;
    d.m.scale.set(sz,sz*(0.6+Math.random()),sz);
    d.m.position.set(f.b.position.x+(Math.random()-0.5)*f.w,-H/2+f.h*(0.6+Math.random()*0.4),4+Math.random()*10);
    d.vx=(Math.random()-0.5)*0.16+(f.nuked?f.dir*0.12:0);d.vy=0.06+Math.random()*0.14;d.vr=(Math.random()-0.5)*0.02;d.life=1;d.m.visible=true;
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
    if(best.dmg===0){best.dir=Math.random()<0.5?-1:1;best.b.material=bd3.ruinMats;}
    best.dmg=1;best.tm=0;
    bd3Debris(best,10);
  }
  for(const f of bd3.front){
    if(!f.dmg)continue;
    f.tm+=dt;
    // 0-450ms collapse, hold to 7s, rebuild over 2.5s. Nuked buildings stay down.
    let k=f.tm<450?f.tm/450:(f.tm<7000||f.nuked?1:Math.max(0,1-(f.tm-7000)/2500));
    k=k*k*(3-2*k);
    f.b.position.y=f.y0-f.h*(f.nuked?0.62:0.42)*k;
    f.b.rotation.z=f.dir*(f.nuked?0.38:0.13)*k;
    if(!f.nuked&&f.tm>=9500){f.dmg=0;f.b.material=f.mats;f.b.position.y=f.y0;f.b.rotation.z=0;}
  }
  for(const d of bd3.debris){
    if(d.life<=0)continue;
    d.vy-=0.0006*dt;
    d.m.position.x+=d.vx*dt;d.m.position.y+=d.vy*dt;
    d.m.rotation.x+=d.vr*dt;d.m.rotation.z+=d.vr*dt*0.7;
    if(d.m.position.y<-H/2){d.life=0;d.m.visible=false;}
  }
}

/* Draws the 3D backdrop onto the game canvas. Returns true if it drew (so the 2D versions are skipped). */
function bd3Draw(frameDt){
  if(bd3.state==='idle'||bd3.state==='loading'){bd3Load();if(bd3.state!=='ready')return false;}
  if(bd3.state!=='ready'||!W||!H)return false;
  const r=bd3Renderer();
  if(!r){bd3.state='failed';return false;}
  try{
    if(!bd3.scene||bd3.W!==W||bd3.H!==H)bd3Build();
    const pr=Math.min(window.devicePixelRatio||1,1.5);
    if(r.getPixelRatio()!==pr)r.setPixelRatio(pr);
    const sz=r.getSize(new window.THREE.Vector2());
    if(sz.x!==W||sz.y!==H)r.setSize(W,H,false);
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
    for(const f of bd3.flick)f.m.emissiveIntensity=(f.cur||f.base)*boost;
    const dark=bd3CineBlackout();
    for(const b of bd3.beacons)b.m.visible=!dark&&Math.sin(t*0.0035+b.p)>0.55;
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
      rc.light.intensity=(1.0+pulse*0.5)*rise.burst;
    }
    // Racks: same places as the 2D version.
    const rackXs=[];
    if(!S.reactorBuilt){for(let i=0;i<Math.min(S.dcs,6);i++)rackXs.push(W-78-i*84);}
    else{for(const fx of[0.14,0.30,0.62,0.78])rackXs.push(W*fx-35);}
    for(let i=0;i<bd3.racks.length;i++){
      const rk=bd3.racks[i],x=rackXs[i];
      rk.g.visible=x!==undefined&&!dark;
      if(!rk.g.visible)continue;
      rk.g.position.set(x-W/2,H/2-(H-102),0);
      for(let k=0;k<4;k++)rk.leds[k].material=Math.sin(S.tick*0.005+k*1.9+x)>-0.35?rk.on[k%2]:rk.off;
    }
    // GPU stations.
    const st=S.gpuStations?S.gpuStations.slice(0,18):[];
    for(let i=0;i<bd3.gpus.length;i++){
      const gp=bd3.gpus[i],g=st[i];
      gp.g.visible=!!g&&!dark;
      if(!gp.g.visible)continue;
      gp.g.position.set(g.x-W/2,H/2-(H-51),0);
      gp.fan.rotation.z=-t*0.02;
    }
    r.render(bd3.scene,cam);
    ctx.drawImage(r.domElement,0,0,W,H);
  }catch(e){
    bd3.state='failed';
    if(window.console)console.warn('3D backdrop off:',e);
    return false;
  }
  // Glow sprites on top, as the 2D version had.
  for(const x of(S.reactorBuilt?[0.14,0.30,0.62,0.78].map(function(f){return W*f-35;}):[]))fxGlow(x+35,H-70,52,'255,159,45',0.2);
  if(!S.reactorBuilt)for(let i=0;i<Math.min(S.dcs,6);i++)fxGlow(W-78-i*84+35,H-70,52,'255,159,45',0.2);
  for(const g of(S.gpuStations||[]).slice(0,18))fxGlow(g.x,H-55,20,'51,204,255',0.28);
  if(S.reactorBuilt){const core=getReactorPosition();const pulse=0.75+(Math.sin(S.tick*0.008)+1)*0.12;fxGlow(core.x,core.y-18,70,'255,170,70',0.35*pulse);}
  return true;
}
bd3Load();
