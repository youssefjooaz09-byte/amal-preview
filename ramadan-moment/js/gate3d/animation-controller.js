/* Gate 3D — animation helpers on top of GSAP. Respects reduced motion. */
(function () {
  'use strict';
  function scale(d) { return window.G3Perf && G3Perf.reduced() ? Math.min(d, 0.3) : d; }
  window.G3Anim = {
    to: function (t, v) { if (v && v.duration != null) v.duration = scale(v.duration); return gsap.to(t, v); },
    from: function (t, v) { if (v && v.duration != null) v.duration = scale(v.duration); return gsap.from(t, v); },
    set: function (t, v) { return gsap.set(t, v); },
    timeline: function (o) { o = o || {}; return gsap.timeline(o); },
    dur: scale
  };
})();
