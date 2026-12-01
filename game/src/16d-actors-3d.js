
/* 3D actors (Level 2): incoming missiles as small copies of the site's GPU warhead, drones with
   spinning rotors, civilians under 3D parachutes, the player's homing missiles and carpet bombs,
   and fireballs with tilted shockwave rings. Rendered as a second three.js pass with the same
   camera as the backdrop (front plane pinned to the 2D layout), so every model sits exactly where
   the 2D shape was. Trails, glows, labels, health pips and lock boxes stay 2D on top.
   Only used when the 3D backdrop is running; otherwise the 2D drawing is used. */
const bd3a={scene:null,failed:false,pools:null,G:null,M:null};

function bd3aPool(make){return{items:[],n:0,make:make};}
function bd3aTake(p){let it=p.items[p.n];if(!it){it=p.make();p.items.push(it);bd3a.scene.add(it.g);}it.g.visible=true;p.n++;return it;}
function bd3aHideRest(p){for(let i=p.n;i<p.items.length;i++)p.items[i].g.visible=false;p.n=0;}

function bd3aBuild(){
  const T=window.THREE;
  const scene=new T.Scene();
  bd3a.scene=scene;
  scene.add(new T.AmbientLight(0x8fa898,0.8));
  const key=new T.DirectionalLight(0xffffff,0.85);key.position.set(-0.4,0.8,1);scene.add(key);
  const under=new T.DirectionalLight(0xff9a50,0.5);under.position.set(0.5,-0.8,0.5);scene.add(under);
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};

  // Warhead: the hero model's lathe profile, simplified. Nose is +Y; scaled to ~26px long.
  const pts=[];
  for(let i=0;i<=8;i++){const t=i/8;pts.push(new T.Vector2(Math.sin(t*Math.PI/2)*0.98+0.001,4.2-t*1.9));}
  pts.push(new T.Vector2(1,2.0),new T.Vector2(1,-1.6),new T.Vector2(0.92,-2.0),new T.Vector2(0.55,-3.1),new T.Vector2(0.5,-3.25),new T.Vector2(0.001,-3.25));
  const stripes=new T.CanvasTexture(bd3Canvas(128,16,function(g){for(let i=0;i<8;i++){g.fillStyle=i%2?'#ff8a3a':'#f2f2f2';g.fillRect(i*16,0,16,16);}}));
  bd3a.G={
    whBody:new T.LatheGeometry(pts,14),
    whBand:new T.CylinderGeometry(1.04,1.04,0.95,14,1,true),
    whFin:new T.BoxGeometry(1.25,1.4,0.1),
    whRing:new T.CylinderGeometry(1.72,1.72,0.55,16,1,true),
    flame:new T.ConeGeometry(0.75,1,10,1,true),
    octa:new T.OctahedronGeometry(1,0),
    arm:new T.BoxGeometry(26,1.2,1.6),
    disc:new T.CircleGeometry(5.5,18),
    blade:new T.BoxGeometry(10,0.4,1.3),
    lamp:new T.SphereGeometry(1.5,8,6),
    head:new T.SphereGeometry(3.2,10,8),
    torso:new T.CylinderGeometry(2.1,2.6,7,8),
    limb:new T.BoxGeometry(1.4,5,1.4),
    dome:new T.SphereGeometry(11,18,6,0,Math.PI*2,0,Math.PI/2),
    pmBody:new T.CylinderGeometry(2.2,2.2,12,10),
    pmNose:new T.ConeGeometry(2.2,5,10),
    pmFinA:new T.BoxGeometry(3,2.6,0.4),
    pmFinB:new T.BoxGeometry(3,0.4,2.6),
    bomb:new T.SphereGeometry(1,12,10),
    bombBand:new T.TorusGeometry(3.7,0.5,6,18),
    bombFinA:new T.BoxGeometry(7,3,0.5),
    bombFinB:new T.BoxGeometry(0.5,3,7),
    ball:new T.IcosahedronGeometry(1,2),
    ring:new T.RingGeometry(0.86,1,48)
  };
  const G=bd3a.G;
  bd3a.M={
    whMetal:new T.MeshLambertMaterial({color:0x6e6560,emissive:0x16110e}),
    whDark:new T.MeshLambertMaterial({color:0x2a2b33,side:T.DoubleSide}),
    whBand:new T.MeshBasicMaterial({color:0xffa040}),
    flame:new T.MeshBasicMaterial(Object.assign({color:0xffd27a,opacity:0.9,side:T.DoubleSide},add)),
    droneBody:{hostile:new T.MeshLambertMaterial({color:0xff5a74,emissive:0x5a1020}),friendly:new T.MeshLambertMaterial({color:0x52ff9c,emissive:0x0d4a26})},
    droneArm:new T.MeshLambertMaterial({color:0x2c2f38}),
    disc:{hostile:new T.MeshBasicMaterial(Object.assign({color:0xff3355,opacity:0.28,side:T.DoubleSide},add)),friendly:new T.MeshBasicMaterial(Object.assign({color:0x39ff8a,opacity:0.28,side:T.DoubleSide},add))},
    blade:new T.MeshLambertMaterial({color:0xd8dde6}),
    lampOn:{hostile:new T.MeshBasicMaterial({color:0xff2828}),friendly:new T.MeshBasicMaterial({color:0xeafff2})},
    lampOff:new T.MeshBasicMaterial({color:0x331014}),
    skin:new T.MeshLambertMaterial({color:0xe6e6ea,emissive:0x2a2a2e}),
    suit:new T.MeshLambertMaterial({color:0x7a7a86,emissive:0x16161a}),
    canopy:new T.MeshLambertMaterial({map:stripes,side:T.DoubleSide,emissive:0xffffff,emissiveMap:stripes,emissiveIntensity:0.25}),
    cord:new T.LineBasicMaterial({color:0xf5f5f5,transparent:true,opacity:0.8}),
    pmBody:new T.MeshLambertMaterial({color:0xe9e2d6,emissive:0x242018}),
    pmNose:new T.MeshLambertMaterial({color:0xff6a2a,emissive:0x401406}),
    pmFin:new T.MeshLambertMaterial({color:0xb8431c}),
    bomb:new T.MeshLambertMaterial({color:0x3a3222,emissive:0x120c04}),
    bombBand:new T.MeshBasicMaterial({color:0xffcd5a}),
    bombFin:new T.MeshLambertMaterial({color:0xc99a3a}),
    bombLamp:new T.MeshBasicMaterial({color:0xff5a3a})
  };
  const M=bd3a.M;

  bd3a.pools={
    warhead:bd3aPool(function(){
      const g=new T.Group(),spin=new T.Group();g.add(spin);spin.scale.setScalar(3.3);
      spin.add(new T.Mesh(G.whBody,M.whMetal));
      const band=new T.Mesh(G.whBand,M.whBand);band.position.y=0.95;spin.add(band);
      for(let k=0;k<4;k++){const w=new T.Group();w.rotation.y=k*Math.PI/2+Math.PI/4;const f=new T.Mesh(G.whFin,M.whDark);f.position.set(1.15,-2.5,0);w.add(f);spin.add(w);}
      const ring=new T.Mesh(G.whRing,M.whDark);ring.position.y=-3.0;spin.add(ring);
      const fl=new T.Mesh(G.flame,M.flame);fl.rotation.x=Math.PI;spin.add(fl);
      return{g:g,spin:spin,flame:fl};
    }),
    drone:bd3aPool(function(){
      const g=new T.Group(),tilt=new T.Group();g.add(tilt);tilt.rotation.x=0.55;
      const body=new T.Mesh(G.octa,M.droneBody.hostile);body.scale.set(6,4.5,6);tilt.add(body);
      for(const a of[Math.PI/4,-Math.PI/4]){const arm=new T.Mesh(G.arm,M.droneArm);arm.rotation.y=a;tilt.add(arm);}
      const rotors=[];
      for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]]){
        const r=new T.Group();r.position.set(sx*9.2,1.6,sz*9.2);tilt.add(r);
        const disc=new T.Mesh(G.disc,M.disc.hostile);disc.rotation.x=-Math.PI/2;r.add(disc);
        const bl=new T.Mesh(G.blade,M.blade);r.add(bl);
        rotors.push({r:r,disc:disc});
      }
      const lamp=new T.Mesh(G.lamp,M.lampOff);lamp.position.set(0,-3.2,3.5);tilt.add(lamp);
      return{g:g,tilt:tilt,body:body,rotors:rotors,lamp:lamp};
    }),
    civilian:bd3aPool(function(){
      const g=new T.Group(),person=new T.Group();g.add(person);
      person.add(new T.Mesh(G.head,M.skin));
      const torso=new T.Mesh(G.torso,M.suit);torso.position.y=-6.6;person.add(torso);
      const armL=new T.Mesh(G.limb,M.suit);armL.position.set(-3.4,-4.2,0);armL.rotation.z=-0.5;person.add(armL);
      const armR=new T.Mesh(G.limb,M.suit);armR.position.set(3.4,-4.2,0);armR.rotation.z=0.5;person.add(armR);
      const legL=new T.Mesh(G.limb,M.suit);legL.position.set(-1.2,-12,0);person.add(legL);
      const legR=new T.Mesh(G.limb,M.suit);legR.position.set(1.2,-12,0);person.add(legR);
      const chute=new T.Group();chute.position.y=11;g.add(chute);
      const dome=new T.Mesh(G.dome,M.canopy);dome.scale.y=0.7;chute.add(dome);
      const cp=[];
      for(let k=0;k<6;k++){const a=k/6*Math.PI*2;cp.push(Math.cos(a)*11,0,Math.sin(a)*11,Math.cos(a)*2.2,-12.5,Math.sin(a)*2.2);}
      const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cp,3));
      chute.add(new T.LineSegments(cg,M.cord));
      return{g:g,person:person,chute:chute,arms:[armL,armR]};
    }),
    pmissile:bd3aPool(function(){
      const g=new T.Group(),spin=new T.Group();g.add(spin);
      const body=new T.Mesh(G.pmBody,M.pmBody);body.rotation.z=-Math.PI/2;body.position.x=-1;spin.add(body);
      const nose=new T.Mesh(G.pmNose,M.pmNose);nose.rotation.z=-Math.PI/2;nose.position.x=7.5;spin.add(nose);
      const fa=new T.Mesh(G.pmFinA,M.pmFin);fa.position.x=-6;spin.add(fa);
      const fb=new T.Mesh(G.pmFinB,M.pmFin);fb.position.x=-6;spin.add(fb);
      const fl=new T.Mesh(G.flame,M.flame);fl.rotation.z=Math.PI/2;fl.scale.set(2.6,6,2.6);spin.add(fl);
      return{g:g,spin:spin,flame:fl};
    }),
    bomb:bd3aPool(function(){
      const g=new T.Group(),tilt=new T.Group();g.add(tilt);tilt.rotation.x=0.4;
      const b=new T.Mesh(G.bomb,M.bomb);b.scale.set(3.6,6.5,3.6);tilt.add(b);
      const band=new T.Mesh(G.bombBand,M.bombBand);band.rotation.x=Math.PI/2;band.position.y=1;tilt.add(band);
      const fa=new T.Mesh(G.bombFinA,M.bombFin);fa.position.y=7.6;tilt.add(fa);
      const fb=new T.Mesh(G.bombFinB,M.bombFin);fb.position.y=7.6;tilt.add(fb);
      const lamp=new T.Mesh(G.lamp,M.bombLamp);lamp.position.y=-6.4;lamp.scale.setScalar(0.8);tilt.add(lamp);
      return{g:g,tilt:tilt};
    }),
    fireball:bd3aPool(function(){
      const g=new T.Group();
      const outer=new T.Mesh(G.ball,new T.MeshBasicMaterial(Object.assign({color:0xff7a33,opacity:0.5},add)));g.add(outer);
      const core=new T.Mesh(G.ball,new T.MeshBasicMaterial(Object.assign({color:0xfff1c8,opacity:0.9},add)));g.add(core);
      const ring=new T.Mesh(G.ring,new T.MeshBasicMaterial(Object.assign({color:0xffc890,opacity:0.5,side:T.DoubleSide},add)));ring.rotation.x=-1.15;g.add(ring);
      return{g:g,outer:outer,core:core,ring:ring};
    })
  };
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
  for(const m of S.pMissiles){
    ctx.save();
    for(const s of m.smoke){
      if(s.life<=0)continue;
      ctx.globalAlpha=Math.min(0.45,s.life*0.5);
      ctx.fillStyle='rgb(150,150,150)';
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    fxGlow(m.x-Math.cos(m.ang)*7,m.y-Math.sin(m.ang)*7,16,'255,170,80',0.6);
  }
  for(const b of S.bombs){if(b.t>=b.delay)fxGlow(b.x,b.y,12,'255,205,90',0.4);}
}

