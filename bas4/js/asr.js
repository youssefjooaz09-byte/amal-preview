/* Auto-ayah: Quran speech recognition used ONLY to time the trusted text.
   Text shown on screen always comes from data/quran.js (mushaf Madinah, Hafs). */
(function(){
'use strict';
var REPO='eventhorizon0/tarteel-ai-onnx-whisper-base-ar-quran';
var lib=null,pipe=null;

function norm(s){return (s||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0624/g,'\u0648').replace(/\u0626/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/[^\u0621-\u064A]+/g,' ').replace(/\s+/g,' ').trim()}
function words(s){var n=norm(s);return n?n.split(' '):[]}

function loadLib(){if(lib)return lib;return import('../vendor/transformers.min.js').then(function(L){lib=L;L.env.allowLocalModels=false;L.env.useBrowserCache=true;return L})}
function loadModel(cb){
  if(pipe)return Promise.resolve(pipe);
  return loadLib().then(function(L){
    var files={};
    return L.pipeline('automatic-speech-recognition',REPO,{dtype:'q4',device:'wasm',progress_callback:function(p){
      if(p&&p.status==='progress'&&p.total){files[p.file]=[p.loaded||0,p.total]}
      var l=0,t=0;for(var k in files){l+=files[k][0];t+=files[k][1]}
      if(cb)cb(t?Math.round(l/t*100):0,l,t);
    }}).then(function(m){pipe=m;return m});
  });
}
/* decode a media file (video or audio) to 16 kHz mono Float32 */
function decodeAudio(file){
  return file.arrayBuffer().then(function(buf){
    var AC=window.AudioContext||window.webkitAudioContext;
    var ac=new AC({sampleRate:16000});
    return new Promise(function(res,rej){
      var p=ac.decodeAudioData(buf,function(ab){var d=new Float32Array(ab.length);ab.copyFromChannel?ab.copyFromChannel(d,0):d.set(ab.getChannelData(0));var dur=ab.duration;try{ac.close()}catch(e){}res({data:d,dur:dur})},rej);
      if(p&&p.catch)p.catch(rej);
    });
  });
}
function transcribe(data,cb,prog){
  return loadModel(cb).then(function(m){
    var SR=16000,W=25*SR,chunks=[],n=Math.max(1,Math.ceil(data.length/W)),i=0;
    function step(){
      if(i>=n)return Promise.resolve({text:chunks.map(function(c){return c.text}).join(' '),chunks:chunks});
      var a=i*W,b=Math.min(data.length,a+W);
      if(b-a<SR*0.8){i++;return step()}
      return m(data.subarray(a,b),{}).then(function(o){
        chunks.push({timestamp:[a/SR,b/SR],text:String(o.text||'')});
        i++;if(prog)prog(i,n);return step();
      });
    }
    return step();
  });
}
/* words with estimated times from chunk timestamps */
function timedWords(out){
  var res=[];
  var chunks=(out&&out.chunks&&out.chunks.length)?out.chunks:[{timestamp:[0,null],text:(out&&out.text)||''}];
  chunks.forEach(function(c){
    var ws=words(c.text);if(!ws.length)return;
    var s=(c.timestamp&&c.timestamp[0])||0,e=(c.timestamp&&c.timestamp[1]);
    if(e==null)e=s+Math.max(2,ws.length*0.55);
    var tot=0,ch=ws.map(function(w){tot+=w.length+1;return w.length+1});
    var acc=0;
    ws.forEach(function(w,i){res.push({w:w,t:s+(e-s)*(acc/tot)});acc+=ch[i]});
  });
  return res;
}
/* local word alignment between transcript and one surah's words */
function align(tw,sw,sa){
  var n=tw.length,m=sw.length;
  if(!n||!m)return{pairs:[],score:0};
  var H=new Int16Array((n+1)*(m+1));
  var best=0,bi=0,bj=0;
  for(var i=1;i<=n;i++){
    var ti=tw[i-1].w;
    for(var j=1;j<=m;j++){
      var sc=(ti===sw[j-1])?2:((ti.length>2&&sw[j-1].length>2&&(ti.slice(0,3)===sw[j-1].slice(0,3)))?1:-1);
      var v=H[(i-1)*(m+1)+(j-1)]+sc;
      var up=H[(i-1)*(m+1)+j]-1,lf=H[i*(m+1)+(j-1)]-1;
      if(up>v)v=up;if(lf>v)v=lf;if(v<0)v=0;
      H[i*(m+1)+j]=v;
      if(v>best){best=v;bi=i;bj=j}
    }
  }
  var pairs=[];
  var i=bi,j=bj;
  while(i>0&&j>0&&H[i*(m+1)+j]>0){
    var cur=H[i*(m+1)+j];
    if(cur===H[(i-1)*(m+1)+(j-1)]+((tw[i-1].w===sw[j-1])?2:((tw[i-1].w.length>2&&sw[j-1].length>2&&tw[i-1].w.slice(0,3)===sw[j-1].slice(0,3))?1:-1))&&(tw[i-1].w===sw[j-1]||cur>H[(i-1)*(m+1)+j]-1&&cur>H[i*(m+1)+(j-1)]-1)){pairs.push({ti:i-1,si:j-1});i--;j--}
    else if(cur===H[(i-1)*(m+1)+j]-1)i--;
    else j--;
  }
  pairs.reverse();
  return{pairs:pairs,score:best};
}
function detectSurah(tw,Q){
  var best=null;
  for(var k=0;k<Q.length;k++){
    var q=Q[k],sw=[],sa=[];
    for(var a=0;a<q.ayahs.length;a++){var ws=words(q.ayahs[a]);for(var z=0;z<ws.length;z++){sw.push(ws[z]);sa.push(a)}}
    if(!sw.length)continue;
    if(sw.length<tw.length*0.35||sw.length>tw.length*3.5)continue;
    var r=align(tw,sw,sa);
    var conf=r.score/(tw.length*2);
    if(!best||conf>best.conf)best={n:k+1,name:q.name,conf:conf,res:r,sw:sw,sa:sa};
  }
  return best;
}
function ayahTimes(pairs,tw,sa,nAyahs,audioDur){
  var first={};
  pairs.forEach(function(p){var a=sa[p.si];if(!(a in first))first[a]={si:p.si,ti:p.ti}});
  var known=Object.keys(first).map(Number).sort(function(a,b){return a-b});
  var times={};
  known.forEach(function(a){
    var f=first[a],t=tw[f.ti]?tw[f.ti].t:0;
    var prev=null,next=null;
    pairs.forEach(function(p){
      if(p.si<=f.si&&(!prev||p.si>prev.si))prev=p;
      if(p.si>=f.si&&(!next||p.si<next.si))next=p;
    });
    if(prev&&next&&next.si>prev.si){var f0=(f.si-prev.si)/(next.si-prev.si);t=tw[prev.ti].t+(tw[next.ti].t-tw[prev.ti].t)*f0}
    times[a]=Math.max(0,t);
  });
  var seq=known.map(function(a){return times[a]});
  for(var i=1;i<seq.length;i++)if(seq[i]<seq[i-1])seq[i]=seq[i-1]+0.4;
  known.forEach(function(a,i){times[a]=seq[i]});
  return {times:times,known:known};
}
function timeline(pairs,tw,sa,nAyahs,audioDur){
  var at=ayahTimes(pairs,tw,sa,nAyahs,audioDur),times=at.times,known=at.known;
  if(!known.length)return null;
  var a0=known[0],a1=known[known.length-1];
  var out=[];
  for(var a=a0;a<=a1;a++){
    var st=(a in times)?times[a]:null;
    if(st==null){var p=a-1;while(p>=a0&&!(p in times))p--;st=(p>=a0?times[p]:0)+1}
    var en=(a+1 in times)?times[a+1]:Math.min(audioDur||st+6,st+12);
    if(en<=st+0.25)en=st+1;
    out.push({a:a+1,start:st,end:en});
  }
  /* close small holes */
  for(var i=1;i<out.length;i++){if(out[i].start<out[i-1].start)out[i].start=out[i-1].start+0.5;if(out[i].start>out[i].end)out[i].end=out[i].start+1}
  return {from:out[0].a,to:out[out.length-1].a,segments:out};
}
window.ASR={norm:norm,words:words,loadLib:loadLib,loadModel:loadModel,decodeAudio:decodeAudio,transcribe:transcribe,timedWords:timedWords,align:align,detectSurah:detectSurah,timeline:timeline};
})();
