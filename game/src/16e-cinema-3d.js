
/* 3D cinematics (Level 3), all inside the 3D backdrop:
   - Nuke cutscene (player launch, AI launch, meltdown): white flash, the city's power dies, a mushroom
     cloud climbs out of the skyline, a ground shockwave flattens the front row, the camera shakes and
     pulls back and tilts up to take it in. Plays in the 4.2s before the end screen, which then sits
     over the final frame.
   - New wave: a dolly-zoom pulse (camera moves in while the lens widens, so the play area stays put and
     the skyline swells) and the city's windows surge.
   - Reactor online: the plant rises out of the ground with a light burst and its rings spinning up.
   Gameplay is untouched: these only read game state. Reduced motion: no shake, pulses or camera moves. */
const bd3c={wave:'',zoom:null,nuke:null,reactorSeen:false,reactorT:-1,spin:0};

function bd3Ease(k){k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);}
function bd3EaseOut(k){k=Math.max(0,Math.min(1,k));return 1-Math.pow(1-k,3);}

function bd3CinePulse(strength,dur){if(!bd3.reduce)bd3c.zoom={t0:bd3.t,s:strength,dur:dur};}
function bd3CineZoomK(){
  const z=bd3c.zoom;if(!z)return 0;
  const e=bd3.t-z.t0;if(e>=z.dur){bd3c.zoom=null;return 0;}
  const up=z.dur*0.25,hold=z.dur*0.3;
  return z.s*(e<up?bd3Ease(e/up):(e<up+hold?1:1-bd3Ease((e-up-hold)/(z.dur-up-hold))));
}
function bd3CineNukeAge(){return bd3c.nuke?bd3.t-bd3c.nuke.t0:-1;}
function bd3CineBlackout(){return bd3CineNukeAge()>220;}
function bd3CineHideActors(){return bd3CineNukeAge()>350;}
function bd3CineWindowBoost(){return bd3CineBlackout()?0.04:1+bd3CineZoomK()*1.8;}

/* Reactor rise: offset below ground, light burst and ring spin while it comes online. */
function bd3CineReactor(dt){
  let y=0,burst=1,spin=1;
  if(bd3c.reactorT>=0){
    const e=bd3.t-bd3c.reactorT;
    if(e<3600){
      y=-170*(1-bd3EaseOut(e/1700));
      burst=1+3.2*Math.max(0,1-Math.abs(e-1700)/900);
      spin=1+6*(1-bd3Ease(e/3600));
    }
  }
  bd3c.spin+=(dt||0)*spin;
  return{y:y,burst:burst,spin:bd3c.spin};
}

/* Called every frame from bd3Draw to place the camera. sx/cy are the normal drift values. */
function bd3CineCamera(cam,sx,cy){
  if(!S.over){
    if(bd3c.nuke){bd3c.nuke=null;bd3.W=0;}  // a new run after a nuke: rebuild the city next frame
    const lbl=typeof currentWaveLabel==='function'?currentWaveLabel():'';
    if(lbl!==bd3c.wave){if(bd3c.wave&&S.running)bd3CinePulse(0.3,2300);bd3c.wave=lbl;}
    if(S.reactorBuilt&&!bd3c.reactorSeen){bd3c.reactorSeen=true;bd3c.reactorT=bd3.t;bd3CinePulse(0.38,2800);}
    if(!S.reactorBuilt&&bd3c.reactorSeen){bd3c.reactorSeen=false;bd3c.reactorT=-1;}
  }
  const d=bd3.d,baseFov=2*Math.atan((H/2)/d)*180/Math.PI;
  let dist=d*(1-bd3CineZoomK()),fov=2*Math.atan((H/2)/dist)*180/Math.PI,px=sx,py=cy,pitch=0;
  const e=bd3CineNukeAge();
  if(e>=0){
    const k=bd3.reduce?0:bd3Ease(e/3800);
    dist=d*(1+0.4*k);fov=baseFov;
    py=cy+H*0.16*k;pitch=0.11*k;
    const sh=bd3.reduce?0:Math.max(0,1-e/2400)*12;
    px+=(Math.random()-0.5)*sh;py+=(Math.random()-0.5)*sh;
  }
  cam.fov=fov;
  cam.position.set(px,py,dist);
  cam.rotation.set(pitch,0,0);
  cam.setViewOffset(W,H,-px-bd3.shakeX,py-bd3.shakeY,W,H);
}

/* Lumpy sphere for smoke: displacement is a function of position, so shared edges stay sealed. */
function bd3Lumpy(T,detail,amt){
  const geo=new T.IcosahedronGeometry(1,detail),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const f=1+amt*(Math.sin(x*5.1+y*1.3)*Math.sin(y*4.7+z*2.1)*Math.sin(z*5.9+x*0.7))+amt*0.5*Math.sin(x*11+z*9);
    p.setXYZ(i,x*f,y*f,z*f);
  }
  geo.computeVertexNormals();
  return geo;
}

