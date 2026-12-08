/* Croqueta Studio — éditeur de parties pour Question pour une Croquette et Jeopardy */
const SD={list:null,lib:null,libQ:'',libGame:'',libSort:'rating',filter:'all',status:null,ai:null,cur:null,saveT:0,saving:false,savedAt:0,tab:'nine',page:60,search:'',onlyBad:false,imp:null,hint:'auto',busy:false,aiDoc:null,synced:false};
const sapi=(p,b={})=>fetch('/api/studio/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({t:token,name:myName(),...b})}).then(async r=>{const j=await r.json().catch(()=>({error:'Erreur réseau'}));if(!r.ok)throw new Error(j.error||'Erreur');return j});
const SLOCAL='croq-studio',SHIST='croq-studio-hist';
const sLocal=()=>jget(SLOCAL,{}),sLocalSet=c=>{const m=sLocal();m[c.id]={...c,mineLocal:true};const ids=Object.keys(m);if(ids.length>80)delete m[ids[0]];jset(SLOCAL,m)},sLocalDel=id=>{const m=sLocal();delete m[id];jset(SLOCAL,m)};
const sHist=(c)=>{const h=jget(SHIST,[]).filter(x=>x.id!==c.id);h.unshift({id:c.id,title:c.title,game:c.game,at:Date.now()});jset(SHIST,h.slice(0,30))};
const GNAME={qpuc:'Question pour une Croquette',jeopardy:'Jeopardy'};
const VIS={private:['lock','Privée','Toi seul peux la voir et la jouer.'],unlisted:['link','Non répertoriée','Accessible à toute personne qui a le lien.'],public:['globe','Publique','Visible dans la bibliothèque de la communauté.']};
const SART=['qpuc','jeopardy','quiz','blindtest','imposteur','langue','foodle','rapdle','studio'];
const SCOL=['#f2c14e','#4c8dff','#ff5a6e','#2fbf71','#b07cff','#ff9f43','#2ec4d6','#e8e8e8'];
const uidS=()=>Math.random().toString(16).slice(2,10);
const plural=(n,w)=>n+' '+w+(n>1?'s':'');

/* ---------- jouer une création ou une partie prête ---------- */

function playWith(game,settings,start=false){withName(n=>{autoSet={settings,start};join({ev:'create',game,name:n,isPublic:false})})}
function playPack(c){sHist(c);playWith(c.game,c.game==='qpuc'?{pack:c.id}:{board:'pack:'+c.id})}

/* ---------- squelette commun ---------- */
function sShell(inner,crumb){
 setTheme('studio');
 page.innerHTML=`<div class="view-in sd">${crumb?`<button class="back" id="sdback">${ic('left','sm')} ${esc(crumb)}</button>`:''}${inner}</div>`;
 if($('sdback'))$('sdback').onclick=()=>history.length>1&&location.hash.startsWith('#/studio')?go('studio'):go('studio');
}
function studioView(id){
 id=id||'';
 if(id.startsWith('edit/'))return sEditor(id.slice(5));
 if(id.startsWith('new/'))return sNew(id.slice(4));
 if(id==='import')return sImport();
 if(id==='ai')return sAI();
 if(id==='presets')return sPresets();
 if(id.startsWith('c/'))return sShared(id.slice(2));
 sHome();
}
const artThumb=(c,cls='')=>`<span class="sd-art ${cls}" style="--sc:${c.color||'#f2c14e'}">${(ART[c.art]||ART[c.game]||ART.studio)()}</span>`;
const stars=(v,n)=>v==null?'<span class="tiny">Pas encore noté</span>':`<span class="stars" aria-label="${v} sur 5">${[1,2,3,4,5].map(i=>`<i class="${i<=Math.round(v)?'on':''}">${ic('star','sm')}</i>`).join('')}<b>${String(v).replace('.',',')}</b><small>(${n})</small></span>`;

/* ---------- accueil du Studio ---------- */
function sLoad(){
 return sapi('mine').then(j=>{SD.list=j.list;SD.status=j.status;SD.ai=j.ai;
  // copies locales que le serveur a perdues (redémarrage sans sauvegarde permanente) : on les renvoie
  if(!SD.synced){SD.synced=true;const have=new Set(j.list.map(x=>x.id)),lost=Object.values(sLocal()).filter(x=>x.mineLocal&&!have.has(x.id));
   if(lost.length)return sapi('sync',{items:lost}).then(r=>{if(r.restored.length){toast(plural(r.restored.length,'création')+' restaurée'+(r.restored.length>1?'s':'')+' depuis cet appareil','good');return sLoad()}})}
 }).catch(e=>{SD.list=SD.list||[];toast(e.message,'bad')});
}
function sLoadLib(){return sapi('lib',{q:SD.libQ,game:SD.libGame,sort:SD.libSort}).then(j=>{SD.lib=j.list}).catch(()=>{SD.lib=[]})}
function sHome(){
 const st=SD.status,warn=st&&st.persist!=='ok';
 const F=[['all','Toutes'],['draft','Brouillons'],['import','Importées'],['ai','Créées par IA'],['fav','Favoris'],['shared','Partagées'],['hist','Historique']];
 const L=SD.list||[];
 const fl=L.filter(c=>SD.filter==='all'?c.mine:SD.filter==='draft'?c.mine&&(c.problems>0||!c.count):SD.filter==='import'?c.mine&&c.source==='import':SD.filter==='ai'?c.mine&&c.source==='ai':SD.filter==='fav'?c.fav:SD.filter==='shared'?c.mine&&c.visibility!=='private':false);
 const hist=jget(SHIST,[]);
 const card=c=>`<article class="sd-card">${artThumb(c)}<div class="sd-cb"><div class="sd-ct"><span class="badge">${esc(GNAME[c.game])}</span>${c.visibility!=='private'?`<span class="badge">${ic(VIS[c.visibility][0],'sm')} ${VIS[c.visibility][1]}</span>`:''}${c.source==='ai'?`<span class="badge">${ic('sparkles','sm')} IA</span>`:c.source==='import'?`<span class="badge">${ic('upload','sm')} Import</span>`:''}</div>
  <h3>${esc(c.title)}</h3><p class="tiny">${plural(c.count,'question')}${c.problems?` · <b class="sd-bad">${plural(c.problems,'à compléter')}</b>`:''}${!c.mine&&c.author?' · par '+esc(c.author):''}</p>
  <div class="sd-ca"><button class="btn sm primary" data-play="${esc(c.id)}" ${c.count?'':'disabled'}>${ic('play','sm')} Jouer</button>${c.mine?`<button class="btn sm" data-edit="${esc(c.id)}">${ic('edit','sm')} Modifier</button>`:''}<button class="btn sm ghost icon" data-dup="${esc(c.id)}" aria-label="Dupliquer">${ic('layers','sm')}</button>${c.mine?`<button class="btn sm ghost icon" data-del="${esc(c.id)}" aria-label="Supprimer">${ic('x','sm')}</button>`:`<button class="btn sm ghost icon" data-fav="${esc(c.id)}" data-on="0" aria-label="Retirer des favoris">${ic('heart','sm')}</button>`}</div></div></article>`;
 const libCard=c=>`<article class="sd-card">${artThumb(c)}<div class="sd-cb"><div class="sd-ct"><span class="badge">${esc(GNAME[c.game])}</span><span class="badge">${ic('play','sm')} ${c.plays}</span></div><h3>${esc(c.title)}</h3><p class="tiny">${c.author?'par '+esc(c.author)+' · ':''}${plural(c.count,'question')}</p>${stars(c.rating,c.votes)}
  <div class="sd-ca"><button class="btn sm primary" data-play="${esc(c.id)}">${ic('play','sm')} Jouer</button><button class="btn sm" data-dup="${esc(c.id)}">${ic('layers','sm')} Dupliquer</button><button class="btn sm ghost icon ${c.fav?'on':''}" data-fav="${esc(c.id)}" data-on="${c.fav?0:1}" aria-label="${c.fav?'Retirer des favoris':'Ajouter aux favoris'}">${ic('heart','sm')}</button>${c.mine?'':`<span class="rate" role="group" aria-label="Noter">${[1,2,3,4,5].map(i=>`<button data-rate="${esc(c.id)}" data-s="${i}" class="${i<=c.myVote?'on':''}" aria-label="${i} étoile${i>1?'s':''}">${ic('star','sm')}</button>`).join('')}</span><button class="btn sm ghost icon" data-rep="${esc(c.id)}" aria-label="Signaler">${ic('flag','sm')}</button>`}</div></div></article>`;
 sShell(`<section class="sd-hero"><div><span class="badge g">${ic('wand','sm')} Croqueta Studio</span><h1>Crée tes propres parties</h1><p class="lead">Question pour une Croquette et Jeopardy : écris tes questions, importe un fichier ou laisse l’IA préparer une base. Tu gardes la main sur tout avant de jouer.</p></div></section>
 ${warn?`<div class="sd-warn">${ic('alert','sm')}<span>La sauvegarde permanente du serveur n’est pas encore activée. Tes créations sont aussi gardées <b>sur cet appareil</b> et renvoyées automatiquement au serveur s’il redémarre. Pense à exporter tes grosses créations en JSON.</span></div>`:''}
 <section class="sd-panel">
  <div class="sd-tiles">
   <button class="sd-tile" data-go="presets" style="--tc:#4c8dff"><span>${ic('grid','lg')}</span><b>Parties prédéfinies</b><small>24 thèmes, plateaux prêts à jouer</small></button>
   <button class="sd-tile" data-new style="--tc:#f2c14e"><span>${ic('edit','lg')}</span><b>Créer ma partie</b><small>Éditeur visuel, sauvegarde auto</small></button>
   <button class="sd-tile" data-go="import" style="--tc:#2fbf71"><span>${ic('upload','lg')}</span><b>Importer un fichier</b><small>PDF, Word, Excel, CSV, texte…</small></button>
   <button class="sd-tile" data-go="ai" style="--tc:#b07cff"><span>${ic('sparkles','lg')}</span><b>Générer avec l’IA</b><small>Une demande en français suffit</small></button>
  </div>
  <div class="sd-tpl"><h3>${ic('download','sm')} Modèles téléchargeables</h3>
   <div class="sd-tpls"><div class="sd-tplc"><span style="--tc:#f2c14e">${ic('buzzer')}</span><div><b>Question pour une Croquette</b><small>Excel · 3 manches</small><div class="row"><a class="btn xs primary" href="/modeles/modele-qpuc.xlsx" download>Excel</a><a class="btn xs" href="/modeles/modele-qpuc.csv" download>CSV</a><a class="btn xs" href="/modeles/modele-qpuc.docx" download>Word</a><a class="btn xs" href="/modeles/modele-qpuc.json" download>JSON</a></div></div></div>
   <div class="sd-tplc"><span style="--tc:#4c8dff">${ic('tv')}</span><div><b>Jeopardy</b><small>Excel · Catégories et questions</small><div class="row"><a class="btn xs primary" href="/modeles/modele-jeopardy.xlsx" download>Excel</a><a class="btn xs" href="/modeles/modele-jeopardy.csv" download>CSV</a><a class="btn xs" href="/modeles/modele-jeopardy.docx" download>Word</a><a class="btn xs" href="/modeles/modele-jeopardy.json" download>JSON</a></div></div></div></div>
   <p class="tiny">Chaque modèle contient des exemples et une notice. Remplis-le, puis « Importer un fichier ».</p></div>
 </section>
 <section class="sd-sec"><div class="sec-head"><h2>Mes créations</h2><div class="chips" role="tablist">${F.map(([k,l])=>`<button class="chip" role="tab" aria-pressed="${SD.filter===k}" data-f="${k}">${l}</button>`).join('')}</div></div>
 ${SD.list===null?'<div class="loading"><span class="spin"></span>Chargement…</div>':SD.filter==='hist'?(hist.length?`<ul class="sd-hist">${hist.map(h=>`<li>${ic(h.game==='qpuc'?'buzzer':'tv','sm')}<b>${esc(h.title)}</b><small>${new Date(h.at).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</small><button class="btn xs" data-open="${esc(h.id)}">Voir</button></li>`).join('')}</ul>`:'<p class="muted">Les parties que tu lances depuis le Studio apparaîtront ici.</p>'):fl.length?`<div class="sd-grid">${fl.map(card).join('')}</div>`:`<div class="sd-empty">${ic('layers','xl')}<p>${SD.filter==='all'?'Aucune création pour le moment. Commence par « Créer ma partie », un modèle ou un import.':'Rien dans cette catégorie.'}</p></div>`}</section>
 <section class="sd-sec"><div class="sec-head"><h2>Bibliothèque de la communauté</h2></div>
  <form class="sd-libf" id="libf"><label class="sr" for="libq">Rechercher</label><input class="input" id="libq" placeholder="Rechercher une partie, un thème, un créateur…" value="${esc(SD.libQ)}"><select class="input" id="libg" aria-label="Jeu"><option value="">Tous les jeux</option><option value="qpuc" ${SD.libGame==='qpuc'?'selected':''}>Question pour une Croquette</option><option value="jeopardy" ${SD.libGame==='jeopardy'?'selected':''}>Jeopardy</option></select><select class="input" id="libs" aria-label="Trier"><option value="rating">Mieux notées</option><option value="plays" ${SD.libSort==='plays'?'selected':''}>Plus jouées</option><option value="recent" ${SD.libSort==='recent'?'selected':''}>Plus récentes</option></select></form>
  ${SD.lib===null?'<div class="loading"><span class="spin"></span>Chargement…</div>':SD.lib.length?`<div class="sd-grid">${SD.lib.map(libCard).join('')}</div>`:'<p class="muted">Aucune partie publique ne correspond. Publie la tienne : choisis « Publique » dans l’éditeur.</p>'}</section>
 <details class="sd-key"><summary>${ic('lock','sm')} Retrouver mes créations sur un autre appareil</summary><p class="tiny">Tes créations sont liées à cet appareil par une clé personnelle. Copie-la et colle-la sur ton autre appareil. Ne la partage pas : elle permet de modifier tes créations.</p><div class="row"><button class="btn sm" id="cpkey">${ic('copy','sm')} Copier ma clé</button><form class="row" id="keyf"><label class="sr" for="keyi">Clé d’un autre appareil</label><input class="input" id="keyi" placeholder="Coller une clé" autocomplete="off" style="max-width:260px"><button class="btn sm">Utiliser</button></form></div></details>`);
 const P=page;
 P.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='import')SD.imp=null;go('studio',b.dataset.go)});
 P.querySelector('[data-new]').onclick=()=>sChooseGame();
 P.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{SD.filter=b.dataset.f;sHome()});
 P.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>go('studio','edit/'+b.dataset.edit));
 P.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>go('studio','c/'+b.dataset.open));
 P.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{const c=[...(SD.list||[]),...(SD.lib||[])].find(x=>x.id===b.dataset.play);if(c)playPack(c)});
 P.querySelectorAll('[data-dup]').forEach(b=>b.onclick=()=>sapi('dup',{id:b.dataset.dup}).then(c=>{toast('Copie créée dans tes créations','good');go('studio','edit/'+c.id)}).catch(e=>toast(e.message,'bad')));
 P.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const c=SD.list.find(x=>x.id===b.dataset.del);modal(`<div class="modal-head">${ic('alert','lg')}<h2>Supprimer « ${esc(c.title)} » ?</h2></div><p>Cette création sera supprimée définitivement${c.visibility!=='private'?' et ne sera plus jouable par les personnes qui ont le lien':''}.</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" id="mno">Annuler</button><button class="btn ko" id="myes">${ic('x','sm')} Supprimer</button></div>`,d=>{d.querySelector('#mno').onclick=()=>d.close();d.querySelector('#myes').onclick=()=>{d.close();sapi('del',{id:c.id}).then(()=>{sLocalDel(c.id);toast('Création supprimée');sLoad().then(sHome)}).catch(e=>toast(e.message,'bad'))}})});
 P.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>sapi('fav',{id:b.dataset.fav,on:b.dataset.on==='1'}).then(()=>Promise.all([sLoad(),sLoadLib()])).then(sHome).catch(e=>toast(e.message,'bad')));
 P.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>sapi('rate',{id:b.dataset.rate,stars:+b.dataset.s}).then(()=>{toast('Merci pour ta note !','good');return sLoadLib()}).then(sHome).catch(e=>toast(e.message,'bad')));
 P.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>modal(`<div class="modal-head">${ic('flag','lg')}<h2>Signaler cette partie</h2></div><label class="field"><span>Que se passe-t-il ?</span><select class="input" id="rr"><option>Réponses fausses</option><option>Contenu choquant ou offensant</option><option>Contenu copié ou privé</option><option>Autre</option></select></label><label class="field" style="margin-top:10px"><span>Précisions (facultatif)</span><input class="input" id="rt" maxlength="150"></label><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn ghost" id="mno">Annuler</button><button class="btn primary" id="myes">Envoyer</button></div>`,d=>{d.querySelector('#mno').onclick=()=>d.close();d.querySelector('#myes').onclick=()=>{const reason=d.querySelector('#rr').value+(d.querySelector('#rt').value?' : '+d.querySelector('#rt').value:'');d.close();sapi('report',{id:b.dataset.rep,reason}).then(()=>toast('Merci, l’admin va regarder.','good')).catch(e=>toast(e.message,'bad'))}}));
 const lf=$('libf'),rl=()=>{SD.libQ=$('libq').value.trim();SD.libGame=$('libg').value;SD.libSort=$('libs').value;sLoadLib().then(sHome)};
 lf.onsubmit=e=>{e.preventDefault();rl()};$('libg').onchange=rl;$('libs').onchange=rl;
 $('cpkey').onclick=()=>navigator.clipboard?.writeText(token).then(()=>toast('Clé copiée','good'));
 $('keyf').onsubmit=e=>{e.preventDefault();const v=$('keyi').value.trim();if(v.length<12)return toast('Clé trop courte','bad');store.set('croq-token',v);toast('Clé enregistrée, rechargement…');setTimeout(()=>location.reload(),600)};
 if(SD.list===null)sLoad().then(()=>VIEW.name==='studio'&&!VIEW.id&&sHome());
 if(SD.lib===null)sLoadLib().then(()=>VIEW.name==='studio'&&!VIEW.id&&sHome());
}
function sChooseGame(){
 modal(`<div class="modal-head">${ic('edit','lg')}<h2>Quel jeu veux-tu créer ?</h2><button class="btn icon sm ghost" id="mx" aria-label="Fermer">${ic('x')}</button></div><div class="sd-choose"><button data-g="qpuc">${ART.qpuc()}<b>Question pour une Croquette</b><small>9 points gagnants, 4 à la suite, face-à-face</small></button><button data-g="jeopardy">${ART.jeopardy()}<b>Jeopardy</b><small>Catégories, valeurs, Daily Double, Final</small></button></div>`,d=>{d.querySelector('#mx').onclick=()=>d.close();d.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{d.close();go('studio','new/'+b.dataset.g)})});
}

