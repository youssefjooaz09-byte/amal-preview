/* Gate 3D — performance: quality tiers, device detection, fps watch, visibility. */
(function () {
  'use strict';
  var ua = navigator.userAgent || '';
  var small = Math.min(window.screen ? screen.width : 390, window.screen ? screen.height : 844) < 700;
  var isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || small;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var TIERS = {
    high:   { dpr: Math.min(window.devicePixelRatio || 1, 2),   stars: 1300, particles: 240, archRows: 11, aa: true },
    medium: { dpr: Math.min(window.devicePixelRatio || 1, 1.5), stars: 760,  particles: 130, archRows: 8,  aa: true },
    low:    { dpr: 1,                                          stars: 380,  particles: 55,  archRows: 6,  aa: false }
  };
  function detect(pref) {
    if (pref && pref !== 'auto' && TIERS[pref]) return pref;
    if (reduced) return 'low';
    var score = (navigator.hardwareConcurrency || 4) + ((navigator.deviceMemory || 4) >= 6 ? 2 : 0);
    if (!isMobile && score >= 8) return 'high';
    if (!isMobile || score >= 6) return 'medium';
    return 'low';
  }
  var tier = detect(window.G3Storage ? G3Storage.quality() : 'auto');
  var frames = 0, acc = 0, lowStreak = 0, down = false;
  var api = {
    tier: function () { return tier; },
    cfg: function () { return TIERS[tier]; },
    setTier: function (t) { if (TIERS[t]) { tier = t; if (window.G3Storage) G3Storage.setQuality(t); } },
    reduced: function () { return reduced; },
    mobile: function () { return isMobile; },
    onVisibility: function (fn) {
      document.addEventListener('visibilitychange', function () { fn(!document.hidden); });
    },
    /* called each frame; downgrades once if the device cannot hold ~30fps */
    sample: function (dt, onDowngrade) {
      if (down || !dt) return;
      frames++; acc += dt;
      if (acc < 2) return;
      var fps = frames / acc;
      frames = 0; acc = 0;
      if (fps < 26) { lowStreak++; } else { lowStreak = 0; }
      if (lowStreak >= 2) {
        down = true;
        tier = tier === 'high' ? 'medium' : 'low';
        if (onDowngrade) onDowngrade(tier);
      }
    }
  };
  window.G3Perf = api;
})();
