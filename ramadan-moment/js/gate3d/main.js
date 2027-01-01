/* Gate 3D — boot, render loop, quality, teardown. Falls back to the CSS scenes when WebGL is unavailable. */
(function () {
  'use strict';
  var lantern = null, root = null, renderer = null, scene = null, cam = null, env = null, gate = null, particles = null,
    ui = null, audio = null, manager = null, props = [], raf = 0, clock = null, running = false, paused = false,
    lastT = 0, mounted = false;

  function webglOK() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
  function available() { return !!(window.THREE && window.gsap && webglOK()); }

  function shadowTexture() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d');
    var rad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rad.addColorStop(0, 'rgba(0,0,0,0.85)');
    rad.addColorStop(0.55, 'rgba(0,0,0,0.35)');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rad; g.fillRect(0, 0, 128, 128);
    var t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
  }
  function buildRoot() {
    var r = document.createElement('div');
    r.id = 'g3root';
    document.body.appendChild(r);
    return r;
  }
  function mount() {
    var cfg = G3Perf.cfg();
    root = buildRoot();
    renderer = new THREE.WebGLRenderer({ antialias: cfg.aa, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(cfg.dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x071426, 1);
    root.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    cam = new G3Camera(renderer);
    env = new G3Environment(scene, cfg);
    particles = new G3Particles(scene, cfg.particles, {});
    gate = new G3Gate(scene);
    props = G3Scene.SECTIONS.map(function (s, i) {
      var g = G3Props.build(s[0]);
      g.scale.setScalar(s[0] === 'fiqh' || s[0] === 'library' ? 0.52 : 0.68);
      g.position.set(i % 2 ? 5.6 : -5.6, 0, -4 - i * 3.0);
      g.updateMatrixWorld(true);
      var bb = new THREE.Box3().setFromObject(g);
      g.position.y = 0.04 - bb.min.y;               /* stands on the floor */
      var size = new THREE.Vector3(); bb.getSize(size);
      g.userData.size = size;
      g.visible = false;
      g.userData.baseScale = g.scale.x;
      scene.add(g);
      var sh = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({
        map: shadowTexture(), transparent: true, opacity: 0.6, depthWrite: false, color: 0x000000
      }));
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(g.position.x, 0.03, g.position.z);
      sh.visible = false;
      scene.add(sh);
      g.userData.shadow = sh;
      return g;
    });
    audio = new G3Audio();
    ui = new G3UI(root, {
      onSound: toggleSound,
      onPause: function () { paused = manager.toggle(); ui.pauseState(paused); },
      onSceneSkip: function () { manager.skipScene(); },
      onSkip: function () { close(true); },
      onGoal: onGoal,
      onEnter: function () { close(false); }
    });
    ui.soundState(false);
    manager = new G3Scene({
      scene: scene, cam: cam, env: env, gate: gate, particles: particles, ui: ui, audio: audio, props: props,
      onEnd: function () {}
    });
    lantern = new THREE.PointLight(0xffd9a0, 30, 70, 2);
    scene.add(lantern);
    clock = new THREE.Clock();
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    mounted = true;
  }
  function onResize() {
    if (!renderer) return;
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    cam.resize(window.innerWidth, window.innerHeight);
  }
  function onVis() {
    if (document.hidden) { stopLoop(); }
    else if (mounted && !paused) { startLoop(); }
  }
  function startLoop() {
    if (raf) return;
    running = true;
    clock.getDelta();
    raf = requestAnimationFrame(tick);
  }
  function stopLoop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function tick() {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    var dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    env.update(dt, t);
    particles.update(dt, t);
    cam.update();
    if (lantern) lantern.position.set(cam.camera.position.x, cam.camera.position.y + 4, cam.camera.position.z - 8);
    if (manager) ui.progress(manager.progress());
    G3Perf.sample(dt, function (tier) {
      if (renderer) renderer.setPixelRatio(G3Perf.cfg().dpr);
    });
    renderer.render(scene, cam.camera);
  }
  function onGoal(key, btn) {
    var saved = G3Storage.goals(), i = saved.indexOf(key);
    if (i > -1) saved.splice(i, 1); else saved.push(key);
    G3Storage.setGoals(saved);
    btn.classList.toggle('on', saved.indexOf(key) > -1);
    ui.toast(saved.length ? 'سُجّل هدفك — تقدر تعدّله في أي وقت من «رحلتي».' : 'تقدر تختار أكتر من هدف، أو تتخطى الخطوة.');
    if (audio && audio.on) audio.chime();
  }
  function toggleSound() {
    if (!audio) return;
    if (audio.on) { audio.stop(); ui.soundState(false); G3Storage.setSound(false); }
    else { if (audio.start()) { ui.soundState(true); G3Storage.setSound(true); ui.hideHint(); } }
  }
  function close(bySkip) {
    if (window.G3Storage) G3Storage.markSeen();
    teardown();
  }
  function teardown() {
    stopLoop();
    if (manager) manager.dispose();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    if (env) env.dispose();
    if (gate) gate.dispose();
    if (particles) particles.dispose();
    props.forEach(function (g) {
      g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    });
    if (window.G3Props) G3Props.disposeMats();
    if (audio) audio.dispose();
    if (renderer) { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); }
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = renderer = scene = cam = env = gate = particles = ui = audio = manager = null;
    props = []; mounted = false; paused = false;
    document.documentElement.style.overflow = '';
    if (window.G3Storage) G3Storage.markSeen();
    document.dispatchEvent(new CustomEvent('g3:closed'));
  }
  function play(opts) {
    opts = opts || {};
    if (mounted) { manager.tl.restart(); return true; }
    if (!available()) {
      if (window.RMC && RMC.play) { RMC.play({ force: !!opts.force }); return true; }
      return false;
    }
    document.documentElement.style.overflow = 'hidden';
    try {
      mount();
      if (G3Storage.sound()) { /* sound still waits for a user gesture */ }
      manager.play();
      startLoop();
      if (/[?&]g3debug=1/.test(location.search)) debugOverlay();
      return true;
    } catch (e) {
      try { teardown(); } catch (e2) {}
      if (window.RMC && RMC.play) { RMC.play({ force: !!opts.force }); return true; }
      return false;
    }
  }
  function debugOverlay() {
    var d = document.createElement('div');
    d.id = 'g3dbg';
    d.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;background:rgba(0,0,0,.62);color:#F3EBDD;font:11px/1.5 monospace;padding:6px 8px;border-radius:8px;direction:ltr;pointer-events:none;white-space:pre';
    document.body.appendChild(d);
    var frames = 0, t0 = performance.now(), fps = 0;
    (function loop() {
      frames++;
      var now = performance.now();
      if (now - t0 >= 500) {
        fps = Math.round(frames * 1000 / (now - t0));
        frames = 0; t0 = now;
        var mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : '-';
        var info = renderer ? renderer.info.render : { calls: '-', triangles: '-' };
        d.textContent = 'fps ' + fps + ' | tier ' + G3Perf.tier() + ' | dpr ' + (renderer ? renderer.getPixelRatio() : '-') +
          '\ncalls ' + info.calls + ' | tris ' + info.triangles + ' | heap ' + mem + 'MB';
      }
      requestAnimationFrame(loop);
    })();
  }
  window.GATE3D = {
    available: available,
    play: play,
    stop: function () { if (mounted) teardown(); },
    isOpen: function () { return mounted; },
    tier: function () { return G3Perf.tier(); }
  };
  /* test hook: ?gate3d=1 plays without touching the saved flag */
  try {
    if (/[?&]gate3d=1/.test(location.search)) {
      var boot = function () { setTimeout(function () { play({ force: true }); }, 500); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
      else boot();
    }
  } catch (e) {}
})();
