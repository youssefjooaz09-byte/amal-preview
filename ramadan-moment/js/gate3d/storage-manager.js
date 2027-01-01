/* Gate 3D — storage. All keys live under the rmh_ prefix used by the Ramadan section. */
(function () {
  'use strict';
  var P = 'rmh_';
  function get(k, d) { try { var v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} }
  window.G3Storage = {
    seen: function () { return !!get('g3_seen', 0); },
    markSeen: function () { set('g3_seen', 1); },
    reset: function () { set('g3_seen', 0); },
    goals: function () { var a = get('goal', []); return Array.isArray(a) ? a : []; },
    setGoals: function (a) { set('goal', Array.isArray(a) ? a : []); },
    sound: function () { return !!get('g3_sound', 0); },
    setSound: function (v) { set('g3_sound', !!v); },
    motion: function () { return get('g3_motion', 'auto'); },
    setMotion: function (v) { set('g3_motion', v); },
    quality: function () { return get('g3_quality', 'auto'); },
    setQuality: function (v) { set('g3_quality', v); }
  };
})();
