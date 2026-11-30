/* Hero warhead — a slowly turning 3D "GPU warhead" behind the timeline title.
   Dark theme: glowing metal. Simple theme: ink line drawing. three.js is fetched lazily, only when the hero is on screen.
   Built entirely from code (no model file). */
(function () {
  'use strict';

  var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var hero, canvas, started = false, loading = false;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isSimple() { return document.body.classList.contains('simple-mode'); }

  function loadThree(cb) {
    if (window.THREE) return cb();
    if (loading) return;
    loading = true;
    var s = document.createElement('script');
    s.src = THREE_URL;
    s.async = true;
    s.onload = cb;
    s.onerror = function () { loading = false; };
    document.head.appendChild(s);
  }

  /* ---------- canvas textures ---------- */

  // Exposed circuit band: dark PCB, orange traces, a central die.
  function circuitTexture(THREE, light) {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = light ? '#f3efe7' : '#0b0b10'; g.fillRect(0, 0, 1024, 256);
    var rnd = mulberry(7);
    g.lineCap = 'square';
    for (var i = 0; i < 140; i++) {
      var x = rnd() * 1024, y = rnd() * 256;
      var len = 30 + rnd() * 160;
      var hot = rnd() > 0.82, al = 0.35 + rnd() * 0.6;
      g.strokeStyle = light ? (hot ? 'rgba(14,11,8,.85)' : 'rgba(224,120,32,' + al + ')')
                            : (hot ? 'rgba(255,85,85,.9)' : 'rgba(255,190,90,' + al + ')');
      g.lineWidth = rnd() > 0.7 ? 3 : 1.5;
      g.beginPath(); g.moveTo(x, y);
      var horiz = rnd() > 0.4;
      var x2 = horiz ? x + len : x, y2 = horiz ? y : y + len * 0.4;
      g.lineTo(x2, y2);
      g.lineTo(x2 + 14, y2 + (rnd() > 0.5 ? 14 : -14));
      g.stroke();
      g.fillStyle = g.strokeStyle;
      g.fillRect(x2 + 12, y2 + (y2 > y ? 12 : -16), 5, 5);
    }
    // dies around the band (it wraps, so several)
    for (var d = 0; d < 4; d++) {
      var cx = 128 + d * 256;
      g.fillStyle = light ? '#e8e1d3' : '#16161e'; g.fillRect(cx - 52, 76, 104, 104);
      g.strokeStyle = light ? 'rgba(14,11,8,.9)' : 'rgba(255,201,106,.9)'; g.lineWidth = 3; g.strokeRect(cx - 52, 76, 104, 104);
      var grd = g.createRadialGradient(cx, 128, 2, cx, 128, 40);
      if (light) { grd.addColorStop(0, '#e07820'); grd.addColorStop(0.6, 'rgba(224,120,32,.55)'); grd.addColorStop(1, 'rgba(224,120,32,0)'); }
      else { grd.addColorStop(0, '#fff1c8'); grd.addColorStop(0.35, '#ff9a3a'); grd.addColorStop(1, 'rgba(255,60,30,0)'); }
      g.fillStyle = grd; g.fillRect(cx - 44, 84, 88, 88);
      g.fillStyle = light ? 'rgba(14,11,8,.8)' : 'rgba(255,201,106,.8)';
      for (var p = 0; p < 9; p++) {
        g.fillRect(cx - 46 + p * 11, 66, 4, 10); g.fillRect(cx - 46 + p * 11, 180, 4, 10);
      }
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    return t;
  }

  // Casing: gunmetal with panel lines and a stencilled designation.
  function casingTexture(THREE, light) {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = light ? '#f3efe7' : '#2a2b33'; g.fillRect(0, 0, 1024, 512);
    var rnd = mulberry(3);
    for (var i = 0; i < (light ? 0 : 2200); i++) { // grime / speckle
      g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '0,0,0' : '255,255,255') + ',' + (rnd() * 0.05) + ')';
      g.fillRect(rnd() * 1024, rnd() * 512, 2 + rnd() * 6, 1 + rnd() * 3);
    }
    g.strokeStyle = light ? 'rgba(14,11,8,.7)' : 'rgba(0,0,0,.55)'; g.lineWidth = light ? 2 : 3;
    [170, 340].forEach(function (y) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); });
    for (var x = 0; x < 1024; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
    g.fillStyle = light ? 'rgba(14,11,8,.7)' : 'rgba(0,0,0,.6)';
    for (var r = 0; r < 1024; r += 32) { g.beginPath(); g.arc(r + 16, 178, 3, 0, 7); g.fill(); g.beginPath(); g.arc(r + 16, 332, 3, 0, 7); g.fill(); }
    g.save();
    g.translate(512, 255);
    g.font = 'bold 64px "Share Tech Mono", monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = light ? '#0e0b08' : 'rgba(255,201,106,.85)';
    g.fillText('LLM-2 // WMD', 0, -10);
    g.font = '26px "Share Tech Mono", monospace';
    g.fillStyle = light ? 'rgba(14,11,8,.6)' : 'rgba(221,228,236,.55)';
    g.fillText('INFERENCE PAYLOAD  ·  DO NOT PROMPT', 0, 44);
    g.restore();
    g.fillStyle = light ? '#e07820' : 'rgba(255,85,85,.85)';
    g.fillRect(0, 150, 1024, 12);
    return new THREE.CanvasTexture(c);
  }

  function glowTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,190,110,1)');
    grd.addColorStop(0.3, 'rgba(255,110,50,.45)');
    grd.addColorStop(1, 'rgba(255,40,20,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- Simple theme: ink drawing on paper ---------- */

  var PAPER = [0xf3 / 255, 0xef / 255, 0xe7 / 255], INK = [0x0e / 255, 0x0b / 255, 0x08 / 255];

  // Flat paper (or a light texture) with an ink rim wherever the surface turns away from you.
  function inkMaterial(THREE, map) {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      uniforms: {
        map: { value: map || null }, useMap: { value: map ? 1 : 0 },
        paper: { value: new THREE.Vector3(PAPER[0], PAPER[1], PAPER[2]) },
        ink: { value: new THREE.Vector3(INK[0], INK[1], INK[2]) }
      },
      vertexShader: [
        'varying vec3 vN; varying vec3 vV; varying vec2 vUv;',
        'void main(){ vUv = uv; vN = normalize(normalMatrix * normal);',
        ' vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz);',
        ' gl_Position = projectionMatrix * mv; }'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D map; uniform float useMap; uniform vec3 paper; uniform vec3 ink;',
        'varying vec3 vN; varying vec3 vV; varying vec2 vUv;',
        'void main(){ vec3 base = useMap > 0.5 ? texture2D(map, vUv).rgb : paper;',
        ' float d = abs(dot(normalize(vN), normalize(vV)));',
        ' float rim = 1.0 - smoothstep(0.24, 0.42, d);',
        ' base *= 0.8 + 0.2 * d;',
        ' gl_FragColor = vec4(mix(base, ink, rim), 1.0); }'
      ].join('\n')
    });
  }

  // Give every mesh a paper material + crisp ink edges, and remember both looks.
  function prepareLooks(THREE, warhead) {
    var casingLight = casingTexture(THREE, true);
    var circuitLight = circuitTexture(THREE, true);
    circuitLight.wrapS = THREE.RepeatWrapping;
    var lineMat = new THREE.LineBasicMaterial({ color: 0x0e0b08 });
    var meshes = [];
    warhead.traverse(function (o) { if (o.isMesh) meshes.push(o); });
    meshes.forEach(function (m) {
      var map = m.material.map === warhead.userData.circuitTex ? circuitLight
              : (m.material.map ? casingLight : null);
      m.userData.dark = m.material;
      m.userData.light = inkMaterial(THREE, map);
      var edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), lineMat);
      edges.visible = false;
      m.add(edges);
      m.userData.edges = edges;
    });
    warhead.userData.meshes = meshes;
    warhead.userData.circuitLight = circuitLight;
  }

  function applyLook(warhead, simple) {
    warhead.userData.meshes.forEach(function (m) {
      m.material = simple ? m.userData.light : m.userData.dark;
      m.userData.edges.visible = simple;
    });
    warhead.userData.glow.visible = !simple;
  }

  /* ---------- the model ---------- */

  function buildWarhead(THREE) {
    var group = new THREE.Group();

    var metal = new THREE.MeshStandardMaterial({ map: casingTexture(THREE), metalness: 0.75, roughness: 0.42, color: 0x5a5b63 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x1b1c22, metalness: 0.8, roughness: 0.35 });
    var circuitTex = circuitTexture(THREE);
    var circuit = new THREE.MeshStandardMaterial({
      map: circuitTex, emissiveMap: circuitTex, emissive: 0xffffff, emissiveIntensity: 1.1,
      metalness: 0.3, roughness: 0.6
    });

    // Lathe profile along +Y: nose (top) → body → tail cone. Radius, height.
    var pts = [];
    var R = 1;
    // nose ogive
    for (var i = 0; i <= 18; i++) {
      var t = i / 18;
      pts.push(new THREE.Vector2(R * Math.sin(t * Math.PI / 2) * 0.98 + 0.001, 4.2 - t * 1.9));
    }
    pts.push(new THREE.Vector2(R, 2.0));
    // circuit band sits between 0.55 and 1.45 (separate mesh); body continues
    pts.push(new THREE.Vector2(R, -1.6));
    // tail taper
    pts.push(new THREE.Vector2(R * 0.92, -2.0));
    pts.push(new THREE.Vector2(R * 0.55, -3.1));
    pts.push(new THREE.Vector2(R * 0.5, -3.25));
    pts.push(new THREE.Vector2(0.001, -3.25));
    var body = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), metal);
    group.add(body);

    // glowing circuit band, slightly proud of the casing
    var band = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.015, R * 1.015, 0.95, 64, 1, true), circuit);
    band.position.y = 0.95;
    group.add(band);
    [0.47, 1.43].forEach(function (y) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.03, 0.045, 10, 64), dark);
      ring.rotation.x = Math.PI / 2; ring.position.y = y;
      group.add(ring);
    });

    // nose fuse
    var fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.32, 16), dark);
    fuse.position.y = 4.35;
    group.add(fuse);

    // heatsink fins wrapping the rear body (it runs hot)
    for (var f = 0; f < 24; f++) {
      var fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.75, 0.16), dark);
      var a = f / 24 * Math.PI * 2;
      fin.position.set(Math.cos(a) * 1.06, -0.55, Math.sin(a) * 1.06);
      fin.rotation.y = -a;
      group.add(fin);
    }

    // tail fins + ring
    var finShape = new THREE.Shape();
    finShape.moveTo(0, 0); finShape.lineTo(1.25, -0.55); finShape.lineTo(1.25, -1.55); finShape.lineTo(0, -1.45); finShape.lineTo(0, 0);
    var finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: false });
    for (var k = 0; k < 4; k++) {
      var tf = new THREE.Mesh(finGeo, dark);
      var wrap = new THREE.Group();
      tf.position.set(0.45, -1.75, -0.025);
      wrap.add(tf);
      wrap.rotation.y = k * Math.PI / 2 + Math.PI / 4;
      group.add(wrap);
    }
    var tailRing = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 0.55, 48, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x1b1c22, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide }));
    tailRing.position.y = -3.0;
    group.add(tailRing);

    // fake bloom around the band
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE), color: 0xffffff, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, opacity: 0.55
    }));
    glow.scale.set(5.5, 3.2, 1);
    glow.position.y = 0.95;
    group.add(glow);

    group.userData = { circuit: circuit, glow: glow, circuitTex: circuitTex };
    return group;
  }

  /* ---------- scene ---------- */

  function start() {
    if (started) return;
    started = true;
    var THREE = window.THREE;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (e) { canvas.remove(); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputEncoding = THREE.sRGBEncoding;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 15);

    scene.add(new THREE.HemisphereLight(0x8899bb, 0x110508, 0.25));
    var key = new THREE.DirectionalLight(0xffc96a, 0.75); key.position.set(5, 6, 6); scene.add(key);
    var rim = new THREE.DirectionalLight(0xff5555, 1.4); rim.position.set(-6, -2, -5); scene.add(rim);
    var fill = new THREE.PointLight(0xff8a3a, 0.8, 12); fill.position.set(0, 0, 3); scene.add(fill);

    var warhead = buildWarhead(THREE);
    prepareLooks(THREE, warhead);
    var look = null, baseY = 0;
    var pivot = new THREE.Group();
    pivot.add(warhead);
    pivot.rotation.z = -1.15;   // lying nose-down-right, like a falling bomb
    pivot.rotation.x = 0.25;
    scene.add(pivot);

    var mouseX = 0, mouseY = 0, tiltX = 0, tiltY = 0;
    window.addEventListener('pointermove', function (e) {
      mouseX = (e.clientX / window.innerWidth - 0.5);
      mouseY = (e.clientY / window.innerHeight - 0.5);
    }, { passive: true });

    function resize() {
      var w = hero.clientWidth, h = hero.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      layout();
    }
    // Dark: centred behind the title. Simple (wide screens): off to the right, in the empty space.
    function layout() {
      var w = hero.clientWidth, h = hero.clientHeight, aspect = w / h;
      var narrow = aspect < 0.9;
      camera.position.z = narrow ? 27 : 20;
      var halfW = camera.position.z * Math.tan(camera.fov * Math.PI / 360) * aspect;
      pivot.position.x = (look === 'simple' && !narrow) ? halfW * 0.42 : 0;
      pivot.scale.setScalar(look === 'simple' && !narrow ? 0.85 : 1);
      baseY = (look === 'simple' && !narrow) ? -0.9 : 0;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();

    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);
    }

    var t0 = performance.now(), last = -1;
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      var want = isSimple() ? 'simple' : 'dark';
      if (want !== look) { look = want; applyLook(warhead, look === 'simple'); layout(); }
      if (hero.clientWidth !== last) { last = hero.clientWidth; resize(); }
      var t = (now - t0) / 1000;
      var scrollSpin = (window.scrollY || 0) * 0.004;
      warhead.rotation.y = (reduceMotion ? 0.6 : t * 0.35) + scrollSpin;
      tiltX += (mouseY * 0.25 - tiltX) * 0.05;
      tiltY += (mouseX * 0.35 - tiltY) * 0.05;
      pivot.rotation.x = 0.25 + tiltX;
      pivot.rotation.y = tiltY;
      pivot.position.y = baseY + (reduceMotion ? 0 : Math.sin(t * 0.8) * 0.12);
      var pulse = 0.6 + Math.sin(t * 2.2) * 0.2;
      warhead.userData.circuit.emissiveIntensity = pulse;
      warhead.userData.glow.material.opacity = 0.35 + pulse * 0.2;
      warhead.userData.circuitTex.offset.x = warhead.userData.circuitLight.offset.x = reduceMotion ? 0 : -t * 0.01;
      renderer.render(scene, camera);
      canvas.classList.add('ready');
    }
    requestAnimationFrame(frame);
  }

  function init() {
    hero = document.querySelector('#page-timeline .hero');
    if (!hero) return;
    canvas = document.createElement('canvas');
    canvas.className = 'hero-warhead';
    canvas.setAttribute('aria-hidden', 'true');
    var grid = hero.querySelector('.hgrid');
    if (grid && grid.nextSibling) hero.insertBefore(canvas, grid.nextSibling);
    else hero.insertBefore(canvas, hero.firstChild);

    function maybeStart() {
      if (started || !hero.offsetParent) return;
      loadThree(start);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) maybeStart(); }).observe(hero);
    }
    // tab may change later
    new MutationObserver(maybeStart).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    maybeStart();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
