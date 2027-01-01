// Bahasa Melayu edition. The page is written in English; this swaps every visible string for its Malay version from lang-ms.js
// (built from source/lang) as it appears, including text the other scripts add later and the 3D studio. ?lang=ms or ?lang=en picks a language.
;(()=>{
 const D=window.k71Malay,SKIP=/^(SCRIPT|STYLE|TEXTAREA|TEMPLATE|NOSCRIPT)$/,ATTR=['aria-label','alt','title','placeholder','aria-valuetext'],KEY='k71-lang'
 let lang='en';try{lang=localStorage.getItem(KEY)==='ms'?'ms':'en'}catch{}
 const ask=new URLSearchParams(location.search).get('lang');if(ask)lang=/^(ms|bm)$/i.test(ask)?'ms':'en'
 const lower=m=>new Map([...m].map(([k,v])=>[k.toLowerCase(),v])),site=new Map(Object.entries(D.site)),studio=new Map(Object.entries(D.studio)),anySite=lower(site),anyStudio=lower(studio)
 const word=(s,st)=>st?studio.get(s)??site.get(s):site.get(s)??studio.get(s)
 const metre=s=>s.replace(/ metres?/,' meter'),turn=s=>s.replace('Turn','Selekoh')
 // sentences with numbers or names in them
 const RULES=[
  [/^(\d+) rounds, 8 laps each$/,m=>m[1]+' round, 8 lap setiap race'],
  [/^(Basic|Intermediate|Advanced) report$/,m=>'Report '+m[1]],
  [/^(RM\d+) per report$/,m=>m[1]+' setiap report'],
  [/^(One racer|Group of five), (Basic|Intermediate|Advanced) level$/,(m,t)=>t(m[1])+', tahap '+m[2]],
  [/^(Lap \d+|RM\d+|GX\d+|[\d.,×\/ ]+(mm|cm³|Nm|kW \/ [\d.]+ hp))$/,m=>m[0]],
  [/^Demo Driver ([A-E])$/,m=>'Pemandu Demo '+m[1]],
  [/^([A-Z][a-z ]+) \+ ([A-Z][a-z ]+)$/,(m,t)=>t(m[1])+' + '+t(m[2])],
  [/^Turn (\d+)$/,m=>'Selekoh '+m[1]],
  [/^(\d+) m · Turn (\d+)$/,m=>m[1]+' m · Selekoh '+m[2]],
  [/^(\d+) metres, (.+)$/,m=>m[1]+' meter, '+m[2]],
  [/^About ([\d.,]+ m)$/,m=>'Kira-kira '+m[1]],
  [/^(\d+) items? in your enquiry$/,m=>m[1]+' barang dalam pertanyaan anda'],
  [/^Compare lap (\d+) with the fastest lap$/,m=>`Banding lap ${m[1]} dengan lap terpantas`],
  [/^(\S+ s) against the fastest lap$/,m=>m[1]+' berbanding lap terpantas'],
  [/^Map of (.+): (\d+) corners, about (\d+) metres, driven clockwise$/,m=>`Peta ${m[1]}: ${m[2]} selekoh, kira-kira ${m[3]} meter, dipandu ikut arah jam`],
  [/^Into (Turn \d+) the kart coasts for about (\d+ metres?) before the brake\. On the fastest lap it is (\d+ metres?)\.$/,m=>`Menghala ke ${turn(m[1])}, kart meluncur kira-kira ${metre(m[2])} sebelum brek. Pada lap terpantas, jaraknya ${metre(m[3])}.`],
  [/^Little coasting into (Turn \d+)\. The braking zone is (\d+ metres?) long, against (the same|\d+) on the fastest lap\.$/,m=>`Hampir tiada luncuran ke ${turn(m[1])}. Zon brek sepanjang ${metre(m[2])}, ${m[3]==='the same'?'sama seperti':`berbanding ${m[3]} pada`} lap terpantas.`],
  [/^The cornering load jumps (\d+) times? through (Turn \d+)\. .+$/,m=>`Beban selekoh melonjak ${m[1]} kali di ${turn(m[2])}. Biasanya itu bermakna tangan membuat pembetulan di tengah selekoh.`],
  [/^The cornering load through (Turn \d+) is smooth, with no clear corrections\.$/,m=>`Beban selekoh di ${turn(m[1])} lancar, tanpa pembetulan yang jelas.`],
  [/^After the slowest point of (Turn \d+), the kart travels about (\d+ metres?) before it speeds up\. On the fastest lap it is (\d+ metres?)\.$/,m=>`Selepas titik paling perlahan di ${turn(m[1])}, kart bergerak kira-kira ${metre(m[2])} sebelum memecut. Pada lap terpantas, jaraknya ${metre(m[3])}.`],
  [/^The kart starts to speed up soon after the slowest point of (Turn \d+)\.$/,m=>`Kart mula memecut sejurus selepas titik paling perlahan di ${turn(m[1])}.`],
  [/^Peak cornering load is (\d+)% lower in laps 7 and 8 than in laps 4 to 6, and lap 8 is ([\d.]+) s off the fastest\. The driver may be tiring\.$/,m=>`Beban selekoh puncak ${m[1]}% lebih rendah pada lap 7 dan 8 berbanding lap 4 hingga 6, dan lap 8 ketinggalan ${m[2]} s daripada yang terpantas. Pemandu mungkin mula letih.`],
  [/^Stay on the throttle (one kart length|about (\d+) kart lengths) longer into (Turn \d+)\.$/,m=>`Kekal menekan minyak ${m[2]?`kira-kira ${m[2]} panjang kart`:'satu panjang kart'} lebih lama ke ${turn(m[3])}.`],
  [/^Look at the exit kerb of (Turn \d+) before you turn\.$/,m=>`Pandang bebendul keluar ${turn(m[1])} sebelum anda memusing.`],
  [/^When you see the exit kerb of (Turn \d+), start to squeeze the throttle\.$/,m=>`Bila nampak bebendul keluar ${turn(m[1])}, mula tekan minyak perlahan-lahan.`],
  [/^Let the kart roll to the inside kerb of (Turn \d+)\.$/,m=>`Biar kart bergolek ke bebendul dalam ${turn(m[1])}.`],
  [/^Afterwards, check one number: your time through (Turn \d+)\. This lap lost ([\d.-]+) s there\.$/,m=>`Selepas itu, semak satu angka: masa anda melalui ${turn(m[1])}. Lap ini hilang ${m[2]} s di situ.`],
  [/^Suggested starting point: (.+)$/,m=>'Cadangan titik mula: '+m[1]],
  [/^Demo entry created for ([^]*) — (.+) \((.+)\)\. This is an on-screen simulation only; no entry has been submitted\.$/,(m,t)=>`Penyertaan demo dibuat untuk ${m[1]} — ${t(m[2])} (${t(m[3])}). Ini simulasi pada skrin sahaja; tiada penyertaan dihantar.`],
  [/^Zoom in: (.+)$/,(m,t)=>'Zum masuk: '+t(m[1])],
  [/^(Base|Accent|Visor): (\w+)$/,(m,t)=>t(m[1])+': '+t(m[2])],
  [/^(.+) · Cost enquiry$/,(m,t)=>t(m[1])+' · Pertanyaan kos'],
  [/^(\d\d:\d\d) (.+)$/,(m,t)=>m[1]+' '+t(m[2])],
  [/^(Premium Edition 2027 team shirt): (.*) \(campaign price total (RM\d+), to be confirmed\)$/,m=>`Baju pasukan Premium Edition 2027: ${sizes(m[2])} (jumlah harga kempen ${m[3]}, akan disahkan)`],
  // 3D studio
  [/^(Left|Right) (\d+%)$/,m=>(m[1]==='Left'?'Kiri ':'Kanan ')+m[2]],
  [/^Inspect (.+) in 3D$/,(m,t)=>`Periksa ${t(m[1]).toLowerCase()} dalam 3D`],
  [/^Watch onboard · (.+)$/,m=>'Tonton dari atas kart · '+m[1]],
  [/^(\d+) \/ (\d+) correct$/,m=>`${m[1]} / ${m[2]} betul`],
  [/^Question (\d+) of (\d+) · Score (\d+)$/,m=>`Soalan ${m[1]} daripada ${m[2]} · Markah ${m[3]}`],
  [/^([A-C]) · (.+)$/,(m,t)=>m[1]+' · '+t(m[2])],
  [/^(\d\d) (.+)$/,(m,t)=>m[1]+'  '+t(m[2])],
  [/^(.+) lesson$/,(m,t)=>'Pelajaran '+t(m[1])],
  [/^(Standard|Adjustable|Guarded) · Technical notes$/,(m,t)=>t(m[1])+' · Nota teknikal'],
  [/^Honda (GX\d+) data$/,m=>'Data Honda '+m[1]],
  [/^(Gear|Standard|Adjustable|Guarded) \/ (\d+) of (\d+)$/,(m,t)=>`${m[1]==='Gear'?'Kelengkapan':t(m[1])} / ${m[2]} daripada ${m[3]}`]]
 const sizes=s=>s.replace('Adult','Dewasa').replace('Kids','Kanak-kanak')
 const EDGE=/^([\s←↑↓→↗↘↶✓▶×\uFE0E\uFE0F]*)([^]*?)([\s←↑↓→↗↘✓▶×\uFE0E\uFE0F]*)$/,memo=[new Map(),new Map()]
 function find(s,st){const w=word(s,st);if(w!==undefined)return w
  for(const [r,f] of RULES){const m=r.exec(s);if(m)return f(m,x=>find(x,st)??x)}
  const l=s.toLowerCase();return st?anyStudio.get(l)??anySite.get(l):anySite.get(l)??anyStudio.get(l)}
 function ms(raw,st){if(!/[A-Za-z]{2}/.test(raw))return raw
  const m=memo[+st];if(m.has(raw))return m.get(raw);const lead=/^\s*/.exec(raw)[0],tail=/\s*$/.exec(raw)[0],full=raw.replace(/\s+/g,' ').trim();let out=find(full,st)
  if(out!==undefined)out=lead+out+tail;else{const e=EDGE.exec(raw),w=find(e[2].replace(/\s+/g,' '),st);out=w===undefined?raw:e[1]+w+e[3];if(w===undefined)(window.k71Missing||(window.k71Missing=new Set)).add(full)}
  if(m.size>3000)m.clear();m.set(raw,out);return out}
 // every changed string remembers its English source, so switching back is exact
 const text=new WeakMap(),attrs=new WeakMap(),roots=[]
 function doText(n,st){const p=n.parentNode;if(!p||SKIP.test(p.nodeName))return;let r=text.get(n);if(!r||n.data!==r.out)r={src:n.data,out:n.data};const to=lang==='ms'?ms(r.src,st):r.src
  if(p.nodeName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',r.src.trim());r.out=to;text.set(n,r);if(n.data!==to)n.data=to}
 function doAttr(e,a,st){const v=e.getAttribute(a);if(!v)return;let all=attrs.get(e);if(!all)attrs.set(e,all={});let r=all[a];if(!r||v!==r.out)r={src:v,out:v};const to=lang==='ms'?ms(r.src,st):r.src;r.out=to;all[a]=r;if(v!==to)e.setAttribute(a,to)}
 function walk(n,st){if(n.nodeType===3)return doText(n,st);if(n.nodeType!==1&&n.nodeType!==9&&n.nodeType!==11)return;if(n.nodeType===1){if(SKIP.test(n.nodeName)&&n.nodeName!=='TEXTAREA')return;for(const a of ATTR)if(n.hasAttribute(a))doAttr(n,a,st);if(n.nodeName==='TEXTAREA')return}for(let c=n.firstChild;c;c=c.nextSibling)walk(c,st)}
 function watch(root,st){roots.push([root,st]);new MutationObserver(list=>{if(lang!=='ms')return;for(const m of list){if(m.type==='childList')m.addedNodes.forEach(n=>walk(n,st));else if(m.type==='characterData')doText(m.target,st);else doAttr(m.target,m.attributeName,st)}}).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});if(lang==='ms')walk(root,st)}
 const shadow=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){const r=shadow.call(this,o);if(!this.hasAttribute('data-own-lang'))watch(r,true);return r}
 function mark(){document.documentElement.lang=lang;for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang))}
 function set(to,save=true){to=to==='ms'?'ms':'en';if(save)try{localStorage.setItem(KEY,to)}catch{}
  if(to!==lang){lang=to;for(const [r,st] of roots)walk(r,st);if(save){const u=new URL(location.href);if(u.searchParams.has('lang')){u.searchParams.delete('lang');try{history.replaceState(history.state,'',u)}catch{}}}}
  mark();dispatchEvent(new CustomEvent('k71lang',{detail:lang}));window.k71Fit?.();dispatchEvent(new Event('resize'))}
 window.k71T=s=>lang==='ms'?ms(s,false):s;window.k71Lang={get now(){return lang},set}
 document.documentElement.lang=lang;watch(document.documentElement,false)
 document.addEventListener('click',e=>{const b=e.target.closest?.('[data-lang]');if(b)set(b.dataset.lang)})
 document.addEventListener('DOMContentLoaded',mark)
})()
