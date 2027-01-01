/* Gate 3D — camera: dolly, orbit-ish moves, look-at targets, desktop-only parallax. */
(function () {
  'use strict';
  function CameraController(renderer) {
    var aspect = renderer.domElement.width / renderer.domElement.height;
    this.camera = new THREE.PerspectiveCamera(56, aspect, 0.1, 900);
    this.state = { x: 0, y: 14, z: 36, tx: 0, ty: 10, tz: 0 };
    this.camera.position.set(0, 14, 36);
    this.camera.lookAt(0, 10, 0);
    this.par = { x: 0, y: 0, on: !(window.G3Perf && G3Perf.mobile()) };
    this._bindParallax();
  }
  CameraController.prototype._bindParallax = function () {
    var self = this;
    if (!this.par.on) return;
    window.addEventListener('pointermove', function (e) {
      self.par.x = (e.clientX / window.innerWidth - 0.5) * 1.6;
      self.par.y = (e.clientY / window.innerHeight - 0.5) * 1.1;
    }, { passive: true });
  };
  CameraController.prototype.moveTo = function (o, tl, at) {
    var d = (o.dur == null ? 4 : o.dur);
    d = window.G3Anim ? G3Anim.dur(d) : d;
    var vars = { duration: d, ease: o.ease || 'power2.inOut' };
    ['x', 'y', 'z', 'tx', 'ty', 'tz'].forEach(function (k) { if (o[k] != null) vars[k] = o[k]; });
    return tl ? tl.to(this.state, vars, at) : gsap.to(this.state, vars);
  };
  CameraController.prototype.resize = function (w, h) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };
  CameraController.prototype.update = function () {
    var s = this.state;
    this.camera.position.x += (s.x + this.par.x - this.camera.position.x) * 0.12;
    this.camera.position.y += (s.y + this.par.y - this.camera.position.y) * 0.12;
    this.camera.position.z += (s.z - this.camera.position.z) * 0.12;
    this.camera.lookAt(s.tx, s.ty, s.tz);
  };
  window.G3Camera = CameraController;
})();
