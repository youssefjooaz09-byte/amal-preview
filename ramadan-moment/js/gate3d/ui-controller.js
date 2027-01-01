/* Gate 3D — DOM overlay: text, goal chips, controls, progress, end card. */
(function () {
  'use strict';
  var AR = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function UI(root, handlers) {
    this.root = root;
    this.h = handlers || {};
    this.built();
  }
  UI.prototype.built = function () {
    var r = this.root;
    this.scrim = el('div', 'g3-scrim');
    var top = el('div', 'g3-top');
    top.appendChild(el('span', 'g3-brand', 'مَآب | حكاية رمضان'));
    var ctrl = el('div', 'g3-ctrl');
    this.bSound = el('button', 'g3-ibtn', 'الصوت');
    this.bSound.setAttribute('aria-pressed', 'false');
    this.bPause = el('button', 'g3-ibtn', 'إيقاف');
    this.bScene = el('button', 'g3-ibtn', 'المشهد التالي');
    this.bSkip = el('button', 'g3-ibtn', 'تخطي التجربة');
    [this.bSound, this.bPause, this.bScene, this.bSkip].forEach(function (b) { ctrl.appendChild(b); });
    top.appendChild(ctrl);
    this.text = el('div', 'g3-text');
    this.h2 = el('h2'); this.p = el('p');
    this.text.appendChild(this.h2); this.text.appendChild(this.p);
    this.goals = el('div', 'g3-goals');
    this.goals.hidden = true;
    this.msg = el('div', 'g3-msg');
    this.cta = el('button', 'g3-cta', 'ادخل إلى عالم رمضان');
    this.bar = el('div', 'g3-bar'); this.barFill = el('i'); this.bar.appendChild(this.barFill);
    this.flash = el('div', 'g3-flash');
    this.end = el('div', 'g3-end');
    this.end.innerHTML = '<h3>مَآب</h3><p>رحلتك إلى رمضان تبدأ الآن</p>';
    this.endBtn = el('button', null, 'ادخل إلى عالم رمضان');
    this.end.appendChild(this.endBtn);
    this.hint = el('div', 'g3-hint', 'لمس أي زر يشغّل الصوت');
    [this.scrim, top, this.text, this.goals, this.msg, this.cta, this.flash, this.end, this.bar, this.hint].forEach(function (n) { r.appendChild(n); });
    var self = this;
    this.bSound.onclick = function () { self.h.onSound && self.h.onSound(); };
    this.bPause.onclick = function () { self.h.onPause && self.h.onPause(); };
    this.bScene.onclick = function () { self.h.onSceneSkip && self.h.onSceneSkip(); };
    this.bSkip.onclick = function () { self.h.onSkip && self.h.onSkip(); };
    this.cta.onclick = function () { self.h.onEnter && self.h.onEnter(); };
    this.endBtn.onclick = function () { self.h.onEnter && self.h.onEnter(); };
  };
  UI.prototype.setText = function (title, body, isLogo) {
    var self = this;
    this.text.classList.add('out');
    setTimeout(function () {
      if (isLogo) {
        self.text.classList.add('logo-mode');
        self.h2.style.display = 'none';
        self.p.className = 'g3-logo';
        self.p.textContent = title;
        self.text.classList.remove('out');
        return;
      }
      self.text.classList.remove('logo-mode');
      self.h2.style.display = '';
      self.p.className = '';
      self.h2.textContent = title || '';
      self.p.innerHTML = body || '';
      self.text.classList.remove('out');
    }, 220);
  };
  UI.prototype.clearText = function () {
    this.text.classList.add('out');
    var self = this;
    setTimeout(function () { self.h2.textContent = ''; self.p.textContent = ''; }, 240);
  };
  UI.prototype.showGoals = function (goals, saved) {
    var self = this;
    this.goals.innerHTML = '';
    goals.forEach(function (g) {
      var b = el('button', 'g3-goal', g[1]);
      b.dataset.goal = g[0];
      if (saved.indexOf(g[0]) > -1) b.classList.add('on');
      b.onclick = function () { self.h.onGoal && self.h.onGoal(g[0], b); };
      self.goals.appendChild(b);
    });
    this.goals.hidden = false;
    this.clearText();
  };
  UI.prototype.hideGoals = function () { this.goals.hidden = true; };
  UI.prototype.toast = function (t) {
    this.msg.textContent = t || '';
    this.msg.classList.toggle('on', !!t);
  };
  UI.prototype.showCTA = function () { this.cta.classList.add('on'); };
  UI.prototype.hideCTA = function () { this.cta.classList.remove('on'); };
  UI.prototype.progress = function (p) { this.barFill.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; };
  UI.prototype.flashOn = function () { this.flash.classList.add('on'); };
  UI.prototype.flashOff = function () { this.flash.classList.remove('on'); };
  UI.prototype.showEnd = function () { this.end.classList.add('on'); };
  UI.prototype.hideEnd = function () { this.end.classList.remove('on'); };
  UI.prototype.soundState = function (on) {
    this.bSound.setAttribute('aria-pressed', on ? 'true' : 'false');
    this.bSound.textContent = on ? 'كتم' : 'الصوت';
  };
  UI.prototype.pauseState = function (paused) { this.bPause.textContent = paused ? 'متابعة' : 'إيقاف'; };
  UI.prototype.hideHint = function () { this.hint.style.display = 'none'; };
  window.G3UI = UI;
})();