/* ---------- nouvelles créations ---------- */
function blank(game){
 if(game==='jeopardy')return {game,title:'Mon Jeopardy',desc:'',art:'jeopardy',color:'#4c8dff',visibility:'private',source:'manual',cats:Array.from({length:6},(_,c)=>({id:uidS(),name:'Catégorie '+(c+1),items:[100,200,300,400,500].map(v=>({id:uidS(),value:v,q:'',a:'',alt:[],hint:'',media:''}))})),jset:{values:[100,200,300,400,500],dd:1,time:0,final:null}};
 return {game:'qpuc',title:'Ma partie de Question pour une Croquette',desc:'',art:'qpuc',color:'#f2c14e',visibility:'private',source:'manual',nine:[{id:uidS(),cat:'',q:'',a:'',alt:[],diff:1,pts:1}],suite:[],face:[]};
}
function sNew(game){
 if(!['qpuc','jeopardy'].includes(game))return go('studio');
 sShell('<div class="loading"><span class="spin"></span>Création…</div>');
 sapi('save',{c:blank(game)}).then(s=>{SD.list=null;history.replaceState(null,'','#/studio/edit/'+s.id);VIEW.id='edit/'+s.id;sEditor(s.id)}).catch(e=>{toast(e.message,'bad');go('studio')});
}
function sCreateFrom(c,source){
 return sapi('save',{c:{...c,source}}).then(s=>{SD.list=null;toast('Partie créée : vérifie et complète-la','good');go('studio','edit/'+s.id)});
}

