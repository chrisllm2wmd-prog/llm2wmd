
/* 3D actors (Level 2): incoming missiles as small copies of the site's GPU warhead, drones with
   spinning rotors, civilians under 3D parachutes, the player's homing missiles and carpet bombs,
   and fireballs with tilted shockwave rings. Rendered right after the backdrop, in the same frame and
   with the same camera (front plane pinned to the 2D layout), so every model sits exactly where the
   2D shape was. Trails, glows, labels, health pips and lock boxes stay 2D, on the canvas above.

   Built for phones: each kind of actor is a template model that is never drawn itself. Every frame the
   template is posed once per actor and each of its parts is copied into a GPU-instanced mesh, so a sky
   full of missiles costs the same handful of draw calls as one missile (about 30 in total, for
   everything). Colour differences (drone team, blinking lamps, fading fireballs) are per-instance
   colours; the shader patch from the backdrop lets that colour tint the glow too. */
const bd3a={scene:null,kinds:null,failed:false,M:null};

/* One kind of actor: a template plus one instanced mesh per visible part. */
function bd3aKind(T,scene,tpl,cap){
  tpl.updateMatrixWorld(true);
  const parts=[];
  tpl.traverse(function(o){
    if(!o.isMesh)return;
    const tint=!!o.userData.tint;
    const im=bd3Inst(T,scene,o.geometry,o.material,cap,tint);
    parts.push({src:o,im:im,n:0,cap:cap,tint:tint});
  });
  return{tpl:tpl,parts:parts};
}
function bd3aVis(o,root){while(o&&o!==root){if(!o.visible)return false;o=o.parent;}return true;}
function bd3aGrow(p){
  const T=window.THREE,old=p.im,cap=p.cap*2;
  const im=bd3Inst(T,bd3a.scene,old.geometry,old.material,cap,p.tint);
  im.instanceMatrix.array.set(old.instanceMatrix.array);
  if(p.tint&&old.instanceColor)im.instanceColor.array.set(old.instanceColor.array);
  bd3a.scene.remove(old);old.dispose();
  p.im=im;p.cap=cap;
}
function bd3aBegin(k){for(const p of k.parts)p.n=0;}
/* Copy the posed template into the next instance of every visible part. */
function bd3aEmit(k){
  k.tpl.updateMatrixWorld(true);
  for(const p of k.parts){
    if(!bd3aVis(p.src,k.tpl))continue;
    if(p.n>=p.cap)bd3aGrow(p);
    p.im.setMatrixAt(p.n,p.src.matrixWorld);
    if(p.tint)p.im.setColorAt(p.n,p.src.userData.tint);
    p.n++;
  }
}
function bd3aEnd(k){
  for(const p of k.parts){
    p.im.count=p.n;
    if(p.n){p.im.instanceMatrix.needsUpdate=true;if(p.tint&&p.im.instanceColor)p.im.instanceColor.needsUpdate=true;}
  }
}

