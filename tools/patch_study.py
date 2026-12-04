# One-time transformation: V6 reference workshop code -> dist/workshop/study.js
# (multi-chapter, persistent progress, inline exam figures). Kept for provenance.
import sys
src = open(sys.argv[1], encoding='utf8').read()

def rep(old, new):
    global src
    assert src.count(old) == 1, ('not unique', old[:80], src.count(old))
    src = src.replace(old, new)

# A. storage (+ migration from the Chapter 5 workshop), shared language/palette, chapter from URL
rep("const storeKey='atlas-preview-v3-attempts';let hist={};try{hist=JSON.parse(localStorage.getItem(storeKey)||'{}')}catch{};",
    "const storeKey='mechanics-atlas-v6-attempts',legacyKey='mechanics-atlas-v6-ch5-attempts';let hist={};"
    "try{hist=JSON.parse(localStorage.getItem(storeKey)||'{}')||{}}catch{hist={}};"
    "try{const old=JSON.parse(localStorage.getItem(legacyKey)||'{}')||{};let moved=false;for(const [k,v] of Object.entries(old)){if(!hist[k]){hist[k]=v;moved=true}}if(moved)localStorage.setItem(storeKey,JSON.stringify(hist))}catch{};")
rep("const tr=(a,b)=>lang==='tr'?b:a;\n",
    "const tr=(a,b)=>lang==='tr'?b:a;"
    "try{lang=JSON.parse(localStorage.getItem('atlas-language'))==='tr'?'tr':'en';const colors=JSON.parse(localStorage.getItem('atlas-palette'))||{};for(const [key,value] of Object.entries(colors)){if(/^#[0-9a-f]{6}$/i.test(value))document.body.style.setProperty('--'+({card:'panel',teal:'accent'}[key]||key),value)}}catch{};"
    "{const q=+new URLSearchParams(location.search).get('ch');let saved=0;try{saved=+localStorage.getItem('atlas-workshop-chapter')}catch{};ch=ENABLED.includes(q)?q:ENABLED.includes(saved)?saved:ENABLED[0]};\n")

# B. concept chapter from V6 type map (was a hand-written table defaulting to 8)
old_map = src[src.index("chapter:({friction:5"):src.index("[x.type]||8)")+len("[x.type]||8)")]
rep(old_map, "chapter:TYPE_CHAPTER[x.type]")

# C. exam list: clean question page + annotated dated scan; bank chapter; conceptual pages
rep("const ex=[...DATA.dated.filter(x=>DATA.worked[x.id]).map(x=>({...x,solutions:DATA.worked[x.id],image:x.bank_page?`question-images/bank-${x.bank_page}.png`:null,source:x.original_url})),...DATA.bank.map(x=>({...x,image:`question-images/bank-${x.pdf_page}.png`,source:x.original_url}))];",
    "const ex=[...DATA.dated.filter(x=>DATA.worked[x.id]).map(x=>({...x,solutions:DATA.worked[x.id],image:x.bank_page?`question-images/bank-${x.bank_page}.png`:null,scan:`question-images/dated-${x.pdf_page}.png`,source:x.original_url})),"
    "...DATA.dated.filter(x=>!DATA.worked[x.id]).map(x=>({...x,kind:'concept-page',items:DATA.concepts.filter(c=>c.id.startsWith(x.id+'-')),scan:`question-images/dated-${x.pdf_page}.png`,source:x.original_url})),"
    "...DATA.bank.map(x=>({...x,chapter:TYPE_CHAPTER[x.types[0]],image:`question-images/bank-${x.pdf_page}.png`,source:x.original_url}))];"
    "const exFor=c=>ex.filter(x=>x.kind==='concept-page'?x.items.some(i=>TYPE_CHAPTER[i.type]===c):x.chapter===c);")

# D. shell: chapter title/subtitle, URL state
rep("document.querySelector('#subtitle').textContent=tr('V6 integration preview • existing published site is unchanged. Questions retain source language.','Entegrasyon önizlemesi • yayımlanmış site değişmedi. Sorular kaynak dilinde kalır.');",
    "{const L=DATA.lessons.find(x=>x[0]===ch);document.querySelector('#title').textContent=tr('Chapter ','Bölüm ')+ch;document.querySelector('#subtitle').textContent=L?(lang==='tr'?L[2]:L[1]):'';document.title='Mechanics Atlas • '+tr('Chapter ','Bölüm ')+ch;"
    "try{history.replaceState(null,'','?ch='+ch+'#'+tab);localStorage.setItem('atlas-workshop-chapter',ch);localStorage.setItem('atlas-language',JSON.stringify(lang))}catch{}}")

# E. chapter switcher: enabled chapters only
rep("[5,6,7,8].map(x=>`<button data-ch=", "ENABLED.map(x=>`<button data-ch=")

# F. mixed practice: enabled chapters only
rep("if(t==='mixed'){order=auto.map(x=>x.id);", "if(t==='mixed'){order=auto.filter(x=>ENABLED.includes(x.chapter)).map(x=>x.id);")

# G. midterm view rewritten: inline original figures (no PDF hop), chapter filter, conceptual pages
a = src.index('function midterm(){'); b = src.index('function mistakes(){')
src = src[:a] + open(sys.argv[3], encoding='utf8').read().strip() + '\n' + src[b:]

# H. start on the tab given in the URL hash
rep("go('lessons');", "go(tabs.some(t=>t[0]===location.hash.slice(1))?location.hash.slice(1):'lessons');window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h!==tab&&tabs.some(t=>t[0]===h))go(h)});")

open(sys.argv[2], 'w', encoding='utf8').write(src)
print('ok', len(src))
