const clean=s=>s.toLowerCase().trim().replace(/^[,;:.!?\s]+|[,;:.!?\s]+$/g,'').replace(/\s+/g,' ');
const words=new Map(Object.entries({
'work':'iş','energy':'enerji','force':'kuvvet','forces':'kuvvetler','gravity':'yerçekimi','gravitation':'kütleçekim','mechanics':'mekanik','mechanical energy':'mekanik enerji','kinetic energy':'kinetik enerji','potential energy':'potansiyel enerji','gravitational potential energy':'yerçekimi potansiyel enerjisi','elastic potential energy':'esneklik potansiyel enerjisi','binding energy':'bağlanma enerjisi','total energy':'toplam enerji','friction':'sürtünme','dry friction':'kuru sürtünme','static friction':'statik sürtünme','kinetic friction':'kinetik sürtünme','contact surface':'temas yüzeyi','contact area':'temas alanı','apparent contact area':'görünen temas alanı','sliding friction':'kayma sürtünmesi','normal force':'normal kuvvet','normal load':'normal yük','sliding speed':'kayma sürati','impending slipping':'kayma eğilimi','opposes slipping':'kaymaya karşı koyar','proportional to':'ile orantılı','independent of':'-den bağımsız','slips':'kayar','threshold':'eşik','incline':'eğik düzlem','slope':'eğim','downhill':'eğim aşağı','weight':'ağırlık','apparent weight':'görünen ağırlık','mass':'kütle','coefficient':'katsayı','tension':'gerilme','pulley':'makara','ideal pulley':'ideal makara','rope length':'ip uzunluğu','mechanical advantage':'mekanik avantaj','acceleration':'ivme','fictitious force':'eylemsizlik kuvveti','accelerated frame':'ivmeli referans sistemi','reference frame':'referans sistemi','accelerating frame':'ivmelenen referans sistemi','relative acceleration':'göreli ivme','free fall':'serbest düşme','shared free fall':'ortak serbest düşme','weightlessness':'ağırlıksızlık','microgravity':'mikrogravite','tidal forces':'gelgit kuvvetleri','tidal acceleration difference':'gelgit ivme farkı','gravitational field':'kütleçekim alanı','gravitational acceleration':'yerçekimi ivmesi','universal gravitation':'evrensel kütleçekim','inverse square':'ters kare','inverse-square':'ters kare','inverse-square scaling':'ters kare ölçeklenmesi','altitude':'irtifa','radius':'yarıçap','center':'merkez','conic sections':'konik kesitler','ellipse':'elips','parabola':'parabol','hyperbola':'hiperbol','focus':'odak','foci':'odaklar','eccentricity':'dışmerkezlik','semimajor axis':'yarı büyük eksen','periapsis':'en yakın yörünge noktası','apoapsis':'en uzak yörünge noktası','bound orbit':'bağlı yörünge','unbound orbit':'bağsız yörünge','circular orbit':'dairesel yörünge','orbit':'yörünge','orbital drag':'yörünge sürüklenmesi','orbital speed':'yörünge sürati','escape speed':'kaçış sürati','angular momentum':'açısal momentum','barycenter':'ortak kütle merkezi','binary stars':'çift yıldızlar','exoplanet':'ötegezegen','transit depth':'geçiş derinliği','limb darkening':'kenar kararması','equivalence principle':'eşdeğerlik ilkesi','circular motion':'dairesel hareket','banked road':'eğimli viraj','tangential acceleration':'teğetsel ivme','inward acceleration':'merkezcil ivme','air drag':'hava direnci','drag':'akışkan direnci','terminal speed':'limit sürat','buoyancy':'kaldırma kuvveti','dot product':'skaler çarpım','displacement':'yer değiştirme','constant force':'sabit kuvvet','variable force':'değişken kuvvet','signed area':'işaretli alan','negative work':'negatif iş','net work':'net iş','power':'güç','efficiency':'verim','conservative force':'korunumlu kuvvet','conservative forces':'korunumlu kuvvetler','path-independent work':'yoldan bağımsız iş','closed path':'kapalı yol','derivative':'türev','gradient':'gradyan','equilibrium':'denge','turning point':'dönüş noktası','turning points':'dönüş noktaları','stable equilibrium':'kararlı denge','unstable equilibrium':'kararsız denge','spring':'yay','springs':'yaylar','compression':'sıkışma','ionization':'iyonlaşma','photon':'foton','exam review':'sınav tekrarı','chapter topics':'bölüm konuları','ch apters':'bölümler','chapters':'bölümler','concept brief':'kavram özeti','practice':'alıştırma','worked solution':'adım adım çözüm','your numerical answer':'sayısal cevabın','check answer':'cevabı kontrol et','show hint':'ipucu göster','next problem':'sonraki soru','start studying':'çalışmaya başla','continue studying':'çalışmaya devam et','open problem bank':'soru bankasını aç','open problem':'soruyu aç','review queue':'tekrar sırası','up next':'sıradaki','recent attempts':'son denemeler','chapter progress':'bölüm ilerlemesi','exam readiness':'sınava hazırlık','find a problem':'soru ara','all chapters':'tüm bölümler','solved':'çözüldü','attempts':'denemeler','correct':'doğru','needs review':'tekrar gerekli','to review':'tekrar edilecek','positive':'pozitif','negative':'negatif','difference':'fark','magnitude':'büyüklük','direction':'yön','increases':'artar','decreases':'azalır','find':'bul','calculate':'hesapla','multiply':'çarp','divide':'böl','subtract':'çıkar','add':'ekle','equal':'eşit','equals':'eşittir','speed':'sürat','velocity':'hız','first':'ilk','second':'ikinci','above':'yukarısında','below':'aşağısında','between':'arasında','from':'-den','to':'-e','and':'ve','or':'veya','with':'ile','the':'','a':'','an':'','of':'','is':'','are':''
}));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function tr(en,tu){
  words.set(clean(en),tu);
  return '<span data-tr="'+esc(tu)+'">'+esc(en)+'</span>';
}
function glossary(input){
 const tokens=clean(input).split(' ');
 let translated=0;
 const output=[];
 for(let start=0;start<tokens.length;){
  let end=Math.min(start+9,tokens.length);
  while(end>start&&!words.has(clean(tokens.slice(start,end).join(' '))))end--;
  if(end===start){output.push(tokens[start++]);continue;}
  const word=words.get(clean(tokens.slice(start,end).join(' ')));
  if(word){output.push(word);translated++;}
  start=end;
 }
 return translated?output.join(' '):'';
}
export function setupTranslation(){
 const tooltip=document.querySelector('#translation');
 let epoch=0,timer,translator;
 const hide=()=>{epoch++;clearTimeout(timer);tooltip.hidden=true;};
 async function show(gesture){
  if(document.documentElement.lang==='tr'){hide();return;}
  const id=++epoch;
  const sel=getSelection(),input=sel?.toString().trim();
  if(!input||input.length>1600||!sel.rangeCount||!sel.anchorNode?.parentElement?.closest('main,.rail,.top')){tooltip.hidden=true;return;}
  const r=sel.getRangeAt(0).getBoundingClientRect();
  let value=words.get(clean(input));
  let label='Türkçe';
  if(!value&&globalThis.Translator){
   try{
    const opts={sourceLanguage:'en',targetLanguage:'tr'};
    const status=translator?'available':await Translator.availability(opts);
    if(!translator&&(status==='available'||(gesture&&status==='downloadable'&&navigator.userActivation.isActive)))translator=await Translator.create(opts);
    if(translator)value=await translator.translate(input);
   }catch{}
  }
  if(id!==epoch)return;
  if(!value){label='Terim sözlüğü';value=glossary(input)||'Bu seçim için Türkçe karşılık bulunamadı.';}
  tooltip.innerHTML='<small>'+label+'</small>'+esc(value);
  tooltip.hidden=false;
  tooltip.style.left=Math.max(8,Math.min(r.left,innerWidth-tooltip.offsetWidth-8))+'px';
  tooltip.style.top=Math.max(8,r.bottom+tooltip.offsetHeight+9<innerHeight?r.bottom+9:r.top-tooltip.offsetHeight-9)+'px';
 }
 document.addEventListener('selectionchange',()=>{clearTimeout(timer);timer=setTimeout(()=>show(false),130);});
 document.addEventListener('pointerdown',hide);
 document.addEventListener('pointerup',()=>{clearTimeout(timer);void show(true);});
 window.addEventListener('scroll',hide,{passive:true});
 window.addEventListener('hashchange',hide);
}