/* ---------- éditeur ---------- */
function sEditor(id){
 if(!SD.cur||SD.cur.id!==id){
  sShell('<div class="loading"><span class="spin"></span>Ouverture…</div>','Studio');
  const loc=sLocal()[id];
  sapi('get',{id}).then(c=>{if(!c.mine){toast('Cette création n’est pas à toi : duplique-la pour la modifier.','bad');return go('studio','c/'+id)}SD.cur=c;SD.tab=c.game==='qpuc'?(c.nine.length||!c.suite.length?'nine':'suite'):'board';SD.page=60;SD.search='';SD.onlyBad=false;sEditor(id)})
   .catch(e=>{if(loc){SD.cur={...loc,mine:true};toast('Copie de cet appareil ouverte','good');sSave();sEditor(id)}else{toast(e.message,'bad');go('studio')}});
  return;
 }
 const c=SD.cur;setTheme('studio');
 const total=c.game==='qpuc'?c.nine.length+c.suite.length+c.face.length:c.cats.reduce((a,x)=>a+x.items.length,0);
 const bad=sBadList(c);
 const pct=total?Math.round(100*(total-bad.length)/total):0;
 page.innerHTML=`<div class="view-in sd sd-ed">
 <div class="sd-top"><button class="back" id="sdback" style="margin:0">${ic('left','sm')} Studio</button><span class="sd-save" id="sdsave">${sSaveTxt()}</span><div class="sd-topa"><button class="btn sm ghost" id="sdprev">${ic('eye','sm')} Aperçu</button><button class="btn sm" id="sdshare">${ic('share','sm')} Partager</button><button class="btn sm primary" id="sdplay" ${total-bad.length?'':'disabled'}>${ic('play','sm')} Tester / jouer</button><button class="btn sm ghost icon" id="sdmore" aria-label="Plus d’actions">${ic('dots','sm')}</button></div></div>
 <div class="sd-edgrid"><aside class="sd-side">
  <label class="sr" for="sdt">Titre</label><input class="sd-title" id="sdt" maxlength="80" value="${esc(c.title)}" placeholder="Titre de la partie">
  <span class="badge">${ic(c.game==='qpuc'?'buzzer':'tv','sm')} ${GNAME[c.game]}</span>
  <label class="field"><span>Description</span><textarea class="input" id="sdd" rows="3" maxlength="400" placeholder="De quoi parle ta partie ?">${esc(c.desc)}</textarea></label>
  <div class="field"><span>Illustration</span><div class="sd-arts">${SART.map(a=>`<button type="button" data-art="${a}" aria-pressed="${c.art===a}" aria-label="Illustration ${a}">${ART[a]()}</button>`).join('')}</div><div class="opts">${SCOL.map(x=>`<button type="button" class="sw" data-col="${x}" aria-pressed="${c.color===x}" style="background:${x}" aria-label="Couleur"></button>`).join('')}</div></div>
  <div class="field"><span>Visibilité</span><div class="sd-vis">${Object.entries(VIS).map(([k,[i,l,d]])=>`<button type="button" data-vis="${k}" aria-pressed="${c.visibility===k}">${ic(i,'sm')}<b>${l}</b><small>${d}</small></button>`).join('')}</div></div>
  <div class="sd-prog"><div class="row"><b>${plural(total,'question')}</b><span class="tiny">${pct} % complètes</span></div><div class="tbar"><i style="width:${pct}%"></i></div>${bad.length?`<button class="btn xs ghost" id="sdbad">${ic('alert','sm')} ${plural(bad.length,'question')} à compléter</button>`:`<span class="tiny ok-t">${ic('check','sm')} Tout est complet</span>`}
   ${c.game==='qpuc'?`<ul class="sd-parts"><li><span>9 points gagnants</span><b>${c.nine.length}</b></li><li><span>4 à la suite</span><b>${c.suite.length}</b></li><li><span>Face-à-face</span><b>${c.face.length}</b></li></ul><p class="tiny">Conseil : au moins 30 questions « 9 points », 6 par catégorie au « 4 à la suite » et 8 face-à-face pour une partie classique.</p>`:''}</div>
 </aside><section class="sd-main" id="sdmain">${c.game==='qpuc'?sQpucEd(c):sJeoEd(c)}</section></div></div>`;
 sBindEditor();
}
function sBadList(c){
 if(c.game==='qpuc')return [...c.nine.filter(q=>!q.q||!q.a).map(q=>['nine',q.id]),...c.suite.filter(q=>!q.q||!q.a).map(q=>['suite',q.id]),...c.face.filter(q=>!q.a||(q.clues||[]).filter(Boolean).length<4).map(q=>['face',q.id])];
 return c.cats.flatMap(x=>x.items.filter(it=>!it.q||!it.a).map(it=>['jeo',it.id]));
}
function sSaveTxt(){return SD.saving?`<span class="spin" style="width:14px;height:14px"></span> Enregistrement…`:SD.saveErr?`${ic('alert','sm')} ${esc(SD.saveErr)}`:SD.savedAt?`${ic('check','sm')} Enregistré`:''}
function sDirty(){clearTimeout(SD.saveT);SD.saveT=setTimeout(sSave,1100);const s=$('sdsave');if(s)s.innerHTML=`${ic('edit','sm')} Modifications…`;sLocalSet(SD.cur)}
function sSave(){
 const c=SD.cur;if(!c)return;SD.saving=true;const s=$('sdsave');if(s)s.innerHTML=sSaveTxt();
 return sapi('save',{c}).then(r=>{SD.saving=false;SD.saveErr='';SD.savedAt=Date.now();if(!c.id)c.id=r.id;sLocalSet(c);const e=$('sdsave');if(e)e.innerHTML=sSaveTxt()})
  .catch(e=>{SD.saving=false;SD.saveErr=e.message;const el=$('sdsave');if(el)el.innerHTML=sSaveTxt()});
}
const altTxt=a=>(a||[]).join(' | ');
const ta=(f,v,ph,rows=2)=>`<textarea class="input" data-f="${f}" rows="${rows}" placeholder="${ph}">${esc(v||'')}</textarea>`;
const inp=(f,v,ph,cls='')=>`<input class="input ${cls}" data-f="${f}" value="${esc(v||'')}" placeholder="${ph}" autocomplete="off">`;
function sFilter(list){const Q=QI.nrm(SD.search);const badIds=new Set(sBadList(SD.cur).map(x=>x[1]));return list.filter(q=>(!SD.onlyBad||badIds.has(q.id))&&(!Q||QI.nrm([q.cat,q.q,q.a,...(q.alt||[]),...(q.clues||[])].join(' ')).includes(Q)))}
function sQpucEd(c){
 const T=[['nine','9 points gagnants','target'],['suite','4 à la suite','list'],['face','Face-à-face','flag']];
 const list=c[SD.tab],shown=sFilter(list),vis=shown.slice(0,SD.page);
 const catsOf=[...new Set(list.map(q=>q.cat).filter(Boolean))];
 const row=(q,i)=>{const miss=SD.tab==='face'?(!q.a||(q.clues||[]).filter(Boolean).length<4):(!q.q||!q.a);
  return `<div class="sd-row ${miss?'miss':''}" data-id="${esc(q.id)}" draggable="false"><div class="sd-rh"><span class="sd-drag" data-drag draggable="true" title="Déplacer (glisser)" aria-hidden="true">${ic('dots','sm')}</span><span class="sd-n">${list.indexOf(q)+1}</span>${inp('cat',q.cat,'Catégorie','sd-cat')}
   ${SD.tab==='nine'?`<div class="seg sd-diff" role="group" aria-label="Difficulté">${[1,2,3].map(d=>`<button type="button" data-diff="${d}" aria-pressed="${q.diff===d}">${['Facile','Moyen','Difficile'][d-1]} · ${d} pt${d>1?'s':''}</button>`).join('')}</div>`:''}
   <span class="grow"></span><button class="btn xs ghost icon" data-mv="-1" aria-label="Monter">${ic('right','sm')}</button><button class="btn xs ghost icon" data-mv="1" aria-label="Descendre">${ic('right','sm')}</button><button class="btn xs ghost icon" data-dupq aria-label="Dupliquer">${ic('layers','sm')}</button><button class="btn xs ghost icon" data-delq aria-label="Supprimer">${ic('x','sm')}</button></div>
   ${SD.tab==='face'?`<div class="sd-f2">${inp('a',q.a,'Réponse')}${inp('alt',altTxt(q.alt),'Réponses alternatives (séparées par |)')}</div><div class="sd-clues">${[0,1,2,3].map(k=>`<label><span>${4-k} pt${k<3?'s':''}</span><input class="input" data-clue="${k}" value="${esc((q.clues||[])[k]||'')}" placeholder="Indice ${k+1}${k===0?' (le plus difficile)':k===3?' (le plus facile)':''}"></label>`).join('')}</div>`
   :`${ta('q',q.q,'Question',2)}<div class="sd-f2">${inp('a',q.a,'Réponse')}${inp('alt',altTxt(q.alt),'Réponses alternatives (séparées par |)')}</div>`}
   ${q.src?`<span class="tiny">Source : ${esc(q.src)}</span>`:''}</div>`};
 return `<div class="sd-tabs" role="tablist">${T.map(([k,l,i])=>`<button role="tab" aria-selected="${SD.tab===k}" data-tab="${k}">${ic(i,'sm')} ${l} <span class="badge">${c[k].length}</span></button>`).join('')}</div>
 <div class="sd-tools"><label class="sr" for="sds">Rechercher</label><input class="input" id="sds" placeholder="Rechercher dans ${list.length} questions…" value="${esc(SD.search)}"><button class="btn sm ${SD.onlyBad?'primary':'ghost'}" id="sdonly">${ic('alert','sm')} À compléter</button>${catsOf.length?`<select class="input" id="sdcatdup" aria-label="Dupliquer une catégorie"><option value="">Dupliquer une catégorie…</option>${catsOf.map(x=>`<option>${esc(x)}</option>`).join('')}</select>`:''}</div>
 ${SD.tab==='suite'?`<p class="tiny">Chaque catégorie devient une carte au choix du joueur. Prévois au moins 6 questions par catégorie : ${catsOf.map(x=>`<b>${esc(x)}</b> ${list.filter(q=>q.cat===x).length}`).join(' · ')||'aucune catégorie'}.</p>`:SD.tab==='face'?'<p class="tiny">Quatre indices, du plus difficile (4 points) au plus facile (1 point).</p>':''}
 <div class="sd-list" data-k="${SD.tab}">${vis.map(row).join('')||'<p class="muted">Aucune question ici pour le moment.</p>'}</div>
 ${shown.length>vis.length?`<button class="btn block ghost" id="sdmorep">Afficher ${Math.min(60,shown.length-vis.length)} de plus (${shown.length-vis.length} restantes)</button>`:''}
 <div class="sd-add"><button class="btn primary" id="sdaddq">${ic('plus','sm')} Ajouter une question</button><button class="btn" id="sdpaste">${ic('upload','sm')} Coller plusieurs questions</button></div>`;
}
function sJeoEd(c){
 const js=c.jset,rows=Math.max(...c.cats.map(x=>x.items.length),0);
 return `<div class="sd-tabs" role="tablist"><button role="tab" aria-selected="${SD.tab!=='jset'}" data-tab="board">${ic('grid','sm')} Plateau</button><button role="tab" aria-selected="${SD.tab==='jset'}" data-tab="jset">${ic('sliders','sm')} Réglages</button></div>
 ${SD.tab==='jset'?`<div class="sd-jset">
  <label class="field"><span>Valeurs des lignes (de la 1re à la dernière)</span><input class="input" id="jvals" value="${esc(js.values.join(', '))}" placeholder="100, 200, 300, 400, 500"></label>
  <div class="field"><span>Daily Double (cases cachées où l’on mise)</span><div class="seg">${[0,1,2,3].map(n=>`<button type="button" data-jdd="${n}" aria-pressed="${js.dd===n}">${n||'Aucun'}</button>`).join('')}</div></div>
  <div class="field"><span>Temps pour buzzer</span><div class="seg">${[0,15,30,45,60].map(n=>`<button type="button" data-jtime="${n}" aria-pressed="${js.time===n}">${n?n+' s':'Illimité'}</button>`).join('')}</div></div>
  <div class="field"><span>Final Jeopardy (mises secrètes et réponse écrite à la fin)</span><div class="sd-f2">${`<input class="input" id="jfc" value="${esc(js.final?js.final.cat:'')}" placeholder="Catégorie">`}<input class="input" id="jfa" value="${esc(js.final?js.final.a:'')}" placeholder="Réponse"></div><textarea class="input" id="jfq" rows="2" placeholder="Question finale (laisse vide pour ne pas jouer de Final)">${esc(js.final?js.final.q:'')}</textarea></div>
  <p class="tiny">Le nombre de catégories et de questions est libre (jusqu’à 12 × 12). Le mode équipes se choisit dans la salle d’attente.</p></div>`
 :`<div class="sd-board" style="--cols:${c.cats.length}">${c.cats.map((x,ci)=>`<div class="sd-col" data-cat="${esc(x.id)}"><div class="sd-colh"><span class="sd-drag" data-cdrag draggable="true" title="Déplacer la catégorie" aria-hidden="true">${ic('dots','sm')}</span><input class="input" data-cname value="${esc(x.name)}" placeholder="Catégorie"><div class="row"><button class="btn xs ghost icon" data-cmv="-1" aria-label="Vers la gauche">${ic('left','sm')}</button><button class="btn xs ghost icon" data-cmv="1" aria-label="Vers la droite">${ic('right','sm')}</button><button class="btn xs ghost icon" data-cdup aria-label="Dupliquer la catégorie">${ic('layers','sm')}</button><button class="btn xs ghost icon" data-cdel aria-label="Supprimer la catégorie">${ic('x','sm')}</button></div></div>
  <div class="sd-items">${x.items.map((it,i)=>`<div class="sd-it ${!it.q||!it.a?'miss':''}" data-id="${esc(it.id)}"><div class="sd-ith"><span class="sd-drag" data-drag draggable="true" title="Déplacer" aria-hidden="true">${ic('dots','sm')}</span><b>${js.values[i]||it.value||(i+1)*100}</b><span class="grow"></span><button class="btn xs ghost icon" data-delq aria-label="Supprimer">${ic('x','sm')}</button></div>${ta('q',it.q,'Question',2)}${inp('a',it.a,'Réponse')}<details><summary>Variantes, indice, média</summary>${inp('alt',altTxt(it.alt),'Réponses alternatives (|)')}${inp('hint',it.hint,'Indice pour l’animateur')}${inp('media',it.media,'Lien https d’image ou de son')}</details></div>`).join('')}
  <button class="btn xs ghost block" data-additem>${ic('plus','sm')} Question</button></div></div>`).join('')}
  <button class="sd-addcol" id="sdaddcat">${ic('plus')} Catégorie</button></div>
  <p class="tiny">Glisse les questions d’une catégorie à l’autre, ou les catégories entre elles. ${rows} ligne${rows>1?'s':''} de questions.</p>`}`;
}
function sItemFrom(el){
 const c=SD.cur;
 if(c.game==='qpuc'){const k=SD.tab,id=el.closest('[data-id]').dataset.id;return {list:c[k],item:c[k].find(q=>q.id===id)}}
 const col=el.closest('[data-cat]'),cat=c.cats.find(x=>x.id===col.dataset.cat),row=el.closest('[data-id]');
 return {cat,list:cat.items,item:row?cat.items.find(q=>q.id===row.dataset.id):null};
}
function sBindEditor(){
 const c=SD.cur,M=$('sdmain');
 $('sdback').onclick=()=>{sSave();SD.list=null;go('studio')};
 $('sdt').oninput=e=>{c.title=e.target.value;sDirty()};
 $('sdd').oninput=e=>{c.desc=e.target.value;sDirty()};
 page.querySelectorAll('[data-art]').forEach(b=>b.onclick=()=>{c.art=b.dataset.art;sDirty();sEditor(c.id)});
 page.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{c.color=b.dataset.col;sDirty();sEditor(c.id)});
 page.querySelectorAll('[data-vis]').forEach(b=>b.onclick=()=>{c.visibility=b.dataset.vis;sDirty();sEditor(c.id);if(c.visibility==='public')toast('Ta partie apparaîtra dans la bibliothèque de la communauté','good')});
 if($('sdbad'))$('sdbad').onclick=()=>{const b=sBadList(c)[0];if(c.game==='qpuc'){SD.tab=b[0];SD.onlyBad=true}else SD.tab='board';sEditor(c.id)};
 $('sdplay').onclick=()=>{sSave();playPack(c)};
 $('sdshare').onclick=()=>sShareModal(c);
 $('sdprev').onclick=()=>sPreview(c);
 $('sdmore').onclick=()=>modal(`<div class="modal-head">${ic('dots','lg')}<h2>Actions</h2><button class="btn icon sm ghost" id="mx" aria-label="Fermer">${ic('x')}</button></div><div class="sd-menu"><button id="mdup">${ic('layers')} Dupliquer la partie</button><button id="mexp">${ic('download')} Exporter en JSON</button><button id="mdel" class="danger">${ic('x')} Supprimer</button></div>`,d=>{
  d.querySelector('#mx').onclick=()=>d.close();
  d.querySelector('#mdup').onclick=()=>{d.close();sSave().then(()=>sapi('dup',{id:c.id})).then(s=>{toast('Copie créée','good');SD.cur=null;go('studio','edit/'+s.id)}).catch(e=>toast(e.message,'bad'))};
  d.querySelector('#mexp').onclick=()=>{const {mine,summary,...x}=c;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(x,null,1)],{type:'application/json'}));a.download=(c.title||'partie').replace(/[^\p{L}\p{N} _-]+/gu,'').trim()+'.json';a.click();d.close()};
  d.querySelector('#mdel').onclick=()=>{if(!confirm('Supprimer définitivement cette création ?'))return;d.close();sapi('del',{id:c.id}).then(()=>{sLocalDel(c.id);SD.cur=null;SD.list=null;toast('Création supprimée');go('studio')}).catch(e=>toast(e.message,'bad'))};
 });
 M.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{SD.tab=b.dataset.tab;SD.page=60;SD.search='';SD.onlyBad=false;sEditor(c.id)});
 // saisie : on met à jour le modèle sans tout redessiner
 M.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='sds'){SD.search=t.value;clearTimeout(SD.st);SD.st=setTimeout(()=>{sEditor(c.id);const s=$('sds');s.focus();s.setSelectionRange(s.value.length,s.value.length)},250);return}
  if(t.id==='jvals'){c.jset.values=t.value.split(/[,; ]+/).map(x=>parseInt(x)).filter(x=>x>0).slice(0,12);if(!c.jset.values.length)c.jset.values=[100,200,300,400,500];return sDirty()}
  if(['jfc','jfq','jfa'].includes(t.id)){const q=$('jfq').value.trim(),a=$('jfa').value.trim(),cat=$('jfc').value.trim();c.jset.final=q||a?{cat,q,a,alt:[]}:null;return sDirty()}
  if(t.dataset.cname!==undefined){c.cats.find(x=>x.id===t.closest('[data-cat]').dataset.cat).name=t.value;return sDirty()}
  const f=t.dataset.f,k=t.dataset.clue;if(f===undefined&&k===undefined)return;
  const {item}=sItemFrom(t);if(!item)return;
  if(k!==undefined){item.clues=item.clues||['','','',''];item.clues[+k]=t.value}
  else if(f==='alt')item.alt=t.value.split('|').map(x=>x.trim()).filter(Boolean);
  else item[f]=t.value;
  const row=t.closest('[data-id]');if(row){const miss=c.game==='qpuc'&&SD.tab==='face'?(!item.a||(item.clues||[]).filter(Boolean).length<4):(!item.q||!item.a);row.classList.toggle('miss',miss)}
  sDirty();
 });
 M.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.diff){const {item}=sItemFrom(b);item.diff=+b.dataset.diff;item.pts=item.diff;sDirty();b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));return}
  if(b.dataset.jdd!==undefined){c.jset.dd=+b.dataset.jdd;sDirty();return sEditor(c.id)}
  if(b.dataset.jtime!==undefined){c.jset.time=+b.dataset.jtime;sDirty();return sEditor(c.id)}
  if(b.hasAttribute('data-delq')){const {list,item}=sItemFrom(b);list.splice(list.indexOf(item),1);sDirty();return sEditor(c.id)}
  if(b.hasAttribute('data-dupq')){const {list,item}=sItemFrom(b);list.splice(list.indexOf(item)+1,0,{...JSON.parse(JSON.stringify(item)),id:uidS()});sDirty();return sEditor(c.id)}
  if(b.dataset.mv){const {list,item}=sItemFrom(b),i=list.indexOf(item),j=i+(+b.dataset.mv);if(j<0||j>=list.length)return;list.splice(i,1);list.splice(j,0,item);sDirty();return sEditor(c.id)}
  if(b.hasAttribute('data-additem')){const cat=c.cats.find(x=>x.id===b.closest('[data-cat]').dataset.cat);if(cat.items.length>=12)return toast('12 questions au maximum par catégorie');cat.items.push({id:uidS(),value:c.jset.values[cat.items.length]||(cat.items.length+1)*100,q:'',a:'',alt:[],hint:'',media:''});sDirty();return sEditor(c.id)}
  if(b.hasAttribute('data-cdel')){const id=b.closest('[data-cat]').dataset.cat,cat=c.cats.find(x=>x.id===id);if(cat.items.some(it=>it.q)&&!confirm('Supprimer la catégorie « '+cat.name+' » et ses questions ?'))return;c.cats=c.cats.filter(x=>x.id!==id);sDirty();return sEditor(c.id)}
  if(b.hasAttribute('data-cdup')){const id=b.closest('[data-cat]').dataset.cat,cat=c.cats.find(x=>x.id===id);if(c.cats.length>=12)return toast('12 catégories au maximum');const cp=JSON.parse(JSON.stringify(cat));cp.id=uidS();cp.name+=' (copie)';cp.items.forEach(it=>it.id=uidS());c.cats.splice(c.cats.indexOf(cat)+1,0,cp);sDirty();return sEditor(c.id)}
  if(b.dataset.cmv){const id=b.closest('[data-cat]').dataset.cat,i=c.cats.findIndex(x=>x.id===id),j=i+(+b.dataset.cmv);if(j<0||j>=c.cats.length)return;const [x]=c.cats.splice(i,1);c.cats.splice(j,0,x);sDirty();return sEditor(c.id)}
 });
 if($('sdaddcat'))$('sdaddcat').onclick=()=>{if(c.cats.length>=12)return toast('12 catégories au maximum');c.cats.push({id:uidS(),name:'Nouvelle catégorie',items:c.jset.values.slice(0,5).map(v=>({id:uidS(),value:v,q:'',a:'',alt:[],hint:'',media:''}))});sDirty();sEditor(c.id)};
 if($('sdaddq'))$('sdaddq').onclick=()=>{const L=c[SD.tab],last=L[L.length-1]||{};const n=SD.tab==='face'?{id:uidS(),cat:last.cat||'',a:'',alt:[],clues:['','','','']}:SD.tab==='suite'?{id:uidS(),cat:last.cat||'',q:'',a:'',alt:[],order:L.length+1}:{id:uidS(),cat:last.cat||'',q:'',a:'',alt:[],diff:last.diff||1,pts:last.diff||1};L.push(n);SD.search='';SD.onlyBad=false;SD.page=Math.max(SD.page,L.length);sDirty();sEditor(c.id);const rows=$('sdmain').querySelectorAll('.sd-row');const r=rows[rows.length-1];if(r){r.scrollIntoView({block:'center',behavior:'smooth'});const f=r.querySelector('textarea,[data-f="a"]');f&&f.focus()}};
 if($('sdpaste'))$('sdpaste').onclick=()=>sPasteModal();
 if($('sdmorep'))$('sdmorep').onclick=()=>{SD.page+=60;sEditor(c.id)};
 if($('sdonly'))$('sdonly').onclick=()=>{SD.onlyBad=!SD.onlyBad;sEditor(c.id)};
 if($('sdcatdup'))$('sdcatdup').onchange=e=>{const cat=e.target.value;if(!cat)return;const L=c[SD.tab],copies=L.filter(q=>q.cat===cat).map(q=>({...JSON.parse(JSON.stringify(q)),id:uidS(),cat:cat+' (copie)'}));L.push(...copies);sDirty();toast(plural(copies.length,'question')+' dupliquée'+(copies.length>1?'s':''),'good');sEditor(c.id)};
 sDnD(M);
}
/* glisser-déposer : questions (même liste ou autre catégorie) et catégories */
function sDnD(M){
 const c=SD.cur;let drag=null,srcEl=null;
 M.addEventListener('dragstart',e=>{const h=e.target.closest&&e.target.closest('[data-drag],[data-cdrag]');if(!h)return;const col=h.closest('[data-cat]');
  if(h.hasAttribute('data-cdrag')){drag={type:'cat',id:col.dataset.cat};srcEl=col}else{const it=h.closest('[data-id]');drag={type:'item',id:it.dataset.id,cat:col&&col.dataset.cat};srcEl=it}
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag.id);try{e.dataTransfer.setDragImage(srcEl,20,20)}catch(_){}srcEl.classList.add('dragging')});
 M.addEventListener('dragend',()=>{if(srcEl)srcEl.classList.remove('dragging');M.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));drag=null});
 M.addEventListener('dragover',e=>{if(!drag)return;const t=drag.type==='cat'?e.target.closest('[data-cat]'):e.target.closest('[data-id]')||e.target.closest('.sd-items');if(!t)return;e.preventDefault();M.querySelectorAll('.over').forEach(x=>x!==t&&x.classList.remove('over'));t.classList.add('over')});
 M.addEventListener('drop',e=>{
  if(!drag)return;e.preventDefault();const d=drag;drag=null;
  if(d.type==='cat'){const t=e.target.closest('[data-cat]');if(!t||t.dataset.cat===d.id)return;const i=c.cats.findIndex(x=>x.id===d.id),[x]=c.cats.splice(i,1),j=c.cats.findIndex(x=>x.id===t.dataset.cat);c.cats.splice(j,0,x)}
  else if(c.game==='qpuc'){const t=e.target.closest('[data-id]'),L=c[SD.tab];if(!t||t.dataset.id===d.id)return;const i=L.findIndex(q=>q.id===d.id),[x]=L.splice(i,1),j=L.findIndex(q=>q.id===t.dataset.id);L.splice(j,0,x)}
  else{const from=c.cats.find(x=>x.id===d.cat),col=e.target.closest('[data-cat]');if(!from||!col)return;const to=c.cats.find(x=>x.id===col.dataset.cat),i=from.items.findIndex(q=>q.id===d.id),[x]=from.items.splice(i,1),t=e.target.closest('[data-id]');if(to.items.length>=12&&to!==from){from.items.splice(i,0,x);return toast('12 questions au maximum par catégorie')}let j=t?to.items.findIndex(q=>q.id===t.dataset.id):to.items.length;if(j<0)j=to.items.length;to.items.splice(j,0,x)}
  sDirty();sEditor(c.id);
 });
}
function sPasteModal(){
 const c=SD.cur;
 modal(`<div class="modal-head">${ic('upload','lg')}<h2>Coller plusieurs questions</h2><button class="btn icon sm ghost" id="mx" aria-label="Fermer">${ic('x')}</button></div><p class="tiny">Une question par bloc, par exemple « Question : … » puis « Réponse : … », ou « 1. Question ? — Réponse ». Les questions sans réponse seront signalées, jamais complétées au hasard.</p><textarea class="input" id="pt" rows="10" placeholder="Question : Quelle est la capitale du Japon ?&#10;Réponse : Tokyo&#10;&#10;2. Qui a peint La Joconde ? — Léonard de Vinci"></textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="pok">${ic('plus','sm')} Ajouter</button></div>`,d=>{
  d.querySelector('#mx').onclick=()=>d.close();
  d.querySelector('#pok').onclick=()=>{const r=QI.fromText(d.querySelector('#pt').value,c.game);let n=0;
   if(c.game==='qpuc'){const src=SD.tab==='face'?r.face:[...r.nine,...r.suite,...r.cats.flatMap(x=>x.items)];src.forEach(q=>{const {_line,...x}=q;c[SD.tab].push(SD.tab==='nine'?{...x,diff:x.diff||2,pts:x.pts||x.diff||2,cat:x.cat||''}:SD.tab==='suite'?{...x,cat:x.cat||'Divers',order:c.suite.length+1}:x);n++})}
   else{const items=r.cats.length?r.cats:[{name:'Catégorie',items:[...r.nine,...r.suite]}];items.forEach(cat=>{let t=c.cats.find(x=>x.name===cat.name);if(!t){t={id:uidS(),name:cat.name,items:[]};c.cats.push(t)}cat.items.forEach(it=>{if(t.items.length<12){const {_line,...x}=it;t.items.push({value:0,hint:'',media:'',...x,id:uidS()});n++}})})}
   d.close();sDirty();toast(n?plural(n,'question')+' ajoutée'+(n>1?'s':''):'Aucune question reconnue',n?'good':'bad');sEditor(c.id)};
 });
}
function sShareModal(c){
 const link=location.origin+location.pathname+'#/studio/c/'+c.id;
 modal(`<div class="modal-head">${ic('share','lg')}<h2>Partager ta partie</h2><button class="btn icon sm ghost" id="mx" aria-label="Fermer">${ic('x')}</button></div><div class="sd-vis">${Object.entries(VIS).map(([k,[i,l,d]])=>`<button type="button" data-v="${k}" aria-pressed="${c.visibility===k}">${ic(i,'sm')}<b>${l}</b><small>${d}</small></button>`).join('')}</div>
 ${c.visibility==='private'?'<p class="tiny" style="margin-top:12px">Choisis « Non répertoriée » ou « Publique » pour que tes amis puissent l’ouvrir avec le lien.</p>':`<div class="row" style="margin-top:14px;flex-wrap:nowrap"><input class="input" readonly value="${esc(link)}" id="lk"><button class="btn primary" id="cpl">${ic('copy','sm')} Copier</button></div>`}<p class="tiny" style="margin-top:12px">Pour jouer ensemble, le plus simple reste de lancer la partie (« Tester / jouer ») et d’envoyer le code du salon.</p>`,d=>{
  d.querySelector('#mx').onclick=()=>d.close();
  d.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{c.visibility=b.dataset.v;sSave();d.close();sEditor(c.id);sShareModal(c)});
  const cp=d.querySelector('#cpl');if(cp)cp.onclick=()=>navigator.clipboard?.writeText(link).then(()=>toast('Lien copié','good'));
 });
}
function sPreview(c){
 let body='';
 if(c.game==='jeopardy'){const v=c.jset.values;body=`<div class="sd-pjeo" style="--cols:${c.cats.length}">${c.cats.map(x=>`<div class="hd">${esc(x.name)}</div>`).join('')}${v.map((val,i)=>c.cats.map(x=>{const it=x.items[i];return it?`<button class="cell ${it.q&&it.a?'':'empty'}" data-pq="${esc(it.q)}" data-pa="${esc(it.a)}">${val}</button>`:'<span class="cell empty"></span>'}).join('')).join('')}</div><div class="sd-pq" id="pq"><p class="tiny">Clique une case pour voir la question et la réponse.</p></div>${c.jset.final?`<p class="tiny">${ic('flag','sm')} Final : ${esc(c.jset.final.cat)} · ${esc(c.jset.final.q)}</p>`:''}`}
 else{const q=c.nine.find(x=>x.q&&x.a),f=c.face.find(x=>x.a&&x.clues.every(Boolean));body=`${q?`<div class="sd-pcard"><div class="qp-tag"><span>${esc(q.cat||'Question')}</span><b>${q.pts} pt${q.pts>1?'s':''}</b></div><p>${esc(q.q)}</p><small>Réponse : ${esc(q.a)}</small></div>`:'<p class="muted">Ajoute une question « 9 points gagnants » complète pour la voir ici.</p>'}
  ${f?`<div class="sd-pclues">${f.clues.map((x,i)=>`<div><span>${4-i}</span>${esc(x)}</div>`).join('')}<small>Réponse : ${esc(f.a)}</small></div>`:''}
  <p class="tiny">${plural(c.nine.filter(x=>x.q&&x.a).length,'question')} 9 points · ${plural(c.suite.filter(x=>x.q&&x.a).length,'question')} 4 à la suite (${[...new Set(c.suite.map(x=>x.cat))].length} catégories) · ${plural(c.face.filter(x=>x.a&&x.clues.every(Boolean)).length,'face-à-face')}</p>`}
 modal(`<div class="modal-head">${ic('eye','lg')}<h2>Aperçu · ${esc(c.title)}</h2><button class="btn icon sm ghost" id="mx" aria-label="Fermer">${ic('x')}</button></div><div class="sd-prev">${body}</div>`,d=>{d.querySelector('#mx').onclick=()=>d.close();d.querySelectorAll('[data-pq]').forEach(b=>b.onclick=()=>{d.querySelector('#pq').innerHTML=`<p><b>${esc(b.dataset.pq||'(question vide)')}</b></p><p class="tiny">Réponse : ${esc(b.dataset.pa||'(vide)')}</p>`})});
}

