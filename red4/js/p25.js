/* Redesign preview: dark green + gold look. Nav on all pages, new hero with prayer-times card on home. */
window.AmalExtra25=function(API){
const {Pages,app,esc,AR,LS}=API;
const m=document.getElementById('menu');
if(m){const L=[['index.html','الرئيسية','home'],['about.html','من نحن','about'],['allsections.html','خدماتنا','allsections'],['videos.html','ميديا','videos'],['images.html','صور','images'],['activities.html','مشاريع','activities'],['contact.html','تواصل','contact']];
 const cur=(location.pathname.split('/').pop()||'index.html');
 m.innerHTML=L.map(l=>`<a href="${l[0]}" class="${l[0]===cur?'on':''}">${l[1]}</a>`).join('')+`<a href="quran.html" class="cta">ابدأ القراءة</a>`}
if(!Pages||!Pages.home)return;
const PN=[['Fajr','الفجر'],['Dhuhr','الظهر'],['Asr','العصر'],['Maghrib','المغرب'],['Isha','العشاء']];
const f12=s=>{const x=/(\d{1,2}):(\d{2})/.exec(s||'');if(!x)return s;let h=+x[1];const sf=h>=12?'م':'ص';h=h%12||12;return AR(h+':'+x[2])+' '+sf};
const _h=Pages.home;
Pages.home=async function(...a){const r=await _h.apply(this,a);try{
 const old=app.querySelector('.herob');if(!old)return r;
 const sec=document.createElement('section');sec.className='rhero';
 sec.innerHTML=`<div class="orn"></div><div class="halo"></div><div class="in"><div class="tx"><span class="pill"><i></i>BASAIR · منصة إسلامية مجانية</span><div class="ar">بصائر</div><div class="ar2">نورٌ يهدي القلوب</div><p class="sub">القرآن الكريم والتفسير والأحاديث والأذكار والتلاوات في مكان واحد، بمصادر موثقة.</p><div class="acts"><a class="p" href="quran.html">ابدأ القراءة</a><a class="s" href="allsections.html">استكشف الأقسام</a></div></div><div class="vis"><svg class="cres" viewBox="0 0 420 420" aria-hidden="true"><defs>
<linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E7BD"/><stop offset=".3" stop-color="#E0C68A"/><stop offset=".62" stop-color="#BF9B58"/><stop offset="1" stop-color="#7C5F2B"/></linearGradient>
<linearGradient id="cg2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="hl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F3E3B8" stop-opacity=".9"/><stop offset="1" stop-color="#F3E3B8" stop-opacity="0"/></radialGradient>
<mask id="cm"><rect width="420" height="420" fill="#000"/><circle cx="195" cy="215" r="165" fill="#fff"/><circle cx="262" cy="185" r="140" fill="#000"/></mask>
<path id="ct" d="M138.7 109.0 L133.0 112.2 L127.5 115.8 L122.3 119.5 L117.2 123.6 L112.4 128.0 L107.8 132.5 L103.5 137.4 L99.4 142.4 L95.6 147.7 L92.1 153.2 L88.9 158.8 L86.1 164.7 L83.5 170.6 L81.3 176.7 L79.4 182.9 L77.8 189.2 L76.6 195.6 L75.7 202.0 L75.2 208.5 L75.0 215.0 L75.2 221.5 L75.7 228.0 L76.6 234.4 L77.8 240.8 L79.4 247.1 L81.3 253.3 L83.5 259.4 L86.1 265.3 L88.9 271.2 L92.1 276.8 L95.6 282.3 L99.4 287.6 L103.5 292.6 L107.8 297.5 L112.4 302.0 L117.2 306.4 L122.3 310.5 L127.5 314.2 L133.0 317.8 L138.7 321.0"/><radialGradient id="in" cx=".7" cy=".45" r=".6"><stop offset=".6" stop-color="#5a4219" stop-opacity="0"/><stop offset="1" stop-color="#5a4219" stop-opacity=".45"/></radialGradient></defs>
<ellipse cx="215" cy="215" rx="205" ry="70" fill="none" stroke="#C5A66A" stroke-opacity=".45" transform="rotate(-24 215 215)"/>
<ellipse cx="215" cy="215" rx="185" ry="52" fill="none" stroke="#DDC99D" stroke-opacity=".5" transform="rotate(-24 215 215)"/>
<g mask="url(#cm)"><rect width="420" height="420" fill="url(#cg)"/><rect width="420" height="420" fill="url(#cg2)" opacity=".7"/></g>
<path d="M120 80A165 165 0 0 0 80 300" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" transform="translate(-2 4)"/>
<g mask="url(#cm)"><rect width="420" height="420" fill="url(#in)"/></g><text transform="translate(98 215) rotate(-90)" font-family="Amiri,serif" font-size="22" fill="#5E4520" fill-opacity=".8" stroke="#FFF3D0" stroke-opacity=".3" stroke-width=".4" text-anchor="middle">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</text>
<g class="spk" fill="#fff"><path d="M258 212l5 16 16 5-16 5-5 16-5-16-16-5 16-5z"/><circle cx="258" cy="232" r="3"/></g></svg></div></div><div class="scr"><span>SCROLL</span><i></i></div>`;
 old.replaceWith(sec);const strip=document.createElement('section');strip.className='ptc';strip.id='ptc';strip.innerHTML='<div class="err">جارٍ تحميل مواقيت الصلاة…</div>';sec.insertAdjacentElement('afterend',strip);
 const loc={n:'بني سويف',lat:29.0661,lon:31.0994};
 const d=new Date(),ds=`${d.getDate()}-${d.getMonth()+1}-${d.getFullYear()}`;
 const res=await fetch(`https://api.aladhan.com/v1/timings/${ds}?latitude=${loc.lat}&longitude=${loc.lon}&method=5`);
 if(!res.ok)throw new Error('http '+res.status);
 const j=await res.json(),T=j.data.timings,H=j.data.date.hijri;
 const tz=j.data.meta.timezone;
 const mins=s=>{const x=/(\d{1,2}):(\d{2})/.exec(s);return +x[1]*60+ +x[2]};
 const nowP=new Date(new Date().toLocaleString('en-US',{timeZone:tz}));const nm=nowP.getHours()*60+nowP.getMinutes();
 let ni=PN.findIndex(p=>mins(T[p[0]])>nm);let tomorrow=false;if(ni<0){ni=0;tomorrow=true}
 let diff=mins(T[PN[ni][0]])-nm;if(diff<0)diff+=1440;
 const hh=Math.floor(diff/60),mm=diff%60;
 const left=(hh?(hh==1?'ساعة':hh==2?'ساعتان':AR(hh)+' ساعات')+' و':'')+AR(mm)+' دقيقة';
 document.getElementById('ptc').innerHTML=`<div class="nxb"><small>الصلاة القادمة · ${esc(loc.n)}، مصر</small><b>${PN[ni][1]}</b><span>${f12(T[PN[ni][0]])}${tomorrow?' غدًا':''} · بعد ${left}</span><em>${AR(H.day)} ${esc(H.month.ar)} ${AR(H.year)}هـ</em></div><div class="ptb">${PN.map((p,i)=>`<div class="${i===ni?'on':''}"><small>${p[1]}</small><b>${f12(T[p[0]])}</b></div>`).join('')}</div><div class="ptl"><span>الشروق ${f12(T.Sunrise)}</span><a href="salah.html">مدن وطرق حساب أخرى ›</a></div>`;
}catch(e){console.error(e);const c=document.getElementById('ptc');if(c)c.innerHTML='<div class="err">تعذر جلب مواقيت الصلاة الآن (يلزم اتصال بالإنترنت). <a href="salah.html">افتح صفحة المواقيت</a></div>'}return r};

const _h2=Pages.home;
Pages.home=async function(...a){const r=await _h2.apply(this,a);try{
 const dash=app.querySelector('.dash');if(!dash||dash.dataset.tidy)return r;dash.dataset.tidy=1;
 const main=dash.querySelector('.mainc'),side=dash.querySelector('.side');
 const q=s=>main.querySelector(s);
 const secs=q('#sections'),daily=q('#dly22'),all=q('.cs-all');
 const wrap=document.createElement('div');wrap.className='tidy';
 // 1 sections grid
 const grid=document.createElement('div');grid.className='sgrid';
 const panel=document.createElement('div');panel.className='spanel';panel.hidden=true;
 [...secs.children].forEach((d,i)=>{const sm=d.querySelector('summary');if(!sm)return;
  const b=document.createElement('button');b.type='button';b.className='scard';
  b.innerHTML='<span class="si">'+sm.querySelector('.cs-h').innerHTML+'</span><b>'+sm.querySelector('.cs-t b').textContent+'</b><small>'+sm.querySelector('.cs-t small').textContent+'</small><em>'+sm.querySelector('.cs-n').textContent+'</em>';
  b.onclick=()=>{const on=b.classList.contains('on');grid.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));if(on){panel.hidden=true;return}
   b.classList.add('on');panel.innerHTML='<div class="spt">'+b.querySelector('b').textContent+'</div><div class="sbody">'+d.querySelector('.cs-b').innerHTML+'</div>';panel.hidden=false;panel.scrollIntoView({behavior:'smooth',block:'nearest'})};
  grid.appendChild(b)});
 const h1=document.createElement('h2');h1.className='th';h1.textContent='الأقسام';
 const s1=document.createElement('section');s1.className='tsec';s1.append(h1,grid,panel);if(all){all.className+=' tall';s1.appendChild(all)}
 // 2 daily
 const s2=document.createElement('section');s2.className='tsec';const h2=document.createElement('h2');h2.className='th';h2.textContent='اليوم';s2.appendChild(h2);if(daily)s2.appendChild(daily);
 // 3 more
 const more=document.createElement('details');more.className='tmore';more.innerHTML='<summary><span>المزيد</span><small>أدوات، مقتطفات، تذكير الصلاة، المفضلة</small></summary>';
 const mb=document.createElement('div');mb.className='mbody';
 [...main.children].forEach(c=>{if(c===secs||c===daily||c===all||c.tagName==='STYLE')return;mb.appendChild(c)});
 [...side.children].forEach(c=>mb.appendChild(c));
 more.appendChild(mb);
 wrap.append(s1,s2,more);
 const st=[...main.children].filter(c=>c.tagName==='STYLE');
 dash.replaceWith(wrap);st.forEach(x=>wrap.appendChild(x));
 const z=app.querySelector('.zhome');if(z)mb.prepend(z);
}catch(e){console.error(e)}return r};
};
