/* «مَآب | حكاية رمضان» — cinematic opening for the Ramadan section.
   Five scenes, 60-90s, always skippable, progress kept in localStorage.
   Self-contained: no dependency on the hub module. */
(function () {
  'use strict';
  const KEY = 'rmh_';
  const LSg = (k, d) => { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } };
  const LSs = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)) } catch (e) {} };
  const AR = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const SECTIONS = [
    ['۩', 'القرآن الكريم', 'آيات تتلوها، وتفسير تتدبره، وختمة تسعى لإتمامها.', 'quran.html'],
    ['۞', 'الأذكار والأدعية', 'اجعل لسانك عامراً بالذكر، وقلبك قريباً من الدعاء.', '#duas'],
    ['★', 'رحلتك الرمضانية', 'تابع وردك، نظّم يومك، واجعل لكل يوم أثراً.', '#trip'],
    ['▤', 'موسوعة العلم والفقه', 'تعلّم أحكام الصيام، واكتشف القصص والعبر.', '#fiqh'],
    ['✦', 'المسابقة الرمضانية', 'اختبر معلوماتك، وتعلّم شيئاً جديداً كل يوم.', '#quiz'],
    ['☾', 'العشر الأواخر وقيام الليل', 'استعد لأيام وليالٍ عظيمة، واجعل لها نصيباً من وقتك.', '#last10'],
    ['◷', 'مواقيت الصلاة', 'كن على موعد مع صلاتك في كل يوم.', 'salah.html'],
    ['▥', 'المكتبة الإسلامية', 'مساحة للقراءة والمعرفة والانتفاع.', 'library.html'],
    ['❖', 'بطاقات رمضان', 'صمّم وشارك كلمات تحمل الخير.', '#cards'],
    ['❍', 'رفيق رمضان', 'رفيق يساعدك على تنظيم وردك ومهامك الرمضانية.', '#rafiq']
  ];
  const GOALS = [
    ['salah', 'أن أحافظ على صلاتي'],
    ['quran', 'أن يكون لي ورد ثابت من القرآن'],
    ['adhkar', 'أن أداوم على الأذكار'],
    ['learn', 'أن أتعلم أكثر عن ديني'],
    ['qurb', 'أن أكون أقرب إلى الله']
  ];

  const CSS = `
#rmc{position:fixed;inset:0;z-index:9600;background:#071426;color:#F3EBDD;font-family:Tajawal,'IBM Plex Sans Arabic',Alexandria,system-ui,sans-serif;overflow:hidden;direction:rtl}
#rmc.light{background:#f7f2e6;color:#142B45}
#rmc .c-scene{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .9s ease,visibility .9s}
#rmc .c-scene.on{opacity:1;visibility:visible}
#rmc .c-sky{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 0%,#142B45 0%,#0a1a2e 45%,#071426 100%)}
#rmc.light .c-sky{background:radial-gradient(120% 90% at 50% 0%,#fff 0%,#f7f2e6 60%,#efe6d3 100%)}
#rmc .c-star{position:absolute;width:2px;height:2px;border-radius:50%;background:#F3EBDD;opacity:.5;animation:ctw 4s ease-in-out infinite}
#rmc .c-dust{position:absolute;width:5px;height:5px;border-radius:50%;background:#C9A45C;opacity:0;animation:cfloat 7s linear infinite}
@keyframes ctw{0%,100%{opacity:.15}50%{opacity:.9}}
@keyframes cfloat{0%{opacity:0;transform:translateY(20px) scale(.6)}25%{opacity:.75}100%{opacity:0;transform:translateY(-140px) scale(1.1)}}
#rmc .c-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px}
#rmc .c-logo{font-family:'Aref Ruqaa',Amiri,serif;font-size:clamp(2.6rem,11vw,5rem);color:#C9A45C;letter-spacing:.04em;opacity:0;transform:scale(.94);transition:opacity 1.6s ease,transform 1.6s ease}
#rmc .c-logo.on{opacity:1;transform:scale(1)}
#rmc .c-line{font-size:clamp(1rem,4.2vw,1.4rem);line-height:2;max-width:34ch;margin:0 0 10px;opacity:0;transform:translateY(14px);transition:opacity 1.1s ease,transform 1.1s ease}
#rmc .c-line.on{opacity:1;transform:none}
#rmc .c-line.gold{color:#C9A45C}
#rmc .c-sub{font-size:clamp(.85rem,3.4vw,1rem);color:#AAB3C0;margin-top:6px;opacity:0;transition:opacity 1.2s ease}
#rmc .c-sub.on{opacity:1}
#rmc .c-arch{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:min(92vw,540px);height:min(62vh,520px);border:2px solid rgba(201,164,92,.45);border-bottom:0;border-radius:280px 280px 0 0;box-shadow:inset 0 0 90px rgba(201,164,92,.14),0 0 90px rgba(201,164,92,.10)}
#rmc #c-s5 .c-floor{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:min(78vw,400px);height:40vh;background:radial-gradient(62% 84% at 50% 100%,rgba(201,164,92,.30),rgba(201,164,92,.07) 52%,transparent 76%);pointer-events:none}
#rmc .c-arch:before{content:"";position:absolute;inset:14px 14px 0;border:1px solid rgba(201,164,92,.25);border-bottom:0;border-radius:266px 266px 0 0}
#rmc .c-orn{position:absolute;inset:15px 15px 0;border-radius:265px 265px 0 0;overflow:hidden;opacity:.42;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='%23C9A45C' stroke-width='1'%3E%3Cpath d='M28 3 34 17 48 17 37 28 48 39 34 39 28 53 22 39 8 39 19 28 8 17 22 17Z' stroke-opacity='.55'/%3E%3Ccircle cx='28' cy='28' r='4' stroke-opacity='.35'/%3E%3C/g%3E%3C/svg%3E");background-size:46px 46px;-webkit-mask-image:radial-gradient(110% 70% at 50% 6%,#000 22%,transparent 78%);mask-image:radial-gradient(110% 70% at 50% 6%,#000 22%,transparent 78%)}
#rmc .c-orn2{position:absolute;inset:15px 15px 0;border-radius:265px 265px 0 0;background:radial-gradient(70% 55% at 50% 100%,rgba(201,164,92,.30),transparent 70%);pointer-events:none}
#rmc .c-bal{max-width:23ch;margin-inline:auto;line-height:1.95;text-wrap:balance}
#rmc .c-glow{position:absolute;bottom:-30%;left:50%;transform:translateX(-50%);width:70vw;height:70vw;max-width:760px;max-height:760px;border-radius:50%;background:radial-gradient(circle,rgba(201,164,92,.34),transparent 62%);filter:blur(6px)}
#rmc .c-sweep{position:absolute;inset:0;background:linear-gradient(105deg,transparent 42%,rgba(243,235,221,.16) 50%,transparent 58%);transform:translateX(-120%);animation:csweep 5.5s ease-in-out infinite}
@keyframes csweep{0%{transform:translateX(-120%)}60%,100%{transform:translateX(120%)}}
#rmc .c-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:14px 16px;z-index:5}
#rmc .c-skip{border:1px solid rgba(201,164,92,.55);background:rgba(7,20,38,.55);color:#F3EBDD;font-family:inherit;font-size:.82rem;padding:8px 14px;border-radius:999px;cursor:pointer;backdrop-filter:blur(6px)}
#rmc.light .c-skip{background:rgba(255,255,255,.7);color:#142B45}
#rmc .c-bar{position:absolute;bottom:0;left:0;right:0;height:3px;background:rgba(201,164,92,.18);z-index:6}
#rmc .c-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#C9A45C,#F3EBDD);transition:width .4s linear}
#rmc .c-secs{display:flex;flex-direction:column;gap:10px;width:100%;max-width:520px}
#rmc .c-sec{display:flex;gap:12px;align-items:center;text-align:right;padding:12px 14px;border-radius:16px;border:1px solid rgba(201,164,92,.28);background:rgba(20,43,69,.55);opacity:0;transform:translateY(16px) scale(.985);transition:opacity .7s ease,transform .7s ease}
#rmc.light .c-sec{background:rgba(255,255,255,.85)}
#rmc .c-sec.on{opacity:1;transform:none}
#rmc .c-sec .ic{font-size:1.4rem;color:#C9A45C;min-width:34px;text-align:center}
#rmc .c-sec b{display:block;font-size:.98rem;margin-bottom:2px}
#rmc .c-sec em{font-style:normal;font-size:.8rem;color:#AAB3C0;line-height:1.7}
#rmc.light .c-sec em{color:#5c6675}
#rmc .c-spot{display:flex;flex-direction:column;align-items:center;gap:10px;max-width:420px;padding:26px 22px;border-radius:24px;border:1px solid rgba(201,164,92,.35);background:linear-gradient(160deg,rgba(20,43,69,.88),rgba(7,20,38,.92));box-shadow:0 22px 60px rgba(0,0,0,.35),inset 0 0 60px rgba(201,164,92,.08);transition:opacity .45s ease,transform .45s ease}
#rmc.light .c-spot{background:linear-gradient(160deg,#fff,#f3ecdd)}
#rmc .c-spot.out{opacity:0;transform:translateY(-10px) scale(.985)}
#rmc .c-spot-ic{font-size:2.4rem;line-height:1.25;max-width:100%;overflow:hidden;color:#C9A45C}
#rmc .c-spot b{font-size:1.25rem;margin-top:4px}
#rmc .c-spot em{font-style:normal;color:#AAB3C0;font-size:.9rem;line-height:1.95;text-align:center}
#rmc.light .c-spot em{color:#5c6675}
#rmc .c-dots{display:flex;gap:7px;margin-top:22px}
#rmc .c-dots i{width:6px;height:6px;border-radius:50%;background:rgba(201,164,92,.3);transition:transform .3s,background .3s}
#rmc .c-dots i.on{background:#C9A45C;transform:scale(1.4)}
#rmc .c-goals{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:520px}
#rmc .c-goal{border:1px solid rgba(201,164,92,.5);background:rgba(255,255,255,.04);color:inherit;font-family:inherit;font-size:.86rem;padding:10px 14px;border-radius:999px;cursor:pointer;transition:background .3s,color .3s,transform .2s}
#rmc .c-goal.on{background:linear-gradient(135deg,#C9A45C,#e7c87a);color:#1b1405;font-weight:700;transform:translateY(-1px)}
#rmc .c-msg{margin-top:14px;font-size:.88rem;color:#C9A45C;min-height:1.6em}
#rmc .c-cta{margin-top:22px;border:0;border-radius:999px;padding:15px 34px;font-family:inherit;font-size:1.05rem;font-weight:700;background:linear-gradient(135deg,#C9A45C,#e7c87a);color:#1b1405;cursor:pointer;box-shadow:0 14px 40px rgba(201,164,92,.35)}
#rmc .c-ghost{margin-top:14px;background:none;border:0;color:#AAB3C0;font-family:inherit;font-size:.82rem;text-decoration:underline;cursor:pointer}
#rmc.opening{animation:copening 1.1s ease forwards}
@keyframes copening{to{opacity:0;transform:scale(1.05)}}
@media(prefers-reduced-motion:reduce){
 #rmc .c-star,#rmc .c-dust,#rmc .c-sweep{animation:none}
 #rmc .c-scene,#rmc .c-line,#rmc .c-logo,#rmc .c-sec,#rmc .c-sub{transition-duration:.01s}
 #rmc.opening{animation-duration:.01s}
}`;

  function injectCSS() {
    if (document.getElementById('rmc-css')) return;
    const s = document.createElement('style'); s.id = 'rmc-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } };
  const lightMode = () => { try { const v = localStorage.getItem('rmh_mode'); return v === '"light"' } catch (e) { return false } };

  let root = null, timers = [], cur = 0, closed = false;
  const after = (ms, fn) => { timers.push(setTimeout(fn, ms)) };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function stars(n) {
    let out = '';
    for (let i = 0; i < n; i++) out += '<span class="c-star" style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 70).toFixed(2) + '%;animation-delay:' + (Math.random() * 4).toFixed(2) + 's"></span>';
    return out;
  }
  function dust(n) {
    let out = '';
    for (let i = 0; i < n; i++) out += '<span class="c-dust" style="left:' + (10 + Math.random() * 80).toFixed(2) + '%;top:' + (50 + Math.random() * 40).toFixed(2) + '%;animation-delay:' + (Math.random() * 7).toFixed(2) + 's"></span>';
    return out;
  }
  const bar = p => { const b = root && root.querySelector('.c-bar i'); if (b) b.style.width = Math.max(0, Math.min(100, p)) + '%'; };

  function close(markSeen) {
    if (closed) return; closed = true; clearTimers();
    if (markSeen) LSs('cinema_seen', Date.now());
    if (!root) return;
    root.classList.add('opening');
    const r = root;
    setTimeout(() => { try { r.remove() } catch (e) {} }, reduced() ? 40 : 1100);
    root = null;
    try { if (typeof window.__rmcOnClose === 'function') window.__rmcOnClose() } catch (e) {}
  }

  function sceneEls(i) { return root ? [...root.querySelectorAll('#c-s' + i + ' [data-fade]')] : [] }
  const fadeIn = (els, gap, base) => els.forEach((e, i) => after((base || 0) + i * gap, () => e.classList.add('on')));

  function build() {
    injectCSS();
    root = document.createElement('div');
    root.id = 'rmc';
    if (lightMode()) root.classList.add('light');
    root.innerHTML = `
<div class="c-top"><button class="c-skip" id="cskip">تخطي الإعلان</button><span style="font-size:.78rem;opacity:.6">مَآب | حكاية رمضان</span></div>
<section class="c-scene" id="c-s1"><div class="c-sky"></div>${stars(46)}${dust(12)}<div class="c-in">
  <div class="c-logo" data-fade>مَآب</div>
  <p class="c-line" data-fade style="margin-top:18px">في أيامٍ تمضي سريعاً...</p>
  <p class="c-line gold" data-fade>تأتي أيام تحمل معها فرصة جديدة.</p>
</div></section>
<section class="c-scene" id="c-s2"><div class="c-sky"></div><div class="c-glow"></div><div class="c-arch"><span class="c-orn"></span><span class="c-orn2"></span></div><div class="c-sweep"></div><div class="c-in">
  <p class="c-line" data-fade style="font-size:clamp(1.35rem,6.2vw,2.1rem);font-family:'Aref Ruqaa',Amiri,serif;color:#C9A45C;margin-bottom:4px">هنا تبدأ حكاية رمضان...</p>
  <p class="c-line c-bal" data-fade style="margin-top:10px">ثلاثون يوماً قد تكون بداية<br>لتغيير يمتد طوال العمر.</p>
</div></section>
<section class="c-scene" id="c-s3"><div class="c-sky"></div>${stars(22)}${dust(8)}<div class="c-in">
  <p class="c-sub on" style="margin-bottom:16px">ما الذي ينتظرك في القسم؟</p>
  <div class="c-spot" id="cspot"><span class="c-spot-ic" id="csic">${esc(SECTIONS[0][0])}</span><b id="cstitle">${esc(SECTIONS[0][1])}</b><em id="csdesc">${esc(SECTIONS[0][2])}</em></div>
  <div class="c-dots" id="cdots">${SECTIONS.map((s, i) => `<i data-dot="${i}" class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
</div></section>
<section class="c-scene" id="c-s4"><div class="c-sky"></div>${stars(28)}<div class="c-in">
  <p class="c-line on" style="font-size:clamp(1.15rem,5vw,1.6rem)">قبل أن تبدأ...</p>
  <p class="c-line on" style="margin-bottom:18px">ما الأثر الذي تتمنى أن يتركه رمضان في حياتك؟</p>
  <div class="c-goals">${GOALS.map(g => `<button class="c-goal" data-goal="${esc(g[0])}">${esc(g[1])}</button>`).join('')}</div>
  <div class="c-msg" id="cmsg"></div>
  <button class="c-ghost" id="cskipgoal">سأتجاوز هذه الخطوة</button>
</div></section>
<section class="c-scene" id="c-s5"><div class="c-sky"></div><div class="c-glow"></div><div class="c-arch"></div><div class="c-floor"></div><div class="c-in" style="padding-bottom:104px">
  <p class="c-line" data-fade>لا تجعل رمضان مجرد أيامٍ تعيشها...</p>
  <p class="c-line gold" data-fade>اجعله بداية خيرٍ يمتد بعدها.</p>
  <div class="c-logo" data-fade style="margin-top:16px">مَآب</div>
  <p class="c-sub" data-fade>رحلتك إلى رمضان تبدأ الآن</p>
  <button class="c-cta" data-fade id="center">ادخل إلى عالم رمضان</button>
</div></section>
<div class="c-bar"><i></i></div>`;
    document.body.appendChild(root);

    root.querySelector('#cskip').onclick = () => close(true);
    const goalsBox = root.querySelector('#c-s4');
    const saved = LSg('goal', []);
    root.querySelectorAll('[data-goal]').forEach(b => {
      if (saved.indexOf(b.dataset.goal) > -1) b.classList.add('on');
      b.onclick = () => {
        b.classList.toggle('on');
        const on = [...root.querySelectorAll('.c-goal.on')].map(x => x.dataset.goal);
        LSs('goal', on);
        const msg = root.querySelector('#cmsg');
        if (msg) msg.textContent = on.length ? 'سُجّل هدفك — تقدر تعدّله في أي وقت من «رحلتي».' : '';
      };
    });
    root.querySelector('#cskipgoal').onclick = () => { LSs('goal', LSg('goal', [])); show(4); };
    const cta = root.querySelector('#center');
    if (cta) cta.onclick = () => close(true);
  }

  function setSpot(i) {
    if (!root) return;
    const card = root.querySelector('#cspot');
    if (!card) return;
    card.classList.add('out');
    setTimeout(() => {
      if (!root) return;
      const s = SECTIONS[i]; if (!s) return;
      const ic = root.querySelector('#csic'), t = root.querySelector('#cstitle'), d = root.querySelector('#csdesc');
      if (ic) ic.textContent = s[0];
      if (t) t.textContent = s[1];
      if (d) d.textContent = s[2];
      root.querySelectorAll('[data-dot]').forEach((x, k) => x.classList.toggle('on', k === i));
      card.classList.remove('out');
    }, reduced() ? 20 : 460);
  }

  function show(i) {
    if (!root) return;
    cur = i;
    [...root.querySelectorAll('.c-scene')].forEach((s, k) => s.classList.toggle('on', k === i));
    const els = sceneEls(i + 1);
    if (els.length) { els.forEach(e => e.classList.remove('on')); fadeIn(els, reduced() ? 60 : 900, reduced() ? 60 : 300); }
  }

  function play(opts) {
    opts = opts || {};
    if (!opts.force && LSg('cinema_seen', 0)) return false;
    if (root) return true;
    closed = false; timers = []; build();
    const R = reduced();
    const D = R ? { s1: 2600, s2: 2600, s3: 6000, s4: 6000, s5: 4000 } : { s1: 10000, s2: 10000, s3: 35000, s4: 15000, s5: 20000 };
    const beforeLast = D.s1 + D.s2 + D.s3 + D.s4;
    const total = beforeLast + D.s5;
    let t = 0;
    const at = (ms, fn) => after(ms, fn);
    // progress bar
    const tick = setInterval(() => { bar((Date.now() - start) / total * 100) }, 250);
    const start = Date.now();
    timers.push(tick);

    at(0, () => show(0));
    at(D.s1, () => { show(1); bar(D.s1 / total * 100) });
    at(D.s1 + D.s2, () => {
      show(2);
      const step = Math.floor(D.s3 / SECTIONS.length);
      SECTIONS.forEach((s, i) => { if (i) after(i * step, () => setSpot(i)) });
    });
    at(D.s1 + D.s2 + D.s3, () => show(3));
    at(beforeLast, () => { if (root) show(4) });
    at(total, () => { if (root) { bar(100); if (cur === 4) close(true) } });
    return true;
  }

  window.RMC = {
    play: play,
    seen: () => !!LSg('cinema_seen', 0),
    reset: () => { LSs('cinema_seen', 0) },
    goals: () => LSg('goal', []),
    SECTIONS: SECTIONS,
    close: close
  };
  // test hook: ?cinema=1 plays the experience without touching the saved flag
  try {
    if (/[?&]cinema=1/.test(location.search)) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(() => play({ force: true }), 600));
      else setTimeout(() => play({ force: true }), 600);
    }
  } catch (e) {}
})();