/* Draws every actor in 3D. Returns false if it could not (caller then draws the 2D bodies). */
function bd3DrawActors(){
  if(bd3a.failed||!bd3.cam)return false;
  const r=window.__LLM2WMD_BD3R;
  if(!r)return false;
  try{
    if(!bd3a.scene)bd3aBuild();
    const P=bd3a.pools,M=bd3a.M,t=bd3.t,X=function(x){return x-W/2;},Y=function(y){return H/2-y;};
    for(const m of S.missiles){
      if(m.type==='civilian'){
        const c=bd3aTake(P.civilian),open=!!m.parachuteOpen;
        c.g.position.set(X(m.x),Y(m.y),0);
        c.chute.visible=open;
        if(open){c.g.rotation.z=Math.sin(t*0.003+m.id)*0.12;c.person.rotation.z=0;c.arms[0].rotation.z=-2.7;c.arms[1].rotation.z=2.7;}
        else{c.g.rotation.z=0;c.person.rotation.z=Math.sin(t*0.01+m.id)*0.5;c.arms[0].rotation.z=-1.2+Math.sin(t*0.03+m.id);c.arms[1].rotation.z=1.2-Math.sin(t*0.03+m.id);}
        c.g.rotation.y=Math.sin(t*0.0013+m.id)*0.5;
      }else if(m.type==='drone'){
        const d=bd3aTake(P.drone),team=m.team==='friendly'?'friendly':'hostile';
        d.g.position.set(X(m.x),Y(m.y)+2,0);
        d.body.material=M.droneBody[team];
        const hd=bd3aHeading(m),lean=Math.max(-0.35,Math.min(0.35,Math.cos(hd)*(m.trail&&m.trail.length?0.35:0)));
        d.g.rotation.z=d.g.rotation.z*0.85-lean*0.15;
        d.tilt.rotation.y=t*0.0008+m.id;
        for(let k=0;k<4;k++){const ro=d.rotors[k];ro.disc.material=M.disc[team];ro.r.children[1].rotation.y=t*(k%2?0.06:-0.06);}
        const blink=team==='hostile'?(Math.sin(S.tick*0.02+m.id)>0):true;
        d.lamp.material=blink?M.lampOn[team]:M.lampOff;
      }else{
        const w=bd3aTake(P.warhead),hd=bd3aHeading(m);
        const dx=Math.cos(hd),dy=-Math.sin(hd);
        w.g.position.set(X(m.x)+dx*3,Y(m.y)+dy*3,0);
        w.g.rotation.z=Math.atan2(dy,dx)-Math.PI/2;
        w.spin.rotation.y=t*0.004+m.id;
        const fl=1.6+Math.random()*1.4;
        w.flame.scale.set(1,fl,1);w.flame.position.y=-3.25-fl/2;
      }
    }
    for(const m of S.pMissiles){
      const p=bd3aTake(P.pmissile);
      p.g.position.set(X(m.x),Y(m.y),0);
      p.g.rotation.z=-m.ang;
      p.spin.rotation.x=t*0.012;
      const fl=4+Math.random()*4;
      p.flame.scale.set(2.6,fl,2.6);p.flame.position.x=-7-fl/2;
    }
    for(const b of S.bombs){
      if(b.t<b.delay)continue;
      const o=bd3aTake(P.bomb);
      o.g.position.set(X(b.x),Y(b.y),0);
      o.g.rotation.z=Math.sin(t*0.02+(b.i||0))*0.12;
      o.tilt.rotation.y=t*0.004+(b.i||0);
    }
    for(const e of S.explosions){
      const a=Math.max(0,e.life);
      if(a<=0.02)continue;
      const f=bd3aTake(P.fireball);
      f.g.position.set(X(e.x),Y(e.y),0);
      f.outer.material.color.set(e.color||'#ff7a33');
      f.outer.material.opacity=a*0.45;
      f.outer.scale.setScalar(Math.max(2,e.r*0.72));
      f.outer.rotation.set(t*0.002,t*0.003,0);
      f.core.material.opacity=a*0.85;
      f.core.scale.setScalar(Math.max(1.5,e.r*0.36*(0.35+a*0.65)));
      f.ring.material.opacity=a*0.5;
      f.ring.scale.setScalar(Math.max(3,e.r*1.45));
    }
    for(const k in P)bd3aHideRest(P[k]);
    r.render(bd3a.scene,bd3.cam);
    ctx.drawImage(r.domElement,0,0,W,H);
    return true;
  }catch(e){
    bd3a.failed=true;
    if(window.console)console.warn('3D actors off:',e);
    return false;
  }
}
