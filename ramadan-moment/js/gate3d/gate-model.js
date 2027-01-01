/* Gate 3D — the architectural gate: frame, carved arch, two doors, inner light. */
(function () {
  'use strict';
  function doorTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 1024;
    var g = c.getContext('2d');
    var grd = g.createLinearGradient(0, 0, 512, 1024);
    grd.addColorStop(0, '#1c3350'); grd.addColorStop(1, '#0e2036');
    g.fillStyle = grd; g.fillRect(0, 0, 512, 1024);
    g.strokeStyle = 'rgba(201,164,92,0.85)'; g.lineWidth = 6;
    g.strokeRect(18, 18, 476, 988);
    g.strokeStyle = 'rgba(201,164,92,0.45)'; g.lineWidth = 3;
    g.strokeRect(40, 40, 432, 944);
    /* eight-point star lattice, drawn geometrically */
    g.strokeStyle = 'rgba(214,178,110,0.72)'; g.lineWidth = 3;
    function star(cx, cy, r) {
      g.beginPath();
      for (var i = 0; i < 16; i++) {
        var a = (Math.PI / 8) * i - Math.PI / 2;
        var rr = i % 2 ? r * 0.55 : r;
        var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath(); g.stroke();
    }
    for (var row = 0; row < 6; row++) {
      for (var col = 0; col < 3; col++) {
        star(128 + col * 128, 130 + row * 152, 46);
      }
    }
    /* vertical ribs so the leaves read as carved doors, not a flat slab */
    g.strokeStyle = 'rgba(201,164,92,0.55)'; g.lineWidth = 4;
    for (var vx = 64; vx < 512; vx += 64) { g.beginPath(); g.moveTo(vx, 44); g.lineTo(vx, 980); g.stroke(); }
    g.strokeStyle = 'rgba(201,164,92,0.85)'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(256, 30); g.lineTo(256, 994); g.stroke();
    var t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
  }
  function Gate(scene) {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, -44);
    this.disposables = [];
    scene.add(this.group);
    var gold = new THREE.MeshStandardMaterial({ color: 0xc9a45c, roughness: 0.35, metalness: 0.9, emissive: 0x8a6a28, emissiveIntensity: 0.7 });
    var stone = new THREE.MeshStandardMaterial({ color: 0x16304c, roughness: 0.8, metalness: 0.25, emissive: 0x0a1c30, emissiveIntensity: 0.45 });
    var W = 11, H = 24;
    var pillarGeo = new THREE.BoxGeometry(2.8, H + 6, 3.6);
    [-1, 1].forEach(function (s) {
      var p = new THREE.Mesh(pillarGeo, stone);
      p.position.set(s * (W + 1.6), (H + 6) / 2, 0);
      this.group.add(p);
    }, this);
    var lintelGeo = new THREE.BoxGeometry(2 * W + 6.4, 1.6, 4);
    var lintel = new THREE.Mesh(lintelGeo, stone);
    lintel.position.set(0, H + 6.1, 0);
    this.group.add(lintel);
    /* pointed arch band built from a shape with a hole */
    var outer = new THREE.Shape();
    outer.moveTo(-W - 1.2, 0);
    outer.lineTo(-W - 1.2, H - 4);
    outer.quadraticCurveTo(-W - 1.2, H + 3.2, 0, H + 5.4);
    outer.quadraticCurveTo(W + 1.2, H + 3.2, W + 1.2, H - 4);
    outer.lineTo(W + 1.2, 0);
    outer.lineTo(W - 0.6, 0);
    outer.lineTo(W - 0.6, H - 4.2);
    outer.quadraticCurveTo(W - 0.6, H + 1.6, 0, H + 3.4);
    outer.quadraticCurveTo(-W + 0.6, H + 1.6, -W + 0.6, H - 4.2);
    outer.lineTo(-W + 0.6, 0);
    outer.lineTo(-W - 1.2, 0);
    var archGeo = new THREE.ExtrudeGeometry(outer, { depth: 3.4, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.14, bevelSegments: 2, curveSegments: 24 });
    var arch = new THREE.Mesh(archGeo, stone);
    arch.position.set(0, 0, -1.7);
    this.group.add(arch);
    /* thin gold line following the whole arch */
    var archPts = [
      new THREE.Vector3(-W - 0.35, 0, 1.8),
      new THREE.Vector3(-W - 0.35, H - 4, 1.8),
      new THREE.Vector3(-W - 0.2, H + 1.6, 1.8),
      new THREE.Vector3(0, H + 4.3, 1.8),
      new THREE.Vector3(W + 0.2, H + 1.6, 1.8),
      new THREE.Vector3(W + 0.35, H - 4, 1.8),
      new THREE.Vector3(W + 0.35, 0, 1.8)
    ];
    var archTrimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 64, 0.13, 8, false);
    var archTrim = new THREE.Mesh(archTrimGeo, gold);
    this.group.add(archTrim);
    var lintelTrimGeo = new THREE.BoxGeometry(2 * W + 2.2, 0.3, 0.3);
    var lintelTrim = new THREE.Mesh(lintelTrimGeo, gold);
    lintelTrim.position.set(0, H + 5.35, 1.8);
    this.group.add(lintelTrim);
    var baseTrimGeo = new THREE.BoxGeometry(2 * W + 2.6, 0.26, 0.26);
    var baseTrim = new THREE.Mesh(baseTrimGeo, gold);
    baseTrim.position.set(0, 0.55, 1.85);
    this.group.add(baseTrim);
    this.disposables.push(archTrimGeo, lintelTrimGeo, baseTrimGeo);

    /* doors: hinged groups so they swing open like real leaves */
    var tex = doorTexture();
    var doorMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.45, emissive: 0x4a729a, emissiveIntensity: 1.15, emissiveMap: tex });
    var doorGeo = new THREE.BoxGeometry(W - 0.5, H - 4.4, 0.7);
    this.doors = [];
    [-1, 1].forEach(function (s) {
      var pivot = new THREE.Group();
      pivot.position.set(s * (W - 0.5) / 2, 0, 0);
      var d = new THREE.Mesh(doorGeo, doorMat);
      d.position.set(-s * (W - 0.5) / 2, (H - 4.4) / 2 + 0.4, 0);
      pivot.add(d);
      this.group.add(pivot);
      this.doors.push({ pivot: pivot, sign: s });
    }, this);
    /* inner warm light behind the doors */
    var innerGeo = new THREE.PlaneGeometry(W * 1.75, H * 0.95);
    var innerMat = new THREE.MeshBasicMaterial({ color: 0xffd7a0, transparent: true, opacity: 0.0, depthWrite: false });
    var inner = new THREE.Mesh(innerGeo, innerMat);
    inner.position.set(0, H * 0.5, -7);
    this.group.add(inner);
    this.inner = inner;
    this.lamp = new THREE.PointLight(0xffcf8f, 0.0, 90, 2);
    this.lamp.position.set(0, H * 0.55, -2);
    this.group.add(this.lamp);
    /* gold trim lines on the frame */
    var trimGeo = new THREE.BoxGeometry(0.28, H - 2, 0.28);
    [-1, 1].forEach(function (s) {
      var t1 = new THREE.Mesh(trimGeo, gold);
      t1.position.set(s * (W + 0.2), (H - 2) / 2, 1.85);
      this.group.add(t1);
    }, this);
    var stepGeo = new THREE.BoxGeometry(W * 2 + 8, 0.7, 7);
    var step = new THREE.Mesh(stepGeo, stone);
    step.position.set(0, 0.1, 3);
    this.group.add(step);
    /* warm light leaking through the door seam and outer edges */
    var seamMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
    var seamGeo = new THREE.PlaneGeometry(0.9, H - 5.2);
    var seam = new THREE.Mesh(seamGeo, seamMat);
    seam.position.set(0, (H - 4.4) / 2 + 0.6, 0.45);
    this.group.add(seam);
    this.seam = seam;
    var edgeGeo = new THREE.PlaneGeometry(0.7, H - 5.2);
    this.edges = [-1, 1].map(function (sx) {
      var m = new THREE.Mesh(edgeGeo, seamMat.clone());
      m.position.set(sx * (W - 0.7), (H - 4.4) / 2 + 0.6, 0.45);
      this.group.add(m);
      return m;
    }, this);
    this.disposables.push(seamGeo, edgeGeo, seamMat);
    this.gold = gold;
    this.disposables.push(stepGeo);
    this.disposables.push(pillarGeo, stone, lintelGeo, archGeo, tex, doorMat, doorGeo, innerGeo, innerMat, trimGeo, gold);
    this.openAmount = 0;
  }
  Gate.prototype.open = function (tl, at, dur) {
    var self = this;
    this.doors.forEach(function (d) {
      var vars = { duration: dur || 3.2, ease: 'power2.inOut' };
      var target = d.sign * 1.85;
      tl.to(d.pivot.rotation, Object.assign({ y: target }, vars), at);
    });
    tl.to(this.lamp, { intensity: 3.6, duration: (dur || 3.2) * 0.9, ease: 'power2.out' }, at);
    tl.to(this.seam.material, { opacity: 0.85, duration: (dur || 3.2) * 0.7 }, at);
    this.edges.forEach(function (e) { tl.to(e.material, { opacity: 0.6, duration: (dur || 3.2) * 0.7 }, at); });
    tl.to(this.inner.material, { opacity: 0.62, duration: (dur || 3.2) * 0.8 }, at);
  };
  Gate.prototype.setGlow = function (v) {
    this.lamp.intensity = v * 2.6;
    this.inner.material.opacity = v * 0.5;
    if (this.seam) this.seam.material.opacity = v * 0.35;
    if (this.edges) this.edges.forEach(function (e) { e.material.opacity = v * 0.22; });
  };
  Gate.prototype.dispose = function () {
    this.group.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
  };
  window.G3Gate = Gate;
})();
