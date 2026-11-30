
/*CHAPTERS-START*/
/*CHAPTERS: chapter-first maths (27 Nov 2026). The Maths opening screen is now a list of chapters. The student picks a
  chapter only; Study Buddy takes her to the right place by itself:
    - a set left half done: it reopens at the same question;
    - otherwise the next unfinished step of the chapter path (build concepts, example types with templates,
      preparation check), starting a set straight away;
    - first visit to a chapter: the one-minute warm-up (and first try) first, from sb26.
  "Change chapter" is always in the bar under the top menu. Practise, Learn and Plan & progress sit under "More tools".
  Builds on the Exam prep tracker (sb23): no progress data is changed, one small record is added: S.prep.res (the set
  in progress) and S.prep.last (the chapter last opened). Neutral wording only. */
(function(){
'use strict';
function role(){try{return window.ROLE||ROLE}catch(e){return'student'}}
function stu(){return role()==='student'}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

var CH=[['se','Sets',3,'I'],['rf','Relations and functions',3,'I'],['an','Angles and arc length',3,'I'],['tf','Trigonometric functions',4,'I'],
 ['ca','Compound and multiple angles',5,'I'],['qe','Quadratic equations',4,'I'],['iq','Inequalities',2,'I'],['pc','Permutations and combinations',7,'I'],
 ['bt','Binomial theorem',3,'I'],['lm','Limits',4,'I'],['dv','Differentiation',4,'I'],
 ['cx','Complex numbers',4,'II'],['ss','Sequence and series',6,'II'],['pt','Points and their coordinates',1,'II'],['sl','The straight line',2,'II'],
 ['ci','Circles',5,'II'],['co','Conic sections',8,'II'],['pr','Probability',2,'II'],['d3','Introduction to 3D geometry',4,'II'],['st','Measures of dispersion',6,'II']];
var CHM={};CH.forEach(function(c){CHM[c[0]]=c});
var UNT={dv:1,co:1,pr:1,d3:1,st:1};
var QR={cx:'x',pc:'p',bt:'b',ss:'s',sl:'g',ci:'c',tf:'t'};   /* chapter -> quick-round bank, where there is one */
var SL={concepts:'Step 1 of 3 · Build concepts',templates:'Step 2 of 3 · Example types with templates',prep:'Step 3 of 3 · Preparation check'};

function P(){if(!S.prep)S.prep={ch:{},day:{}};if(!S.prep.ch)S.prep.ch={};if(!S.prep.day)S.prep.day={};return S.prep}
function Cc(id){return P().ch[id]||null}
function has(id){var c=Cc(id);if(!c)return false;
  if((c.sets&&c.sets.length)||(c.seen&&c.seen.length)||(c.best&&c.best.some(function(x){return x>0})))return true;
  return['ck','tk','cs','ts','em'].some(function(k){return c[k]&&typeof c[k]==='object'&&Object.keys(c[k]).length>0})}
function taught(id){var c=Cc(id);return c&&c.tau!=null?!!c.tau:!UNT[id]}
function step(id){var c=Cc(id);return(c&&c.stg)||'concepts'}
function warmSeen(id){return!!(S.warm&&S.warm['p:'+id])}
function resOf(id){var r=P().res&&P().res[id];if(!r||!r.V||r.V.v!=='set'||!r.V.qs||!(r.V.i<r.V.qs.length))return null;if(Date.now()-r.t>14*864e5)return null;return r}
function status(id){var r=resOf(id),c=Cc(id),s;
  if(!has(id)&&!r)return'New chapter';
  s=SL[step(id)];if(step(id)==='prep'&&c)s+=' · level '+(c.lv||1);
  if(r)s+=' · set in progress, question '+(r.V.i+1)+' of '+r.V.qs.length;
  return s}
function done3(id){var c=Cc(id);return!!(c&&c.best&&c.best.every(function(x){return x>=1}))}
function toast(t){try{showToast(t)}catch(e){}}

/* ---------- going into a chapter ---------- */
var _go=window.prepGo;
function resume(id){var r=resOf(id);if(!r||typeof window.prepState!=='function')return false;
  var v=prepState();Object.keys(v).forEach(function(k){delete v[k]});Object.assign(v,JSON.parse(JSON.stringify(r.V)));
  if(view!=='prep')goView('prep');else render();window.scrollTo(0,0);return true}
function route(id){try{P().last=id;save()}catch(e){}
  if(resume(id))return;
  _go(id);
  var b=app.querySelector('.card.hi .btn[onclick]');
  if(b&&/^prep(Learn|Ex|Set)\(/.test(b.getAttribute('onclick')||''))b.click()}
window.chGo=function(id){var c=CHM[id];if(!c)return;
  if(stu()&&!warmSeen(id)&&!has(id)&&!resOf(id)&&window.SBWARM){window.SBWARM.first({key:'p:'+id,name:c[1],p:QR[id]||null,after:function(){route(id)}});return}
  route(id)};
window.chSteps=function(id){if(id&&CHM[id])_go(id)};
window.chPick=function(){goView('chs')};

/* ---------- remember a set that is half done ---------- */
var T=null;
function later(){clearTimeout(T);T=setTimeout(function(){try{save()}catch(e){}},1200)}
function snap(v){try{var p=P();p.res=p.res||{};p.res[v.id]={t:Date.now(),V:JSON.parse(JSON.stringify(v))};p.last=v.id;later()}catch(e){}}
function clearRes(id){try{var p=P();if(p.res&&p.res[id]){delete p.res[id];later()}}catch(e){}}
var _pn=window.prepNext;
if(typeof _pn==='function')window.prepNext=function(){var v=window.prepState&&prepState(),id=v&&v.id,end=!!(v&&v.qs&&v.i+1>=v.qs.length);var r=_pn.apply(this,arguments);if(end&&id)clearRes(id);return r};
var _pb=window.prepBack;
if(typeof _pb==='function')window.prepBack=function(){var id=null;try{id=P().ret}catch(e){}var r=_pb.apply(this,arguments);if(id)route(id);return r};

/* ---------- the chapter list ---------- */
function daysLeft(){return Math.max(0,Math.ceil((new Date(2027,0,31)-new Date())/864e5))}
function row(i,t,s,on,pill){return'<button class="trow" onclick="'+on+'"><span class="tn">'+i+'</span><span class="tt"><b>'+t+'</b><small>'+s+'</small></span>'+(pill||'')+'</button>'}
function chRow(c,i){var id=c[0],ok=done3(id),r=resOf(id);
  return row(ok?'✓':(i+1),E(c[1]),E(status(id)),"chGo('"+id+"')",r?'<span class="pill">resume</span>':(taught(id)?'':'<span class="pill">not taught yet</span>'))}
function chsView(){var last=P().last,L=last&&CHM[last],h='<h1>Which chapter?</h1><p class="sub">Pick a chapter. Study Buddy takes you to the right place and remembers where you stopped. Final exam: '+daysLeft()+' days to go.</p>';
  if(L&&(has(last)||resOf(last)))h+='<div class="card hi"><div class="eyebrow">Continue where you left</div><p style="margin:4px 0 2px"><b>'+E(L[1])+'</b></p><p class="sub" style="margin:0 0 8px">'+E(status(last))+'</p><button class="btn" onclick="chGo(\''+last+'\')">Continue</button></div>';
  ['I','II'].forEach(function(t){h+='<div class="card"><div class="ux3h">Term '+t+'</div>'+CH.map(function(c,i){return c[3]===t?chRow(c,i):''}).join('')+'</div>'});
  var n=0;try{n=mkList().filter(function(m){return!m.fx}).length}catch(e){}
  h+='<div class="card"><div class="ux3h">More tools</div>'+
    (n?row('↻','Retry my mistakes',n+' still open',"ux3Retry()"):'')+
    row('✓','Practise','Quick rounds, timed test, full paper, written answers',"goView('pr')")+
    row('◷','Learn','Concept map, templates, worked examples, calculus',"goView('cd')")+
    row('◉','Plan and progress','Exam prep overview, weak spots, Know yourself',"goView('pg')")+'</div>';
  app.innerHTML=h;window.scrollTo(0,0)}

/* ---------- the bar under the top menu: Change chapter is always there ---------- */
function chapterId(){try{if(view==='prep'){var v=prepState();return v&&v.id||null}if(view==='ex'&&P().ret)return P().ret}catch(e){}return null}
function inFlow(){return view==='chs'||view==='prep'||(view==='ex'&&!!(S.prep&&S.prep.ret))}
function bar(){var id=chapterId(),c=id&&CHM[id],v=null;try{v=view==='prep'?prepState():null}catch(e){}
  if(view==='chs')return'<div class="chbar"><b>Chapters</b><span><button class="link" onclick="goView(\'pr\')">More tools ›</button></span></div>';
  if(c)return'<div class="chbar"><span class="chl">Chapter: <b>'+E(c[1])+'</b></span><span><button class="link" onclick="chPick()">Change chapter</button>'+(v&&v.v!=='ch'?'<button class="link" onclick="chSteps(\''+id+'\')">All steps</button>':'')+'</span></div>';
  return'<div class="chbar"><span class="chl"><b>Exam prep overview</b></span><span><button class="link" onclick="chPick()">← Chapters</button></span></div>'}
var _sb=subBar;
subBar=function(){_sb();try{if(grpOf(view)!=='maths')return;var el=document.getElementById('sub');if(!el)return;
  if(inFlow())el.innerHTML=bar();
  else if(typeof view==='string'&&view!=='chs')el.insertAdjacentHTML('afterbegin','<div class="chtop"><button class="link" onclick="chPick()">← Chapters</button></div>');
  var nav=document.getElementById('topnav');if(nav)document.documentElement.style.setProperty('--navh',nav.offsetHeight+'px')}catch(e){}};

/* ---------- wiring ---------- */
try{var G=GRP.maths;if(G&&!G.some(function(t){return t[0]==='chs'}))G.unshift(['chs','Chapters']);
  if(typeof SECN!=='undefined')SECN.chs='Chapters';
  if(typeof GLAST!=='undefined'&&GLAST)GLAST.maths='chs'}catch(e){}
var _r=render;
var LANDED=false;
function ready(){try{return role()!=='pending'&&!document.getElementById('whoScr')&&!window.__boot}catch(e){return false}}
render=function(){if(window.__boot)return;
  if(!LANDED&&ready()){LANDED=true;if(view==='pr'||view==='today'||view==='qp'||view==='prep')view='chs'}
  var req=view;
  if(req==='chs'){view='pg';_r();view='chs';try{chsView();subBar()}catch(e){console.error(e)}return}
  var r=_r.apply(this,arguments);
  try{if(view==='prep'&&typeof prepState==='function'){var v=prepState();if(v&&v.v==='set'&&v.id&&v.qs&&v.i<v.qs.length)snap(v)}}catch(e){}
  return r};

/* inside a chapter, "choose another chapter" goes to the list, and a chapter picked on the tracker overview opens in the right step */
document.addEventListener('click',function(ev){try{if(view!=='prep'||!window.prepState)return;
  var t=ev.target&&ev.target.closest&&ev.target.closest('[onclick]');if(!t)return;var oc=t.getAttribute('onclick')||'',st=prepState(),m=/^prepGo\('([a-z0-9]+)'\)$/.exec(oc);
  if(oc==='prepOpen()'&&st&&st.v!=='home'){ev.preventDefault();ev.stopPropagation();chPick();return}
  if(m&&st&&st.v==='home'){ev.preventDefault();ev.stopPropagation();chGo(m[1]);return}
  if(m&&/^Back to the chapter/.test((t.textContent||'').trim())){ev.preventDefault();ev.stopPropagation();route(m[1])}}catch(e){}},true);

var css=document.createElement('style');css.textContent=
'.chbar{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 2px;min-height:40px}.chbar .chl{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.chbar>span:last-child{display:flex;gap:12px;flex:0 0 auto}.chbar .link{font-weight:600;white-space:nowrap}'+
'.chtop{padding:2px 2px 6px}.chtop .link{font-weight:600}';
document.head.appendChild(css);

try{if(view==='pr'||view==='today')view='chs';render()}catch(e){}
})();
/*CHAPTERS-END*/

;

/* Board marking patterns (Economics, Political Science and Sociology written answers).
   Patterns taken from the board's Analysis of Pupil Performance report for Economics (2025):
   how marks are given and where they are commonly lost. Only the answering habits are used,
   not the report's questions, terms or wording. */
(function(){
var SUBS={eco:1,pol:1,soc:1};
var RULES=[
 [/\b(defend|refute|do you agree|agree or disagree|true or false|state whether)\b/i,'Stand first','Begin with your stand (Defend / Refute, Agree / Disagree, True / False), then the reason. A good reason without the stand loses the mark.'],
 [/\b(diagram|draw|graph|curve|illustrate|schedule)\b/i,'Draw it','Draw the diagram rather than describing it. Label both axes and every curve, and show any shift with an arrow.'],
 [/\b(distinguish|differentiate|differences?|compare|contrast)\b/i,'Same basis','Compare both sides on the same basis, one basis per row (a small table works well). Two separate paragraphs lose marks.'],
 [/\b(classify|identify|categori[sz]e|name the|which type)\b/i,'Name + reason','Name it, then give the reason that links it to the rule. The label alone earns only part of the marks.'],
 [/\b(calculate|compute|find the value|find out|work out)\b/i,'Show steps','Write the formula, substitute the values, then give the answer with its unit. Skipped steps lose marks.'],
 [/\bexample\b/i,'Example','Add a short, concrete example; a definition alone is incomplete.'],
 [/\b(why|give a reason|give reasons|justify)\b/i,'Answer the why','Give the cause or link that answers "why"; a definition of the term is not the reason.'],
 [/\b(define|definition|what is meant|meaning of|what is|what are)\b/i,'Key words','Use the exact key words of the definition; a loose, everyday description loses marks.'],
 [/\b(explain|discuss|describe|elaborate)\b/i,'Explain each point','Give each point a short heading and a line of explanation. A list of words earns little.']
];
var GEN='Read the question twice and answer only the part that is asked.';
function cur(){try{var P=sjPaper(SJV.p);return P&&SUBS[P.sid]?P:null}catch(e){return null}}
function tips(q,m){var out=[];RULES.forEach(function(r){if(out.length<3&&r[0].test(q))out.push(r)});
  if(!out.length&&m>=2)out.push(['','Read carefully',GEN]);return out}
function paint(){var P=cur();if(!P)return;var ps=document.querySelectorAll('#app .sjp');
  for(var i=0;i<ps.length;i++){var p=ps[i];if(p.querySelector('.sjpat'))continue;var qe=p.querySelector('.sjpq');if(!qe)continue;
    if(p.querySelector('.opt'))continue; /* options questions: nothing to write */
    var q=(qe.textContent||''),mm=+((q.match(/\[(\d+)\]\s*$/)||[])[1]||0),t=tips(q,mm);if(!t.length)continue;
    var d=document.createElement('details');d.className='sjpat';
    d.innerHTML='<summary>How marks are given</summary>'+t.map(function(x){return'<p><b>'+x[1]+':</b> '+x[2]+'</p>'}).join('');
    qe.insertAdjacentElement('afterend',d)}}
var st=document.createElement('style');
st.textContent='.sjpat{margin:6px 0 8px;padding:6px 10px;border-left:3px solid var(--accent);background:var(--accent-soft);border-radius:6px;font-size:.92em}.sjpat summary{cursor:pointer;font-weight:600}.sjpat p{margin:4px 0}';
document.head.appendChild(st);
try{var tm=0,app0=document.getElementById('app');if(app0)new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=0;paint()},50)}).observe(app0,{childList:true,subtree:true})}catch(e){}
/* Claude marking: apply the same habits for Economics answers */
var NOTE='\nAlso mark the way the board does: a stand (defend/refute, true/false) must be stated before the reason; a requested diagram must be drawn with labelled axes and arrows for shifts; distinctions must compare both sides on the same basis; a classification needs its linking reason; calculations need formula, substitution and the unit; asked-for examples must be given. Mention in "missing" any of these the answer skipped.';
(function(){var g0=window.getS;if(typeof g0!=='function'||g0.__pt)return;var base=null,wrapped=null,FN={json:1,text:1,stream:1,complete:1};
  function add(x){if(typeof x==='string'&&(x.indexOf('examiner for Economics.')>-1||x.indexOf('examiner for Political Science.')>-1||x.indexOf('examiner for Sociology.')>-1)&&x.indexOf('MARKING POINTS:')>-1&&x.indexOf(NOTE)<0){var i=x.indexOf('\nQUESTION:');return i>-1?x.slice(0,i)+NOTE+x.slice(i):x+NOTE}return x}
  async function g(){var s=await g0.apply(this,arguments);if(!s)return s;if(s===base&&wrapped)return wrapped;base=s;
    wrapped=new Proxy(s,{apply:function(t,th,a){a=[].slice.call(a);if(a.length)a[0]=add(a[0]);return Reflect.apply(t,th,a)},
      get:function(t,k){var v=Reflect.get(t,k);if(typeof v!=='function')return v;if(FN[k])return function(){var a=[].slice.call(arguments);if(a.length)a[0]=add(a[0]);return v.apply(t,a)};return v.bind(t)}});
    return wrapped}
  g.__pt=1;g.__ky=g0.__ky;g.__wk=g0.__wk;window.getS=g;try{getS=g}catch(e){}})();
})();

