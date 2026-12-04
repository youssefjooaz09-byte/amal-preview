window.AmalExtra26=function(API){
const {Pages,app,esc,crumbs}=API;
let dp=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;const b=document.getElementById('appInstall');if(b)b.style.display=''});
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const F=[['📖','القرآن الكريم','المصحف الكامل مع التفسير الميسّر والاستماع لتلاوات عدد من القرّاء'],['📚','الحديث الشريف','الكتب المعروفة وحديث اليوم'],['🤲','الأذكار والأدعية','أذكار الصباح والمساء وغيرها من حصن المسلم'],['🕌','مواقيت الصلاة','أوقات الصلاة واتجاه القبلة مع تنبيه قبل الصلاة'],['🎓','العلم والدروس','المكتبة الإسلامية ومجالس العلم والدروس المرئية'],['🌙','شهر رمضان','صفحة العدّ التنازلي لرمضان والمحتوى الخاص به']];
Pages.app=async()=>{
app.innerHTML=(crumbs?crumbs([['تطبيق بصائر']]):'')+`
<section class="card" style="text-align:center;padding:28px 18px">
<img src="img/icon-192.png" alt="بصائر" width="96" height="96" style="border-radius:22px;box-shadow:0 8px 24px rgba(0,0,0,.18)">
<h2 class="sec" style="margin:14px 0 6px;border:0">تطبيق بصائر</h2>
<p style="line-height:2;max-width:560px;margin:0 auto">موسوعة إسلامية مجانية بلا إعلانات وبلا حساب. ثبّتها على هاتفك لتفتح مثل أي تطبيق، بأيقونة على الشاشة الرئيسية وبملء الشاشة.</p>
<div class="toolbar" style="justify-content:center;margin-top:16px">
<button class="btn gold" id="appInstall" style="${dp?'':'display:none'}">ثبّت التطبيق الآن</button>
<a class="btn" href="#howto">طريقة التثبيت</a>
<a class="btn" href="index.html">فتح الموقع</a></div>
${standalone?'<p style="margin-top:10px">التطبيق مثبّت بالفعل على هذا الجهاز.</p>':''}
</section>
<h3 class="sec">ماذا تجد فيه</h3>
<div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">${F.map(f=>`<div class="card"><h4 style="margin:6px 0">${f[1]}</h4><p style="margin:0;line-height:1.9">${f[2]}</p></div>`).join('')}</div>
<h3 class="sec" id="howto">طريقة التثبيت</h3>
<div class="card" style="line-height:2.1"><h4>أندرويد (متصفح كروم)</h4><ol style="padding-inline-start:22px;margin:6px 0 14px"><li>افتح الموقع في كروم.</li><li>اضغط على القائمة (⋮) في أعلى المتصفح.</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li><li>اضغط «تثبيت»، وستجد الأيقونة بين تطبيقاتك.</li></ol>
<h4>آيفون (سفاري)</h4><ol style="padding-inline-start:22px;margin:6px 0 0"><li>افتح الموقع في سفاري.</li><li>اضغط زر المشاركة (المربع والسهم).</li><li>اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».</li></ol></div>
<p style="text-align:center;margin-top:14px;opacity:.8">التطبيق يعمل عبر الإنترنت، والإعدادات والمفضلة تُحفظ على جهازك فقط.</p>`;
const b=document.getElementById('appInstall');
if(b)b.onclick=async()=>{if(!dp)return;dp.prompt();try{await dp.userChoice}catch(e){}dp=null;b.style.display='none'};
};
};
