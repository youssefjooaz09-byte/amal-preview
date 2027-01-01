/* Gate 3D — the ten section exhibits shown in scene 3. Gold on navy, built from primitives. */
(function () {
  'use strict';
  var MATS = null;
  function mats() {
    if (MATS) return MATS;
    MATS = {
      navy: new THREE.MeshStandardMaterial({ color: 0x1b3c60, roughness: 0.6, metalness: 0.3 }),
      deep: new THREE.MeshStandardMaterial({ color: 0x0d1e31, roughness: 0.78, metalness: 0.2 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xc9a45c, roughness: 0.3, metalness: 0.95, emissive: 0x6b5220, emissiveIntensity: 0.45 }),
      ivory: new THREE.MeshStandardMaterial({ color: 0xf3ebdd, roughness: 0.85, metalness: 0.05 }),
      paper: new THREE.MeshStandardMaterial({ color: 0xe6d9bf, roughness: 0.95, metalness: 0.02 }),
      card: new THREE.MeshStandardMaterial({ color: 0xfbf3e4, roughness: 0.85, metalness: 0.02, emissive: 0x8a7654, emissiveIntensity: 1.05 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x8a6636, roughness: 0.66, metalness: 0.3 }),
      spine: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.08 }),
      spineGold: new THREE.MeshStandardMaterial({ color: 0xc9a45c, roughness: 0.34, metalness: 0.92, emissive: 0x53401a, emissiveIntensity: 0.5 }),
      glow: new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })
    };
    return MATS;
  }
  function box(w, h, d, m, x, y, z) {
    var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x || 0, y || 0, z || 0);
    return b;
  }
  /* deterministic pseudo-random so the shelves look the same on every load */
  function lcg(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  var SPINE = [0x1d3f63, 0x16324f, 0x274d75, 0xefdfc2, 0xe4d3b2, 0xf3ebdd, 0x1a3348];
  var UNIT = null;
  function unitBox() { if (!UNIT) UNIT = new THREE.BoxGeometry(1, 1, 1); return UNIT; }

  /* fills a shelf with books: varied widths, heights, colours, the odd leaning one */
  function shelfBooks(out, rand, x0, x1, baseY, depth, z, hMin, hMax) {
    hMin = hMin || 1.3; hMax = hMax || 2.3;
    var x = x0;
    while (x < x1 - 0.3) {
      var w = 0.17 + rand() * 0.15;
      if (x + w > x1) break;
      var h = hMin + rand() * (hMax - hMin);
      var d = depth * (0.8 + rand() * 0.18);
      var lean = 0;
      if (rand() < 0.11 && x > x0 + 1.3) lean = (rand() < 0.5 ? -1 : 1) * (0.13 + rand() * 0.11);
      out.push({
        x: x + w / 2, baseY: baseY, z: z + (depth - d) / 2,
        w: w, h: h, d: d, lean: lean,
        gold: rand() < 0.15,
        c: SPINE[(rand() * SPINE.length) | 0]
      });
      x += w + 0.03 + (rand() < 0.13 ? 0.2 : 0);
    }
  }
  function paintBooks(g, M, books) {
    var matte = [], gold = [];
    books.forEach(function (b) { (b.gold ? gold : matte).push(b); });
    var d = new THREE.Object3D(), p = new THREE.Object3D();
    function fill(list, mat, withColor) {
      if (!list.length) return;
      var inst = new THREE.InstancedMesh(unitBox(), mat, list.length);
      var pages = new THREE.InstancedMesh(unitBox(), M.paper, list.length);
      list.forEach(function (b, i) {
        var a = b.lean;
        var cy = b.baseY + (b.h / 2) * Math.cos(a) + (b.w / 2) * Math.abs(Math.sin(a));
        d.position.set(b.x, cy, b.z);
        d.rotation.set(0, 0, a);
        d.scale.set(b.w, b.h, b.d);
        d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);
        if (withColor) inst.setColorAt(i, new THREE.Color(b.c));
        /* the top edge of a book reads as its paper block */
        p.position.set(b.x - Math.sin(a) * (b.h / 2 - 0.03), cy + Math.cos(a) * (b.h / 2 - 0.03), b.z);
        p.rotation.set(0, 0, a);
        p.scale.set(b.w * 0.82, 0.05, b.d * 0.8);
        p.updateMatrix();
        pages.setMatrixAt(i, p.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      pages.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      g.add(inst, pages);
    }
    fill(matte, M.spine, true);
    fill(gold, M.spineGold, false);
  }

  var BUILD = {
    quran: function (g, M) {
      /* an open Quran on a wooden rehal (book stand) */
      g.add(box(4.8, 0.34, 3.6, M.deep, 0, 0, 0));
      [[-1.55, 0.5], [-1.55, -0.5], [1.55, 0.5], [1.55, -0.5]].forEach(function (p) {
        var leg = box(0.44, 2.75, 0.54, M.wood, p[0], 1.38, p[1] > 0 ? 0.5 : -0.5);
        leg.rotation.x = p[1] > 0 ? 0.5 : -0.5; g.add(leg);
      });
      var deck = box(3.5, 0.24, 2.2, M.wood, 0, 2.95, 0); deck.rotation.x = 0.34; g.add(deck);
      var book = new THREE.Group();
      book.position.set(0, 3.3, 0.12); book.rotation.x = 0.34;
      [-1, 1].forEach(function (s) {
        var cover = box(2.34, 0.11, 3.24, M.navy, s * 1.09, -0.06, 0);
        cover.rotation.z = s * 0.26; book.add(cover);
        var leaf = box(2.2, 0.13, 3.06, M.paper, s * 1.09, 0.06, 0);
        leaf.rotation.z = s * 0.26; book.add(leaf);
        var edge = box(0.12, 0.12, 3.1, M.gold, s * 2.16, 0.06, 0);
        edge.rotation.z = s * 0.26; book.add(edge);
      });
      book.add(box(0.2, 0.22, 3.26, M.gold, 0, 0.02, 0));
      g.add(book);
    },
    adhkar: function (g, M) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.16, 8, 48), M.gold);
      ring.rotation.x = Math.PI / 2.4; g.add(ring);
      var bead = new THREE.SphereGeometry(0.34, 12, 10);
      var inst = new THREE.InstancedMesh(bead, M.gold, 33);
      var d = new THREE.Object3D();
      for (var i = 0; i < 33; i++) {
        var a = (i / 33) * Math.PI * 2;
        d.position.set(Math.cos(a) * 2.9, Math.sin(a) * 2.9, 0);
        d.rotation.set(0, 0, a); d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      var holder = new THREE.Group(); holder.rotation.x = Math.PI / 2.4; holder.add(inst);
      g.add(holder);
      var tass = box(0.22, 1.6, 0.22, M.gold, 0, -3.4, 0); g.add(tass);
      g.add(box(3.6, 0.3, 3.6, M.deep, 0, -4.2, 0));
    },
    trip: function (g, M) {
      /* a month grid with the days you kept — your journey, one day at a time */
      var panel = box(6, 4.6, 0.3, M.navy, 0, 2.6, 0); g.add(panel);
      var frame = box(6.32, 4.92, 0.2, M.gold, 0, 2.6, -0.1); g.add(frame);
      var d = new THREE.Object3D();
      var done = new THREE.InstancedMesh(unitBox(), M.gold, 14);
      var todo = new THREE.InstancedMesh(unitBox(), M.ivory, 16);
      var k = 0, j = 0;
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 5; c++) {
          var i = r * 5 + c;
          d.position.set(-1.6 + c * 0.8, 4.16 - r * 0.6, 0.2);
          d.rotation.set(0, 0, 0);
          d.scale.set(0.54, 0.42, 0.1);
          d.updateMatrix();
          if (i < 14) done.setMatrixAt(k++, d.matrix);
          else { d.scale.set(0.54, 0.42, 0.08); d.updateMatrix(); todo.setMatrixAt(j++, d.matrix); }
        }
      }
      done.instanceMatrix.needsUpdate = true; todo.instanceMatrix.needsUpdate = true;
      g.add(done, todo);
      g.add(box(4.4, 0.26, 0.1, M.deep, 0, 0.62, 0.22));
      g.add(box(2.6, 0.26, 0.12, M.gold, -0.9, 0.62, 0.26));
      g.add(box(0.25, 2.2, 0.25, M.gold, 0, -0.5, 0));
    },
    fiqh: function (g, M) {
      var rand = lcg(2027);
      var W = 7.6, D = 2.7, BH = 0.3, shelfY = [-1.9, 1.4, 4.7];
      /* slim gold uprights and a dark back — a shelf, not a wall */
      [-3.78, 3.78].forEach(function (x) { g.add(box(0.26, 7.9, D, M.gold, x, 1.45, 0)); });
      g.add(box(W, 7.6, 0.16, M.deep, 0, 1.45, -D / 2 + 0.1));
      var books = [];
      shelfY.forEach(function (sy) {
        g.add(box(W, BH, D, M.deep, 0, sy, 0));
        g.add(box(W, 0.1, 0.14, M.gold, 0, sy + BH / 2 + 0.05, D / 2 - 0.08));
        shelfBooks(books, rand, -W / 2 + 0.3, W / 2 - 0.3, sy + BH / 2, D - 0.4, 0);
      });
      paintBooks(g, M, books);
    },
    quiz: function (g, M) {
      /* a board: question mark on top, three answers below, the chosen one gold */
      var board = box(6.6, 5.2, 0.35, M.navy, 0, 2.85, 0);
      board.rotation.x = -0.04; g.add(board);
      var f = box(6.95, 5.55, 0.2, M.gold, 0, 2.85, -0.14); f.rotation.x = -0.04; g.add(f);
      var q = new THREE.Group(); q.position.set(0, 4.3, 0.42); q.rotation.x = -0.04;
      var hook = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.15, 8, 26, Math.PI * 1.3), M.gold);
      hook.position.y = 0.2; hook.rotation.z = -0.5; q.add(hook);
      q.add(box(0.22, 0.46, 0.22, M.gold, 0.03, -0.36, 0));
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), M.gold);
      dot.position.set(0.03, -0.85, 0); q.add(dot);
      g.add(q);
      for (var i = 0; i < 3; i++) {
        var y = 3.0 - i * 0.95;
        var bar = box(4.2, 0.72, 0.16, i === 1 ? M.gold : M.ivory, 0.25, y, 0.42);
        bar.rotation.x = -0.04; g.add(bar);
        var b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), i === 1 ? M.gold : M.ivory);
        b.position.set(-2.3, y, 0.46); g.add(b);
      }
      g.add(box(0.3, 3, 0.3, M.gold, 0, -0.4, 0));
      g.add(box(3.4, 0.3, 2.4, M.deep, 0, -1.9, 0));
    },
    last10: function (g, M) {
      var base = box(8, 0.5, 6, M.deep, 0, -1.8, 0); g.add(base);
      g.add(box(8.06, 0.08, 0.12, M.gold, 0, -1.6, 2.96));
      var dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.navy);
      dome.position.set(0, 1.6, 0); g.add(dome);
      var fin = box(0.2, 1.2, 0.2, M.gold, 0, 4.6, 0); g.add(fin);
      [-3, 3].forEach(function (x) {
        g.add(box(0.7, 5.4, 0.7, M.navy, x, 0.9, 0));
        var cap = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 8), M.gold);
        cap.position.set(x, 4, 0); g.add(cap);
      });
      for (var i = -1; i <= 1; i++) {
        var arch = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.16, 6, 16, Math.PI), M.gold);
        arch.position.set(i * 1.9, 0.4, 2.6); g.add(arch);
      }
    },
    salah: function (g, M) {
      /* a clock face: prayer times read as time */
      var face = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.85, 0.4, 44), M.navy);
      face.rotation.x = Math.PI / 2; face.position.y = 3.2; g.add(face);
      var rim = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.15, 8, 56), M.gold);
      rim.position.y = 3.2; g.add(rim);
      var tick = new THREE.InstancedMesh(unitBox(), M.gold, 12);
      var d = new THREE.Object3D();
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * Math.PI * 2, big = i % 3 === 0;
        d.position.set(Math.sin(a) * 2.42, 3.2 + Math.cos(a) * 2.42, 0.24);
        d.rotation.set(0, 0, -a);
        d.scale.set(big ? 0.2 : 0.12, big ? 0.55 : 0.32, 0.12);
        d.updateMatrix(); tick.setMatrixAt(i, d.matrix);
      }
      tick.instanceMatrix.needsUpdate = true; g.add(tick);
      var hub = new THREE.Group(); hub.position.set(0, 3.2, 0.3);
      var handH = box(0.22, 1.35, 0.1, M.ivory, 0, 0.62, 0); handH.rotation.z = -0.9; hub.add(handH);
      var handM = box(0.15, 2.0, 0.1, M.gold, 0, 0.92, 0.02); handM.rotation.z = 1.9; hub.add(handM);
      var pin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), M.gold); pin.position.z = 0.06; hub.add(pin);
      g.add(hub);
      g.add(box(0.34, 2.4, 0.34, M.gold, 0, 0.6, 0));
      g.add(box(2.6, 0.28, 2.6, M.deep, 0, -0.7, 0));
    },
    library: function (g, M) {
      /* a wooden bookcase: four shelves of books, two lying flat on top */
      var rand = lcg(911);
      var W = 6.8, D = 2.4, BH = 0.28, shelfY = [-2.2, 0.2, 2.6, 5.0];
      [-3.35, 3.35].forEach(function (x) { g.add(box(0.34, 9.4, D, M.wood, x, 2.35, 0)); });
      g.add(box(W, 9.1, 0.16, M.deep, 0, 2.35, -D / 2 + 0.1));
      var books = [];
      shelfY.forEach(function (sy) {
        g.add(box(W, BH, D, M.wood, 0, sy, 0));
        g.add(box(W, 0.08, 0.12, M.gold, 0, sy + BH / 2 + 0.04, D / 2 - 0.07));
        shelfBooks(books, rand, -W / 2 + 0.45, W / 2 - 0.45, sy + BH / 2, D - 0.35, 0, 1.0, 1.7);
      });
      paintBooks(g, M, books);
      g.add(box(W, 0.3, D, M.wood, 0, 7.05, 0));
      var t1 = box(1.9, 0.32, 1.5, M.gold, -1.1, 7.36, 0.1); t1.rotation.y = 0.12; g.add(t1);
      var t2 = box(1.7, 0.28, 1.35, M.navy, -1.0, 7.66, 0.15); t2.rotation.y = -0.08; g.add(t2);
    },
    cards: function (g, M) {
      /* three light cards fanned open, gold border, ornament and lines */
      [[-2.1, 0.42, 2.2], [0, 0, 2.75], [2.1, -0.42, 2.2]].forEach(function (s) {
        var x = s[0], a = s[1], y = s[2], zf = Math.abs(a) * 0.1;
        var back = box(3.34, 4.86, 0.1, M.gold, x, y, zf - 0.1);
        back.rotation.y = a; back.rotation.z = -a * 0.25; g.add(back);
        var face = box(3.06, 4.58, 0.12, M.card, x, y, zf);
        face.rotation.y = a; face.rotation.z = -a * 0.25; g.add(face);
        var orn = box(0.66, 0.66, 0.06, M.gold, x, y + 0.45, zf + 0.1);
        orn.rotation.set(0, a, Math.PI / 4); g.add(orn);
        [0.0, -0.42, -0.84].forEach(function (dy, k) {
          var ln = box(k === 2 ? 1.3 : 1.8, 0.1, 0.05, M.gold, x, y - 0.35 + dy, zf + 0.1);
          ln.rotation.y = a; g.add(ln);
        });
      });
      g.add(box(0.3, 2.4, 0.3, M.gold, 0, -0.75, 0));
      g.add(box(3.6, 0.26, 2.6, M.deep, 0, -2.0, 0));
    },
    rafiq: function (g, M) {
      /* a warm core inside a dark shell — a companion that keeps your day lit */
      var shell = new THREE.Mesh(new THREE.SphereGeometry(1.95, 26, 20), M.navy);
      shell.position.y = 1.4; g.add(shell);
      var core = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 16), new THREE.MeshStandardMaterial({
        color: 0xffd9a0, emissive: 0xffb765, emissiveIntensity: 1.4, roughness: 0.5, metalness: 0.1
      }));
      core.position.set(0, 1.4, 0.9); g.add(core);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.12, 8, 48), M.gold);
      ring.position.y = 1.4; ring.rotation.x = 1.1; g.add(ring);
      var ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.08, 8, 48), M.gold);
      ring2.position.y = 1.4; ring2.rotation.x = -0.6; ring2.rotation.z = 0.5; g.add(ring2);
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), M.gold);
      dot.position.set(3.1, 1.4, 0); g.add(dot);
      g.add(box(3.2, 0.3, 3.2, M.deep, 0, -0.8, 0));
    }
  };
  window.G3Props = {
    build: function (key) {
      var M = mats();
      var g = new THREE.Group();
      (BUILD[key] || BUILD.quran)(g, M);
      return g;
    },
    disposeMats: function () {
      if (UNIT) { UNIT.dispose(); UNIT = null; }
      if (!MATS) return;
      Object.keys(MATS).forEach(function (k) { MATS[k].dispose(); });
      MATS = null;
    }
  };
})();
