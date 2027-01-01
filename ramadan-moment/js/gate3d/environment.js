/* Gate 3D — the world: night sky, stars, crescent moon, floor, colonnade, lights. */
(function () {
  'use strict';
  function glowTexture(inner, outer) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d');
    var rad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rad.addColorStop(0, inner); rad.addColorStop(0.4, outer); rad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rad; g.fillRect(0, 0, 128, 128);
    var t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
  }
  function Environment(scene, cfg) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.disposables = [];
    scene.add(this.group);
    scene.fog = new THREE.FogExp2(0x071426, 0.014);
    this._sky();
    this._stars(cfg.stars);
    this._moon();
    this._floor();
    this._colonnade(cfg.archRows);
    this._lights();
    this._spill();
  }
  Environment.prototype._sky = function () {
    var geo = new THREE.SphereGeometry(420, 32, 24);
    var mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x162f4c) },
        mid: { value: new THREE.Color(0x0b1b2e) },
        bot: { value: new THREE.Color(0x050a12) },
        glow: { value: new THREE.Color(0x1d3c5c) }
      },
      vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'varying vec3 vP;uniform vec3 top;uniform vec3 mid;uniform vec3 bot;uniform vec3 glow;void main(){float h=clamp(vP.y/420.0*0.5+0.5,0.0,1.0);vec3 c=h<0.5?mix(bot,mid,h*2.0):mix(mid,top,(h-0.5)*2.0);float band=exp(-pow((h-0.5)*7.0,2.0));c+=glow*band*0.55;gl_FragColor=vec4(c,1.0);}'
    });
    var m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    this.group.add(m); this.sky = m;
    this.disposables.push(geo, mat);
  };
  Environment.prototype._stars = function (count) {
    var pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      var r = 120 + Math.random() * 220;
      var th = Math.random() * Math.PI * 2;
      var ph = Math.acos(Math.random() * 0.9);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) * 0.75 + 12;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({ color: 0xf3ebdd, size: 1.5, sizeAttenuation: true, transparent: true, opacity: 0.0, depthWrite: false, fog: false });
    var p = new THREE.Points(geo, mat);
    p.frustumCulled = false;
    this.group.add(p);
    this.stars = p;
    this.disposables.push(geo, mat);
  };
  Environment.prototype._moon = function () {
    var g = new THREE.Group();
    /* crescent built as a shape: outer arc minus an offset inner arc */
    var R = 9, r = 8.2, dx = 3.4, dy = 1.2;
    var shape = new THREE.Shape();
    shape.absarc(0, 0, R, Math.PI * 0.42, Math.PI * 1.58, false);
    shape.absarc(dx, dy, r, Math.PI * 1.58, Math.PI * 0.42, true);
    shape.closePath();
    var geo = new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 2, curveSegments: 48 });
    var mat = new THREE.MeshStandardMaterial({ color: 0xf0d79a, emissive: 0xc9a45c, emissiveIntensity: 1.15, roughness: 0.45, metalness: 0.25 });
    var cres = new THREE.Mesh(geo, mat);
    var glowGeo = new THREE.PlaneGeometry(64, 64);
    var glowMat = new THREE.MeshBasicMaterial({ map: glowTexture('rgba(240,215,154,0.42)', 'rgba(201,164,92,0.12)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    var glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.z = -3;
    g.add(glow, cres);
    g.position.set(-13, 63, -150);
    g.rotation.z = 0.35;
    g.scale.setScalar(0.001);
    this.group.add(g);
    this.moon = g;
    this.disposables.push(geo, mat, glowGeo, glowMat);
  };
  Environment.prototype._floor = function () {
    var geo = new THREE.PlaneGeometry(700, 700, 1, 1);
    var mat = new THREE.MeshStandardMaterial({ color: 0x0b1c30, roughness: 0.3, metalness: 0.6 });
    var m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.4;
    this.group.add(m);
    /* soft sheen to read as a wet-polished floor without a reflector pass */
    var sg = new THREE.PlaneGeometry(300, 300);
    var sm = new THREE.MeshBasicMaterial({ map: glowTexture('rgba(120,170,220,0.16)', 'rgba(70,110,160,0.05)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    var s = new THREE.Mesh(sg, sm);
    s.rotation.x = -Math.PI / 2;
    s.position.set(0, 0.02, -40);
    this.group.add(s);
    this.disposables.push(geo, mat, sg, sm);
  };
  Environment.prototype._colonnade = function (rows) {
    var colGeo = new THREE.CylinderGeometry(1.05, 1.25, 24, 10, 1);
    var colMat = new THREE.MeshStandardMaterial({ color: 0x12263c, roughness: 0.8, metalness: 0.25 });
    var capGeo = new THREE.BoxGeometry(3.4, 1.1, 3.4);
    var archGeo = new THREE.TorusGeometry(4.6, 0.42, 8, 22, Math.PI);
    var archMat = new THREE.MeshStandardMaterial({ color: 0x2b4a68, roughness: 0.6, metalness: 0.35, emissive: 0x0a1b2c, emissiveIntensity: 0.4 });
    var cols = new THREE.InstancedMesh(colGeo, colMat, rows * 2);
    var caps = new THREE.InstancedMesh(capGeo, colMat, rows * 2);
    var arches = new THREE.InstancedMesh(archGeo, archMat, rows * 2);
    var d = new THREE.Object3D(), i = 0;
    for (var r = 0; r < rows; r++) {
      for (var side = -1; side <= 1; side += 2) {
        var x = side * 15.5, z = 14 - r * 13;
        d.position.set(x, 12, z); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix();
        cols.setMatrixAt(i, d.matrix);
        d.position.set(x, 24.4, z); d.updateMatrix();
        caps.setMatrixAt(i, d.matrix);
        d.position.set(x, 24.9, z); d.rotation.set(0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0); d.updateMatrix();
        arches.setMatrixAt(i, d.matrix);
        i++;
      }
    }
    [cols, caps, arches].forEach(function (m) { m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; });
    this.group.add(cols, caps, arches);
    this.disposables.push(colGeo, colMat, capGeo, archGeo, archMat);
  };
  Environment.prototype._lights = function () {
    this.hemi = new THREE.HemisphereLight(0x35608c, 0x050a12, 1.25);
    this.key = new THREE.DirectionalLight(0xd8b877, 1.05);
    this.key.position.set(40, 70, 30);
    this.fill = new THREE.DirectionalLight(0x5b8dbe, 0.65);
    this.fill.position.set(-50, 30, -20);
    this.spot = new THREE.SpotLight(0xffd9a8, 0, 90, 0.55, 0.6, 1.6);
    this.spot.position.set(0, 18, -44);
    this.spot.target.position.set(0, 0, -22);
    this.group.add(this.spot, this.spot.target);
    this.warm = new THREE.PointLight(0xffcf8f, 55, 190, 2);
    this.warm.position.set(0, 14, -34);
    this.group.add(this.hemi, this.key, this.fill, this.warm);
  };
  Environment.prototype._spill = function () {
    var geo = new THREE.PlaneGeometry(40, 54);
    var mat = new THREE.MeshBasicMaterial({ map: glowTexture('rgba(255,214,160,0.55)', 'rgba(255,196,130,0.16)'), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    var m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.06, -20);
    this.group.add(m);
    this.spill = m;
    this.disposables.push(geo, mat);
  };
  Environment.prototype.update = function (dt, t) {
    if (this.stars) this.stars.material.opacity = 0.55 + Math.sin(t * 1.7) * 0.18;
  };
  Environment.prototype.dispose = function () {
    this.disposables.forEach(function (x) { if (x && x.dispose) x.dispose(); });
    this.group.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
  };
  window.G3Environment = Environment;
})();