/* ---------- import ---------- */
function sImport(){
 if(SD.imp)return sReview();
 sShell(`<div class="sd-head"><span class="badge g">${ic('upload','sm')} Importer</span><h1>Importer tes questions</h1><p class="lead">Dépose un fichier ou colle ton texte : le Studio repère les catégories, questions, réponses, variantes, difficultés, points, indices et manches. Tu vérifies tout avant de valider.</p></div>
 <div class="sd-imp"><label class="sd-drop" id="drop"><input type="file" id="file" accept=".pdf,.docx,.xlsx,.xls,.csv,.txt,.md,.json" hidden>${ic('upload','xl')}<b>Dépose ton fichier ici</b><small>ou clique pour le choisir · PDF, Word, Excel, CSV, TXT, Markdown, JSON · 10 Mo max</small></label>
 <div class="sd-or">ou colle du texte</div><textarea class="input" id="ptext" rows="8" placeholder="Catégorie : Football&#10;&#10;Question : Quel pays a remporté la Coupe du monde 2018 ?&#10;Réponse : France&#10;Difficulté : Facile&#10;Points : 100"></textarea>
 <div class="row"><div class="seg" role="group" aria-label="Jeu">${[['auto','Détection auto'],['qpuc','Question pour une Croquette'],['jeopardy','Jeopardy']].map(([k,l])=>`<button type="button" data-h="${k}" aria-pressed="${SD.hint===k}">${l}</button>`).join('')}</div><button class="btn primary" id="pgo">${ic('arrow','sm')} Analyser le texte</button></div>
 <p class="tiny">${ic('lock','sm')} Ton fichier est lu dans ton navigateur : il n’est pas envoyé sur le serveur. Seule la partie que tu valides est enregistrée, en privé par défaut.</p></div>`,'Studio');
 const hint=()=>SD.hint==='auto'?null:SD.hint;
 page.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{SD.hint=b.dataset.h;page.querySelectorAll('[data-h]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 const run=input=>{try{SD.imp=QI.parse(input,hint());SD.imp.from=input.name||'texte collé';SD.imp.raw=input.kind==='text'?input.text:'';sReview()}catch(e){toast(e.message,'bad')}};
 const onFile=f=>{if(!f)return;SD.busy=true;$('drop').classList.add('busy');$('drop').querySelector('b').textContent='Lecture de « '+f.name+' »…';QI.read(f).then(run).catch(e=>{toast(e.message,'bad');sImport()})};
 $('file').onchange=e=>onFile(e.target.files[0]);
 const dz=$('drop');dz.ondragover=e=>{e.preventDefault();dz.classList.add('over')};dz.ondragleave=()=>dz.classList.remove('over');dz.ondrop=e=>{e.preventDefault();dz.classList.remove('over');onFile(e.dataTransfer.files[0])};
 $('pgo').onclick=()=>{const t=$('ptext').value.trim();if(!t)return toast('Colle d’abord ton texte','bad');run({kind:'text',text:t})};
}
function sReview(){
 const r=SD.imp,game=r.game;
 const items=game==='jeopardy'?r.cats.flatMap(c=>c.items.map(it=>({...it,_cat:c.name,_k:'jeo'}))):[...r.nine.map(q=>({...q,_k:'nine'})),...r.suite.map(q=>({...q,_k:'suite'})),...r.face.map(q=>({...q,_k:'face'}))];
 const miss=r.issues.filter(i=>i.type==='missing-a').length,dups=r.issues.filter(i=>i.type==='dup').length,fmt=r.issues.filter(i=>['format','missing-q','missing-clue'].includes(i.type)).length;
 const catsN=game==='jeopardy'?r.cats.length:new Set(items.map(q=>q.cat).filter(Boolean)).size;
 const lab={nine:'9 points',suite:'4 à la suite',face:'Face-à-face',jeo:'Jeopardy'};
 const badIds=new Set(r.issues.map(i=>i.id));
 const fromAI=r.source==='ai';
 sShell(`<div class="sd-head"><span class="badge g">${ic(fromAI?'sparkles':'check','sm')} ${fromAI?'Proposition de l’IA':'Vérification'}</span><h1>${esc(r.title||'Import')}</h1><p class="lead">${fromAI?'Relis et corrige chaque question : l’IA peut se tromper. Rien n’est enregistré tant que tu n’as pas validé.':'Voici ce que le Studio a compris de « '+esc(r.from||'')+' ». Corrige directement ce qui ne va pas avant de valider.'}</p></div>
 <div class="sd-stats"><div><b>${game==='jeopardy'?'Jeopardy':'QPUC'}</b><span>Jeu détecté</span><div class="seg sm">${['qpuc','jeopardy'].map(g=>`<button data-sw="${g}" aria-pressed="${game===g}">${g==='qpuc'?'QPUC':'Jeopardy'}</button>`).join('')}</div></div><div><b>${catsN}</b><span>Catégories</span></div><div><b>${items.length}</b><span>Questions</span></div><div><b>${items.filter(q=>q.a).length}</b><span>Réponses reconnues</span></div><div class="${miss?'bad':''}"><b>${miss}</b><span>Réponses manquantes</span></div><div class="${dups?'bad':''}"><b>${dups}</b><span>Doublons</span></div><div class="${fmt?'bad':''}"><b>${fmt}</b><span>Infos manquantes</span></div></div>
 ${game==='qpuc'?`<p class="tiny">${r.nine.length} « 9 points gagnants » · ${r.suite.length} « 4 à la suite » · ${r.face.length} face-à-face</p>`:''}
 ${r.issues.length?`<details class="sd-issues" open><summary>${ic('alert','sm')} ${plural(r.issues.length,'point')} à vérifier</summary><ul>${r.issues.slice(0,80).map(i=>`<li>${i.id?`<a href="#" data-goto="${esc(i.id)}">${esc(i.msg)}</a>`:esc(i.msg)}</li>`).join('')}</ul></details>`:`<div class="sd-ok">${ic('check','sm')} Tout semble complet.</div>`}
 <div class="row sd-ra">${dups?`<button class="btn" id="dedupe">${ic('layers','sm')} Supprimer les doublons</button>`:''}<button class="btn ghost" id="restart">${ic('left','sm')} Recommencer</button><span class="grow"></span><button class="btn primary lg" id="create" ${items.length?'':'disabled'}>${ic('check')} Créer la partie</button></div>
 ${!items.length&&r.raw?`<div class="sd-warn">${ic('info','sm')}<span>Aucune question reconnue. S’il s’agit d’un cours ou d’un texte, tu peux demander à l’IA d’en tirer des questions.</span><button class="btn sm primary" id="toai">${ic('sparkles','sm')} Générer avec l’IA</button></div>`:''}
 <div class="sd-rtable">${items.slice(0,400).map(q=>`<div class="sd-rr ${badIds.has(q.id)?'miss':''}" id="rr-${esc(q.id)}" data-k="${q._k}" data-id="${esc(q.id)}"><span class="badge">${lab[q._k]}</span>${inp('cat',q._cat||q.cat,'Catégorie','sd-cat')}${q._k==='face'?`<div class="sd-clues">${[0,1,2,3].map(k=>`<input class="input" data-clue="${k}" value="${esc((q.clues||[])[k]||'')}" placeholder="Indice ${k+1}">`).join('')}</div>`:ta('q',q.q,'Question',2)}${inp('a',q.a,'Réponse manquante : à compléter')}${inp('alt',altTxt(q.alt),'Variantes (|)')}${q._k==='jeo'?inp('value',q.value,'Valeur'):q._k==='nine'?inp('diff',q.diff,'Difficulté 1-3'):''}${q.src?`<small class="tiny">${esc(q.src)}</small>`:''}<button class="btn xs ghost icon" data-rm aria-label="Retirer">${ic('x','sm')}</button></div>`).join('')}${items.length>400?`<p class="tiny">… et ${items.length-400} autres questions, modifiables dans l’éditeur.</p>`:''}</div>`,'Studio');
 const find=(k,id)=>k==='jeo'?r.cats.flatMap(c=>c.items).find(q=>q.id===id):r[k].find(q=>q.id===id);
 const T=page.querySelector('.sd-rtable');
 T.addEventListener('input',e=>{const t=e.target,row=t.closest('[data-id]'),q=find(row.dataset.k,row.dataset.id);if(!q)return;
  if(t.dataset.clue!==undefined){q.clues[+t.dataset.clue]=t.value}else{const f=t.dataset.f;
   if(f==='alt')q.alt=t.value.split('|').map(x=>x.trim()).filter(Boolean);
   else if(f==='cat'&&row.dataset.k==='jeo'){const from=r.cats.find(c=>c.items.includes(q)),name=t.value.trim()||'Catégorie';if(from.name!==name){clearTimeout(SD.mt);SD.mt=setTimeout(()=>{from.items.splice(from.items.indexOf(q),1);let to=r.cats.find(c=>c.name===name);if(!to){to={id:uidS(),name,items:[]};r.cats.push(to)}to.items.push(q);r.cats=r.cats.filter(c=>c.items.length)},600)}}
   else if(f==='value'||f==='diff')q[f]=parseInt(t.value)||0;else q[f]=t.value}
  r.issues=QI.review(r);row.classList.toggle('miss',r.issues.some(i=>i.id===q.id))});
 T.addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;const row=b.closest('[data-id]'),k=row.dataset.k,id=row.dataset.id;if(k==='jeo')r.cats.forEach(c=>c.items=c.items.filter(q=>q.id!==id));else r[k]=r[k].filter(q=>q.id!==id);r.issues=QI.review(r);sReview()});
 page.querySelectorAll('[data-goto]').forEach(a=>a.onclick=e=>{e.preventDefault();const el=$('rr-'+a.dataset.goto);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('flash');const f=el.querySelector('[data-f="a"]');f&&f.focus()}});
 page.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{const g=b.dataset.sw;if(g===r.game)return;
  if(g==='jeopardy'){const all=[...r.nine,...r.suite];r.cats=[];all.forEach(q=>{const k=q.cat||'Catégorie';let c=r.cats.find(x=>x.name===k);if(!c){c={id:uidS(),name:k,items:[]};r.cats.push(c)}c.items.push({id:q.id,value:(c.items.length+1)*100,q:q.q,a:q.a,alt:q.alt,hint:'',media:'',src:q.src})});r.nine=[];r.suite=[];r.face=[]}
  else{r.nine=r.cats.flatMap(c=>c.items.map(it=>({id:it.id,cat:c.name,q:it.q,a:it.a,alt:it.alt,diff:Math.min(3,Math.max(1,Math.ceil((it.value||200)/200))),pts:Math.min(3,Math.max(1,Math.ceil((it.value||200)/200))),src:it.src})));r.cats=[]}
  r.game=g;r.issues=QI.review(r);sReview()});
 if($('dedupe'))$('dedupe').onclick=()=>{QI.dedupe(r);toast('Doublons supprimés','good');sReview()};
 $('restart').onclick=()=>{SD.imp=null;go('studio',fromAI?'ai':'import')};
 if($('toai'))$('toai').onclick=()=>{SD.aiDoc={name:r.from,text:r.raw};SD.imp=null;go('studio','ai')};
 $('create').onclick=()=>{const b=$('create');b.disabled=true;const c=QI.toCreation(r,{source:fromAI?'ai':'import'});if(r.title)c.title=r.title;if(r.desc)c.desc=r.desc;sCreateFrom(c,fromAI?'ai':'import').then(()=>{SD.imp=null}).catch(e=>{b.disabled=false;toast(e.message,'bad')})};
}

