/* Croqueta Studio — import intelligent : PDF, Word, Excel, CSV, TXT, Markdown, JSON ou texte collé.
   Tout est lu dans le navigateur : le document n'est jamais envoyé au serveur (sauf demande explicite d'IA).
   Règle d'or : une réponse absente reste vide et signalée, elle n'est jamais inventée. */
const QI=(()=>{
 const MAXB=10*1024*1024;
 const CDN={xlsx:'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',mammoth:'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js',pdf:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',pdfw:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'};
 const loaded={};
 const load=src=>loaded[src]||(loaded[src]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete loaded[src];ko(new Error('Bibliothèque de lecture indisponible (connexion ?)'))};document.head.appendChild(s)}));
 const nrm=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const clean=t=>String(t??'').replace(/\s+/g,' ').trim();
 const uid=()=>Math.random().toString(16).slice(2,10);
 const splitAlt=t=>String(t??'').split(/\s*[|;\/]\s*|\s+ou\s+/i).map(clean).filter(Boolean).slice(0,10);
 const diffOf=t=>{const n=nrm(t);if(!n)return 0;if(/^1$|facile|easy|simple/.test(n))return 1;if(/^2$|moyen|intermediaire|medium|normal/.test(n))return 2;if(/^3$|difficile|dur|hard|expert/.test(n))return 3;return 0};

 /* ---------- lecture des fichiers ---------- */
 async function read(file){
  if(file.size>MAXB)throw new Error('Fichier trop lourd (10 Mo maximum).');
  const ext=(file.name.split('.').pop()||'').toLowerCase();
  if(['xlsx','xls','xlsm','ods'].includes(ext)){
   await load(CDN.xlsx);const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
   return {kind:'sheets',name:file.name,sheets:wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:'',raw:false})}))};
  }
  if(ext==='csv'||ext==='tsv'){const t=await file.text();return {kind:'sheets',name:file.name,sheets:[{name:file.name,rows:csv(t)}]}}
  if(ext==='docx'){await load(CDN.mammoth);const r=await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});return {kind:'text',name:file.name,text:r.value}}
  if(ext==='pdf'){
   await load(CDN.pdf);pdfjsLib.GlobalWorkerOptions.workerSrc=CDN.pdfw;
   const doc=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise,pages=[];
   for(let i=1;i<=Math.min(doc.numPages,300);i++){const p=await doc.getPage(i),c=await p.getTextContent();let last=null,line='',out=[];c.items.forEach(it=>{const y=Math.round(it.transform[5]);if(last!==null&&Math.abs(y-last)>3){out.push(line);line=''}line+=(line&&!line.endsWith(' ')?' ':'')+it.str;last=y});out.push(line);pages.push(out.join('\n'))}
   return {kind:'text',name:file.name,text:pages.map((p,i)=>`[[page ${i+1}]]\n${p}`).join('\n'),pages:pages.length};
  }
  if(['json','txt','md','markdown','text'].includes(ext)||file.type.startsWith('text/')){const t=await file.text();return ext==='json'?{kind:'json',name:file.name,text:t}:{kind:'text',name:file.name,text:t}}
  throw new Error('Format non pris en charge : '+ext.toUpperCase()+'. Formats acceptés : PDF, Word, Excel, CSV, TXT, Markdown, JSON.');
 }
 function csv(t){
  t=t.replace(/^﻿/,'');const first=t.split('\n')[0]||'',sep=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?';':first.includes('\t')?'\t':',';
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
   if(q){if(ch==='"'){if(t[i+1]==='"'){cell+='"';i++}else q=false}else cell+=ch}
   else if(ch==='"')q=true;else if(ch===sep){row.push(cell);cell=''}else if(ch==='\n'){row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell=''}else cell+=ch}
  if(cell||row.length){row.push(cell);rows.push(row)}
  return rows;
 }

 /* ---------- en-têtes de colonnes ---------- */
 const HEAD=[
  [/^(categorie|theme|category|rubrique)/,'cat'],[/^(question|enonce|intitule)/,'q'],[/^(reponses? alternatives?|alternatives?|variantes?|autres reponses|accepte)/,'alt'],
  [/^(bonne reponse|reponse|answer|solution)/,'a'],[/^(difficulte|niveau|difficulty)/,'diff'],[/^(valeur en points|valeur|value)/,'value'],[/^(points?|pts)$/,'pts'],
  [/^ordre/,'order'],[/^indice 1/,'c1'],[/^indice 2/,'c2'],[/^indice 3/,'c3'],[/^indice 4/,'c4'],[/^(indice facultatif|indice|hint|aide)/,'hint'],
  [/^(media|image|audio|lien)/,'media'],[/^(manche|round|epreuve)/,'round'],[/^(source|page)/,'src']
 ];
 const headKey=h=>{const n=nrm(h);for(const [re,k] of HEAD)if(re.test(n))return k;return null};
 const roundOf=t=>{const n=nrm(t);if(/9|neuf|points gagnants|manche 1/.test(n))return 'nine';if(/suite|manche 2/.test(n))return 'suite';if(/face|manche 3|indices/.test(n))return 'face';if(/jeopardy/.test(n))return 'jeo';return null};

 function fromRows(sheets,hint){
  const out={nine:[],suite:[],face:[],cats:[],game:hint||null,notes:[]};const jcats=new Map();
  sheets.forEach(sh=>{
   if(/notice|mode d.?emploi|instruction|lisez|readme|exemple de remplissage/i.test(nrm(sh.name)))return;
   const rows=sh.rows.filter(r=>r.some(c=>clean(c)));if(!rows.length)return;
   let hi=rows.findIndex(r=>r.filter(c=>headKey(c)).length>=2);
   if(hi<0){out.notes.push(`Onglet « ${sh.name} » : aucune ligne d'en-tête reconnue (Catégorie, Question, Réponse…), il a été ignoré.`);return}
   const keys=rows[hi].map(headKey);
   const sheetRound=roundOf(sh.name);
   const isJeo=keys.includes('value')&&!keys.includes('diff')||sheetRound==='jeo';
   rows.slice(hi+1).forEach((r,ri)=>{
    const o={};keys.forEach((k,i)=>{if(k&&clean(r[i]))o[k]=clean(r[i])});
    if(Object.keys(o).every(k=>k==='cat'||k==='round'))return; // ligne vide ou simple note
    const line=`${sh.name} · ligne ${hi+ri+2}`;
    const round=o.round?roundOf(o.round):sheetRound;
    if(isJeo||(hint==='jeopardy'&&!round)){
     out.game=out.game||'jeopardy';
     const cat=o.cat||'Catégorie';if(!jcats.has(cat))jcats.set(cat,{id:uid(),name:cat,items:[]});
     jcats.get(cat).items.push({id:uid(),value:parseInt(String(o.value||o.pts||'').replace(/\D/g,''))||0,q:o.q||'',a:o.a||'',alt:splitAlt(o.alt),hint:o.hint||'',media:o.media||'',src:o.src||'',_line:line});
     return;
    }
    out.game=out.game||'qpuc';
    if(round==='face'||o.c1){out.face.push({id:uid(),cat:o.cat||'',a:o.a||'',alt:splitAlt(o.alt),clues:[o.c1||'',o.c2||'',o.c3||'',o.c4||''],src:o.src||'',_line:line});return}
    if(round==='suite'||(o.order&&!o.diff)){out.suite.push({id:uid(),cat:o.cat||'Divers',q:o.q||'',a:o.a||'',alt:splitAlt(o.alt),order:parseInt(o.order)||out.suite.length+1,src:o.src||'',_line:line});return}
    const d=diffOf(o.diff)||({1:1,2:2,3:3}[parseInt(o.pts)])||2;
    out.nine.push({id:uid(),cat:o.cat||'',q:o.q||'',a:o.a||'',alt:splitAlt(o.alt),diff:d,pts:[1,2,3].includes(parseInt(o.pts))?parseInt(o.pts):d,src:o.src||'',_line:line});
   });
  });
  out.cats=[...jcats.values()];
  return out;
 }

 /* ---------- texte libre ---------- */
 function fromText(text,hint){
  const out={nine:[],suite:[],face:[],cats:[],game:hint||null,notes:[]};
  const lines=String(text).replace(/\r/g,'').split('\n');
  let cat='',round=null,page=null,cur=null;const jcats=new Map();let sawValue=false;
  const flush=()=>{
   if(!cur)return;const c=cur;cur=null;
   if(!c.q&&!c.a&&!c.clues.some(Boolean))return;
   if(c.clues.some(Boolean)||round==='face'){out.face.push({id:uid(),cat:c.cat,a:c.a,alt:c.alt,clues:[0,1,2,3].map(i=>c.clues[i]||''),src:c.src,_line:c.line});return}
   if(c.value!=null||(hint==='jeopardy')){sawValue=sawValue||c.value!=null;const k=c.cat||'Catégorie';if(!jcats.has(k))jcats.set(k,{id:uid(),name:k,items:[]});jcats.get(k).items.push({id:uid(),value:c.value||0,q:c.q,a:c.a,alt:c.alt,hint:c.hint,media:c.media,src:c.src,_line:c.line});return}
   if(round==='suite'){out.suite.push({id:uid(),cat:c.cat||'Divers',q:c.q,a:c.a,alt:c.alt,order:c.order||out.suite.length+1,src:c.src,_line:c.line});return}
   const d=c.diff||({1:1,2:2,3:3}[c.pts])||2;
   out.nine.push({id:uid(),cat:c.cat,q:c.q,a:c.a,alt:c.alt,diff:d,pts:[1,2,3].includes(c.pts)?c.pts:d,src:c.src,_line:c.line});
  };
  const start=(q,i)=>{flush();cur={cat,q:clean(q),a:'',alt:[],diff:0,pts:null,value:null,clues:[],hint:'',media:'',order:null,src:page?'p. '+page:'',line:'ligne '+(i+1)}};
  const field=(re,l)=>{const m=l.match(re);return m?clean(m[m.length-1]):null};
  lines.forEach((raw,i)=>{
   const l=raw.trim();if(!l)return;
   let m;
   if((m=l.match(/^\[\[page (\d+)\]\]$/))){page=+m[1];return}
   const n=nrm(l);
   if((m=l.match(/^(?:#{1,4}\s*)?(?:cat[ée]gorie|th[èe]me|rubrique)\s*(?:\d+)?\s*[:：\-–]\s*(.+)$/i))){flush();cat=clean(m[1]);return}
   if((m=l.match(/^(?:#{1,4}\s*)?manche\s*(?:\d+)?\s*[:：\-–]?\s*(.*)$/i))&&roundOf(l)){flush();round=roundOf(l);if(roundOf(l)==='jeo')round=null;return}
   if((m=l.match(/^#{1,4}\s+(.+)$/))){flush();const r=roundOf(m[1]);if(r&&r!=='jeo'&&/manche|points gagnants|suite|face/i.test(m[1]))round=r;else cat=clean(m[1]);return}
   if((m=l.match(/^(?:question|q)\s*(?:n?°?\s*\d+)?\s*[:：.)\-–]\s*(.+)$/i))){
    // « Question ? Réponse : X » sur une seule ligne
    const one=m[1].match(/^(.+?\?)\s*(?:r[ée]ponse|r[ée]p\.?|r)\s*[:：]\s*(.+)$/i);
    if(one){start(one[1],i);cur.a=clean(one[2])}else start(m[1],i);return}
   if((m=l.match(/^(?:r[ée]ponses?\s+(?:alternatives?|accept[ée]es?)|alternatives?|variantes?|accept[ée]e?s?)\s*[:：]\s*(.+)$/i))){if(cur)cur.alt=splitAlt(m[1]);return}
   if((m=l.match(/^(?:bonne\s+r[ée]ponse|r[ée]ponse|r[ée]p\.?|r|solution|answer)\s*[:：]\s*(.*)$/i))){if(!cur)start('',i);cur.a=clean(m[1]);return}
   if((m=l.match(/^(?:difficult[ée]|niveau)\s*[:：]\s*(.+)$/i))){if(cur)cur.diff=diffOf(m[1]);return}
   if((m=l.match(/^(?:valeur(?: en points)?|value)\s*[:：]\s*(\d+)/i))){if(cur)cur.value=+m[1];return}
   if((m=l.match(/^points?\s*[:：]\s*(\d+)/i))){if(cur){const v=+m[1];if(v>=50)cur.value=v;else cur.pts=v}return}
   if((m=l.match(/^ordre\s*[:：]\s*(\d+)/i))){if(cur)cur.order=+m[1];return}
   if((m=l.match(/^indice\s*([1-4])(?:\s*[—–\-]\s*\d+\s*points?)?\s*[:：]\s*(.+)$/i))){if(!cur){start('',i)}cur.clues[+m[1]-1]=clean(m[2]);return}
   if((m=l.match(/^(?:indice|aide|hint)\s*[:：]\s*(.+)$/i))){if(cur)cur.hint=clean(m[1]);return}
   if((m=l.match(/^(?:m[ée]dia|image|audio|lien)\s*[:：]\s*(https?:\/\/\S+)/i))){if(cur)cur.media=m[1];return}
   if((m=l.match(/^(?:source|page)\s*[:：]\s*(.+)$/i))){if(cur)cur.src=clean(m[1]);return}
   // listes numérotées : « 1. Question ? » ou « 1) Question ? — Réponse »
   if((m=l.match(/^(?:\d{1,3}\s*[.)]|[-*•])\s+(.+)$/))){
    const t=m[1],sep=t.match(/^(.+?\?)\s*(?:[—–\-:→=>]+|\(|réponse\s*:)\s*(.+?)\)?$/i);
    if(sep){start(sep[1],i);cur.a=clean(sep[2])}else if(/\?\s*$/.test(t)){start(t,i)}else if(cur&&!cur.a&&cur.q){cur.a=clean(t)}
    return}
   if(/\?\s*$/.test(l)&&l.length>8){start(l,i);return}
   // « Question ? — Réponse » sans numéro
   if((m=l.match(/^(.{8,}?\?)\s*[—–→]\s*(.+)$/))){start(m[1],i);cur.a=clean(m[2]);return}
   if(cur&&!cur.a&&cur.q&&l.length<=80){cur.a=clean(l);return}
  });
  flush();
  out.cats=[...jcats.values()];
  if(!out.game)out.game=out.cats.length?'jeopardy':'qpuc';
  if(out.game==='qpuc'&&out.cats.length){out.cats.forEach(c=>c.items.forEach(it=>out.nine.push({id:uid(),cat:c.name,q:it.q,a:it.a,alt:it.alt,diff:2,pts:2,src:it.src,_line:it._line})));out.cats=[]}
  if(out.game==='jeopardy'&&(out.nine.length||out.suite.length)){[...out.nine,...out.suite].forEach(q=>{const k=q.cat||'Catégorie';let c=out.cats.find(x=>x.name===k);if(!c){c={id:uid(),name:k,items:[]};out.cats.push(c)}c.items.push({id:uid(),value:0,q:q.q,a:q.a,alt:q.alt,hint:'',media:'',src:q.src,_line:q._line})});out.nine=[];out.suite=[]}
  return out;
 }

 /* ---------- JSON ---------- */
 function fromJSON(text,hint){
  let j;try{j=JSON.parse(text)}catch(e){throw new Error('JSON illisible : '+e.message)}
  const out={nine:[],suite:[],face:[],cats:[],game:hint||null,notes:[]};
  if(j&&(j.nine||j.suite||j.face)){out.game='qpuc';['nine','suite','face'].forEach(k=>{out[k]=(j[k]||[]).map(x=>({...x,id:uid(),alt:Array.isArray(x.alt)?x.alt:splitAlt(x.alt)}))})}
  else if(j&&j.cats){out.game='jeopardy';out.cats=j.cats.map(c=>({id:uid(),name:c.name||c.title||'Catégorie',items:(c.items||c.questions||[]).map(it=>({id:uid(),value:+it.value||0,q:it.q||it.question||'',a:it.a||it.answer||'',alt:Array.isArray(it.alt)?it.alt:splitAlt(it.alt),hint:it.hint||'',media:it.media||'',src:it.src||''}))}));if(j.jset)out.jset=j.jset;if(j.final)out.jset={...(out.jset||{}),final:j.final}}
  else if(Array.isArray(j)||Array.isArray(j&&j.questions)){const arr=Array.isArray(j)?j:j.questions;out.game=out.game||'qpuc';arr.forEach(x=>{const q=x.q||x.question||'',a=x.a||x.answer||x.reponse||'';out.nine.push({id:uid(),cat:x.cat||x.category||x.categorie||'',q,a,alt:splitAlt(x.alt||x.alternatives||''),diff:diffOf(x.diff||x.difficulty||x.difficulte)||2,pts:2,src:x.src||''})});if(out.game==='jeopardy')return fromText(arr.map(x=>`Catégorie : ${x.cat||x.category||''}\nQuestion : ${x.q||x.question||''}\nRéponse : ${x.a||x.answer||''}\nValeur : ${x.value||100}`).join('\n'),'jeopardy')}
  else throw new Error('Structure JSON non reconnue. Utilise le modèle JSON téléchargeable.');
  if(j.title)out.title=String(j.title).slice(0,80);if(j.desc)out.desc=String(j.desc).slice(0,400);
  return out;
 }

 /* ---------- analyse et vérification ---------- */
 function parse(input,hint){
  const r=input.kind==='sheets'?fromRows(input.sheets,hint):input.kind==='json'?fromJSON(input.text,hint):fromText(input.text,hint);
  if(input.name&&!r.title)r.title=input.name.replace(/\.[a-z0-9]+$/i,'').replace(/[-_]+/g,' ').slice(0,80);
  // Jeopardy : valeurs manquantes = 100, 200, 300… dans l'ordre de la catégorie
  r.cats.forEach(c=>c.items.forEach((it,i)=>{if(!it.value)it.value=(i+1)*100}));
  r.issues=review(r);
  return r;
 }
 function review(r){
  const issues=[];const seen=new Map();
  const chk=(list,kind,label)=>list.forEach((q,i)=>{
   const where=q._line||`${label} n°${i+1}`;
   if(kind!=='face'&&!q.q)issues.push({kind,id:q.id,type:'missing-q',msg:`${where} : question manquante`});
   if(!q.a)issues.push({kind,id:q.id,type:'missing-a',msg:`${where} : réponse manquante${q.q?' pour « '+q.q.slice(0,60)+' »':''}`});
   if(kind==='face'&&(q.clues||[]).some(c=>!c))issues.push({kind,id:q.id,type:'missing-clue',msg:`${where} : il faut 4 indices (${(q.clues||[]).filter(Boolean).length}/4)`});
   const key=nrm(q.q||(q.clues||[]).join(' '));
   if(key){if(seen.has(key))issues.push({kind,id:q.id,type:'dup',msg:`${where} : doublon de ${seen.get(key)}`});else seen.set(key,where)}
  });
  chk(r.nine,'nine','Question 9 points');chk(r.suite,'suite','Question 4 à la suite');chk(r.face,'face','Face-à-face');
  r.cats.forEach(c=>chk(c.items,'jeo','Question « '+c.name+' »'));
  r.cats.forEach(c=>{if(c.items.length>12)issues.push({kind:'jeo',type:'format',msg:`Catégorie « ${c.name} » : ${c.items.length} questions, seules les 12 premières seront gardées`})});
  (r.notes||[]).forEach(n=>issues.push({kind:'note',type:'format',msg:n}));
  return issues;
 }
 function dedupe(r){const seen=new Set();const f=l=>l.filter(q=>{const k=nrm(q.q||(q.clues||[]).join(' '));if(!k)return true;if(seen.has(k))return false;seen.add(k);return true});r.nine=f(r.nine);r.suite=f(r.suite);r.face=f(r.face);r.cats.forEach(c=>c.items=f(c.items));r.issues=review(r);return r}
 // conversion en création Studio (les champs internes _line sont retirés)
 function toCreation(r,extra={}){
  const strip=l=>l.map(({_line,...x})=>x);
  if(r.game==='jeopardy'){const rows=Math.max(5,...r.cats.map(c=>c.items.length));const vals=Array.from({length:Math.min(12,rows)},(_,i)=>{const v=r.cats.map(c=>c.items[i]&&c.items[i].value).find(Boolean);return v||(i+1)*100});
   return {game:'jeopardy',title:r.title||'Jeopardy importé',desc:r.desc||'',cats:r.cats.map(c=>({id:c.id,name:c.name,items:strip(c.items).slice(0,12)})),jset:{values:vals,dd:1,time:0,final:r.jset&&r.jset.final||null},...extra}}
  return {game:'qpuc',title:r.title||'Partie importée',desc:r.desc||'',nine:strip(r.nine),suite:strip(r.suite),face:strip(r.face),...extra};
 }
 return {read,parse,review,dedupe,toCreation,fromText,fromRows,fromJSON,csv,nrm};
})();
if(typeof module!=='undefined')module.exports=QI;
