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
 sec.innerHTML=`<div class="orn"></div><div class="in"><div><p class="lat">BASAIR</p><div class="ar">بصائر</div><h1>بصيرةٌ تنير <em>دربك إلى الله</em></h1><p class="sub">منصة إسلامية مجانية تجمع القرآن الكريم والتفسير والأحاديث والأذكار والتلاوات بمصادر موثقة.</p><div class="acts"><a class="p" href="quran.html">ابدأ القراءة</a><a class="s" href="allsections.html">استكشف الأقسام</a></div></div>
 <div class="ptc" id="ptc"><div class="err">جارٍ تحميل مواقيت الصلاة…</div></div></div>`;
 old.replaceWith(sec);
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
 document.getElementById('ptc').innerHTML=`<div class="top"><div class="nx"><small>الصلاة القادمة</small><b>${PN[ni][1]}</b><span>${f12(T[PN[ni][0]])}${tomorrow?' غدًا':''}</span><span class="cd">بعد ${left}</span></div><div class="dt"><b>${esc(loc.n)}، مصر</b>${AR(H.day)} ${esc(H.month.ar)} ${AR(H.year)}هـ</div></div>
 <table>${PN.map((p,i)=>`<tr class="${i===ni?'on':''}"><td>${p[1]}</td><td>${f12(T[p[0]])}</td></tr>`).join('')}</table>
 <div class="ft"><span>الشروق ${f12(T.Sunrise)}</span><a href="salah.html">مدن وطرق حساب أخرى ›</a></div>`;
}catch(e){console.error(e);const c=document.getElementById('ptc');if(c)c.innerHTML='<div class="err">تعذر جلب مواقيت الصلاة الآن (يلزم اتصال بالإنترنت). <a href="salah.html">افتح صفحة المواقيت</a></div>'}return r};
};