/* ---------- génération par IA ---------- */
function sAI(){
 const a=SD.ai,F=SD.aiForm||(SD.aiForm={game:'qpuc',prompt:'',theme:'',cats:6,per:5,diff:'mélangée',audience:'adultes, soirée entre amis',lang:'français',tone:'convivial'});
 const EX=['Crée-moi un Jeopardy sur le football avec six catégories et cinq questions par catégorie.','Crée-moi une partie de Question pour une Croquette sur Marvel et Disney.','Crée-moi un quiz difficile sur la finance et les investissements.','Crée-moi un quiz sur les années 2000.'];
 sShell(`<div class="sd-head"><span class="badge g">${ic('sparkles','sm')} IA</span><h1>Générer une partie avec l’IA</h1><p class="lead">Décris ce que tu veux en une phrase. L’IA prépare une partie complète que tu relis et corriges avant de l’enregistrer.</p></div>
 ${a&&!a.enabled?`<div class="sd-warn">${ic('alert','sm')}<span>La génération par IA n’est pas encore activée sur ce site : l’administrateur doit ajouter une clé API sur le serveur. En attendant, utilise les modèles ou l’import.</span></div>`:a?`<p class="tiny">${ic('info','sm')} Il te reste <b>${a.left}</b> génération${a.left>1?'s':''} aujourd’hui (limite de ${a.perDay} par jour et par joueur).</p>`:''}
 <form class="sd-aif" id="aif">
  <div class="field"><span>Jeu</span><div class="seg">${['qpuc','jeopardy'].map(g=>`<button type="button" data-ag="${g}" aria-pressed="${F.game===g}">${GNAME[g]}</button>`).join('')}</div></div>
  <label class="field"><span>Ta demande</span><textarea class="input" id="ap" rows="3" maxlength="1500" placeholder="Ex. ${esc(EX[0])}">${esc(F.prompt)}</textarea></label>
  <div class="chips">${EX.map(x=>`<button type="button" class="chip" data-ex="${esc(x)}">${esc(x.replace('Crée-moi ','').slice(0,48))}…</button>`).join('')}</div>
  <div class="sd-agrid">
   <label class="field"><span>Thème</span><input class="input" id="at" value="${esc(F.theme)}" placeholder="Facultatif"></label>
   <label class="field"><span>${F.game==='jeopardy'?'Catégories':'Catégories du 4 à la suite'}</span><input class="input" id="ac" type="number" min="1" max="${F.game==='jeopardy'?8:6}" value="${F.cats}"></label>
   ${F.game==='jeopardy'?`<label class="field"><span>Questions par catégorie</span><input class="input" id="an" type="number" min="1" max="6" value="${F.per}"></label>`:`<label class="field"><span>Questions « 9 points »</span><input class="input" id="an9" type="number" min="5" max="40" value="${F.nine||20}"></label>`}
   <label class="field"><span>Difficulté</span><select class="input" id="ad">${['facile','moyenne','difficile','mélangée'].map(x=>`<option ${F.diff===x?'selected':''}>${x}</option>`).join('')}</select></label>
   <label class="field"><span>Public</span><select class="input" id="aa">${['adultes, soirée entre amis','famille avec enfants','enfants','connaisseurs exigeants','collègues de travail'].map(x=>`<option ${F.audience===x?'selected':''}>${x}</option>`).join('')}</select></label>
   <label class="field"><span>Langue</span><select class="input" id="al">${['français','anglais','espagnol'].map(x=>`<option ${F.lang===x?'selected':''}>${x}</option>`).join('')}</select></label>
   <label class="field"><span>Ton</span><select class="input" id="ao">${['convivial','humoristique','sérieux','pédagogique'].map(x=>`<option ${F.tone===x?'selected':''}>${x}</option>`).join('')}</select></label>
  </div>
  <div class="field"><span>À partir d’un document (facultatif)</span>${SD.aiDoc?`<div class="sd-doc">${ic('book','sm')}<b>${esc(SD.aiDoc.name||'Document')}</b><small>${Math.round(SD.aiDoc.text.length/1000)} 000 caractères${SD.aiDoc.text.length>60000?' (les 60 000 premiers seront utilisés)':''}</small><button type="button" class="btn xs ghost" id="adx">${ic('x','sm')} Retirer</button></div>`:`<label class="btn sm" style="width:max-content">${ic('upload','sm')} Choisir un PDF, Word ou texte<input type="file" id="af" accept=".pdf,.docx,.txt,.md" hidden></label>`}<small class="tiny">Le texte du document est envoyé à l’IA uniquement pour cette génération. Les questions citent la page quand c’est possible.</small></div>
  <div class="row"><button class="btn primary lg" id="ago" ${a&&(!a.enabled||!a.left)?'disabled':''}>${ic('sparkles')} Générer</button><span class="tiny" id="ast"></span></div>
 </form>`,'Studio');
 const sync=()=>{F.prompt=$('ap').value;F.theme=$('at').value;F.cats=+$('ac').value||F.cats;if($('an'))F.per=+$('an').value||F.per;if($('an9'))F.nine=+$('an9').value||20;F.diff=$('ad').value;F.audience=$('aa').value;F.lang=$('al').value;F.tone=$('ao').value};
 page.querySelectorAll('[data-ag]').forEach(b=>b.onclick=()=>{sync();F.game=b.dataset.ag;sAI()});
 page.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{$('ap').value=b.dataset.ex;if(/jeopardy/i.test(b.dataset.ex)){sync();F.game='jeopardy';sAI()}});
 if($('af'))$('af').onchange=e=>{const f=e.target.files[0];if(!f)return;$('ast').textContent='Lecture du document…';QI.read(f).then(d=>{if(d.kind!=='text')throw new Error('Choisis un PDF, un Word ou un texte');sync();SD.aiDoc={name:f.name,text:d.text};sAI()}).catch(err=>{$('ast').textContent='';toast(err.message,'bad')})};
 if($('adx'))$('adx').onclick=()=>{sync();SD.aiDoc=null;sAI()};
 $('aif').onsubmit=e=>{e.preventDefault();sync();if(!F.prompt.trim()&&!F.theme.trim()&&!SD.aiDoc)return toast('Écris une demande ou un thème','bad');
  const b=$('ago');b.disabled=true;b.innerHTML=`<span class="spin" style="width:18px;height:18px"></span> Génération en cours…`;$('ast').textContent='Cela prend souvent 20 à 60 secondes.';
  sapi('ai',{game:F.game,prompt:F.prompt,theme:F.theme,cats:F.cats,per:F.per,nine:F.nine||20,suite:Math.max(6,F.cats*6),face:8,diff:F.diff,audience:F.audience,lang:F.lang,tone:F.tone,doc:SD.aiDoc?SD.aiDoc.text:''})
   .then(out=>{SD.ai=null;const r=QI.parse({kind:'json',text:JSON.stringify(out)},F.game);r.source='ai';r.title=out.title||r.title;r.desc=out.desc||'';if(out.jset&&out.jset.final)r.jset={final:out.jset.final};SD.imp=r;SD.imp.from='IA';go('studio','import')})
   .catch(err=>{toast(err.message,'bad');b.disabled=false;b.innerHTML=`${ic('sparkles')} Générer`;$('ast').textContent=''});
 };
 if(!a)sapi('mine').then(j=>{SD.list=j.list;SD.status=j.status;SD.ai=j.ai;if(VIEW.id==='ai'){sync();sAI()}}).catch(()=>{});
}