;

/*TPLPACK-START*/
/*TPLPACK: templates in the Tutor pack.
  1. Each question on a chapter paper is matched to its template. The app's own templates (ST + TD: spot it, four steps,
     why each step, traps, worked example) are used wherever one fits; Claude writes a new template only for a shape the
     app does not cover yet, and gives every template its colour family.
  2. Template sheet, student copy: one card per template on the paper, with no question numbers (mapping stays her job).
  3. Template sheet, tutor copy: the same cards plus a question-to-template grid, the marks riding on each template and,
     once an answer sheet is marked, the score per template.
  4. The answer key opens each answer with its template (and a Template column in Quick answers).
  Stored in the chapter pack as c.tm. Neutral wording only. */
(function(){
'use strict';
var X=window.TPX;if(!X)return;
var FAM={1:'Standard shape',2:'Formula',3:'Cases and signs',4:'Counting',5:'Proof',6:'Set up and solve'};
var COL={1:'#1c64c8',2:'#1f8a43',3:'#c2410c',4:'#7048e8',5:'#c2255c',6:'#0b7285'};
var STGN=(window.STG&&STG.length===4)?STG:['Spot','Set up','Solve','Check'];
/* which app template chapters belong to each Tutor pack chapter */
var MAP={qe:['qe'],ie:['li'],ar:['tr'],tg:['tr'],ca:['tr'],pc:['pc'],bt:['bt'],se:['se'],rf:['rf'],lm:['ld'],dv:['ld'],
  cx:['cx'],ss:['ss'],pt:['sl'],sl:['sl'],ci:['ci'],pr:['pr'],cs:['cs'],td:['td'],md:['st']};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function H(s){return E(s).replace(/\n/g,'<br>')}
function appT(k){var L=[];try{(MAP[X.base(k)]||[]).forEach(function(cid){(window.ST||[]).forEach(function(c){if(c.id!==cid)return;
  c.f.forEach(function(f){f[1].forEach(function(p){if(p&&p[0])L.push(p)})})})})}catch(e){}return L}
function appOne(id){var r=null;try{(window.ST||[]).forEach(function(c){c.f.forEach(function(f){f[1].forEach(function(p){if(p[0]===id)r=p})})})}catch(e){}return r}
/* one template, whichever source, in one shape */
function tget(c,id){var tm=c.tm,fam=+(tm.fam&&tm.fam[id])||0,w=(tm.watch&&tm.watch[id])||[];
  if(tm.nt&&tm.nt[id]){var n=tm.nt[id];return{id:id,n:n.n,sp:n.sp,st:n.st,y:n.y,m:n.m,tr:n.tr,ex:n.ex,f:fam||6,w:w,isNew:1}}
  var p=appOne(id);if(!p)return null;var d=(window.TD&&TD[id])||{};
  return{id:id,n:p[1],sp:p[2],st:p[3]||[],y:d.y||[],m:d.m||'',tr:d.t||[],
    ex:p[4]?{q:p[4],s:(p[5]||[]).map(function(x){return Array.isArray(x)?x[1]:String(x)}),a:p[6]||''}:null,f:fam||2,w:w}}
function used(c){var o=[],m=c.tm.map||{};c.qs.forEach(function(q,i){var t=m[i];if(t&&o.indexOf(t)<0&&tget(c,t))o.push(t)});return o}
function qsOf(c,id){var r=[],m=c.tm.map||{};c.qs.forEach(function(q,i){if(m[i]===id)r.push(i)});return r}

/* ---------- matching (Claude) ---------- */
window.tpTplMap=async function(k,c){
  var A=appT(k),ids=A.map(function(p){return p[0]});
  var list=A.length?A.map(function(p){return'- '+p[0]+': '+p[1]+' — spot it: '+p[2]}).join('\n'):'(none yet for this chapter)';
  var qs=c.qs.map(function(q,i){return(i+1)+'. '+String(q.q).slice(0,260)}).join('\n');
  var d=await X.cl(X.TEACH+' Every question on a chapter question paper must be matched to its solving TEMPLATE: the standard shape of the problem and the fixed sequence of moves that solves it.\nChapter: '+X.cname(k)+'\nTemplates the student already learns in the app:\n'+list+'\n\nQuestions on the paper:\n'+qs+
   '\n\nFor each question choose the ONE template that best describes how it is solved. Use an app template whenever one genuinely fits. If none fits, create a new template and reuse it for every question of the same shape. Create as few new templates as possible (at most 7), each general enough to cover a type of question, never a single question. Name templates by the move, not the topic (for example “Complete the square”, not “Circles question”).\n'+
   'For each NEW template give: "name" (2 to 5 words); "spot" (one sentence: the clues in a question that point to it); "steps": exactly 4 short moves, one for each stage Spot, Set up, Solve, Check; "why": 4 one-sentence reasons, in the same order; "plain": 2 sentences in plain words on what the template does and when to use it; "traps": 2 common mistakes; "example": a short worked example with fresh numbers that is NOT one of the questions above, {"q":"...","steps":["3 to 6 lines"],"a":"..."}.\n'+
   'Also give EVERY template you used (app or new) a family number: 1 rewrite to a standard shape, 2 use a formula, 3 cases and signs, 4 counting, 5 proof, 6 set up and solve.\n'+X.MATHNOTE+
   '\nReturn JSON only: {"map":[{"n":1,"t":"app template id, or N1 for a new one"}],"new":[{"id":"N1","name":"","spot":"","steps":["","","",""],"why":["","","",""],"plain":"","traps":["",""],"example":{"q":"","steps":[""],"a":""}}],"fam":{"id":1}}');
  if(!d||!Array.isArray(d.map))throw new Error('shape');
  var nt={};(d.new||[]).slice(0,8).forEach(function(n){if(!n||!n.id||!n.name||!Array.isArray(n.steps)||n.steps.length<3)return;var ex=n.example||{};
    nt[String(n.id)]={n:String(n.name).slice(0,48),sp:String(n.spot||''),st:n.steps.slice(0,4).map(String),y:(n.why||[]).slice(0,4).map(String),m:String(n.plain||''),tr:(n.traps||[]).slice(0,3).map(String),
      ex:ex.q?{q:String(ex.q),s:(ex.steps||[]).slice(0,8).map(String),a:String(ex.a||'')}:null}});
  var map={},n=0;d.map.forEach(function(x){var i=+(x&&x.n)-1,t=String(x&&x.t||'').trim();if(!c.qs[i])return;if(ids.indexOf(t)>=0||nt[t]){map[i]=t;n++}});
  if(n<Math.ceil(c.qs.length/2))throw new Error('shape');
  var fam={};Object.keys(d.fam||{}).forEach(function(t){var v=Math.round(+d.fam[t]);if(v>=1&&v<=6)fam[t]=v});
  c.tm={map:map,nt:nt,fam:fam,watch:{},v:1};
  /* the student's weak spots, tied to the templates (only where they really apply) */
  var L=[];try{L=X.wkAll(k)||[]}catch(e){}
  var U=used(c);
  if(L.length&&U.length){try{
    var w=await X.cl(X.TEACH+' A template sheet is being made for one particular student. Chapter: '+X.cname(k)+'.\nThe student’s known weak spots, with mistakes really seen:\n'+L.map(function(w,x){return(x+1)+'. '+w.n+(w.seen&&w.seen.length?' — seen: '+w.seen.join(' | '):'')}).join('\n')+
      '\n\nTemplates:\n'+U.map(function(t){var g=tget(c,t);return'- '+t+': '+g.n+' — steps: '+g.st.join(' → ')}).join('\n')+
      '\n\nFor each template, list at most 2 weak spots that would really bite while using it, copying the weak spot name exactly, and say at which step and what the slip looks like, in one sentence. Leave the list empty when none really applies. Never invent weak spots. Write about “the student”, never by name or gender. '+X.MATHNOTE+
      '\nReturn JSON only: {"items":[{"t":"template id","watch":[{"weak":"","where":""}]}]}');
    (w&&w.items||[]).forEach(function(it){var t=String(it&&it.t||'');if(U.indexOf(t)<0)return;var z=(it.watch||[]).slice(0,2).map(function(x){return{w:String(x&&x.weak||''),p:String(x&&x.where||'')}}).filter(function(x){return x.p});if(z.length)c.tm.watch[t]=z})
  }catch(e){if(e&&(e.nos||e.code))throw e}}
  return c.tm};

/* ---------- pieces used by the answer key ---------- */
function chip(t){return'<span class="tchip tf'+t.f+'">'+E(t.n)+'</span>'}
window.tpTplChip=function(c,i){var id=c.tm&&c.tm.map[i],t=id&&tget(c,id);return t?chip(t):''};
window.tpTplTag=function(c,i){var id=c.tm&&c.tm.map[i],t=id&&tget(c,id);if(!t)return'';
  return'<div class="box tbox" style="border-color:'+COL[t.f]+'"><h3>Template</h3><p>'+chip(t)+' <span class="tsp">'+E(FAM[t.f])+'</span></p>'+(t.sp?'<p class="tsp"><b>Spot it:</b> '+E(t.sp)+'</p>':'')+
    '<p class="tst">'+t.st.map(function(s,j){return'<b>'+E(STGN[j]||'Step '+(j+1))+':</b> '+E(s)}).join(' → ')+'</p></div>'};

/* ---------- the template sheet ---------- */
function legend(U,c){var f=[];U.forEach(function(id){var t=tget(c,id);if(f.indexOf(t.f)<0)f.push(t.f)});f.sort();
  return'<div class="tleg"><b>Colour = kind of move:</b>'+f.map(function(x){return'<span class="tchip tf'+x+'">'+E(FAM[x])+'</span>'}).join('')+'</div>'}
function card(c,id,no,tutor){var t=tget(c,id),h='<div class="tcard" style="border-left-color:'+COL[t.f]+'"><div class="th"><span>'+no+'. '+E(t.n)+'</span><span class="tchip tf'+t.f+'">'+E(FAM[t.f])+'</span></div>';
  if(t.sp)h+='<p><span class="lb">Spot it</span> '+H(t.sp)+'</p>';
  if(t.m)h+='<p><span class="lb">In plain words</span> '+H(t.m)+'</p>';
  h+='<table class="ts"><tr><th>Stage</th><th>Move</th><th>Why</th></tr>'+t.st.map(function(s,j){return'<tr><td>'+E(STGN[j]||'')+'</td><td>'+H(s)+'</td><td>'+H(t.y[j]||'')+'</td></tr>'}).join('')+'</table>';
  if(t.ex)h+='<div class="tex"><b>Worked example:</b> '+H(t.ex.q)+(t.ex.s.length?'<ol>'+t.ex.s.map(function(x){return'<li>'+H(x)+'</li>'}).join('')+'</ol>':'')+(t.ex.a?'<b>Answer:</b> '+H(t.ex.a):'')+'</div>';
  var tr=(t.tr||[]).map(function(x){return'<li>'+H(x)+'</li>'}).concat((t.w||[]).map(function(z){return'<li>'+(z.w?'<b>Known weak spot, '+E(z.w)+':</b> ':'')+H(z.p)+'</li>'}));
  if(tr.length)h+='<div class="tw"><span class="lb">Watch out</span><ul>'+tr.join('')+'</ul></div>';
  if(tutor){var q=qsOf(c,id);if(q.length)h+='<p class="try">On this paper: question'+(q.length>1?'s ':' ')+q.map(function(i){return i+1}).join(', ')+'</p>'}
  return h+'</div>'}
function score(c){var w=null;try{w=X.W()[c.id]}catch(e){}return w&&w.res?w:null}
window.tpTplBody=function(c,tutor){var U=used(c),n=X.cname(c.id)+(X.isF(c.id)?' · follow-up':''),
  b='<h1>Template sheet · '+E(n)+'</h1><div class="meta">'+U.length+' template'+(U.length===1?'':'s')+' · '+(tutor?'tutor copy':'student copy')+' · Study Buddy tutor pack</div><div class="rule"></div>';
  if(tutor)b+='<div class="note"><b>Tutor copy.</b> It shows which question uses which template, so keep it until after the class: working out the template is part of the practice. A useful check before each question: ask “Which template is this, and what is the Spot move?” before any writing starts.</div>';
  else b+='<div class="note">A template is the standard shape of a problem and the four moves that solve it: <b>Spot, Set up, Solve, Check</b>. To learn a card, read “Spot it”, cover the table, say the four moves aloud, then check. In the paper, decide which template a question needs <i>before</i> writing anything.</div>';
  b+=legend(U,c);
  if(tutor){var m=c.tm.map||{},sc=score(c);
    b+='<h3>Question grid</h3><table><tr><th>Q</th><th>Question</th><th>Template</th><th>Marks</th>'+(sc?'<th>Scored</th>':'')+'</tr>'+c.qs.map(function(q,i){var t=m[i]&&tget(c,m[i]),r=sc&&sc.res[i];
      return'<tr><td>'+(i+1)+'</td><td>'+E(String(q.q).length>90?String(q.q).slice(0,88)+'…':q.q)+'</td><td>'+(t?chip(t):'—')+'</td><td>'+q.m+'</td>'+(sc?'<td>'+(r?(Math.round(r.g*2)/2)+'/'+q.m:'not found')+'</td>':'')+'</tr>'}).join('')+'</table>';
    b+='<h3>Marks riding on each template</h3><table><tr><th>Template</th><th>Questions</th><th>Marks</th>'+(sc?'<th>Scored on the marked sheet</th>':'')+'</tr>'+U.map(function(id){var t=tget(c,id),Q=qsOf(c,id),mk=Q.reduce(function(s,i){return s+c.qs[i].m},0),g=0,mx=0;
      if(sc)Q.forEach(function(i){var r=sc.res[i];if(r){g+=r.g;mx+=c.qs[i].m}});
      return'<tr><td>'+chip(t)+'</td><td>'+Q.map(function(i){return i+1}).join(', ')+'</td><td>'+mk+'</td>'+(sc?'<td>'+(mx?(Math.round(g*2)/2)+'/'+mx+(g/mx<.6?' · practise this first':''):'—')+'</td>':'')+'</tr>'}).join('')+'</table>'}
  else b+='<h3>Templates in this chapter</h3><p>'+U.map(function(id){return chip(tget(c,id))}).join(' ')+'</p>';
  b+='<h3>The cards</h3>'+U.map(function(id,j){return card(c,id,j+1,tutor)}).join('');
  var nN=U.filter(function(id){return tget(c,id).isNew}).length;
  b+='<p class="meta" style="margin-top:6px">'+(nN?(nN>1?nN+' of these templates were':'One of these templates was')+' written with Claude for shapes the app did not cover yet; please read '+(nN>1?'them':'it')+' before teaching. ':'')+'The others are the same templates used in the app’s Templates section.</p>';
  return b};
})();
/*TPLPACK-END*/