/* Built (hidden) with the city, so its shaders are compiled up front and the launch never stalls. */
function bd3NukeBuild(T,scene){
  const g=new T.Group();g.visible=false;scene.add(g);
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const smokeGeo=bd3Lumpy(T,2,0.16);
  const fire=new T.Mesh(bd3Lumpy(T,2,0.08),new T.MeshBasicMaterial(Object.assign({color:0xffffff,opacity:1},add)));g.add(fire);
  const cap=new T.Mesh(smokeGeo,new T.MeshLambertMaterial({color:0x6a5446,emissive:0xff6a20,transparent:true,opacity:0}));g.add(cap);
  const capTop=new T.Mesh(smokeGeo,cap.material);g.add(capTop);
  const roll=new T.Mesh(new T.TorusGeometry(1,0.42,10,28),cap.material);roll.rotation.x=Math.PI/2;g.add(roll);
  const stemFire=new T.Mesh(new T.CylinderGeometry(0.55,1,1,16,1,true),new T.MeshBasicMaterial(Object.assign({color:0xffb050,opacity:0.9,side:T.DoubleSide},add)));g.add(stemFire);
  const stem=new T.Mesh(new T.CylinderGeometry(0.5,0.95,1,16,4,true),new T.MeshLambertMaterial({color:0x5a4a3e,emissive:0x2a1004,transparent:true,opacity:0,side:T.DoubleSide}));g.add(stem);
  const shock=new T.Mesh(new T.RingGeometry(0.92,1,64),new T.MeshBasicMaterial(Object.assign({color:0xfff0d0,opacity:1,side:T.DoubleSide},add)));shock.rotation.x=-Math.PI/2;shock.position.y=2;g.add(shock);
  const dust=new T.Mesh(new T.TorusGeometry(1,0.35,8,32),new T.MeshLambertMaterial({color:0x3e342a,transparent:true,opacity:0}));dust.rotation.x=Math.PI/2;g.add(dust);
  const light=new T.PointLight(0xff8a40,0,H*4,1.4);scene.add(light); // at the root, always present: no shader recompile
  bd3.nukeParts={g:g,fire:fire,cap:cap,capTop:capTop,roll:roll,stemFire:stemFire,stem:stem,shock:shock,dust:dust,light:light};
}

function bd3NukeStart(reason){
  if(bd3.state!=='ready'||!bd3.scene||!bd3.nukeParts||bd3c.nuke)return;
  const melt=reason==='meltdown'&&S.reactorBuilt;
  const gx=melt?getReactorPosition().x-W/2:(Math.random()-0.5)*W*0.35;
  const gz=melt?-40:-200;
  const n=bd3.nukeParts;
  n.g.position.set(gx,-H/2,gz);n.g.visible=true;
  bd3c.nuke=Object.assign({t0:bd3.t,gx:gx,gz:gz},n);
  // The grid goes down with the flash: dim every building's walls (the city is rebuilt for the next run).
  for(const f of bd3.flick)f.m.color.multiplyScalar(0.3);
}

const bd3NukeHot=[[0,1,1,1],[0.18,1,0.93,0.6],[0.45,1,0.55,0.15],[1,0.75,0.2,0.05]];
function bd3NukeColor(c,k){
  for(let i=1;i<bd3NukeHot.length;i++){
    const a=bd3NukeHot[i-1],b=bd3NukeHot[i];
    if(k<=b[0]||i===bd3NukeHot.length-1){const f=Math.max(0,Math.min(1,(k-a[0])/(b[0]-a[0])));c.setRGB(a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f);return;}
  }
}

/* Animates the nuke each frame (from bd3Draw, before rendering). */
function bd3CineUpdate(){
  const n=bd3c.nuke;if(!n)return;
  const e=bd3.t-n.t0,k=e/4200;
  // Flash: full white, then gone. Overrides the frozen 2D strike flash/band once 3D takes over.
  S.strikeFlash=e<180?1:Math.max(0,1-(e-180)/700);
  S.strikeWave=null;
  const R=H*0.1*bd3EaseOut(e/550)*(1+0.35*k);
  const rise=H*0.5*bd3EaseOut(e/3600);
  bd3NukeColor(n.fire.material.color,k);
  n.fire.position.y=rise;
  n.fire.scale.setScalar(R*(1-0.35*bd3Ease((e-900)/2000)));
  n.fire.rotation.y=e*0.0004;
  const sm=bd3Ease((e-500)/1100);
  n.cap.material.opacity=0.93*sm;
  n.cap.material.emissive.setRGB(1*(1-k*0.85),0.42*(1-k*0.9),0.12*(1-k));
  n.cap.position.y=rise;n.cap.scale.set(R*1.5,R*0.85,R*1.5);n.cap.rotation.y=e*0.0003;
  n.capTop.position.y=rise+R*0.45;n.capTop.scale.set(R*0.95,R*0.6,R*0.95);n.capTop.rotation.y=-e*0.0004;
  n.roll.position.y=rise-R*0.35;n.roll.scale.set(R*1.25,R*1.25,R*1.1);
  const sh=Math.max(0,rise-R*0.5);
  n.stemFire.visible=n.stem.visible=sh>4;
  n.stemFire.scale.set(R*0.32,sh,R*0.32);n.stemFire.position.y=sh/2;
  n.stemFire.material.opacity=0.9*(1-bd3Ease((e-600)/2600))+0.15;
  n.stem.scale.set(R*0.36,sh,R*0.36);n.stem.position.y=sh/2;n.stem.material.opacity=0.85*sm;
  const sr=e*1.25;
  n.shock.scale.setScalar(Math.max(1,sr));n.shock.material.opacity=Math.max(0,1-e/1600);
  n.dust.material.opacity=0.85*bd3Ease((e-150)/900);
  n.dust.scale.set(R*0.9+e*0.06,R*0.9+e*0.06,R*0.7);n.dust.position.y=R*0.15;
  n.light.position.set(n.gx,-H/2+rise,n.gz);n.light.intensity=3.2*Math.max(0.3,1-e/2600);
  // The shockwave flattens the front row as it passes.
  for(const f of bd3.front){
    if(f.nuked)continue;
    const dx=f.wx-n.gx;
    if(sr<Math.hypot(dx,n.gz))continue;
    f.nuked=true;f.dmg=1;f.tm=0;f.dir=dx<0?-1:1;
    bd3Debris(f,3);
  }
}