/* ---------- parties prédéfinies ---------- */
function sPresets(){
 sShell(`<div class="sd-head"><span class="badge g">${ic('grid','sm')} Prêtes à jouer</span><h1>Parties prédéfinies</h1><p class="lead">Lance une partie en un clic : un salon s’ouvre, tu partages le code et c’est parti.</p></div><div id="pre"><div class="loading"><span class="spin"></span>Chargement…</div></div>`,'Studio');
 fetch('/api/studio/presets').then(r=>r.json()).then(j=>{
  $('pre').innerHTML=`<section class="sd-sec"><div class="sec-head"><h2>${ic('buzzer')} Question pour une Croquette</h2><span class="tiny">${j.themes.reduce((a,t)=>a+t.q,0)} questions · 3 niveaux par thème</span></div>
  <div class="sd-themes"><button class="sd-theme all" data-qt="Tout">${ic('sparkles')}<b>Tous les thèmes</b><small>Partie classique en 3 manches</small></button>${j.themes.map(t=>`<button class="sd-theme" data-qt="${esc(t.name)}">${ic(QP_ICO[t.id]||'layers')}<b>${esc(t.name)}</b><small>${t.q} questions · ${t.f} face-à-face</small></button>`).join('')}</div></section>
  <section class="sd-sec"><div class="sec-head"><h2>${ic('tv')} Jeopardy</h2></div><div class="sd-themes">${j.jeopardy.filter(b=>!b.pack).map(b=>`<button class="sd-theme" data-jb="${esc(b.id)}">${ic(b.bank?'grid':'star')}<b>${esc(b.name)}</b><small>${esc(b.cats.slice(0,4).join(' · '))}${b.cats.length>4?'…':''}</small></button>`).join('')}</div></section>`;
  page.querySelectorAll('[data-qt]').forEach(b=>b.onclick=()=>playWith('qpuc',{theme:b.dataset.qt,pack:''}));
  page.querySelectorAll('[data-jb]').forEach(b=>b.onclick=()=>playWith('jeopardy',{board:b.dataset.jb}));
 }).catch(()=>{$('pre').innerHTML='<p class="err">Chargement impossible.</p>'});
}

