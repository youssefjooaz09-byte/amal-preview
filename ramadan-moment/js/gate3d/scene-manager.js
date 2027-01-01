/* Gate 3D — scene sequencing. One GSAP timeline drives camera, gate, particles and text. */
(function () {
  'use strict';
  var SECTIONS = [
    ['quran', 'القرآن الكريم', 'آيات تتلوها، وتفسير تتدبره، وختمة تسعى لإتمامها.'],
    ['adhkar', 'الأذكار والأدعية', 'اجعل لسانك عامراً بالذكر، وقلبك قريباً من الدعاء.'],
    ['trip', 'رحلتي في رمضان', 'تابع وردك، نظّم يومك، واجعل لكل يوم أثراً.'],
    ['fiqh', 'موسوعة العلم والفقه', 'تعلّم أحكام الصيام، واكتشف القصص والعبر.'],
    ['quiz', 'المسابقة الرمضانية', 'اختبر معلوماتك، وتعلّم شيئاً جديداً كل يوم.'],
    ['last10', 'العشر الأواخر وقيام الليل', 'استعد لأيام وليالٍ عظيمة، واجعل لها نصيباً من وقتك.'],
    ['salah', 'مواقيت الصلاة', 'كن على موعد مع صلاتك في كل يوم.'],
    ['library', 'المكتبة الإسلامية', 'مساحة للقراءة والمعرفة والانتفاع.'],
    ['cards', 'بطاقات رمضان', 'صمّم وشارك كلمات تحمل الخير.'],
    ['rafiq', 'رفيق رمضان', 'رفيق يساعدك على تنظيم وردك ومهامك الرمضانية.']
  ];
  var GOALS = [
    ['salah', 'المحافظة على الصلاة'],
    ['quran', 'ورد ثابت من القرآن'],
    ['adhkar', 'المحافظة على الأذكار'],
    ['learn', 'تعلّم المزيد عن الدين'],
    ['qurb', 'التقرب إلى الله']
  ];
  var T = { s1: 6, s2: 5, s3: 20, s4: 5, s5: 6 };
  T.total = T.s1 + T.s2 + T.s3 + T.s4 + T.s5; /* 42 */

  function SceneManager(o) {
    this.scene = o.scene; this.cam = o.cam; this.env = o.env; this.gate = o.gate;
    this.particles = o.particles; this.ui = o.ui; this.audio = o.audio; this.props = o.props || [];
    this.onEnd = o.onEnd || function () {};
    this.paused = false;
    this.tl = null;
    this._build();
  }
  SceneManager.prototype._build = function () {
    var self = this, tl = gsap.timeline({ paused: true, onComplete: function () { self._finish(); } });
    var C = this.cam, U = this.ui, G = this.gate, P = this.particles;
    this.tl = tl;
    var t1 = 0, t2 = T.s1, t3 = t2 + T.s2, t4 = t3 + T.s3, t5 = t4 + T.s4;
    this.marks = { s1: 0, s2: t2, s3: t3, s4: t4, s5: t5 };

    /* scene 1 — awakening */
    this.env.hemi.intensity = 0.22; this.env.key.intensity = 0.0; this.env.fill.intensity = 0.0;
    this.env.warm.intensity = 0.0;
    tl.to(this.env.hemi, { intensity: 0.55, duration: T.s1 }, 0);
    tl.to(this.env.warm, { intensity: 22, duration: T.s1 }, 1);
    C.state.x = 0; C.state.y = 16; C.state.z = 34; C.state.tx = 0; C.state.ty = 9; C.state.tz = 0;
    tl.to(this.env.stars.material, { opacity: 0.72, duration: 2.2, ease: 'power1.out' }, 0.2);
    tl.to(this.env.moon.scale, { x: 1, y: 1, z: 1, duration: 3.4, ease: 'power2.out' }, 0.6);
    tl.to(this.env.spill.material, { opacity: 0.95, duration: T.s1 }, 0.4);
    tl.to(this.env.spot, { intensity: 60, duration: T.s1 }, 0.4);
    tl.to(P.mesh.material, { opacity: 0.85, duration: 2.6, ease: 'power1.out' }, 0.8);
    C.moveTo({ z: 22, y: 9, ty: 12, dur: T.s1, ease: 'power1.inOut' }, tl, 0);
    tl.call(function () { U.setText('مَآب', null, true); }, null, 0.4);
    tl.call(function () { U.setText('في أيام تمضي سريعاً...', 'تأتي أيام تحمل معها فرصة جديدة.'); }, null, 3.2);

    /* scene 2 — the world */
    tl.call(function () { U.setText('هنا تبدأ حكاية رمضان...', 'رحلة للعلم والذكر والقرآن والعمل الصالح.'); }, null, t2);
    tl.to(self.env.hemi, { intensity: 1.25, duration: 2.4 }, t2);
    tl.to(self.env.key, { intensity: 1.05, duration: 2.4 }, t2);
    tl.to(self.env.fill, { intensity: 0.65, duration: 2.4 }, t2);
    C.moveTo({ z: 8, y: 7.2, ty: 14, tz: -44, dur: T.s2, ease: 'sine.inOut' }, tl, t2);
    tl.to(G.lamp, { intensity: 1.1, duration: T.s2 * 0.8 }, t2);
    tl.to(G.inner.material, { opacity: 0.22, duration: T.s2 * 0.8 }, t2);

    /* scene 3 — the ten exhibits */
    var step = T.s3 / SECTIONS.length;
    this.props.forEach(function (p, i) {
      var at = t3 + i * step;
      tl.call(function () {
        U.setText(SECTIONS[i][1], SECTIONS[i][2]);
        self.props.forEach(function (q, j) {
          if (j === i) return;
          q.visible = false;
          if (q.userData.shadow) q.userData.shadow.visible = false;
        });
        p.visible = true;
        if (p.userData.shadow) p.userData.shadow.visible = true;
        p.scale.setScalar(0.001);
        var target = p.userData.baseScale || 0.62;
        gsap.to(p.scale, { x: target, y: target, z: target, duration: 0.8, ease: 'back.out(1.4)' });
      }, null, at);
      var sz = p.userData.size || { x: 4, y: 4 };
      var dist = Math.max(sz.y * 1.75, sz.x * 1.9) + 4;
      C.moveTo({ x: p.position.x, y: sz.y * 0.55 + 2.4, z: p.position.z + dist, tx: p.position.x, ty: sz.y * 0.42, tz: p.position.z, dur: 1.0, ease: 'power2.out' }, tl, at);
    });

    /* scene 4 — personal intention */
    tl.call(function () { U.showGoals(GOALS, self._savedGoals()); }, null, t4);
    C.moveTo({ x: 0, y: 7, z: -18, tx: 0, ty: 10, tz: -44, dur: 3.0, ease: 'power2.inOut' }, tl, t4);
    tl.to(G.lamp, { intensity: 1.6, duration: 2.2 }, t4);

    /* scene 5 — the gate opens */
    tl.call(function () {
      U.hideGoals(); U.clearText();
      setTimeout(function () { U.setText('لا تجعل رمضان مجرد أيام تعيشها...', 'اجعله بداية خير يمتد بعدها.'); }, 260);
    }, null, t5);
    C.moveTo({ x: 0, y: 9.5, z: -26, tx: 0, ty: 12, tz: -44, dur: 2.2, ease: 'power1.inOut' }, tl, t5);
    tl.call(function () { G.open(tl, t5 + 0.6, 2.6); if (self.audio) self.audio.chime(); }, null, t5 + 0.6);
    tl.to(P.mesh.material, { opacity: 1, duration: 2.4 }, t5 + 0.6);
    tl.to(self.env.spill.material, { opacity: 1, duration: 2.4 }, t5 + 0.6);
    tl.to(self.env.spot, { intensity: 150, duration: 2.4 }, t5 + 0.6);
    tl.call(function () { U.flashOn(); }, null, t5 + 3.6);
    tl.call(function () { U.flashOff(); }, null, t5 + 4.3);
    C.moveTo({ z: -33, y: 8.4, ty: 11, dur: 2.0, ease: 'power2.inOut' }, tl, t5 + 3.4);
    tl.call(function () { U.setText('رحلتك إلى رمضان تبدأ الآن', ''); U.showCTA(); }, null, t5 + 3.9);

    tl.to({}, { duration: 0.1 }, T.total);
  };
  SceneManager.prototype._savedGoals = function () {
    return (window.G3Storage ? G3Storage.goals() : []) || [];
  };
  SceneManager.prototype._finish = function () {
    this.ui.showCTA();
    if (window.G3Storage) G3Storage.markSeen();
    this.onEnd();
  };
  SceneManager.prototype.play = function () { this.tl.play(0); };
  SceneManager.prototype.pause = function () { this.paused = true; this.tl.pause(); };
  SceneManager.prototype.resume = function () { this.paused = false; this.tl.resume(); };
  SceneManager.prototype.toggle = function () { this.paused ? this.resume() : this.pause(); return this.paused; };
  SceneManager.prototype.progress = function () { return Math.min(1, this.tl.time() / T.total); };
  SceneManager.prototype.skipScene = function () {
    var t = this.tl.time(), m = this.marks;
    var next = t < m.s2 ? m.s2 : t < m.s3 ? m.s3 : t < m.s4 ? m.s4 : t < m.s5 ? m.s5 : T.total;
    if (next >= T.total) { this.tl.time(T.total - 0.2); return; }
    this.tl.seek(next);
  };
  SceneManager.prototype.jumpToEnd = function () { this.tl.seek(T.total - 0.2); };
  SceneManager.prototype.dispose = function () { if (this.tl) this.tl.kill(); };
  SceneManager.TOTAL = T.total;
  SceneManager.SECTIONS = SECTIONS;
  SceneManager.GOALS = GOALS;
  window.G3Scene = SceneManager;
})();
