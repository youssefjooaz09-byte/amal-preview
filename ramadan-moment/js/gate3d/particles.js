/* Gate 3D — golden dust. One InstancedMesh, animated on the CPU with a tiny budget. */
(function () {
  'use strict';
  function dustTexture() {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d');
    var rad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rad.addColorStop(0, 'rgba(255,235,190,1)');
    rad.addColorStop(0.35, 'rgba(201,164,92,0.55)');
    rad.addColorStop(1, 'rgba(201,164,92,0)');
    g.fillStyle = rad; g.fillRect(0, 0, 64, 64);
    var t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
  }
  function Particles(scene, count, opts) {
    opts = opts || {};
    this.count = count;
    this.spread = opts.spread || { x: 60, y: 34, z: 110 };
    this.base = opts.base || { x: 0, y: 4, z: -30 };
    var geo = new THREE.PlaneGeometry(0.42, 0.42);
    var mat = new THREE.MeshBasicMaterial({
      map: dustTexture(), color: 0xd8b877, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.frustumCulled = false;
    this.dummy = new THREE.Object3D();
    this.data = [];
    for (var i = 0; i < count; i++) {
      var p = {
        x: (Math.random() - 0.5) * this.spread.x,
        y: Math.random() * this.spread.y,
        z: (Math.random() - 0.5) * this.spread.z,
        s: 0.35 + Math.random() * 0.9,
        v: 0.18 + Math.random() * 0.5,
        ph: Math.random() * Math.PI * 2
      };
      this.data.push(p);
      this._place(i, p, 0);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    scene.add(this.mesh);
  }
  Particles.prototype._place = function (i, p, t) {
    var d = this.dummy;
    d.position.set(p.x + Math.sin(t * 0.5 + p.ph) * 1.2, p.y + this.base.y, p.z + this.base.z);
    d.scale.setScalar(p.s);
    d.rotation.z = t * 0.2 + p.ph;
    d.updateMatrix();
    this.mesh.setMatrixAt(i, d.matrix);
  };
  Particles.prototype.update = function (dt, t) {
    var n = this.count;
    for (var i = 0; i < n; i++) {
      var p = this.data[i];
      p.y += p.v * dt * 1.6;
      if (p.y > this.spread.y) p.y = 0;
      this._place(i, p, t);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  };
  Particles.prototype.opacity = function (v) { this.mesh.material.opacity = v; };
  Particles.prototype.dispose = function () {
    this.mesh.geometry.dispose();
    if (this.mesh.material.map) this.mesh.material.map.dispose();
    this.mesh.material.dispose();
  };
  window.G3Particles = Particles;
})();