/* ---------- création partagée ---------- */
function sShared(id){
 sShell('<div class="loading"><span class="spin"></span>Chargement…</div>','Studio');
 sapi('get',{id}).then(c=>{const s=c.summary;
  sShell(`<div class="sd-share">${artThumb(c,'big')}<div><span class="badge">${esc(GNAME[c.game])}</span><h1>${esc(c.title)}</h1>${c.desc?`<p class="lead">${esc(c.desc)}</p>`:''}<p class="tiny">${s.author?'par '+esc(s.author)+' · ':''}${plural(s.count,'question')} · jouée ${s.plays} fois</p>${s.visibility==='public'?stars(s.rating,s.votes):''}
  <div class="row" style="margin-top:16px"><button class="btn primary lg" id="shp">${ic('play')} Jouer cette partie</button>${c.mine?`<button class="btn lg" id="she">${ic('edit')} Modifier</button>`:`<button class="btn lg" id="shd">${ic('layers')} Dupliquer pour la personnaliser</button><button class="btn lg ghost icon" id="shf" aria-label="Ajouter aux favoris">${ic('heart')}</button>`}</div></div></div>`,'Studio');
  $('shp').onclick=()=>playPack(c);
  if($('she'))$('she').onclick=()=>go('studio','edit/'+c.id);
  if($('shd'))$('shd').onclick=()=>sapi('dup',{id:c.id}).then(x=>{toast('Copie créée dans tes créations','good');go('studio','edit/'+x.id)}).catch(e=>toast(e.message,'bad'));
  if($('shf'))$('shf').onclick=()=>sapi('fav',{id:c.id,on:true}).then(()=>{SD.list=null;toast('Ajoutée à tes favoris','good')}).catch(e=>toast(e.message,'bad'));
 }).catch(e=>sShell(`<div class="sd-empty">${ic('lock','xl')}<p>${esc(e.message)}</p></div>`,'Studio'));
}
addEventListener('beforeunload',()=>{if(SD.cur&&SD.saveT)sSave()});
