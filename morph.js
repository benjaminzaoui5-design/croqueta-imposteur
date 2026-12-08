/* Mise à jour ciblée de l'interface (« morphing »).
   Les jeux décrivent leur écran en HTML ; au lieu de tout détruire et reconstruire à chaque nouvelle
   information du serveur, on compare avec l'écran affiché et on ne modifie que ce qui a changé.
   Résultat : les champs gardent leur texte, leur curseur et le focus, les boutons ne disparaissent pas
   sous le doigt, les animations ne repartent pas de zéro, les défilements internes sont conservés. */
const MORPH=(()=>{
 const KEYS=['id','data-key','data-id','data-k','data-sc','data-v','data-a','data-c','data-pid','data-team','data-open'];
 const keyOf=n=>{if(n.nodeType!==1)return null;for(const a of KEYS){const v=n.getAttribute(a);if(v!=null)return a+'='+v}return null};
 const same=(a,b)=>a.nodeType===b.nodeType&&(a.nodeType!==1||(a.nodeName===b.nodeName&&keyOf(a)===keyOf(b)));
 const selVal=s=>{const o=[...s.querySelectorAll('option')].find(x=>x.hasAttribute('selected'));return o?o.getAttribute('value')??o.textContent:null};
 function attrs(o,n){
  const keepSize=o.nodeName==='CANVAS';
  for(const a of [...o.attributes])if(!n.hasAttribute(a.name)&&!(keepSize&&(a.name==='width'||a.name==='height')))o.removeAttribute(a.name);
  for(const a of n.attributes)if(o.getAttribute(a.name)!==a.value)o.setAttribute(a.name,a.value);
 }
 function el(o,n){
  if(o.nodeType!==1){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;return}
  if(o.isEqualNode(n))return; // sous-arbre identique : rien à faire (comparaison native, très rapide)
  if(o.hasAttribute('data-morph-skip')&&n.hasAttribute('data-morph-skip'))return;
  const tag=o.nodeName;
  const ov=tag==='INPUT'?o.getAttribute('value'):null,oc=tag==='INPUT'?o.hasAttribute('checked'):null;
  const ot=tag==='TEXTAREA'?o.textContent:null,os=tag==='SELECT'?selVal(o):null;
  attrs(o,n);
  if(tag==='INPUT'){
   // la valeur tapée par le joueur n'est remplacée que si le jeu demande explicitement une autre valeur
   const nv=n.getAttribute('value');if(nv!==ov&&o.value!==(nv??''))o.value=nv??'';
   const nc=n.hasAttribute('checked');if(nc!==oc)o.checked=nc;
   return;
  }
  if(tag==='TEXTAREA'){const nt=n.textContent;if(nt!==ot){o.textContent=nt;if(o.value!==nt)o.value=nt}return}
  kids(o,n);
  if(tag==='SELECT'){const ns=selVal(n);if(ns!==os&&ns!=null)o.value=ns}
 }
 function kids(o,n){
  const keyed=new Map(),ok=new Map();
  for(let c=o.firstChild;c;c=c.nextSibling){const k=keyOf(c);ok.set(c,k);if(k!=null&&!keyed.has(k))keyed.set(k,c)}
  let cur=o.firstChild;
  for(const nc of [...n.childNodes]){
   const k=keyOf(nc);let m=null;
   if(k!=null){const c=keyed.get(k);if(c&&c.parentNode===o&&c.nodeName===nc.nodeName){m=c;keyed.delete(k)}}
   else if(cur&&ok.get(cur)==null&&cur.nodeType===nc.nodeType&&(cur.nodeType!==1||cur.nodeName===nc.nodeName))m=cur;
   if(m){if(m===cur)cur=cur.nextSibling;else o.insertBefore(m,cur);el(m,nc)}
   else o.insertBefore(nc,cur);
  }
  while(cur){const nx=cur.nextSibling;o.removeChild(cur);cur=nx}
 }
 const tpl=document.createElement('template');
 const D=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 let stats={calls:0,ms:0};
 function patch(root,html){
  const t0=performance.now();
  tpl.innerHTML=html;
  const frag=tpl.content;
  if(!root.firstChild){root.appendChild(frag)}else kids(root,frag);
  tpl.innerHTML='';
  stats.calls++;stats.ms+=performance.now()-t0;
 }
 /* branche le morphing sur un conteneur : « el.innerHTML = … » met désormais à jour au lieu de reconstruire */
 function attach(root){
  if(!root||root.__morph)return;root.__morph=true;
  Object.defineProperty(root,'innerHTML',{configurable:true,get(){return D.get.call(this)},set(v){patch(this,String(v))}});
 }
 return {attach,patch,stats:()=>stats,raw:(root,html)=>D.set.call(root,html)};
})();