function bd3aBuild(){
  const T=window.THREE;
  if(bd3a.scene){
    const seen=new Set();
    bd3a.scene.traverse(function(o){if(o.isInstancedMesh)o.dispose();if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}});
  }
  const scene=new T.Scene();
  bd3a.scene=scene;bd3a.failed=false;
  scene.add(new T.AmbientLight(0x8fa898,0.8));
  const key=new T.DirectionalLight(0xffffff,0.85);key.position.set(-0.4,0.8,1);scene.add(key);
  const under=new T.DirectionalLight(0xff9a50,0.5);under.position.set(0.5,-0.8,0.5);scene.add(under);
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const C=function(hex){return new T.Color(hex);};
  const M={
    whMetal:new T.MeshLambertMaterial({color:0x6e6560,emissive:0x16110e}),
    whDark:new T.MeshLambertMaterial({color:0x2a2b33,side:T.DoubleSide}),
    whBand:new T.MeshBasicMaterial({color:0xffa040}),
    flame:new T.MeshBasicMaterial(Object.assign({color:0xffd27a,opacity:0.9,side:T.DoubleSide},add)),
    tinted:bd3TintEmissive(new T.MeshLambertMaterial({color:0xffffff,emissive:0x5a5a5a})),
    tintAdd:new T.MeshBasicMaterial(Object.assign({color:0xffffff,side:T.DoubleSide},add)),
    tintFlat:new T.MeshBasicMaterial({color:0xffffff}),
    droneArm:new T.MeshLambertMaterial({color:0x2c2f38}),
    blade:new T.MeshLambertMaterial({color:0xd8dde6}),
    skin:new T.MeshLambertMaterial({color:0xe6e6ea,emissive:0x2a2a2e}),
    suit:new T.MeshLambertMaterial({color:0x7a7a86,emissive:0x16161a}),
    cord:new T.MeshBasicMaterial({color:0xf0f0f0}),
    pmBody:new T.MeshLambertMaterial({color:0xe9e2d6,emissive:0x242018}),
    pmNose:new T.MeshLambertMaterial({color:0xff6a2a,emissive:0x401406}),
    pmFin:new T.MeshLambertMaterial({color:0xb8431c}),
    bomb:new T.MeshLambertMaterial({color:0x3a3222,emissive:0x120c04}),
    bombBand:new T.MeshBasicMaterial({color:0xffcd5a}),
    bombFin:new T.MeshLambertMaterial({color:0xc99a3a}),
    bombLamp:new T.MeshBasicMaterial({color:0xff5a3a})
  };
  const stripes=new T.CanvasTexture(bd3Canvas(128,16,function(g){for(let i=0;i<8;i++){g.fillStyle=i%2?'#ff8a3a':'#f2f2f2';g.fillRect(i*16,0,16,16);}}));
  M.canopy=new T.MeshLambertMaterial({map:stripes,side:T.DoubleSide,emissive:0xffffff,emissiveMap:stripes,emissiveIntensity:0.25});
  bd3a.M=M;
  bd3a.col={hostile:C(0xff5a74),friendly:C(0x52ff9c),discH:C(0xff3355).multiplyScalar(0.28),discF:C(0x39ff8a).multiplyScalar(0.28),
    lampH:C(0xff2828),lampF:C(0xeafff2),lampOff:C(0x331014),core:C(0xfff1c8),ring:C(0xffc890)};
  const mesh=function(geo,mat,parent,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);parent.add(m);return m;};
  const K={};

  // Warhead: the hero model's lathe profile, simplified. Nose is +Y; scaled to ~26px long.
  {
    const pts=[];
    for(let i=0;i<=6;i++){const t=i/6;pts.push(new T.Vector2(Math.sin(t*Math.PI/2)*0.98+0.001,4.2-t*1.9));}
    pts.push(new T.Vector2(1,2.0),new T.Vector2(1,-1.6),new T.Vector2(0.92,-2.0),new T.Vector2(0.55,-3.1),new T.Vector2(0.5,-3.25),new T.Vector2(0.001,-3.25));
    const g=new T.Group(),spin=new T.Group();g.add(spin);spin.scale.setScalar(3.3);
    mesh(new T.LatheGeometry(pts,10),M.whMetal,spin);
    mesh(new T.CylinderGeometry(1.04,1.04,0.95,10,1,true),M.whBand,spin,0,0.95,0);
    const fins=[];for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;fins.push([new T.BoxGeometry(1.25,1.4,0.1),bd3Mat4(T,Math.cos(a)*1.15,-2.5,-Math.sin(a)*1.15,0,a,0)]);}
    fins.push([new T.CylinderGeometry(1.72,1.72,0.55,12,1,true),bd3Mat4(T,0,-3.0,0)]);
    mesh(bd3Merge(T,fins),M.whDark,spin);
    const fl=mesh(new T.ConeGeometry(0.75,1,8,1,true),M.flame,spin);fl.rotation.x=Math.PI;
    K.warhead={tpl:g,spin:spin,flame:fl};
  }
  // Drone: quadcopter. Team colour and the blinking lamp are instance colours.
  {
    const g=new T.Group(),tilt=new T.Group();g.add(tilt);tilt.rotation.x=0.55;
    const body=mesh(new T.OctahedronGeometry(1,0),M.tinted,tilt);body.scale.set(6,4.5,6);body.userData.tint=new T.Color();
    mesh(bd3Merge(T,[[new T.BoxGeometry(26,1.2,1.6),bd3Mat4(T,0,0,0,0,Math.PI/4,0)],[new T.BoxGeometry(26,1.2,1.6),bd3Mat4(T,0,0,0,0,-Math.PI/4,0)]]),M.droneArm,tilt);
    const discs=[];for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])discs.push([new T.CircleGeometry(5.5,14),bd3Mat4(T,sx*9.2,1.6,sz*9.2,-Math.PI/2,0,0)]);
    const disc=mesh(bd3Merge(T,discs),M.tintAdd,tilt);disc.userData.tint=new T.Color();
    const blades=[];
    for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])blades.push(mesh(new T.BoxGeometry(10,0.4,1.3),M.blade,tilt,sx*9.2,1.6,sz*9.2));
    const lamp=mesh(new T.SphereGeometry(1.5,6,4),M.tintFlat,tilt,0,-3.2,3.5);lamp.userData.tint=new T.Color();
    K.drone={tpl:g,tilt:tilt,body:body,disc:disc,blades:blades,lamp:lamp};
  }
  // Civilian under a striped parachute (cords are thin merged cylinders).
  {
    const g=new T.Group(),person=new T.Group();g.add(person);
    mesh(new T.SphereGeometry(3.2,8,6),M.skin,person);
    mesh(bd3Merge(T,[[new T.CylinderGeometry(2.1,2.6,7,6),bd3Mat4(T,0,-6.6,0)],[new T.BoxGeometry(1.4,5,1.4),bd3Mat4(T,-1.2,-12,0)],[new T.BoxGeometry(1.4,5,1.4),bd3Mat4(T,1.2,-12,0)]]),M.suit,person);
    const armL=mesh(new T.BoxGeometry(1.4,5,1.4),M.suit,person,-3.4,-4.2,0);
    const armR=mesh(new T.BoxGeometry(1.4,5,1.4),M.suit,person,3.4,-4.2,0);
    const chute=new T.Group();chute.position.y=11;g.add(chute);
    const dome=mesh(new T.SphereGeometry(11,14,5,0,Math.PI*2,0,Math.PI/2),M.canopy,chute);dome.scale.y=0.7;
    const cords=[],up=new T.Vector3(0,1,0);
    for(let k=0;k<6;k++){
      const a=k/6*Math.PI*2,p0=new T.Vector3(Math.cos(a)*11,0,Math.sin(a)*11),p1=new T.Vector3(Math.cos(a)*2.2,-12.5,Math.sin(a)*2.2);
      const dir=p1.clone().sub(p0),len=dir.length(),mid=p0.clone().add(p1).multiplyScalar(0.5);
      const m=new T.Matrix4().compose(mid,new T.Quaternion().setFromUnitVectors(up,dir.normalize()),new T.Vector3(1,1,1));
      cords.push([new T.CylinderGeometry(0.22,0.22,len,3,1,true),m]);
    }
    mesh(bd3Merge(T,cords),M.cord,chute);
    K.civilian={tpl:g,person:person,chute:chute,arms:[armL,armR]};
  }
  // Player homing missile: points along +X.
  {
    const g=new T.Group(),spin=new T.Group();g.add(spin);
    mesh(new T.CylinderGeometry(2.2,2.2,12,8),M.pmBody,spin,-1,0,0).rotation.z=-Math.PI/2;
    mesh(new T.ConeGeometry(2.2,5,8),M.pmNose,spin,7.5,0,0).rotation.z=-Math.PI/2;
    mesh(bd3Merge(T,[[new T.BoxGeometry(3,2.6,0.4),bd3Mat4(T,-6,0,0)],[new T.BoxGeometry(3,0.4,2.6),bd3Mat4(T,-6,0,0)]]),M.pmFin,spin);
    const fl=mesh(new T.ConeGeometry(0.75,1,8,1,true),M.flame,spin);fl.rotation.z=Math.PI/2;
    K.pmissile={tpl:g,spin:spin,flame:fl};
  }
  // Carpet bomb.
  {
    const g=new T.Group(),tilt=new T.Group();g.add(tilt);tilt.rotation.x=0.4;
    mesh(new T.SphereGeometry(1,10,8),M.bomb,tilt).scale.set(3.6,6.5,3.6);
    mesh(new T.TorusGeometry(3.7,0.5,4,14),M.bombBand,tilt,0,1,0).rotation.x=Math.PI/2;
    mesh(bd3Merge(T,[[new T.BoxGeometry(7,3,0.5),bd3Mat4(T,0,7.6,0)],[new T.BoxGeometry(0.5,3,7),bd3Mat4(T,0,7.6,0)]]),M.bombFin,tilt);
    mesh(new T.SphereGeometry(1.2,6,4),M.bombLamp,tilt,0,-6.4,0);
    K.bomb={tpl:g,tilt:tilt};
  }
  // Fireball: outer glow, white-hot core, tilted shockwave ring. Fading is done by scaling the colour (additive).
  {
    const g=new T.Group();
    const outer=mesh(new T.IcosahedronGeometry(1,1),M.tintAdd,g);outer.userData.tint=new T.Color();
    const core=mesh(new T.IcosahedronGeometry(1,1),M.tintAdd,g);core.userData.tint=new T.Color();
    const ring=mesh(new T.RingGeometry(0.86,1,36),M.tintAdd,g);ring.rotation.x=-1.15;ring.userData.tint=new T.Color();
    K.fireball={tpl:g,outer:outer,core:core,ring:ring};
  }
  const caps={warhead:64,drone:24,civilian:24,pmissile:40,bomb:32,fireball:48};
  bd3a.kinds={};
  for(const n in K){bd3a.kinds[n]=Object.assign(bd3aKind(T,scene,K[n].tpl,caps[n]),K[n]);}
}

