/* Gate 3D — optional sound. Synthesised ambient + gate chime, WebAudio only, never autoplay. */
(function () {
  'use strict';
  function AudioManager() {
    this.ctx = null; this.master = null; this.ambient = null; this.on = false;
  }
  AudioManager.prototype._ensure = function () {
    if (this.ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { this.ctx = new AC(); } catch (e) { return false; }
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0;
    this.master.connect(this.ctx.destination);
    return true;
  };
  AudioManager.prototype.start = function () {
    if (!this._ensure()) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.ambient) {
      var g = this.ctx.createGain(); g.gain.value = 0.055;
      var filt = this.ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 620;
      var o1 = this.ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 110;
      var o2 = this.ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 165.5;
      var o3 = this.ctx.createOscillator(); o3.type = 'triangle'; o3.frequency.value = 220.5;
      var g3 = this.ctx.createGain(); g3.gain.value = 0.25;
      o1.connect(filt); o2.connect(filt); o3.connect(g3); g3.connect(filt);
      filt.connect(g); g.connect(this.master);
      o1.start(); o2.start(); o3.start();
      this.ambient = g;
    }
    this.on = true;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 1.2);
    return true;
  };
  AudioManager.prototype.stop = function () {
    this.on = false;
    if (!this.ctx) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.5);
  };
  AudioManager.prototype.chime = function () {
    if (!this.ctx || !this.on) return;
    var t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach(function (f, i) {
      var o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      var g = this.ctx.createGain(); g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.14, t + i * 0.08 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 2.2);
      o.connect(g); g.connect(this.master);
      o.start(t + i * 0.08); o.stop(t + i * 0.08 + 2.3);
    }, this);
  };
  AudioManager.prototype.dispose = function () {
    try { if (this.ctx) this.ctx.close(); } catch (e) {}
    this.ctx = null; this.on = false;
  };
  window.G3Audio = AudioManager;
})();
