/* Ramadan hub — phase 1: identity, home, gate. Overrides Pages.zad only. */
(function(){
const CFG=window.RAMADAN_CFG||{start:'2027-02-08T00:00:00+02:00'};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AR=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const LSg=(k,d)=>{try{const v=localStorage.getItem('rmh_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const LSs=(k,v)=>{try{localStorage.setItem('rmh_'+k,JSON.stringify(v))}catch(e){}};
const SSg=(k,d)=>{try{const v=sessionStorage.getItem('rmh_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const SSs=(k,v)=>{try{sessionStorage.setItem('rmh_'+k,JSON.stringify(v))}catch(e){}};
const mode=()=>LSg('mode','dark');
const startMs=()=>{const c=LSg('start',null);return new Date(c||CFG.start).getTime()};
const dayNo=()=>Math.floor((Date.now()-startMs())/864e5)+1;
const daysLeft=()=>Math.max(0,Math.floor((startMs()-Date.now())/864e5));
const fmtT=v=>{const p=String(v||'20:00').split(':');const h=+p[0]||0,m=+p[1]||0;return AR(h%12||12)+':'+AR(String(m).padStart(2,'0'))+' '+(h<12?'ص':'م')};
const SECS=[
 ['quran.html','القرآن الكريم','اقرأ وردك اليوم','۩'],
 ['azkar.html','الأذكار والتسبيح','سبحة وأذكار الصباح والمساء','﷽'],
 ['#duas','أدعية رمضان','أدعية مأثورة','﴾'],
 ['#trip','رحلتي في رمضان','مهامك ووردك وتقدمك','★'],
 ['#fiqh','فقه الصيام','أحكام الصيام والفتاوى','⚖'],
 ['#quiz','المسابقة الرمضانية','أسئلة وأجوبة','✦'],
 ['qisas.html','قصص وعبر','قصص الأنبياء والصالحين','✧'],
 ['library.html','المكتبة','كتب ومراجع','▤'],
 ['#qiyam','قيام الليل والتراويح','فضل القيام وأحكامه','☾'],
 ['#last10','العشر الأواخر','ليلة القدر والاعتكاف','✩'],
 ['#cards','البطاقات','بطاقات تهنئة ودعاء','❖'],
 ['#rafiq','رفيق رمضان','تذكير يومي ورفقة','❍'],
 ['salah.html','مواقيت الصلاة','الإمساك والإفطار','◷']
];
const CSS=`
#app .rmh{--navy:#0b1526;--navy2:#122238;--gold:#c9a24b;--gold2:#e7c87a;--ivory:#f6f0e2;--ink:#1a1712;--line:rgba(201,162,75,.35);direction:rtl;font-family:Alexandria,system-ui,sans-serif}
#app .rmh.light{--navy:#f8f4ea;--navy2:#fff;--ivory:#1c1a15;--ink:#1c1a15;--line:rgba(160,130,60,.35)}
#app .mb-page-head{display:none!important}
#app .rmh{color:var(--ivory)}
#app .rmh h1,#app .rmh h2,#app .rmh h3,#app .rmh p,#app .rmh b,#app .rmh em,#app .rmh span,#app .rmh div,#app .rmh label{color:inherit}
#app .rmh .rm-hero{color:var(--ivory)}
#app .rmh.light .rm-hero{color:var(--ink)}
#app .rmh .rm-cd b{color:var(--gold2)!important}
#app .rmh.light .rm-cd b{color:#8a6d1f!important}
#app .rmh .rm-card h3{color:var(--gold2)!important}
#app .rmh.light .rm-card h3{color:#8a6d1f!important}
#app .rmh .rm-kick{color:var(--gold2)!important}
#app .rmh h1,#app .rmh h2,#app .rmh h3{-webkit-text-fill-color:currentColor!important;background:none!important;color:inherit!important;text-shadow:none!important}
#app .rmh *{box-sizing:border-box}
#app .rmh .rm-hero{position:relative;border-radius:20px;padding:26px 20px;background:radial-gradient(120% 120% at 80% 0%,#1a2f4d 0%,var(--navy) 55%,#081020 100%);border:1px solid var(--line);overflow:hidden;color:var(--ivory)}
#app .rmh.light .rm-hero{background:radial-gradient(120% 120% at 80% 0%,#fffdf7 0%,#f3ead6 60%,#eadfc4 100%);color:var(--ink)}
#app .rmh .rm-stars{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 20% 30%,rgba(255,255,255,.75),transparent),radial-gradient(1.5px 1.5px at 70% 20%,rgba(255,255,255,.55),transparent),radial-gradient(1.5px 1.5px at 40% 70%,rgba(255,255,255,.45),transparent),radial-gradient(1.5px 1.5px at 85% 65%,rgba(255,255,255,.5),transparent);opacity:.7;pointer-events:none}
#app .rmh.light .rm-stars{opacity:.15}
#app .rmh .rm-kick{display:inline-block;font-size:.74rem;letter-spacing:.05em;border:1px solid var(--line);border-radius:999px;padding:4px 12px;color:var(--gold2)}
#app .rmh h1.rm-t{margin:10px 0 6px;font-family:Amiri,serif;font-size:1.9rem;line-height:1.4}
#app .rmh .rm-sub{opacity:.85;font-size:.9rem;line-height:1.9;max-width:60ch}
#app .rmh .rm-cd{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
#app .rmh .rm-cd div{background:rgba(255,255,255,.06);border:1px solid var(--line);border-radius:14px;padding:8px 14px;min-width:74px;text-align:center}
#app .rmh.light .rm-cd div{background:#fff}
#app .rmh .rm-cd b{display:block;font-size:1.35rem;color:var(--gold2)}
#app .rmh.light .rm-cd b{color:#8a6d1f}
#app .rmh .rm-cd span{font-size:.72rem;opacity:.8}
#app .rmh .rm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:16px}
#app .rmh .rm-card{background:var(--navy2);border:1px solid var(--line);border-radius:16px;padding:14px}
#app .rmh.light .rm-card{background:#fff}
#app .rmh .rm-card h3{margin:0 0 8px;font-size:.95rem;color:var(--gold2);display:flex;align-items:center;gap:8px}
#app .rmh.light .rm-card h3{color:#8a6d1f}
#app .rmh .rm-card p{margin:0;font-size:.88rem;line-height:1.95;color:var(--ivory)}
#app .rmh.light .rm-card p{color:var(--ink)}
#app .rmh .q-txt{font-family:'Amiri Quran','Scheherazade New',Amiri,'Noto Naskh Arabic',serif;font-size:1.02rem;line-height:2.4}
#app .rmh .rm-card .rm-src{display:block;margin-top:8px;font-size:.72rem;opacity:.7}
#app .rmh .rm-secs{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-top:16px}
#app .rmh .rm-sec{display:flex;gap:10px;align-items:center;padding:12px;border-radius:14px;background:var(--navy2);border:1px solid var(--line);text-decoration:none;color:var(--ivory);transition:transform .15s,border-color .15s}
#app .rmh.light .rm-sec{background:#fff;color:var(--ink)}
#app .rmh .rm-sec:hover{transform:translateY(-2px);border-color:var(--gold)}
#app .rmh .rm-sec .ic{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:linear-gradient(135deg,#16304f,#0b1526);color:var(--gold2);font-size:1.05rem}
#app .rmh.light .rm-sec .ic{background:linear-gradient(135deg,#f3e7c8,#e6d3a5);color:#7a5c14}
#app .rmh .rm-sec b{display:block;font-size:.92rem}
#app .rmh .rm-sec em{display:block;font-style:normal;font-size:.74rem;opacity:.72;margin-top:2px}
#app .rmh .rm-sec.soon{opacity:.72}
#app .rmh .rm-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 14px}
#app .rmh .rm-btn{border:1px solid var(--line);background:var(--navy2);color:var(--ivory);border-radius:999px;padding:7px 14px;font-family:inherit;font-size:.82rem;cursor:pointer}
#app .rmh.light .rm-btn{background:#fff;color:var(--ink)}
#app .rmh .rm-btn.gold{background:linear-gradient(135deg,#c9a24b,#e7c87a);color:#1b1405;border-color:#c9a24b;font-weight:700}
#app .rmh .rm-prog{height:8px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:10px}
#app .rmh.light .rm-prog{background:rgba(0,0,0,.08)}
#app .rmh .rm-prog i{display:block;height:100%;background:linear-gradient(90deg,#c9a24b,#e7c87a)}
#app .rmh .rm-task{display:flex;gap:8px;align-items:center;font-size:.86rem;padding:6px 0}
#app .rmh .rm-task input{accent-color:#c9a24b}
#app .rmh .rm-days{display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:6px;margin:8px 0}
#app .rmh .rm-day{padding:8px 0;border-radius:10px;border:1px solid var(--line);background:transparent;color:inherit;font-family:inherit;cursor:pointer;font-size:.85rem}
#app .rmh .rm-day.on{background:linear-gradient(135deg,#c9a24b,#e7c87a);color:#1b1405;font-weight:700;border-color:#c9a24b}
#app .rmh .rm-day.now{outline:2px solid var(--gold2);outline-offset:1px}
#app .rmh .rm-card+.rm-card{margin-top:12px}
/* moment: gold lantern welcome, same identity as the announcement */
html.mo-busy body{background:#04090f!important}
#rmmoment{position:fixed;inset:0;z-index:8800;display:flex;align-items:center;justify-content:center;padding:22px;background:radial-gradient(120% 120% at 50% 0%,#12233a 0%,#0a1424 45%,#04090f 100%);opacity:1;overflow:hidden;font-family:Tajawal,Cairo,Alexandria,system-ui,sans-serif;direction:rtl;color:#f6f0e2}
#rmmoment[hidden]{display:none}
#rmmoment.show{opacity:1}
#rmmoment.out{opacity:0;transition:opacity .5s ease}
#rmmoment .mo-dots{position:absolute;inset:0;pointer-events:none}
#rmmoment .mo-dot{position:absolute;border-radius:50%;background:#f3d79a;box-shadow:0 0 7px rgba(243,215,154,.7);opacity:.5;animation:motw 4.6s ease-in-out infinite alternate}
@keyframes motw{from{opacity:.16;transform:scale(.75)}to{opacity:.85;transform:scale(1.2)}}
#rmmoment .mo-frame{position:absolute;inset:12px;pointer-events:none;border:1px solid rgba(201,162,75,.2);border-radius:14px}
#rmmoment .mo-corner{position:absolute;width:54px;height:54px;opacity:.9}
#rmmoment .mo-corner:nth-child(1){top:0;right:0}
#rmmoment .mo-corner:nth-child(2){top:0;left:0;transform:scaleX(-1)}
#rmmoment .mo-corner:nth-child(3){bottom:0;right:0;transform:scaleY(-1)}
#rmmoment .mo-corner:nth-child(4){bottom:0;left:0;transform:scale(-1,-1)}
#rmmoment .mo-in{position:relative;text-align:center;max-width:560px;width:100%}
#rmmoment .mo-halo{position:absolute;left:50%;top:0;width:320px;height:320px;margin-left:-160px;margin-top:-70px;border-radius:50%;background:radial-gradient(circle,rgba(240,215,156,.5) 0%,rgba(231,200,122,.15) 45%,rgba(231,200,122,0) 70%);opacity:0;transition:opacity 1.6s ease;pointer-events:none}
#rmmoment.lit .mo-halo{opacity:1}
#rmmoment .mo-lan{position:relative;width:124px;height:auto;filter:drop-shadow(0 8px 20px rgba(0,0,0,.55))}
#rmmoment .mo-glass{opacity:0;transition:opacity 1.5s ease}
#rmmoment.lit .mo-glass{opacity:1}
#rmmoment .mo-flame{opacity:0;transition:opacity 1.2s ease .25s}
#rmmoment.lit .mo-flame{opacity:1;animation:moflick 2.8s ease-in-out infinite}
@keyframes moflick{0%,100%{opacity:.82}50%{opacity:1}}
#rmmoment .mo-greet{margin:18px 0 0;font-size:1.32rem;line-height:1.9;font-weight:500;background:linear-gradient(180deg,#f7deb3,#e2c48c 55%,#c9a24b);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;opacity:0;transform:translateY(10px);transition:opacity .8s ease .15s,transform .8s ease .15s}
#rmmoment.show .mo-greet{opacity:1;transform:none}
#rmmoment .mo-go{margin-top:22px;border:0;border-radius:999px;padding:13px 44px;font-family:inherit;font-size:1.02rem;font-weight:700;color:#1b1405;background:linear-gradient(135deg,#e7c87a,#c9a24b 70%,#dcc08a);box-shadow:0 12px 34px rgba(201,162,75,.35),inset 0 1px 0 rgba(255,248,226,.7);cursor:pointer;opacity:0;transform:translateY(10px);transition:opacity .6s ease .35s,transform .6s ease .35s,box-shadow .2s}
#rmmoment.show .mo-go{opacity:1;transform:none}
#rmmoment .mo-go:hover{box-shadow:0 14px 40px rgba(201,162,75,.5)}
#rmmoment .mo-brand{margin-top:16px;font-size:.76rem;letter-spacing:0;color:rgba(231,200,122,.6)}
@media(prefers-reduced-motion:reduce){#rmmoment .mo-dot,#rmmoment.lit .mo-flame{animation:none}#rmmoment .mo-greet,#rmmoment .mo-go{transition-duration:.01s}}
@media(max-width:420px){#rmmoment .mo-lan{width:104px}#rmmoment .mo-greet{font-size:1.08rem}#rmmoment .mo-corner{width:42px;height:42px}#rmmoment .mo-go{padding:12px 38px}}
#rmad{position:fixed;inset:0;z-index:8900;background:#04090f;display:flex;align-items:center;justify-content:center;overflow:hidden}
#rmad video{width:100%;height:100%;object-fit:contain;background:#04090f;display:block}
#rmad .ad-top{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px 14px 0;direction:rtl}
#rmad button{font-family:Tajawal,Cairo,Alexandria,system-ui,sans-serif;border:1px solid rgba(231,200,122,.5);background:rgba(6,14,26,.62);color:#f3e3bd;border-radius:999px;padding:8px 16px;font-size:.86rem;cursor:pointer;backdrop-filter:blur(6px)}
#rmad button:hover{background:rgba(201,162,75,.28)}
#rmad .ad-tap{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}
#rmad .ad-tap span{pointer-events:none;color:#f3e3bd;font-family:Tajawal,Cairo,sans-serif;font-size:.95rem;background:rgba(6,14,26,.55);border:1px solid rgba(231,200,122,.35);border-radius:999px;padding:10px 18px;opacity:.9}
#rmad.playing .ad-tap{display:none}
/* daily card */
#app .rmh .rm-today{margin-top:0}
#app .rmh .rm-today.fresh{animation:rmrise .7s ease both}
@keyframes rmrise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#app .rmh .rm-today .rm-do{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}
#app .rmh .rm-today.done{border-color:rgba(201,162,75,.65)}
#app .rmh .rm-tick{color:#1b1405;background:linear-gradient(135deg,#c9a24b,#e7c87a);border-radius:999px;padding:3px 10px;font-size:.74rem;font-weight:700}
@media(prefers-reduced-motion:reduce){#app .rmh .rm-today.fresh{animation:none}}
/* gate */
#rmg{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(120% 120% at 50% 0%,#16304f 0%,#0b1526 55%,#060c17 100%);color:#f6f0e2;overflow:auto}
#rmg[hidden]{display:none}
#rmg .g-stars{position:absolute;inset:0;background-image:radial-gradient(1.6px 1.6px at 12% 22%,rgba(255,255,255,.8),transparent),radial-gradient(1.4px 1.4px at 68% 14%,rgba(255,255,255,.6),transparent),radial-gradient(1.6px 1.6px at 38% 62%,rgba(255,255,255,.5),transparent),radial-gradient(1.4px 1.4px at 84% 58%,rgba(255,255,255,.6),transparent),radial-gradient(1.6px 1.6px at 55% 85%,rgba(255,255,255,.45),transparent);animation:gtw 6s ease-in-out infinite alternate}
@keyframes gtw{from{opacity:.55}to{opacity:1}}
#rmg .g-in{position:relative;max-width:560px;width:100%;text-align:center;padding:22px 16px 26px}
#rmg .g-cres{font-size:2.4rem;line-height:1;color:#e7c87a;filter:drop-shadow(0 0 18px rgba(231,200,122,.55))}
#rmg .g-lant{display:flex;justify-content:center;gap:22px;margin:14px 0 6px}
#rmg .g-lan{width:34px;height:52px;border-radius:14px 14px 18px 18px;background:linear-gradient(180deg,#e7c87a,#c9a24b);border:2px solid #a8842f;position:relative;cursor:pointer;animation:sway 5s ease-in-out infinite}
#rmg .g-lan:nth-child(2){animation-delay:.8s;transform:scale(1.15)}
#rmg .g-lan:nth-child(3){animation-delay:1.6s}
#rmg .g-lan:before{content:"";position:absolute;left:50%;top:-9px;transform:translateX(-50%);width:12px;height:8px;border:2px solid #a8842f;border-bottom:0;border-radius:6px 6px 0 0}
#rmg .g-lan.lit{box-shadow:0 0 26px 6px rgba(231,200,122,.6);background:linear-gradient(180deg,#fff0c4,#e7c87a)}
@keyframes sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
#rmg h2{margin:10px 0 6px;font-family:Amiri,serif;font-size:1.6rem;color:#f6f0e2!important}
#rmg .g-txt{font-size:.92rem;line-height:1.95;opacity:.95;margin:0 auto;max-width:44ch;color:#f6f0e2!important}
#rmg .g-q{margin:16px 0 6px;font-weight:700;color:#e7c87a!important;font-size:.95rem}
#rmg .g-niy{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0 4px}
#rmg .g-niy button{border:1px solid rgba(201,162,75,.55);background:rgba(255,255,255,.04);color:#f6f0e2;border-radius:999px;padding:7px 14px;font-family:inherit;font-size:.82rem;cursor:pointer}
#rmg .g-niy button.on{background:linear-gradient(135deg,#c9a24b,#e7c87a);color:#1b1405;font-weight:700}
#rmg .g-go{margin-top:14px;border:0;border-radius:999px;padding:13px 28px;font-family:inherit;font-size:1rem;font-weight:700;background:linear-gradient(135deg,#c9a24b,#e7c87a);color:#1b1405;cursor:pointer;box-shadow:0 10px 30px rgba(201,162,75,.35)}
#rmg .g-skip{display:block;margin:12px auto 0;background:none;border:0;color:rgba(246,240,226,.6);font-family:inherit;font-size:.8rem;cursor:pointer;text-decoration:underline}
#rmg .g-msg:empty{display:none}
#rmg .g-msg{margin:12px auto 0;max-width:42ch;font-size:.9rem;line-height:1.9;color:#e7c87a;border:1px solid rgba(201,162,75,.4);border-radius:14px;padding:12px;background:rgba(255,255,255,.03)}
#rmg.closing{animation:gclose .9s ease forwards}
@keyframes gclose{to{opacity:0;transform:scale(1.06)}}
@media(prefers-reduced-motion:reduce){#rmg .g-stars,#rmg .g-lan{animation:none}#rmg.closing{animation-duration:.01s}}
@media(max-width:520px){#app .rmh h1.rm-t{font-size:1.55rem}#rmg h2{font-size:1.35rem}}
`;
function injectCSS(){if(document.getElementById('rmh-css'))return;const s=document.createElement('style');s.id='rmh-css';s.textContent=CSS;document.head.appendChild(s)}
function toast(m){try{if(window.toast)return window.toast(m)}catch(e){};const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#122238;color:#f6f0e2;border:1px solid rgba(201,162,75,.5);padding:10px 16px;border-radius:12px;z-index:9500;font-family:Alexandria,sans-serif;font-size:.85rem';document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function gate(force){
 injectCSS();
 if(!force&&introSeen())return;
 if(document.getElementById('rmg')){document.getElementById('rmg').hidden=false;return}
 const el=document.createElement('div');el.id='rmg';
 const niy=LSg('niyyah','');
 el.innerHTML=`<div class="g-stars"></div>
 <div class="g-in">
  <div class="g-cres">☾</div>
  <div class="g-lant"><span class="g-lan" data-lan="1"></span><span class="g-lan" data-lan="2"></span><span class="g-lan" data-lan="3"></span></div>
  <h2>مرحباً بك في رحاب رمضان</h2>
  <p class="g-txt">ثلاثون يوماً من الطاعة والذكر والقرآن.. رحلة نرجو أن تكون بداية خير لا ينقطع.</p>
  <p class="g-q">هل أنت مستعد لرحلتك؟</p>
  <div class="g-niy" id="gniy">${['نية الصيام','نية القيام','نية ختم القرآن','نية الصدقة'].map(t=>`<button type="button" data-n="${esc(t)}" class="${niy===t?'on':''}">${esc(t)}</button>`).join('')}</div>
  <button class="g-go" id="ggo">ابدأ رحلتك الرمضانية</button>
  <button class="g-skip" id="gskip">تخطي المقدمة</button>
  <div id="gmsg" class="g-msg"></div>
 </div>`;
 document.body.appendChild(el);
 const close=()=>{el.classList.add('closing');SSs('gate',1);setTimeout(()=>{el.hidden=true;el.classList.remove('closing')},900)};
 el.querySelector('#ggo').onclick=close;
 el.querySelector('#gskip').onclick=close;
 el.querySelectorAll('.g-lan').forEach(l=>l.onclick=()=>{
   l.classList.toggle('lit');
   const box=el.querySelector('#gmsg');
   if(!box.textContent)box.innerHTML='رسالة إلى قلبك: اجعل لك في كل يوم من رمضان خبيئةً بينك وبين الله — صلاةً في جوف الليل، أو صدقةً لا يعلمها أحد، أو استغفاراً في سجودك. القليل الدائم خير من الكثير المنقطع.';
 });
 el.querySelectorAll('#gniy button').forEach(b=>b.onclick=()=>{
   el.querySelectorAll('#gniy button').forEach(x=>x.classList.remove('on'));b.classList.add('on');LSs('niyyah',b.dataset.n);
 });
}
const DAYKEY=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const GREET={
 suhoor:'وقت السحور — خد لك ورد قبل الفجر',
 day:'نهارك صايم — خلّي لك ورد بعد الفطار',
 night:'فطارك مبارك — ليلة تفتح فيها وردك',
 pre:'رمضان قرّب — جهّز وردك من دلوقتي',
 post:'رمضان عدّى — خلّي العادة تكمل'
};
const DEEDS=[
 'اقرأ صفحة من القرآن قبل ما تنام.',
 'اتصل بحد من أهلك تسأل عليه.',
 'تصدّق بحاجة بسيطة من غير ما حد يعرف.',
 'سامح حد زعّلك، ولو من غير كلام.',
 'اقعد شوية ساكت وراجع يومك.',
 'سلّم على جارك أو زميلك بابتهاج.',
 'اكتب حاجة واحدة شاكر ربنا عليها النهاردة.'
];
const toMin=v=>{const p=String(v||'').split(':');return (+p[0]||0)*60+(+p[1]||0)};
function pstate(){
 const t=LSg('ptimes',{imsak:'04:30',maghrib:'18:00'});
 const now=new Date(),mins=now.getHours()*60+now.getMinutes(),t0=Date.now(),s=startMs();
 if(t0<s)return 'pre';
 if(t0>=s+30*864e5)return 'post';
 if(mins<toMin(t.imsak))return 'suhoor';
 if(mins<toMin(t.maghrib))return 'day';
 return 'night';
}
function moment(){
 try{if(SSg('moment',0))return}catch(e){}
 if(document.getElementById('rmmoment'))return;
 const el=document.createElement('div');el.id='rmmoment';
 el.setAttribute('role','dialog');el.setAttribute('aria-label','فانوس رمضان');
 let dots='';const rnd=lcg2(2027);
 for(let i=0;i<34;i++){const x=(rnd()*100).toFixed(2),y=(rnd()*100).toFixed(2),sz=(1.4+rnd()*3.4).toFixed(1),dl=(rnd()*4.4).toFixed(2),du=(3.6+rnd()*3.2).toFixed(2);dots+='<span class="mo-dot" style="left:'+x+'%;top:'+y+'%;width:'+sz+'px;height:'+sz+'px;animation-delay:-'+dl+'s;animation-duration:'+du+'s"></span>'}
 const corner='<svg class="mo-corner" viewBox="0 0 60 60" aria-hidden="true"><path d="M2 58V14Q2 2 14 2h44" fill="none" stroke="#d8b978" stroke-width="1.6"/><path d="M12 58V20q0-8 8-8h38" fill="none" stroke="rgba(231,200,122,.4)" stroke-width="1"/><circle cx="12" cy="12" r="2.6" fill="#e7c87a"/></svg>';
 el.innerHTML='<div class="mo-dots">'+dots+'</div>'+
  '<div class="mo-frame">'+corner+corner+corner+corner+'</div>'+
  '<div class="mo-in">'+
   '<div class="mo-halo"></div>'+
   '<svg class="mo-lan" viewBox="0 0 120 190" aria-hidden="true">'+
    '<defs>'+
     '<linearGradient id="moG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7deb3"/><stop offset=".5" stop-color="#dcc08a"/><stop offset="1" stop-color="#a8842f"/></linearGradient>'+
     '<radialGradient id="moF" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#fff8e2"/><stop offset=".55" stop-color="#f0d79c"/><stop offset="1" stop-color="rgba(231,200,122,0)"/></radialGradient>'+
     '<linearGradient id="moGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,240,205,.92)"/><stop offset="1" stop-color="rgba(231,200,122,.55)"/></linearGradient>'+
    '</defs>'+
    '<line x1="60" y1="2" x2="60" y2="20" stroke="url(#moG)" stroke-width="2"/>'+
    '<path d="M42 34q18-16 36 0" fill="none" stroke="url(#moG)" stroke-width="3"/>'+
    '<rect x="40" y="32" width="40" height="10" rx="4" fill="url(#moG)"/>'+
    '<path d="M40 44q-10 38 0 74q20 13 40 0q10-36 0-74z" fill="#1a1206"/>'+
    '<path class="mo-glass" d="M40 44q-10 38 0 74q20 13 40 0q10-36 0-74z" fill="url(#moGlass)"/>'+
    '<path d="M40 44q-10 38 0 74q20 13 40 0q10-36 0-74z" fill="none" stroke="url(#moG)" stroke-width="3"/>'+
    '<path d="M60 46v70" stroke="rgba(168,132,47,.55)" stroke-width="1.2"/>'+
    '<ellipse class="mo-flame" cx="60" cy="84" rx="9" ry="15" fill="url(#moF)"/>'+
    '<rect x="42" y="118" width="36" height="10" rx="4" fill="url(#moG)"/>'+
    '<path d="M52 128l8 20 8-20" fill="none" stroke="url(#moG)" stroke-width="2"/>'+
    '<circle cx="60" cy="154" r="3.4" fill="url(#moG)"/>'+
   '</svg>'+
   '<p class="mo-greet" id="moGreet"></p>'+
   '<button class="mo-go" id="mo-go" type="button">ادخل</button>'+
   '<div class="mo-brand">مَآب · حكاية رمضان</div>'+
  '</div>';
 document.documentElement.classList.add('mo-busy');
 document.body.appendChild(el);
 const g=el.querySelector('#moGreet');
 try{g.textContent=GREET[pstate()]||GREET.day}catch(e){}
 const close=()=>{el.classList.add('out');SSs('moment',1);setTimeout(()=>{el.hidden=true;el.classList.remove('out');document.documentElement.classList.remove('mo-busy')},700)};
 el.querySelector('#mo-go').onclick=close;
 requestAnimationFrame(()=>el.classList.add('show'));
 setTimeout(()=>el.classList.add('lit'),420);
}
function lcg2(seed){let s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
async function daily(root){
 const box=(root&&root.querySelector&&root.querySelector('#rmtoday'))||document.getElementById('rmtoday');if(!box)return;
 const key=DAYKEY(),st=LSg('card',{}),same=st.d===key;
 const dayNum=new Date().getDate();
 if(same&&!st.open){
  box.className='rm-card rm-today'+(st.done?' done':'');
  box.innerHTML='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">✦ بطاقة اليوم</h3>'+(st.done?'<span class="rm-tick">علّمت ✓</span>':'')+'<button class="rm-btn" id="rmcardopen" style="margin-inline-start:auto">افتح البطاقة</button></div>';
  box.querySelector('#rmcardopen').onclick=()=>{LSs('card',Object.assign({},st,{open:true}));daily(document)};
  return;
 }
 let item=null;
 if(dayNum%2!==0){
  try{
   await loadJS('data/adhkar.js','ADHKAR');
   const A=window.ADHKAR||[],items=[];A.forEach(c=>(c.items||[]).forEach(it=>{const t=String(it.t||'').trim();if(t&&t.length<=200)items.push({t:t,cat:c.cat})}));
   if(items.length){const i=(dayNum*7+3)%items.length;const p=items[i];item={kind:'dua',t:p.t,src:p.cat}}
  }catch(e){}
 }
 if(!item)item={kind:'deed',t:DEEDS[dayNum%DEEDS.length]};
 box.className='rm-card rm-today fresh'+(st.done?' done':'');
 box.innerHTML='<h3>✦ بطاقة اليوم</h3><p class="'+(item.kind==='dua'?'q-txt':'')+'">'+esc(item.t)+'</p><span class="rm-src">'+(item.kind==='dua'?esc(item.src):'عمل صغير')+'</span><div class="rm-do"><button class="rm-btn gold" id="rmcarddone">علّمت ✓</button><button class="rm-btn" id="rmcardhide">خلّاص</button></div>';
 if(!same)LSs('card',{d:key,done:false,open:true});
 box.querySelector('#rmcarddone').onclick=()=>{LSs('card',{d:key,done:true,open:false});toast('تم — بطاقة اليوم اتسجّلت ✓');daily(document)};
 box.querySelector('#rmcardhide').onclick=()=>{LSs('card',{d:key,done:false,open:false});daily(document)};
}
const SRC={quran:'القرآن الكريم',hadith:'الأربعين النووية',dua:'أذكار وأدعية'};
async function hub(){
 injectCSS();
 const app=document.getElementById('app');if(!app)return;document.querySelectorAll('.mb-page-head').forEach(n=>n.remove());
 const root=document.createElement('div');root.className='rmh'+(mode()==='light'?' light':'');
 app.innerHTML='';app.appendChild(root);
 const d=dayNo(),now=Date.now(),s=startMs();
 const inMonth=d>=1&&d<=30;
 const ms=Math.max(0,(s-now)||0);
 const dLeft=daysLeft(),hLeft=Math.floor(ms%864e5/36e5),mLeft=Math.floor(ms%36e5/6e4);
 root.innerHTML=`<div class="rm-bar">
   <button class="rm-btn gold" id="rmback">${mode()==='light'?'الوضع الليلي':'الوضع النهاري'}</button>
   <button class="rm-btn" id="rmgate">إعادة مشاهدة الإعلان</button>
   <button class="rm-btn" id="rmgate3d">المقدمة ثلاثية الأبعاد</button>
   <span style="font-size:.8rem;opacity:.75">${inMonth?('اليوم الرمضاني '+AR(d)):('باقي '+AR(dLeft)+' يوم على رمضان')}</span>
 </div>
 <section class="rm-hero"><div class="rm-stars"></div>
  <span class="rm-kick">قسم رمضان · مَآب</span>
  <h1 class="rm-t">شهر رمضان المبارك</h1>
  <p class="rm-sub">${inMonth?'أنت في اليوم '+AR(d)+' من رمضان — واصل وردك ومهامك.':'استعد لشهر الرحمة: قرآن، وذكر، وقيام، وصدقة.'}</p>
  <div class="rm-cd" id="rmcd">${inMonth?'':'<div><b>'+AR(dLeft)+'</b><span>يوم</span></div><div><b>'+AR(hLeft)+'</b><span>ساعة</span></div><div><b>'+AR(mLeft)+'</b><span>دقيقة</span></div>'}</div>
 </section>
 <div class="rm-card rm-today" id="rmtoday"></div>
 <div class="rm-grid">
  <div class="rm-card" id="rmtimes"><h3>◷ الإمساك والإفطار</h3><p>جارٍ جلب المواقيت…</p></div>
  <div class="rm-card" id="rmayah"><h3>۩ آية اليوم</h3><p>…</p></div>
  <div class="rm-card" id="rmhadith"><h3>✧ حديث اليوم</h3><p>…</p></div>
  <div class="rm-card" id="rmdua"><h3>﴾ دعاء اليوم</h3><p>…</p></div>
  <div class="rm-card"><h3>☑ مهام اليوم</h3><div id="rmtasks"></div></div>
  <div class="rm-card"><h3>▤ تقدم الختمة</h3><div id="rmkhat"><p>…</p></div></div>
 </div>
 <h2 style="margin:20px 0 4px;font-family:Amiri,serif;font-size:1.25rem">أقسام رمضان</h2>
 <div class="rm-secs">${SECS.map(x=>`<a class="rm-sec${x[4]?' soon':''}" href="${x[0]||'#'}" ${x[0]&&x[0][0]!=='#'?'':'data-soon="1"'}> <span class="ic">${x[3]}</span><span><b>${esc(x[1])}</b><em>${esc(x[2])}</em></span></a>`).join('')}</div>`;
 try{daily(root)}catch(e){}
 root.querySelector('#rmback').onclick=()=>{LSs('mode',mode()==='light'?'dark':'light');hub()};
 root.querySelector('#rmgate').onclick=()=>{playAd(null,true)};
 const g3b=root.querySelector('#rmgate3d');if(g3b)g3b.onclick=()=>{try{if(window.GATE3D&&GATE3D.available()&&GATE3D.play({force:true}))return}catch(e){}openGate(true)};
 root.querySelectorAll('a[data-soon]').forEach(a=>{if(!a.getAttribute('href').startsWith('#')||a.getAttribute('href')==='#'){a.onclick=e=>{e.preventDefault();toast('هذا القسم في المرحلة القادمة')}}});
 // tasks
 const TASKS=['قراءة الورد القرآني','أذكار الصباح والمساء','صلاة التراويح','صدقة (ولو قليلة)','استغفار ١٠٠ مرة'];
 const done=LSg('tasks_'+d,{});
 const tb=root.querySelector('#rmtasks');
 tb.innerHTML=TASKS.map((t,i)=>`<label class="rm-task"><input type="checkbox" data-t="${i}" ${done[i]?'checked':''}> <span>${esc(t)}</span></label>`).join('')+`<div class="rm-prog"><i style="width:${Math.round(Object.values(done).filter(Boolean).length/TASKS.length*100)}%"></i></div>`;
 tb.querySelectorAll('input').forEach(inp=>inp.onchange=()=>{const o=LSg('tasks_'+d,{});o[inp.dataset.t]=inp.checked;LSs('tasks_'+d,o);const pct=Math.round(Object.values(o).filter(Boolean).length/TASKS.length*100);tb.querySelector('.rm-prog i').style.width=pct+'%'});
 // khatma
 const khat=LSg('juz',0);const kb=root.querySelector('#rmkhat');
 const drawK=()=>{const v=LSg('juz',0);kb.innerHTML=`<p>${AR(v)} من ${AR(30)} جزء</p><div class="rm-prog"><i style="width:${Math.round(v/30*100)}%"></i></div><div style="display:flex;gap:8px;margin-top:10px"><button class="rm-btn" id="kj">+ جزء</button><button class="rm-btn" id="kr">تصفير</button></div>`;kb.querySelector('#kj').onclick=()=>{LSs('juz',Math.min(30,LSg('juz',0)+1));drawK()};kb.querySelector('#kr').onclick=()=>{LSs('juz',0);drawK()}};
 drawK();
 // daily content from existing data
 try{
  await new Promise((ok,no)=>{if(window.QURAN)return ok();const sc=document.createElement('script');sc.src='data/quran.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
  try{await document.fonts.load('18px "Amiri Quran"');await document.fonts.ready}catch(e){}
  const Q=window.QURAN;const idx=((d-1)%Q.length+Q.length)%Q.length;const sur=Q[idx];const ay=sur.ayahs[Math.min(3,sur.ayahs.length-1)];
  root.querySelector('#rmayah').innerHTML=`<h3>۩ آية اليوم</h3><p class="q-txt">${esc(ay)}</p><span class="rm-src">سورة ${esc(sur.name)}</span>`;
 }catch(e){root.querySelector('#rmayah').innerHTML='<h3>۩ آية اليوم</h3><p>تعذر تحميل الآية.</p>'}
 try{
  await new Promise((ok,no)=>{if(window.H_nawawi_1)return ok();const sc=document.createElement('script');sc.src='data/hadith/nawawi-1.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
  const H=window.H_nawawi_1;const h=H[((d-1)%H.length+H.length)%H.length];
  root.querySelector('#rmhadith').innerHTML=`<h3>✧ حديث اليوم</h3><p>${esc(h[1]).slice(0,420)}${String(h[1]).length>420?'…':''}</p><span class="rm-src">${esc(SRC.hadith)} · الحديث ${AR(h[0])}</span>`;
 }catch(e){root.querySelector('#rmhadith').innerHTML='<h3>✧ حديث اليوم</h3><p>تعذر تحميل الحديث.</p>'}
 try{
  await new Promise((ok,no)=>{if(window.ADHKAR)return ok();const sc=document.createElement('script');sc.src='data/adhkar.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
  const A=window.ADHKAR;const items=[];A.forEach(c=>(c.items||[]).forEach(it=>items.push({t:it.t,cat:c.cat})));
  const pick=items[((d-1)%items.length+items.length)%items.length];
  root.querySelector('#rmdua').innerHTML=`<h3>﴾ دعاء اليوم</h3><p class="q-txt">${esc(pick.t).slice(0,300)}${pick.t.length>300?'…':''}</p><span class="rm-src">${esc(pick.cat)}</span>`;
 }catch(e){root.querySelector('#rmdua').innerHTML='<h3>﴾ دعاء اليوم</h3><p>تعذر تحميل الدعاء.</p>'}
 // prayer times (Cairo) for imsak/iftar
 try{
  const r=await fetch('https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5');
  const j=await r.json();const t=j.data.timings;
  const strip=s=>String(s).slice(0,5);
  const imsak=strip(t.Imsak||t.Fajr),maghrib=strip(t.Maghrib);
  LSs('ptimes',{imsak:imsak,maghrib:maghrib});
  root.querySelector('#rmtimes').innerHTML=`<h3>◷ الإمساك والإفطار</h3><p>الإمساك ${fmtT(imsak)} · الإفطار ${fmtT(maghrib)}</p><span class="rm-src">مواقيت القاهرة اليوم — تُراجع مع إعلان دار الإفتاء</span>`;
 }catch(e){root.querySelector('#rmtimes').innerHTML='<h3>◷ الإمساك والإفتar</h3><p>تعذر جلب المواقيت الآن.</p>'.replace('الإفتar','الإفطار')}
 if(window.AmalArmReveal)try{window.AmalArmReveal()}catch(e){}
}

/* ---------- inner pages (phase 2, batch 1) ---------- */
const loadJS=(src,g)=>new Promise((ok,no)=>{if(window[g])return ok();const sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
const ayahLine=(sn,a,b)=>{try{const s=window.QURAN[sn-1];return s.ayahs.slice(a-1,b).map((t,i)=>t+' ﴿'+AR(a+i)+'﴾').join(' ')}catch(e){return ''}};
const hadBlock=async(book,ch,label,n)=>{
 await loadJS('data/hadith/'+book+'-'+ch+'.js','H_'+book+'_'+ch);
 const arr=window['H_'+book+'_'+ch]||[];
 return arr.slice(0,n||3).map(h=>'<div class="rm-card"><p class="q-txt">'+esc(h[1])+'</p><span class="rm-src">'+esc(label)+' · حديث رقم '+AR(h[0])+'</span></div>').join('');
};
const hadN=async(book,ch,label,nums)=>{
 await loadJS('data/hadith/'+book+'-'+ch+'.js','H_'+book+'_'+ch);
 const arr=window['H_'+book+'_'+ch]||[];
 return nums.map(n=>{const h=arr.find(x=>x[0]===n);if(!h)return '';return '<div class="rm-card"><p class="q-txt">'+esc(h[1])+'</p><span class="rm-src">'+esc(label)+' · حديث رقم '+AR(h[0])+'</span></div>'}).join('');
};
const head=(t,sub2)=>'<div class="rm-hero" style="padding:16px;margin-bottom:12px"><div class="rm-stars"></div><div class="rm-bar"><a class="rm-btn" href="#/">→ قسم رمضان</a></div><h1 class="rm-t" style="margin:6px 0 4px">'+esc(t)+'</h1><span class="rm-kick">'+esc(sub2||'')+'</span></div>';
const wrap=(inner)=>'<div class="rmh'+(mode()==='light'?' light':'')+'" id="rmview">'+inner+'</div>';

const V={};
V.trip=async()=>{
 const days=LSg('days',{});const done=Object.keys(days).filter(k=>days[k]).length;
 const today=Math.max(1,Math.min(30,dayNo()));const pre=Date.now()<startMs();const left=daysLeft();
 return head('رحلتي في رمضان','متابعة يومية محفوظة على جهازك')+
 '<div class="rm-card"><h3>★ تقدمي في الشهر</h3><p>'+(pre?('باقي '+AR(left)+' يوم على رمضان، '+(done?('وأنجزت '+AR(done)+' من '+AR(30)+' يومًا'):'ولسه ما سجّلتش يوم')):('اليوم هو '+AR(today)+' من رمضان، '+(done?('وأنجزت '+AR(done)+' من '+AR(30)+' يومًا'):'ولسه ما سجّلتش يوم')))+'</p><div class="rm-prog"><i style="width:'+Math.round(done/30*100)+'%"></i></div></div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>★ أيام رمضان</h3><div class="rm-days">'+Array.from({length:30},(_,i)=>{const d=i+1;return '<button class="rm-day'+(days[d]?' on':'')+(d===today&&!pre?' now':'')+'" data-d="'+d+'">'+AR(d)+'</button>'}).join('')+'</div><span class="rm-src">اضغط اليوم لما تخلّص وردك ومهامك</span></div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>▤ وردي اليوم</h3><p id="rmwird">—</p><div style="display:flex;gap:8px;margin-top:8px"><button class="rm-btn" id="rmw1">+ صفحة</button><button class="rm-btn" id="rmw2">+ ٥ صفحات</button><button class="rm-btn" id="rmwr">تصفير</button></div></div>';
};
V.qiyam=async()=>{
 const h=await hadBlock('bukhari',31,'صحيح البخاري — كتاب صلاة التراويح',2);
 return head('قيام الليل والتراويح','فضل القيام وأحكامه')+
 '<div class="rm-card"><h3>۩ من القرآن</h3><p class="q-txt">'+esc(ayahLine(17,79,79))+'</p><span class="rm-src">سورة الإسراء</span></div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>۩ من القرآن</h3><p class="q-txt">'+esc(ayahLine(73,1,4))+'</p><span class="rm-src">سورة المزمل</span></div>'+
 '<div style="margin-top:12px">'+h+'</div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>☾ كيف أصلّي؟</h3><p>التراويح تُصلّى بعد العشاء، وعدد الركعات فيه خلاف بين المذاهب: إحدى عشرة ركعة (ثمانية وثلاثة وتر) أو ثلاث عشرة، وعند غيرهم عشرون ركعة وثلاث وتر — والكل ثابت عن الصحابة، فاتبع ما عليه مسجدك ولا تنكر على غيرك.</p><span class="rm-src">بيان خلاف المذاهب — راجع فقه الصلاة في موقعك</span></div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>☑ متابعة القيام</h3><div id="rmqlist"></div></div>';
};
V.last10=async()=>{
 const h=await hadBlock('bukhari',32,'صحيح البخاري — فضل ليلة القدر',2);
 return head('العشر الأواخر','ليلة القدر والاعتكاف')+
 '<div class="rm-card"><h3>۩ ليلة القدر</h3><p class="q-txt">'+esc(ayahLine(97,1,5))+'</p><span class="rm-src">سورة القدر</span></div>'+
 '<div style="margin-top:12px">'+h+'</div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>✩ خطة العشر</h3><p>اجعل لكل ليلة من العشر هدفًا: ليلة للقرآن، وليلة للقيام، وليلة للصدقة، وليلة للدعاء لك ولأهلك وللمسلمين. وسجّل لياليك هنا.</p><div class="rm-days">'+Array.from({length:10},(_,i)=>{const d=21+i;const on=LSg('last10',{})[d];return '<button class="rm-day'+(on?' on':'')+'" data-l="'+d+'">'+AR(d)+'</button>'}).join('')+'</div></div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>▤ الاعتكاف</h3><p>الاعتكاف سنة في العشر الأواخر، وأقله ما يسمى به معتكفًا. راجع أحكامه في «فقه الصيام» على موقعك.</p><a class="rm-btn" href="fiqh.html" style="display:inline-block;margin-top:8px;text-decoration:none">فقه الصيام والاعتكاف</a></div>';
};
V.rafiq=async()=>{
 await loadJS('data/adhkar.js','ADHKAR');
 const A=window.ADHKAR||[];const items=[];A.forEach(c=>(c.items||[]).forEach(it=>items.push({t:it.t,cat:c.cat})));
 const d=Math.max(1,dayNo());const pick=items.length?items[(d-1)%items.length]:null;
 const notif=('Notification' in window)?Notification.permission:'unsupported';
 return head('رفيق رمضان','تذكير يومي ورفقة')+
 '<div class="rm-card"><h3>❍ تذكير اليوم</h3><p class="q-txt">'+esc(pick?pick.t.slice(0,300):'')+'</p><span class="rm-src">'+esc(pick?pick.cat:'')+'</span></div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>◷ تنبيه يومي</h3><p>فعّل تنبيه المتصفح عشان يفتكرك بالورد مرة كل يوم وقت تختاره.</p><div style="display:flex;gap:8px;margin-top:8px"><select class="rm-btn" id="rmnt">'+(()=>{const cur=LSg('ntime','20:00');let o='';for(let h=0;h<24;h++)for(const m of [0,30]){const v=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');o+='<option value="'+v+'"'+(v===cur?' selected':'')+'>'+fmtT(v)+'</option>'}return o})()+'</select><button class="rm-btn gold" id="rmnon">تفعيل التنبيه</button></div><span class="rm-src">حالة الإذن: '+esc(notif==='granted'?'مفعّل':notif==='denied'?'مرفوض من المتصفح':'لسه ما اتطلبش')+'</span><span class="rm-src" style="display:block;margin-top:6px">التنبيه بيشتغل طول ما الصفحة مفتوحة في المتصفح؛ لو قفلتها مش هيوصلك.</span></div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>★ محفوظاتي</h3><p>خزّن آية أو دعاء يعجبك هنا، وبيتحفظ على جهازك.</p><div style="display:flex;gap:8px;margin-top:8px"><input class="rm-btn" id="rmfav" placeholder="اكتب آية أو دعاء" style="flex:1"><button class="rm-btn gold" id="rmfavb">حفظ</button></div><div id="rmfavs"></div></div>';
};
const bindV={};
bindV.trip=(root)=>{
 root.querySelectorAll('.rm-day').forEach(b=>b.onclick=()=>{const d=b.dataset.d;const o=LSg('days',{});o[d]=!o[d];LSs('days',o);b.classList.toggle('on',o[d])});
 const w=()=>{const v=LSg('wird',0);const p=root.querySelector('#rmwird');if(p)p.textContent=AR(v)+' صفحة اليوم';};
 w();root.querySelector('#rmw1').onclick=()=>{LSs('wird',LSg('wird',0)+1);w()};
 root.querySelector('#rmw2').onclick=()=>{LSs('wird',LSg('wird',0)+5);w()};
 root.querySelector('#rmwr').onclick=()=>{LSs('wird',0);w()};
};
bindV.qiyam=(root)=>{
 const T=['الوتر بعد التراويح','قراءة صفحة بين العشاء والقيام','قيام الليل ولو ركعتين','استغفار قبل النوم'];
 const done=LSg('qiyam_'+dayNo(),{});
 root.querySelector('#rmqlist').innerHTML=T.map((t,i)=>'<label class="rm-task"><input type="checkbox" data-q="'+i+'" '+(done[i]?'checked':'')+'> <span>'+esc(t)+'</span></label>').join('');
 root.querySelectorAll('[data-q]').forEach(inp=>inp.onchange=()=>{const o=LSg('qiyam_'+dayNo(),{});o[inp.dataset.q]=inp.checked;LSs('qiyam_'+dayNo(),o)});
};
bindV.last10=(root)=>{
 root.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const d=b.dataset.l;const o=LSg('last10',{});o[d]=!o[d];LSs('last10',o);b.classList.toggle('on',o[d])});
};
bindV.rafiq=(root)=>{
 const nt=root.querySelector('#rmnt');if(nt){nt.onchange=()=>LSs('ntime',nt.value)}
 const b=root.querySelector('#rmnon');if(b)b.onclick=async()=>{try{if(!('Notification' in window))return toast('المتصفح لا يدعم التنبيهات');const p=await Notification.requestPermission();if(p==='granted'){LSs('notify',1);toast('تم تفعيل التنبيه اليومي '+fmtT(LSg('ntime','20:00')));try{new Notification('رفيق رمضان','هنفتكرك بوردك كل يوم بإذن الله')}catch(e){}}else toast('الإذن مرفوض من المتصفح')}catch(e){toast('تعذر تفعيل التنبيه')}};
 const box=root.querySelector('#rmfavs');
 const drawF=()=>{const f=LSg('favs',[]);box.innerHTML=f.length?f.map((x,i)=>'<div class="rm-task"><span>'+esc(x)+'</span><button class="rm-btn" data-fx="'+i+'" style="margin-inline-start:auto">حذف</button></div>').join(''):'<span class="rm-src">لا يوجد محفوظات بعد</span>';box.querySelectorAll('[data-fx]').forEach(x=>x.onclick=()=>{const f2=LSg('favs',[]);f2.splice(+x.dataset.fx,1);LSs('favs',f2);drawF()})};
 drawF();
 const fb=root.querySelector('#rmfavb');if(fb)fb.onclick=()=>{const v=root.querySelector('#rmfav').value.trim();if(!v)return;const f=LSg('favs',[]);f.unshift(v);LSs('favs',f.slice(0,50));root.querySelector('#rmfav').value='';drawF()};
};
async function subPage(name){
 injectCSS();
 const app=document.getElementById('app');if(!app)return;
 document.querySelectorAll('.mb-page-head').forEach(n=>n.remove());
 app.innerHTML='';
 const root=document.createElement('div');root.innerHTML=wrap('<div id="rmv"></div>');app.appendChild(root.firstChild);
 const box=document.getElementById('rmv');
 box.innerHTML='<div class="rm-card"><p>جارٍ التحميل…</p></div>';
 try{box.innerHTML=await V[name]()}catch(e){box.innerHTML='<div class="rm-card"><p>تعذر تحميل الصفحة.</p></div>'}
 try{bindV[name]&&bindV[name](document.getElementById('rmview'))}catch(e){}
 const back=document.querySelector('#rmview a[href="#/"]');
 window.scrollTo(0,0);
}
/* ---------- inner pages (phase 2, batch 2) ---------- */
const LB='صحيح البخاري — كتاب الصوم',LM='صحيح مسلم — كتاب الصيام';
const grp=(ic,t)=>'<p class="rm-kick" style="margin:16px 2px 6px;font-size:.85rem">'+esc(ic+' '+t)+'</p>';
V.fiqh=async()=>{
 const r=await Promise.all([
  hadN('bukhari',30,LB,[1954]),
  hadN('bukhari',30,LB,[1933]),hadN('muslim',13,LM,[2716]),
  hadN('bukhari',30,LB,[1943,1946]),hadN('muslim',13,LM,[2622]),
  hadN('bukhari',30,LB,[1930,1927]),
  hadN('muslim',13,LM,[2693]),hadN('bukhari',30,LB,[1959]),
  hadN('muslim',13,LM,[2685])
 ]);
 return head('فقه الصيام','أحكام الصيام بنصوص الصحيحين')+
 '<div class="rm-card"><h3>⚖ من القرآن</h3><p class="q-txt">'+esc(ayahLine(2,183,185))+'</p><span class="rm-src">سورة البقرة</span></div>'+
 grp('◷','وقت الإفطار')+r[0]+
 grp('❍','الأكل والشرب ناسيًا')+r[1]+r[2]+
 grp('➤','الصوم في السفر')+r[3]+r[4]+
 grp('☾','الجنابة والقُبلة')+r[5]+
 grp('↺','القضاء')+r[6]+r[7]+
 grp('▤','الفدية')+r[8]+'<div class="rm-card"><p style="font-size:.85rem;line-height:1.9;opacity:.85">الأثر السابق قولُ سلمة بن الأكوع رضي الله عنه، وليس كلام النبي ﷺ. والمسائل الخلافية بين المذاهب في مقدار الفدية والقضاء تُرجع إلى كتب الفقه والفتوى؛ هذه الصفحة تعرض النصوص كما وردت.</p></div>'+
 '<div class="rm-card" style="margin-top:12px"><h3>▤ تفاصيل أكثر</h3><p>أبواب الصيام والاعتكاف والزكاة كلها في صفحة الفقه بالموقع.</p><a class="rm-btn" href="fiqh.html" style="display:inline-block;margin-top:8px;text-decoration:none">الفقه والعبادات</a></div>';
};
const DUAS=[
 ['دعاء الإفطار','ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ','سنن أبي داود ٢٣٥٧ · حسّنه الألباني'],
 ['ثلاثة لا تُرد دعوتهم','ثَلَاثَةٌ لَا تُرَدُّ دَعْوَتُهُمُ: الصَّائِمُ حَتَّى يُفْطِرَ، وَالْإِمَامُ الْعَادِلُ، وَدَعْوَةُ الْمَظْلُومِ','سنن الترمذي ٣٥٩٨ · حسن'],
 ['دعاء ليلة القدر','اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي','سنن الترمذي ٣٥١٣ · صححه الألباني']
];
V.duas=async()=>{
 let h=head('أدعية رمضان','أدعية ثابتة عن النبي ﷺ');
 h+='<div class="rm-card"><h3>❍ من القرآن</h3><p class="q-txt">'+esc(ayahLine(2,186,186))+'</p><span class="rm-src">سورة البقرة</span></div>';
 h+=DUAS.map((d,i)=>'<div class="rm-card" style="margin-top:12px"><h3>✦ '+esc(d[0])+'</h3><p class="q-txt" style="font-family:Amiri,serif;font-size:1.05rem">'+esc(d[1])+'</p><span class="rm-src">'+esc(d[2])+'</span><button class="rm-btn" data-copy="'+i+'" style="margin-top:8px">انسخ الدعاء</button></div>').join('');
 h+='<div class="rm-card" style="margin-top:12px"><h3>❍ أدعية جامعة</h3><p class="q-txt">'+esc(ayahLine(2,201,201))+'</p><span class="rm-src">سورة البقرة</span></div>';
 h+='<div class="rm-card" style="margin-top:12px"><h3>▤ كل الأدعية</h3><p>الأدعية القرآنية كلها في صفحة الأدعية بالموقع.</p><a class="rm-btn" href="duas.html" style="display:inline-block;margin-top:8px;text-decoration:none">صفحة الأدعية</a></div>';
 return h;
};
bindV.duas=(root)=>{
 root.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(DUAS[+b.dataset.copy][1]);toast('تم نسخ الدعاء')}catch(e){toast('انسخ الدعاء يدويًا')}});
};
/* ---------- inner pages (phase 2, batch 2b) ---------- */
const QUIZ=[
 {q:'في أي سورة ذُكر شهر رمضان؟',a:'البقرة',o:['آل عمران','التوبة','القدر'],s:'سورة البقرة ﴿١٨٥﴾ — واسم رمضان لم يُذكر في القرآن إلا فيها مرة واحدة.'},
 {q:'ماذا يفعل الصائم إذا نسي فأكل أو شرب؟',a:'يتم صومه',o:['يقضي اليوم','يفطر','عليه كفارة'],s:'صحيح البخاري ١٩٣٣ — «إذا نسي فأكل وشرب فليتم صومه، فإنما أطعمه الله وسقاه».'},
 {q:'«ليلة القدر خير من...»',a:'ألف شهر',o:['سبع ليال','ثلاثين يومًا','مئة سنة'],s:'سورة القدر ﴿٣﴾.'},
 {q:'ما أفضل الصيام بعد رمضان كما في الحديث؟',a:'صيام داود عليه السلام',o:['صيام الإثنين والخميس','صيام عرفة','صيام ثلاثة أيام من كل شهر'],s:'صحيح البخاري ١٩٧٦ — قال النبي ﷺ عن صيام داود عليه السلام: «وهو أفضل الصيام».'},
 {q:'متى يفطر الصائم؟',a:'إذا أقبل الليل وأدبر النهار وغربت الشمس',o:['إذا أذّن العشاء','إذا غاب قرص الشمس فقط','إذا بدأ الظلام من المشرق'],s:'صحيح البخاري ١٩٥٤ — «إذا أقبل الليل من ها هنا، وأدبر النهار من ها هنا، وغربت الشمس، فقد أفطر الصائم».'},
 {q:'ما الذي يقال عند الإفطار؟',a:'ذهب الظمأ وابتلت العروق وثبت الأجر إن شاء الله',o:['اللهم إني لك صمت','اللهم تقبل صيامي','الحمد لله الذي أطعمني وسقاني'],s:'سنن أبي داود ٢٣٥٧ · حسّنه الألباني.'},
 {q:'ما الدعاء الذي عُلّم لعائشة رضي الله عنها في ليلة القدر؟',a:'اللهم إنك عفو كريم تحب العفو فاعف عني',o:['اللهم بلغنا رمضان','اللهم اغفر لي ولوالديّ','ربنا آتنا في الدنيا حسنة'],s:'سنن الترمذي ٣٥١٣ · صححه الألباني.'},
 {q:'كم مرة ذُكر اسم رمضان في القرآن؟',a:'مرة واحدة',o:['مرتين','ثلاث مرات','خمس مرات'],s:'مرة واحدة فقط، في سورة البقرة ﴿١٨٥﴾.'},
 {q:'في الحديث القدسي: «الصوم لي وأنا...»',a:'أجزي به',o:['أغفر به','أرضى به','أكتبه'],s:'صحيح البخاري ١٨٩٤.'},
 {q:'في أي شهر أُنزل القرآن؟',a:'رمضان',o:['شعبان','رجب','ليلة الإسراء'],s:'سورة البقرة ﴿١٨٥﴾ — «شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ».'}
];
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const qState={i:0,score:0,done:false,opts:[]};
const quizHTML=()=>{
 const best=LSg('quizbest',0);
 if(qState.done){
  const pct=Math.round(qState.score/QUIZ.length*100);
  return '<div class="rm-card"><h3>✦ نتيجتك</h3><p style="font-size:1.1rem">'+AR(qState.score)+' من '+AR(QUIZ.length)+' — '+AR(pct)+'٪</p><span class="rm-src">أفضل نتيجة محفوظة: '+AR(best)+'</span><div style="margin-top:10px"><button class="rm-btn gold" id="rmqagain">أعد المحاولة</button></div></div>';
 }
 const it=QUIZ[qState.i];
 if(!qState.opts.length)qState.opts=shuffle([it.a,...it.o]);
 return '<div class="rm-card"><h3>✦ سؤال '+AR(qState.i+1)+' من '+AR(QUIZ.length)+'</h3><p style="font-size:1.02rem;line-height:1.9">'+esc(it.q)+'</p><div id="rmqopts" style="display:flex;flex-direction:column;gap:8px;margin-top:10px">'+qState.opts.map((o,k)=>'<button class="rm-btn" data-o="'+k+'">'+esc(o)+'</button>').join('')+'</div><div id="rmqfb" style="margin-top:10px"></div></div>';
};
V.quiz=async()=>head('المسابقة الرمضانية','أسئلة من القرآن والصحيحين')+'<div id="rmqbox">'+quizHTML()+'</div>';
bindV.quiz=(root)=>{
 const box=root.querySelector('#rmqbox');
 const draw=()=>{box.innerHTML=quizHTML();wire()};
 const wire=()=>{
  const again=box.querySelector('#rmqagain');if(again)again.onclick=()=>{qState.i=0;qState.score=0;qState.done=false;qState.opts=[];draw();return};
  const it=QUIZ[qState.i];if(!it||qState.done)return;
  box.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
   const pick=qState.opts[+b.dataset.o];const ok=pick===it.a;
   if(ok)qState.score++;
   box.querySelectorAll('[data-o]').forEach(x=>{x.disabled=true;if(x.textContent===it.a){x.style.borderColor='#c9a24b';x.style.background='rgba(201,162,75,.18)'}});
   const fb=box.querySelector('#rmqfb');
   fb.innerHTML='<p style="color:'+(ok?'#e7c87a':'#ffb4a8')+'">'+(ok?'إجابة صحيحة':'الإجابة الصحيحة: '+esc(it.a))+'</p><span class="rm-src">'+esc(it.s)+'</span><div style="margin-top:10px"><button class="rm-btn gold" id="rmqnext">'+(qState.i+1<QUIZ.length?'السؤال التالي':'النتيجة')+'</button></div>';
   fb.querySelector('#rmqnext').onclick=()=>{qState.i++;qState.opts=[];if(qState.i>=QUIZ.length){qState.done=true;const best=LSg('quizbest',0);if(qState.score>best)LSs('quizbest',qState.score)}draw()};
  });
 };
 wire();
};
const CARD_TXT=[
 ['دعاء','ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ','سنن أبي داود ٢٣٥٧'],
 ['دعاء','اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي','سنن الترمذي ٣٥١٣'],
 ['من الحديث','الصَّوْمُ لِي وَأَنَا أَجْزِي بِهِ','صحيح البخاري ١٨٩٤'],
 ['من الحديث','ثَلَاثَةٌ لَا تُرَدُّ دَعْوَتُهُمُ: الصَّائِمُ حَتَّى يُفْطِرَ','سنن الترمذي ٣٥٩٨']
];
const cardList=()=>{
 const qa=(s,a)=>{try{return window.QURAN[s-1].ayahs[a-1]}catch(e){return ''}};
 return [['آية',qa(97,3),'سورة القدر'],['آية',qa(2,186),'سورة البقرة'],...CARD_TXT].filter(c=>c[1]);
};
const cardCanvas=(body,src)=>{
 const W=1080,H=1080,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b1526');g.addColorStop(1,'#16233a');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(201,162,75,.6)';x.lineWidth=6;x.strokeRect(46,46,W-92,H-92);
 x.fillStyle='#e7c87a';x.beginPath();x.arc(W/2,180,48,0,7);x.fill();
 x.fillStyle=g;x.beginPath();x.arc(W/2+28,166,44,0,7);x.fill();
 x.textAlign='center';x.direction='rtl';x.fillStyle='#f6f0e2';x.font='50px Amiri, serif';
 const words=String(body).split(' ');let line='',y=340;const maxW=W-220;const lines=[];
 for(const w of words){const t=line?line+' '+w:w;if(x.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t}
 if(line)lines.push(line);
 const startY=Math.round(H*0.46)-Math.round((lines.length-1)*46);
 lines.forEach((l,i)=>x.fillText(l,W/2,startY+i*92));
 x.fillStyle='#e7c87a';x.font='32px Alexandria, sans-serif';x.fillText(src,W/2,H-190);
 x.fillStyle='rgba(246,240,226,.72)';x.font='28px Alexandria, sans-serif';x.fillText('مَآب · قسم رمضان',W/2,H-120);
 return c;
};
V.cards=async()=>{
 const L=cardList();
 let h=head('البطاقات','بطاقات تهنئة ودعاء')+'<div class="rm-card"><p>اختر بطاقة، وحمّلها صورة أو انسخ نصها أو شاركها.</p></div>';
 h+=L.map((c,i)=>'<div class="rm-card" style="margin-top:12px;background:linear-gradient(160deg,#0b1526,#16233a);border:1px solid rgba(201,162,75,.55)"><span class="rm-kick">'+esc(c[0])+'</span><p class="q-txt" style="font-family:Amiri,serif;font-size:1.08rem;line-height:2">'+esc(c[1])+'</p><span class="rm-src">'+esc(c[2])+'</span><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="rm-btn gold" data-dl="'+i+'">حمّل الصورة</button><button class="rm-btn" data-cp="'+i+'">انسخ</button><button class="rm-btn" data-sh="'+i+'">شارك</button></div></div>').join('');
 h+='<div class="rm-card" style="margin-top:12px"><h3>▤ البطاقات اليومية</h3><p>بطاقة يومية بآية وحديث في صفحة البطاقات بالموقع.</p><a class="rm-btn" href="cards.html" style="display:inline-block;margin-top:8px;text-decoration:none">البطاقات اليومية</a></div>';
 return h;
};
bindV.cards=(root)=>{
 const L=cardList();
 root.querySelectorAll('[data-dl]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.dl;try{await document.fonts.ready;const c=cardCanvas(L[i][1],L[i][2]);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='maab-ramadan-'+AR(i+1)+'.png';a.click();toast('جاري تحميل البطاقة')}catch(e){toast('تعذر تحميل الصورة')}});
 root.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.cp;try{await navigator.clipboard.writeText(L[i][1]+' — '+L[i][2]+' · مَآب');toast('تم نسخ النص')}catch(e){toast('انسخ النص يدويًا')}});
 root.querySelectorAll('[data-sh]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.sh;try{await document.fonts.ready;const c=cardCanvas(L[i][1],L[i][2]);const blob=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([blob],'maab-ramadan.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:L[i][1]+' · مَآب'});}else{await navigator.clipboard.writeText(L[i][1]+' — '+L[i][2]+' · مَآب');toast('المشاركة غير مدعومة، تم نسخ النص')}}catch(e){}});
};
const ROUTES={'#trip':'trip','#qiyam':'qiyam','#last10':'last10','#rafiq':'rafiq','#fiqh':'fiqh','#duas':'duas','#quiz':'quiz','#cards':'cards'};
const route=()=>{const h=(location.hash||'').split('?')[0];if(ROUTES[h])subPage(ROUTES[h]);else hub()};

function introSeen(){
 try{if(window.G3Storage&&G3Storage.seen())return true}catch(e){}
 try{if(localStorage.getItem('rmh_cinema_seen'))return true}catch(e){}
 return !!SSg('gate',0);
}
function showMoment(){try{if(SSg('moment',0))return;moment()}catch(e){}}
function queueMoment(played){showMoment()}
const ADSRC='video/ramadan-announce.mp4';
const adSeen=()=>{try{return !!localStorage.getItem('rmh_ad_seen')}catch(e){return false}};
const adMark=()=>{try{localStorage.setItem('rmh_ad_seen','1')}catch(e){}};
function playAd(after,force){
 if(!force&&adSeen()){if(after)after();return false}
 if(document.getElementById('rmad'))return true;
 const el=document.createElement('div');el.id='rmad';
 el.setAttribute('role','dialog');el.setAttribute('aria-label','إعلان رمضان');
 el.innerHTML='<video id="rmadv" src="'+ADSRC+'" playsinline muted preload="auto" autoplay></video>'+
  '<div class="ad-top"><button id="rmadsnd" type="button">الصوت</button><button id="rmadskip" type="button">تخطي</button></div>'+
  '<div class="ad-tap"><span>اضغط لتشغيل الصوت</span></div>';
 document.body.appendChild(el);
 const v=el.querySelector('#rmadv'),bs=el.querySelector('#rmadsnd'),bk=el.querySelector('#rmadskip');
 let done=false;
 const finish=()=>{if(done)return;done=true;adMark();try{v.pause();v.removeAttribute('src');v.load()}catch(e){}el.remove();try{document.documentElement.classList.remove('mo-busy')}catch(e){};if(after)after()};
 const setSnd=on=>{v.muted=!on;bs.textContent=on?'كتم الصوت':'الصوت';el.classList.toggle('playing',on)};
 bs.onclick=()=>setSnd(v.muted);
 el.querySelector('.ad-tap').style.pointerEvents='none';
 bk.onclick=finish;
 v.addEventListener('ended',finish);
 v.addEventListener('click',()=>setSnd(v.muted));
 const p=v.play();if(p&&p.catch)p.catch(()=>{});
 return true;
}
function adStart(){return playAd(()=>queueMoment(false))}
function openGate(force){
 try{if(window.GATE3D&&GATE3D.available()&&GATE3D.play({force:!!force}))return true}catch(e){}
 try{if(window.RMC&&RMC.play){RMC.play({force:!!force});return true}}catch(e){}
 try{gate(force);return true}catch(e){}
 return false;
}
function boot(){
 injectCSS();
 try{if(!SSg('moment',0))document.documentElement.classList.add('mo-busy')}catch(e){}
 const page=document.body&&document.body.dataset?document.body.dataset.page:'';
 if(page!=='zad')return;
 try{if(window.Pages)window.Pages.zad=hub}catch(e){}
 const ensure=()=>{try{document.querySelectorAll('.mb-page-head').forEach(n=>n.remove());if(!document.querySelector('#app .rmh'))hub()}catch(e){}};
 const run=()=>{route();try{adStart()}catch(e){queueMoment(false)};[1400,2300,3200].forEach(t=>setTimeout(ensure,t))};
 try{document.addEventListener('g3:closed',()=>SSs('gate',1))}catch(e){}
 try{const _prev=window.__rmcOnClose;window.__rmcOnClose=()=>{SSs('gate',1);try{if(typeof _prev==='function')_prev()}catch(e){}}}catch(e){}
 if(!window.__rmhHash){window.__rmhHash=1;addEventListener('hashchange',()=>{try{route()}catch(e){}})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(run,400));else setTimeout(run,400);
}
boot();
})();
