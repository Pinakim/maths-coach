
/*WARM-START*/
/*WARM: a gentle start to every new chapter (added 27 Nov 2026, from the Know yourself check-ins: nerves are strongest while
  learning new work, and calm, small, private first steps help most).
  1) Quick round: the first time a chapter is opened, a one-minute warm-up, then a first try of up to 3 questions at the
     gentlest level. The first try has no timer and records no marks, levels, points or history. A slip is saved only as a
     clue in My mistakes. After that, rounds count as usual.
  2) Concept Builder: a warm-up screen the first time a chapter is opened.
  3) Chapter path (sb27): window.SBWARM.first({key,name,p,after}) shows the warm-up (and the first try when the chapter
     has quick-round questions), then calls after().
  Student only: other views just see the normal screens. Neutral wording only. */
(function(){
'use strict';
function role(){try{return window.ROLE||ROLE}catch(e){return'student'}}
function stu(){return role()==='student'}
function X(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function el(i){return document.getElementById(i)}
function WM(){if(!S.warm||typeof S.warm!=='object')S.warm={};return S.warm}
function seen(k){try{return!!WM()[k]}catch(e){return false}}
function mark(k){if(!stu())return;try{WM()[k]=Date.now();save()}catch(e){}}
var NOW=null,RUN=null;

/* ---------- shared warm-up card ---------- */
function body(){return'<div class="card wm"><b>Warm-up: about one minute. Nothing here is marked.</b>'+
  '<ol class="kyul wml"><li><b>Quiet minute.</b> Read the chapter name. On rough paper, write one line about what you already know that might connect to it.</li>'+
  '<li><b>One earlier idea.</b> Name an earlier chapter that might help. A guess is fine.</li>'+
  '<li><b>One thing to look for.</b> Ask yourself: what is this chapter trying to measure, find or describe?</li></ol>'+
  '<button class="btn alt" id="wmBig" onclick="wmBig()">Show me the big idea (Claude)</button><div id="wmOut" aria-live="polite"></div></div>'}
window.wmBig=async function(){var o=el('wmOut'),b=el('wmBig');if(!o||!NOW)return;if(b)b.disabled=true;o.textContent='Claude is thinking…';
  try{var s=await getS();if(!s){o.textContent='Claude is not available here. You can skip this step.';return}
    var r=await s.json('You help a maths student warm up before a new chapter, in a calm and encouraging tone. Never use the words easy, quick or simple. Chapter: "'+NOW.name+'".\nReply as JSON only: {"idea":"one plain sentence on the big idea of the chapter","earlier":"one earlier school-maths topic it builds on","picture":"one everyday thing it describes"}. Keep each value under 25 words.');
    if(!r||typeof r!=='object'||!r.idea)throw new Error('shape');
    o.innerHTML='<div class="kytip"><b>Big idea:</b> '+X(r.idea)+'<br><b>Builds on:</b> '+X(r.earlier)+'<br><b>In daily life:</b> '+X(r.picture)+'</div>'}
  catch(e){o.textContent=(e&&e.code&&typeof sampleErr==='function')?sampleErr(e):'Claude could not answer just now. You can skip this step.'}
  finally{if(b)b.disabled=false}};

/* ---------- 1. quick round: warm-up, then a first try that does not count ---------- */
function hist(m){try{return S.ev.some(function(e){return e&&e.k==='q'&&e.p===m})||(S.l&&S.l[m]>1)}catch(e){return false}}
var _start=start;
start=function(m){try{if(stu()&&typeof NM==='object'&&NM[m]&&!seen('r:'+m)&&!hist(m)){NOW={k:'r:'+m,p:m,name:NM[m]};return screenRound()}}catch(e){console.error(e)}
  return _start(m)};
function screenRound(){app.innerHTML='<h1>New chapter: '+X(NOW.name)+'</h1><p class="sub">Start gently: a short warm-up, then a first try of three questions that does not count for marks, levels or time.</p>'+body()+
  '<div class="card hi"><b>Your first try</b><p class="sub" style="margin:4px 0 8px">Three questions at the gentlest level. No timer and no marks. A slip is only saved as a clue in My mistakes.</p><button class="btn" onclick="wmTry()">Start my first try</button></div>'+
  '<button class="btn alt" onclick="wmPlay()">Skip this: play a normal round</button><button class="link" onclick="wmBack()">← Back to chapters</button>';
  window.scrollTo(0,0)}
window.wmBack=function(){var a=NOW&&NOW.after;NOW=null;RUN=null;if(a&&window.chPick)window.chPick();else render();window.scrollTo(0,0)};
window.wmPlay=function(){if(!NOW)return;var p=NOW.p,k=NOW.k;mark(k);NOW=null;RUN=null;_start(p)};
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
window.wmTry=function(){if(!NOW)return;var p=NOW.p;
  var c=shuffle(Q.filter(function(q){return q&&q.p===p&&Array.isArray(q.o)&&q.o.length>1&&q.a>=0&&q.a<q.o.length}));
  c.sort(function(a,b){return(a.l||1)-(b.l||1)});var L=c.slice(0,3);
  if(!L.length){wmPlay();return}
  RUN={L:L,i:0,ok:0,done:false};mark(NOW.k);mark('r:'+p);qShow()};
function qShow(){var R=RUN,q=R.L[R.i],ks;try{ks=optPm('w:'+q.q,q.o)}catch(e){ks=q.o.map(function(_,i){return i})}
  var h='<div class="meta"><span>First try · '+X(NOW.name)+' · no marks</span><span>'+(R.i+1)+' / '+R.L.length+'</span></div><div class="bar"><i style="width:'+(R.i/R.L.length*100)+'%"></i></div><div class="card"><div class="q">'+X(q.q)+'</div>';
  ks.forEach(function(k){h+='<button class="opt" id="wo'+k+'" onclick="wmPick('+k+')">'+X(q.o[k])+'</button>'});
  app.innerHTML=h+'<div id="wfb"></div></div><button class="btn alt" onclick="wmBack()">Stop and go back</button>';window.scrollTo(0,0)}
function tgName(t){try{return tg(t)[0]}catch(e){return''}}
window.wmPick=function(k){var R=RUN;if(!R||R.done)return;var q=R.L[R.i];R.done=true;var ok=k===q.a;
  el('wo'+q.a).classList.add('ok');if(!ok)el('wo'+k).classList.add('bad');
  var fb;
  if(ok){R.ok++;fb='<div class="fb ok"><b>Well done.</b> '+X(q.h||'')+'</div>'}
  else{var tag=(q.t&&q.t[k])||'Careless slip',g=tgName(tag);
    fb='<div class="fb bad"><b>Not yet, and that is useful to know.</b>'+(g?'<br>Likely blind spot: '+X(g)+'.':'')+'<br><br><b>Right method:</b> '+X(q.h||'')+'</div>';
    if(stu()){try{mkAdd({src:'First try',topic:NM[q.p]||q.p,q:q.q,o:q.o,a:q.a,pick:k,habit:g,h:q.h,ref:'q:'+q.q});save()}catch(e){}}}
  el('wfb').innerHTML=fb+'<button class="btn" onclick="wmNext()">'+(R.i+1<R.L.length?'Next question':'Finish')+'</button>'};
window.wmNext=function(){var R=RUN;if(!R)return;R.i++;if(R.i>=R.L.length)return qEnd();R.done=false;qShow()};
function qEnd(){var R=RUN;
  app.innerHTML='<h1>First try done</h1><p class="sub">'+R.ok+' of '+R.L.length+' right. This did not count for marks, levels or time.</p>'+
    '<div class="card hi"><b>'+(R.ok===R.L.length?'A steady start.':'A good place to begin.')+'</b><p class="sub" style="margin:4px 0 0">'+(R.ok<R.L.length?'Any slip is saved in My mistakes as a clue. ':'')+'The next round counts, and it starts from here.</p></div>'+
    (NOW&&NOW.after?'<button class="btn" onclick="wmAfter()">Continue with the chapter</button><button class="btn alt" onclick="wmBack()">Back to chapters</button>':'<button class="btn" onclick="wmPlay()">Start a round for marks</button><button class="btn alt" onclick="wmBack()">Back to chapters</button>');
  RUN=null;window.scrollTo(0,0)}

/* ---------- 2. Concept Builder: warm-up before a chapter opens the first time ---------- */
function cbHist(id){try{var s=cbSt();return(s.lv&&s.lv[id]!=null)||(s.h&&s.h[id]&&s.h[id].length>0)}catch(e){return false}}
if(typeof cbOpen==='function'){var _cb=cbOpen;
  cbOpen=function(id){try{if(stu()&&!seen('c:'+id)&&!cbHist(id)){var c=cbCh(id);NOW={k:'c:'+id,id:id,name:(c&&c.n)||'this chapter'};return screenCb()}}catch(e){console.error(e)}
    return _cb(id)};
  window.wmOpenCb=function(){if(!NOW||!NOW.id)return;var id=NOW.id;mark(NOW.k);NOW=null;_cb(id)}}
function screenCb(){app.innerHTML='<h1>New chapter: '+X(NOW.name)+'</h1><p class="sub">A one-minute warm-up before the questions. Nothing here is marked.</p>'+body()+
  '<button class="btn" onclick="wmOpenCb()">Open the chapter</button><button class="link" onclick="wmBack()">← Back</button>';window.scrollTo(0,0)}

/* ---------- 3. Chapter path: used by the chapter list (sb27) ---------- */
function hasQ(p){try{return!!p&&Q.some(function(q){return q&&q.p===p&&Array.isArray(q.o)&&q.o.length>1})}catch(e){return false}}
window.SBWARM={first:function(o){if(!o||!o.after)return;NOW={k:o.key,name:o.name,p:o.p||null,after:o.after};screenFirst()}};
function screenFirst(){var ty=hasQ(NOW.p);
  app.innerHTML='<h1>New chapter: '+X(NOW.name)+'</h1><p class="sub">Start gently: a short warm-up'+(ty?', then a first try of three questions that does not count for marks, levels or time.':'. Nothing here is marked.')+'</p>'+body()+
    (ty?'<div class="card hi"><b>Your first try</b><p class="sub" style="margin:4px 0 8px">Three questions at the gentlest level. No timer and no marks. A slip is only saved as a clue in My mistakes.</p><button class="btn" onclick="wmTry()">Start my first try</button></div><button class="btn alt" onclick="wmAfter()">Skip: go straight into the chapter</button>':
        '<button class="btn" onclick="wmAfter()">Begin the chapter</button>')+
    '<button class="link" onclick="wmBack()">← Back to chapters</button>';window.scrollTo(0,0)}
window.wmAfter=function(){if(!NOW||!NOW.after)return;var a=NOW.after,k=NOW.k,p=NOW.p;mark(k);if(p)mark('r:'+p);NOW=null;RUN=null;a()};

/* ---------- Know yourself page: list the new behaviour ---------- */
var _r=render;
render=function(){var r=_r.apply(this,arguments);
  try{if(view==='ky'&&app){var ul=app.querySelector('.card.hi .kyul');if(ul&&!ul.querySelector('.wm-li'))ul.insertAdjacentHTML('beforeend','<li class="wm-li">Before each new chapter: a one-minute warm-up and a short first try that does not count.</li>')}}catch(e){}
  return r};
})();
/*WARM-END*/
