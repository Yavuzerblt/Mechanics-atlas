import {steps} from './worked-steps.mjs';
import {appearance, setupPreferences} from './preferences.mjs';
import {drawOrbit, setupLab} from './graphics.mjs?v=4';
import {tr, setupTranslation} from './translation.mjs?v=4';
import {formulaCard} from './formulas.mjs?v=6';
const main=document.querySelector('main');
const ids=[5,6,7,8];
const parse=(id,source)=>{
  const [head,...sections]=source.trim().split('\n#');
  const [title,turkish]=head.slice(1).split('¦');
  return {id,title,turkish,lessons:sections.map((section,index)=>{
    const [name,concept,...questions]=section.trim().split('\n');
    return {id:id+'-'+(index+1),name:name.split('¦'),concept:concept.split('¦'),questions:questions.filter(row=>row.includes('¦')).map((q,j)=>{
      const [en,tu,prompt,promptTr,answer,hint,hintTr,solution,solutionTr]=q.split('¦');
      return {id:id+'-'+(index+1)+'-'+(j+1),name:[en,tu],prompt:[prompt,promptTr],answer:Number(answer),hint:[hint,hintTr],solution:[solution,solutionTr]};
    })};
  })};
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const pick=p=>tr(...p);
let chapters;
try { chapters=await Promise.all(ids.map(async id=>{
  const res=await fetch(id+'.txt?v=3');
  if(!res.ok) throw Error('Chapter unavailable');
  return parse(id,await res.text());
})); } catch { main.textContent='The chapters could not load. Refresh the page to retry.'; throw Error('Chapter load failed'); }
const lessons=chapters.flatMap(c=>c.lessons);
const questions=lessons.flatMap(l=>l.questions);
const byQuestion=new Map(questions.map(q=>[q.id,q]));
const short=['Friction & frames','Gravitation','Work','Energy'];
const shortTr=['Sürtünme ve referans sistemleri','Kütleçekim','İş','Enerji'];
const key='mechanics-atlas-1';
let attempts=[];
try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))attempts=saved.filter(e=>byQuestion.has(e.id));}catch{}
let failedStorage=false;
function persist(){try{localStorage.setItem(key,JSON.stringify(attempts));}catch{failedStorage=true;}}
const solved=()=>new Set(attempts.filter(e=>e.ok).map(e=>e.id));
const last=()=>new Map(attempts.map(e=>[e.id,e]));
const review=()=>[...last().values()].filter(e=>!e.ok||e.hints>0).reverse();
const next=()=>questions.find(q=>!last().has(q.id))||byQuestion.get(review()[0]?.id)||questions[0];
const meter=(value,max,label='Problems solved')=>'<progress class="progress-bar" value="'+value+'" max="'+max+'" aria-label="'+label+'"></progress>';
const count=c=>c.lessons.flatMap(l=>l.questions).filter(q=>solved().has(q.id)).length;
const stats=()=>'<div class="stats">'+[['Solved',solved().size+' / '+questions.length],['Attempts',attempts.length],['To review',review().length]].map(([l,v])=>'<div class="card"><span class="metric">'+v+'</span><span class="muted">'+l+'</span></div>').join('')+'</div>';
const pages=[['home','Command center','Çalışma merkezi','⌂'],['practice','Problem bank','Soru bankası','⊞'],['progress','Progress','İlerleme','◷']];
function nav(page){
 document.querySelector('#nav').innerHTML=pages.map(([link,label,turk,icon])=>'<a href="#'+link+'" '+(page===link?'aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+icon+'</span>'+tr(label,turk)+'</a>').join('');
 document.querySelector('#chapters').innerHTML=chapters.map((c,i)=>'<a href="#'+c.id+'" '+(page.split('-')[0]===String(c.id)?'aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+c.id+'</span>'+tr(short[i],shortTr[i])+'</a>').join('');
 document.querySelector('#rail-progress').innerHTML='<span class="muted">Exam readiness</span>'+meter(solved().size,questions.length)+'<small>'+solved().size+' of '+questions.length+' types solved</small>';
}
const heading=(eyebrow,title,description='')=>'<div class="section-top"><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1>'+(description?'<p>'+description+'</p>':'')+'</div>';
function home(){
 const upcoming=next();
 return `<section class="hero"><canvas aria-hidden="true" id="orbit"></canvas><div><span class="eyebrow">MECHANICS EXAM REVIEW · CHAPTERS 05–08</span><h1>Mechanics Atlas</h1><p>${tr('From friction to orbital energy. Study each concept, work through a problem, then revisit what needs practice.','Sürtünmeden yörünge enerjisine. Her kavramı çalış, bir soru çöz ve ardından tekrar gerektiren konulara dön.')}</p><div class="actions"><a class="btn primary" href="#${upcoming.id}">${attempts.length?'Continue studying':'Start studying'}</a><a class="btn ghost" href="#practice">Open problem bank</a></div></div></section>
 ${v6Link()}${appearance()}<div class="grid"><section><h2>Chapters</h2><div class="tiles">${chapters.map(c=>{
 const total=c.lessons.flatMap(l=>l.questions).length;
 return '<a class="tile" href="#'+c.id+'"><div class="row"><span class="chapter-num">CHAPTER 0'+c.id+'</span><strong aria-hidden="true">◫</strong></div><h3>'+tr(c.title,c.turkish)+'</h3><span class="muted">'+c.lessons.length+' topics · '+total+' problem types</span>'+meter(count(c),total)+'</a>';
 }).join('')}</div></section><aside class="stack"><div class="card"><h3>Up next</h3><p>${pick(upcoming.name)}</p><a class="btn ghost" href="#${upcoming.id}">Open problem</a></div><div class="card"><h3>Review queue</h3>${reviewLinks(3)}</div></aside></div>`;
}
function reviewLinks(n){
 return review().length?'<div class="suggestions">'+review().slice(0,n).map(e=>'<a href="#'+e.id+'">'+pick(byQuestion.get(e.id).name)+'</a>').join('')+'</div>':'<p>Questions you miss or solve with hints appear here.</p>';
}
function topicLinks(c,active){
 return c.lessons.map(l=>'<a class="topic '+(active===l.id?'on':'')+'" href="#'+l.id+'">'+pick(l.name)+' <small>· '+l.questions.length+'</small></a>').join('');
}
const WORKSHOP=[5,6,7,8];
function v6Link(id){
 const list=id?[id]:WORKSHOP;
 if(id&&!WORKSHOP.includes(id))return '';
 const c=chapters.find(x=>x.id===list[0]);
 return '<div class="card workshop-card"><h3>'+(id?tr('Chapter '+id+' exam workshop','Bölüm '+id+' vize çalışması'):tr('Exam workshop · chapters '+WORKSHOP.join(', '),'Vize çalışması · bölümler '+WORKSHOP.join(', ')))+'</h3><p>'+tr('Giancoli-aligned lessons, three solved originals per question type, and past midterm questions shown with their original figures and solutions.','Giancoli ile uyumlu konu anlatımı, her soru tipi için üç çözümlü özgün alıştırma ve özgün şekilleri ve çözümleriyle çıkmış vize soruları.')+'</p><div class="actions">'+list.map(n=>'<a class="btn '+(n===list[0]?'primary':'ghost')+'" href="workshop/?ch='+n+'#lessons">'+(id?tr('Open workshop','Çalışmaya gir'):tr('Chapter ','Bölüm ')+n)+'</a>').join('')+'<a class="btn ghost" href="workshop/?ch='+list[0]+'#midterm">'+tr('Past midterms','Çıkmış sorular')+'</a><a class="btn ghost" href="workshop/?ch='+list[0]+'#mistakes">'+tr('My mistakes','Yanlışlarım')+'</a></div></div>';
}
function chapter(c){
 return heading('CHAPTER 0'+c.id,tr(c.title,c.turkish),tr('Choose a topic to read the concept brief and practice its problem types.','Kavram özetini okumak ve soru tiplerini çözmek için bir konu seç.'))+
 v6Link(c.id)+'<div class="tiles">'+c.lessons.map(l=>'<a class="tile" href="#'+l.id+'"><h3>'+pick(l.name)+'</h3><p>'+l.questions.length+' problem types</p>'+meter(l.questions.filter(q=>solved().has(q.id)).length,l.questions.length)+'</a>').join('')+'</div>';
}
function workedSolution(q){
 const [setup,check]=steps[q.id];
 const stages=[
  [tr('Set up the physics','Fiziksel modeli kur'),pick(setup)],
  [tr('Solve','Çöz'),pick(q.solution)],
  [tr('Interpret the result','Sonucu yorumla'),pick(check)]
 ];
 return '<ol class="worked-steps">'+stages.map(([label,explanation])=>'<li><strong>'+label+'</strong><p>'+explanation+'</p></li>').join('')+'</ol>';
}
function lessonView(c,l,q){
 const position=l.questions.indexOf(q);
 const upcoming=l.questions[position+1]||lessons[lessons.indexOf(l)+1]?.questions[0]||next();
 const visual=l.id==='8-7'?'<div class="card"><h3>Potential energy explorer</h3><canvas class="graphic" id="potential" aria-label="Parabolic potential and adjustable energy line" role="img"></canvas><label for="energy">Total energy</label><input type="range" id="energy" min="0" max="20" step="0.5" value="10"><p id="energy-result" aria-live="polite"></p></div>':'';
 return '<a class="back" href="#'+c.id+'">Chapter '+c.id+' overview</a>'+heading('CHAPTER 0'+c.id+' · TOPIC '+l.id,pick(l.name))+
 `<div class="grid"><div class="stack"><section class="card"><div class="eyebrow">Concept brief</div>${l.id==='6-2'?'':'<p>'+pick(l.concept)+'</p>'}${formulaCard(l.id)}</section>
 ${visual}<section class="card" id="practice-problem"><div class="row"><span class="eyebrow">Practice</span><span class="chip">TYPE ${position+1} / ${l.questions.length}</span></div><h2>${pick(q.name)}</h2>
 <div class="actions topic-buttons" aria-label="Problem types">${l.questions.map((item,i)=>'<a class="btn '+(item===q?'primary':'ghost')+'" href="#'+item.id+'" '+(item===q?'aria-current="page"':'')+'>'+(solved().has(item.id)?'✓ ':'')+'Type '+(i+1)+'</a>').join('')}</div>
 <p>${pick(q.prompt)}</p><form id="answer-form" data-id="${q.id}"><label for="answer">Your numerical answer</label><input id="answer" required autocomplete="off" maxlength="70" aria-describedby="notation" placeholder="e.g. 3.27 or 1/4"><p class="muted" id="notation">Use the units requested above. Enter a number, fraction, or scientific notation.</p><div class="actions"><button class="primary">Check answer</button><button id="hint-button" type="button">Show hint</button><a class="btn ghost" href="#${upcoming.id}">Next problem</a></div></form>
 <ol class="steps" id="hint-list" hidden><li>${pick(q.hint)}</li></ol><div id="feedback" aria-live="polite"></div>
 <details class="answer-details" id="solution"><summary>Worked solution</summary>${workedSolution(q)}</details></section></div>
 <aside class="sidepanel"><details class="card" open><summary>Chapter topics</summary>${topicLinks(c,l.id)}</details></aside></div>`;
}
const problemRow=q=>'<a class="topic" href="#'+q.id+'"><span class="mono muted">'+q.id.split('-')[0]+'</span> · '+pick(q.name)+(solved().has(q.id)?' <small>· Solved</small>':'')+'</a>';
function bank(){
 return heading('CHAPTERS 05–08','Problem bank',tr('Search the full bank by problem type, chapter or concept.','Tüm soru bankasında soru tipi, bölüm veya kavrama göre ara.'))+
 '<div class="filters"><label for="search">Find a problem</label><input type="search" id="search" placeholder="Try orbital drag or friction"><label for="chapter-filter">Chapter</label><select id="chapter-filter"><option value="">All chapters</option>'+chapters.map(c=>'<option value="'+c.id+'">'+c.id+' · '+esc(c.title)+'</option>').join('')+'</select></div><section class="search-result" id="results">'+questions.map(problemRow).join('')+'</section>';
}
function filter(){
 const query=document.querySelector('#search').value.trim().toLowerCase();
 const chapterId=document.querySelector('#chapter-filter').value;
 const match=questions.filter(q=>{
 const lesson=lessons.find(l=>q.id.startsWith(l.id+'-'));
 return (!chapterId||q.id.startsWith(chapterId+'-'))&&[...q.name,...q.prompt,...lesson.name].join(' ').toLowerCase().includes(query);
 });
 document.querySelector('#results').innerHTML=match.length?match.map(problemRow).join(''):'<p>No matching problems.</p>';
}
function progress(){
 return heading('YOUR STUDY RECORD','Progress')+stats()+'<div class="grid"><section class="card history"><h2>Recent attempts</h2>'+
 (attempts.length?[...attempts].reverse().slice(0,40).map(e=>'<article><a href="#'+e.id+'">'+pick(byQuestion.get(e.id).name)+'</a><p class="muted">'+(e.ok?'Correct':'Needs review')+' · '+esc(e.answer)+' · '+(e.hints?'Assisted':'Unassisted')+' · '+new Date(e.at).toLocaleString()+'</p></article>').join(''):'<p>Your attempts will appear after you check a problem.</p>')+
 '</section><div class="stack"><section class="card"><h2>Review queue</h2>'+reviewLinks(questions.length)+'</section><section class="card"><h2>Chapter progress</h2>'+chapters.map(c=>'<div class="divider"><a href="#'+c.id+'">'+tr(c.title,c.turkish)+'</a>'+meter(count(c),c.lessons.flatMap(l=>l.questions).length)+'</div>').join('')+'</section></div></div><p class="muted">Progress is saved in this browser.</p>';
}
let disposeGraphic=()=>{};
function render(){
 disposeGraphic();
 const route=location.hash.slice(1)||'home';
 const [chapterId,lessonId]=route.split('-');
 const c=chapters.find(c=>String(c.id)===chapterId);
 const l=c?.lessons.find(l=>l.id===chapterId+'-'+lessonId);
 const q=l?.questions.find(q=>q.id===route)||l?.questions[0];
 nav(c||pages.some(([p])=>p===route)?route:'home');
 main.innerHTML=(failedStorage?'<p role="alert">Browser storage is unavailable. Progress is temporary.</p>':'')+(l?lessonView(c,l,q):c?chapter(c):route==='progress'?progress():route==='practice'?bank():home());
 const orbit=document.querySelector('#orbit');
 const potential=document.querySelector('#potential');
 disposeGraphic=orbit?drawOrbit(orbit):potential?setupLab(potential):()=>{};
}
function numeric(raw){
 const s=raw.trim().replace(/,/g,'.').replace(/−/g,'-');
 const token='[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?';
 if(new RegExp('^'+token+'$','i').test(s))return Number(s);
 const parts=s.split('/').map(p=>p.trim());
 if(parts.length===2&&parts.every(x=>new RegExp('^'+token+'$','i').test(x)))return Number(parts[0])/Number(parts[1]);
 return NaN;
}
main.addEventListener('input',e=>{if(e.target.matches('#search,#chapter-filter'))filter();});
main.addEventListener('click',e=>{
 if(e.target.id==='hint-button'){
  const list=document.querySelector('#hint-list');
  list.hidden=false;
  e.target.disabled=true;
 }
});
main.addEventListener('submit',e=>{
 if(e.target.id!=='answer-form')return;
 e.preventDefault();
 const q=byQuestion.get(e.target.dataset.id);
 const answer=document.querySelector('#answer').value.trim();
 const value=numeric(answer);
 const box=document.querySelector('#feedback');
 if(!Number.isFinite(value)){box.innerHTML='<div class="feedback">'+tr('Enter a finite number, a fraction such as 1/4, or scientific notation such as 7.35e2.','Sonlu bir sayı, 1/4 gibi bir kesir veya 7.35e2 gibi bilimsel gösterim gir.')+'</div>';return;}
 const tolerance=Math.max(0.000001,Math.abs(q.answer)*0.011);
 const ok=Math.abs(value-q.answer)<=tolerance;
 const assisted=!document.querySelector('#hint-list').hidden||Boolean(document.querySelector('#solution').open)||e.target.dataset.assisted==='true';
 attempts.push({id:q.id,answer,ok,hints:assisted?1:0,at:Date.now()});
 persist();
 nav(location.hash.slice(1));
 const wrongSign=q.answer!==0&&Math.abs(value+q.answer)<=tolerance;
 box.innerHTML=ok?'<div class="feedback good"><strong>'+tr('Correct.','Doğru.')+'</strong><p>'+pick(q.solution)+'</p></div>':
 '<div class="feedback miss"><strong>'+tr('Try again.','Tekrar dene.')+'</strong><p>'+(wrongSign?tr('Your magnitude matches. Check the sign convention.','Büyüklük doğru. İşaret kuralını kontrol et.'):pick(q.hint))+'</p></div>';
});
main.addEventListener('toggle',e=>{
 if(e.target.id==='solution'&&e.target.open)document.querySelector('#answer-form').dataset.assisted='true';
},true);
window.addEventListener('hashchange',()=>{
 if(location.hash==='#main')return;
 render();
 window.scrollTo(0,0);
 main.focus({preventScroll:true});
});
setupTranslation();
setupPreferences(chapters);
render();