/* Screen heading of a moving thing, from its trail (screen y points down). Defaults to straight down. */
function bd3aHeading(m){
  const t=m.trail;
  if(t&&t.length){const p=t[Math.max(0,t.length-4)];const dx=m.x-p.x,dy=m.y-p.y;if(dx*dx+dy*dy>0.5)return Math.atan2(dy,dx);}
  return Math.PI/2;
}

function bd3ThreatUnder(m){
  if(m.type==='civilian'){fxTrail(m,'200,200,210',5);fxGlow(m.x,m.y,17,'210,220,255',0.22);return;}
  if(m.type==='drone'){const rgb=m.team==='friendly'?'57,255,138':'255,51,85';fxTrail(m,rgb,5);fxGlow(m.x,m.y,24,rgb,0.4);return;}
  fxTrail(m,'255,120,50',8);
  fxGlow(m.x,m.y-9,17,'255,140,60',0.55);
  fxGlow(m.x,m.y,26,'255,90,40',0.2);
}

function bd3ThreatOver(m){
  if(m.type==='civilian'){if(m.sayText)fxSayLabel(m.sayText,m.x,m.y-(m.parachuteOpen?27:22),true);return;}
  if(m.type==='drone')drawDroneExtras(m);
}

function bd3WeaponsUnder(){
  if(S.pMissiles.length){
    ctx.fillStyle='rgb(150,150,150)';
    for(const m of S.pMissiles){
      for(const s of m.smoke){
        if(s.life<=0)continue;
        ctx.globalAlpha=Math.min(0.45,s.life*0.5);
        ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    for(const m of S.pMissiles)fxGlow(m.x-Math.cos(m.ang)*7,m.y-Math.sin(m.ang)*7,16,'255,170,80',0.6);
  }
  for(const b of S.bombs){if(b.t>=b.delay)fxGlow(b.x,b.y,12,'255,205,90',0.4);}
}

/* Pose every actor into the instanced meshes. Returns false if 3D actors are unavailable. */
function bd3aSync(){
  if(bd3a.failed||!bd3a.kinds)return false;
  try{
    const K=bd3a.kinds,CL=bd3a.col,t=bd3.t,hw=W/2,hh=H/2;
    for(const n in K)bd3aBegin(K[n]);
    for(const m of S.missiles){
      if(m.type==='civilian'){
        const c=K.civilian,open=!!m.parachuteOpen;
        c.tpl.position.set(m.x-hw,hh-m.y,0);
        c.chute.visible=open;
        if(open){c.tpl.rotation.set(0,Math.sin(t*0.0013+m.id)*0.5,Math.sin(t*0.003+m.id)*0.12);c.person.rotation.z=0;c.arms[0].rotation.z=-2.7;c.arms[1].rotation.z=2.7;}
        else{c.tpl.rotation.set(0,Math.sin(t*0.0013+m.id)*0.5,0);c.person.rotation.z=Math.sin(t*0.01+m.id)*0.5;c.arms[0].rotation.z=-1.2+Math.sin(t*0.03+m.id);c.arms[1].rotation.z=1.2-Math.sin(t*0.03+m.id);}
        bd3aEmit(c);
      }else if(m.type==='drone'){
        const d=K.drone,fr=m.team==='friendly';
        d.tpl.position.set(m.x-hw,hh-m.y+2,0);
        const lean=m.trail&&m.trail.length?Math.max(-0.35,Math.min(0.35,Math.cos(bd3aHeading(m))*0.35)):0;
        m.bd3lean=(m.bd3lean||0)*0.85-lean*0.15;
        d.tpl.rotation.set(0,0,m.bd3lean);
        d.tilt.rotation.y=t*0.0008+m.id;
        for(let k=0;k<4;k++)d.blades[k].rotation.y=t*(k%2?0.06:-0.06);
        d.body.userData.tint.copy(fr?CL.friendly:CL.hostile);
        d.disc.userData.tint.copy(fr?CL.discF:CL.discH);
        d.lamp.userData.tint.copy(fr?CL.lampF:(Math.sin(S.tick*0.02+m.id)>0?CL.lampH:CL.lampOff));
        bd3aEmit(d);
      }else{
        const w=K.warhead,hd=bd3aHeading(m),dx=Math.cos(hd),dy=-Math.sin(hd);
        w.tpl.position.set(m.x-hw+dx*3,hh-m.y+dy*3,0);
        w.tpl.rotation.set(0,0,Math.atan2(dy,dx)-Math.PI/2);
        w.spin.rotation.y=t*0.004+m.id;
        const fl=1.6+Math.random()*1.4;
        w.flame.scale.set(1,fl,1);w.flame.position.y=-3.25-fl/2;
        bd3aEmit(w);
      }
    }
    for(const m of S.pMissiles){
      const p=K.pmissile;
      p.tpl.position.set(m.x-hw,hh-m.y,0);
      p.tpl.rotation.set(0,0,-m.ang);
      p.spin.rotation.x=t*0.012;
      const fl=4+Math.random()*4;
      p.flame.scale.set(2.6,fl,2.6);p.flame.position.x=-7-fl/2;
      bd3aEmit(p);
    }
    for(const b of S.bombs){
      if(b.t<b.delay)continue;
      const o=K.bomb;
      o.tpl.position.set(b.x-hw,hh-b.y,0);
      o.tpl.rotation.set(0,0,Math.sin(t*0.02+(b.i||0))*0.12);
      o.tilt.rotation.y=t*0.004+(b.i||0);
      bd3aEmit(o);
    }
    const f=K.fireball;
    for(const e of S.explosions){
      const a=Math.max(0,e.life);
      if(a<=0.02)continue;
      f.tpl.position.set(e.x-hw,hh-e.y,0);
      f.outer.userData.tint.set(e.color||'#ff7a33').multiplyScalar(a*0.45);
      f.outer.scale.setScalar(Math.max(2,e.r*0.72));
      f.outer.rotation.set(t*0.002,t*0.003,0);
      f.core.userData.tint.copy(CL.core).multiplyScalar(a*0.85);
      f.core.scale.setScalar(Math.max(1.5,e.r*0.36*(0.35+a*0.65)));
      f.ring.userData.tint.copy(CL.ring).multiplyScalar(a*0.5);
      f.ring.scale.setScalar(Math.max(3,e.r*1.45));
      bd3aEmit(f);
    }
    for(const n in K)bd3aEnd(K[n]);
    return true;
  }catch(e){
    bd3a.failed=true;
    if(window.console)console.warn('3D actors off:',e);
    return false;
  }
}
