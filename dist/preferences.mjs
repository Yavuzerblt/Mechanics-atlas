import {tr} from './translation.mjs?v=4';

const colors = [
 ['math-ink','Formula text','Formül yazısı','#ffffff'],
 ['math-panel','Formula background','Formül zemini','#101927'],
 ['heading','Headings','Başlıklar','#eff5fe'],
 ['bg','Page background','Sayfa zemini','#0a111a'],
 ['card','Cards','Kutular','#101b28'],
 ['rail','Sidebar','Yan menü','#0d1621'],
 ['card2','Secondary panels','İkincil paneller','#132131'],
 ['ink','Interface text','Arayüz yazıları','#eff5fe'],
 ['muted','Body text','Açıklama yazıları','#a9bdd1'],
 ['teal','Accent','Vurgu','#82e8cf'],
 ['line','Borders','Kenarlıklar','#263748'],
 ['gold','Badges','Etiketler','#f8ce83'],
 ['error','Error feedback','Hata bildirimi','#ffb2a2']
];
function read(key, fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
const paletteKey='atlas-palette';
let palette=read(paletteKey,{});
const languageKey='atlas-language';
let language=read(languageKey,'en')==='tr'?'tr':'en';
const colorValue=([key,,,fallback])=>/^#[a-f\d]{6}$/i.test(palette?.[key])?palette[key]:fallback;
function applyColors(){
 for(const entry of colors)document.documentElement.style.setProperty('--'+entry[0],colorValue(entry));
}
applyColors();
export function appearance(){
 return '<details class="card appearance"><summary>'+tr('Color settings','Renk ayarları')+'</summary><div class="color-grid">'+colors.map(entry=>'<label><input type="color" data-color="'+entry[0]+'" value="'+colorValue(entry)+'">'+tr(entry[1],entry[2])+'</label>').join('')+'</div><div class="formula palette-preview"><span>F = </span><math><mfrac><mrow><mi>G</mi><msub><mi>m</mi><mn>1</mn></msub><msub><mi>m</mi><mn>2</mn></msub></mrow><msup><mi>r</mi><mn>2</mn></msup></mfrac></math></div><button type="button" id="reset-colors">'+tr('Restore default colors','Varsayılan renklere dön')+'</button></details>';
}
const translations = {
 'Skip to content':'İçeriğe geç','Workspace':'Çalışma alanı','Mechanics':'Mekanik','Exam review':'Sınav tekrarı','Select text for Turkish':'Türkçe için metni seç','Exam readiness':'Sınava hazırlık','MECHANICS EXAM REVIEW':'MEKANİK SINAV TEKRARI','Start studying':'Çalışmaya başla','Continue studying':'Çalışmaya devam et','Open problem bank':'Soru bankasını aç','Open problem':'Soruyu aç','Up next':'Sıradaki','Review queue':'Tekrar sırası','Questions you miss or solve with hints appear here.':'Yanlış yaptığın veya ipucuyla çözdüğün sorular burada görünür.','problems solved':'çözülen sorular','problem types':'soru tipi','topics':'konu','chapter topics':'Bölüm konuları','concept brief':'Kavram özeti','practice':'Alıştırma','Your numerical answer':'Sayısal cevabın','Use the units requested above. Enter a number, fraction, or scientific notation.':'Yukarıda istenen birimleri kullan. Sayı, kesir veya bilimsel gösterim gir.','Check answer':'Cevabı kontrol et','Show hint':'İpucunu göster','Next problem':'Sonraki soru','Worked solution':'Açıklamalı çözüm','Potential energy explorer':'Potansiyel enerji grafiği','Total energy':'Toplam enerji','Allowed interval':'İzin verilen aralık','Problem bank':'Soru bankası','Find a problem':'Soru ara','All chapters':'Tüm bölümler','No matching problems.':'Eşleşen soru yok.','Your study record':'Çalışma kaydın','Progress':'İlerleme','Recent attempts':'Son denemeler','Your attempts will appear after you check a problem.':'Bir cevabı kontrol ettiğinde denemelerin burada görünür.','Chapter progress':'Bölüm ilerlemesi','Progress is saved in this browser.':'İlerlemen bu tarayıcıda saklanır.','Browser storage is unavailable. Progress is temporary.':'Tarayıcı depolaması kullanılamıyor. İlerleme geçici.','Try orbital drag or friction':'Yörünge sürüklenmesi veya sürtünme ara','e.g. 3.27 or 1/4':'Örn. 3,27 veya 1/4','To review':'Tekrar edilecek','Needs review':'Tekrar gerekli','Unassisted':'Yardımsız','Assisted':'Yardımlı','Correct':'Doğru','Solved':'Çözüldü','Attempts':'Denemeler','Chapters':'Bölümler','Chapter':'Bölüm','Topic':'Konu','Type':'Tip','overview':'genel bakışı','Preferences':'Tercihler','Loading chapters…':'Bölümler yükleniyor…','The chapters could not load. Refresh the page to retry.':'Bölümler yüklenemedi. Yeniden denemek için sayfayı yenile.'
};
const originals=new WeakMap(),attrs=new WeakMap();
export function setupPreferences(chapters){
 for(const c of chapters)translations[c.title]=c.turkish;
 const entries=Object.entries(translations).sort((a,b)=>b[0].length-a[0].length);
 const byEnglish=new Map(entries.map(([k,v])=>[k.toLowerCase(),v]));
 const safe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=new RegExp('(?<![A-Za-z])('+entries.map(([k])=>safe(k)).join('|')+')(?![A-Za-z])','gi');
 function translate(s){
  return s.replace(/(\d+) of (\d+) types solved/g,'$2 soru tipinden $1 tanesi çözüldü').replace(pattern,k=>byEnglish.get(k.toLowerCase()));
 }
 function localize(){
  const trMode=language==='tr';
  document.documentElement.lang=language;
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())){
   const parent=node.parentElement;
   if(!parent||parent.closest('math,script,style,#translation,#language')||!node.data.trim())continue;
   if(!originals.has(node))originals.set(node,node.data);
   const en=originals.get(node);
   const desired=trMode?(parent.dataset.tr||translate(en)):en;
   if(node.data!==desired)node.data=desired;
  }
  for(const el of document.querySelectorAll('[placeholder],[aria-label]')){
   if(!attrs.has(el))attrs.set(el,Object.fromEntries(['placeholder','aria-label'].filter(k=>el.hasAttribute(k)).map(k=>[k,el.getAttribute(k)])));
   for(const [key,en] of Object.entries(attrs.get(el)))el.setAttribute(key,trMode?translate(en):en);
  }
  const btn=document.querySelector('#language');
  btn.firstChild.data=trMode?'English':'Türkçe';
  btn.lang=trMode?'en':'tr';
 }
 document.querySelector('#language').onclick=()=>{language=language==='en'?'tr':'en';save(languageKey,language);localize();document.querySelector('#translation').hidden=true;window.dispatchEvent(new Event('atlas-style'));};
 document.addEventListener('input',e=>{
  if(!e.target.dataset.color)return;
  palette={...palette,[e.target.dataset.color]:e.target.value};
  applyColors();save(paletteKey,palette);window.dispatchEvent(new Event('atlas-style'));
 });
 document.addEventListener('click',e=>{
  if(!e.target.closest('#reset-colors'))return;
  palette={};save(paletteKey,palette);applyColors();
  for(const entry of colors)document.querySelector('[data-color="'+entry[0]+'"]').value=colorValue(entry);
  window.dispatchEvent(new Event('atlas-style'));
 });
 new MutationObserver(records=>{if(records.some(r=>!r.target.parentElement?.closest('#translation')&&r.target.id!=='translation'))localize();}).observe(document.body,{childList:true,subtree:true});
 localize();
}
