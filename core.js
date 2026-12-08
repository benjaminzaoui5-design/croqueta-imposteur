/* La Croqueta — cœur de l'interface : état, connexion, accueil, pages de jeu, salons */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const jget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let token=store.get('croq-token');if(!token){token=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);store.set('croq-token',token)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Bonhommes croquettes ---------- */
const TINTS=[['#e9a23b','Doré'],['#f9d71c','Jaune'],['#f08a3c','Orange'],['#f08a8a','Rose'],['#b9a4f0','Violet'],['#7fc8f8','Bleu'],['#9ad08a','Vert'],['#c9ced6','Argent']];
const FACES=[['smile','Content'],['wink','Clin d’œil'],['sus','Suspect'],['shock','Choqué']];
const HATS=[['none','Rien'],['cap','Casquette'],['crown','Couronne'],['headset','Casque gamer'],['chef','Toque'],['spy','Chapeau d’espion']];
const okAv=a=>({tint:TINTS.some(t=>t[0]===a?.tint)?a.tint:'#e9a23b',face:FACES.some(t=>t[0]===a?.face)?a.face:'smile',hat:HATS.some(t=>t[0]===a?.hat)?a.hat:'none'});
let MYAV=okAv(jget('croq-avatar',null)||{tint:TINTS[Math.floor(Math.random()*8)][0],face:'smile',hat:'cap'});
function shade(hex){const n=parseInt(hex.slice(1),16),f=x=>Math.round(x*.62);return '#'+((1<<24)+(f(n>>16&255)<<16)+(f(n>>8&255)<<8)+f(n&255)).toString(16).slice(1)}
function avSVG(a,size,bounce=true){
 a=okAv(a);const t=a.tint,s=shade(t),f=a.face,h=a.hat;
 let o=`<svg viewBox="0 0 120 140" width="${size}" height="${Math.round(size*140/120)}" style="overflow:visible;display:block" aria-hidden="true">`+
 `<ellipse cx="60" cy="134" rx="34" ry="5" fill="#000" opacity=".18"/><ellipse cx="44" cy="128" rx="10" ry="6" fill="${s}"/><ellipse cx="76" cy="128" rx="10" ry="6" fill="${s}"/>`+
 `<path d="M22 84Q8 80 10 68M98 84Q112 80 110 68" stroke="${s}" stroke-width="7" fill="none" stroke-linecap="round"/>`+
 `<rect x="22" y="28" width="76" height="98" rx="38" fill="${t}" stroke="${s}" stroke-width="4"/><rect x="32" y="36" width="14" height="40" rx="7" fill="#fff" opacity=".28"/>`+
 `<g fill="${s}"><circle cx="40" cy="100" r="2.6"/><circle cx="78" cy="96" r="2.4"/><circle cx="66" cy="112" r="2.2"/><circle cx="84" cy="54" r="2.2"/><circle cx="50" cy="114" r="1.8"/></g><g class="eyes">`;
 if(f==='sus')o+=`<path d="M39 64h18M63 64h18" stroke="#061a33" stroke-width="4" stroke-linecap="round"/><circle cx="52" cy="68" r="3.5" fill="#061a33"/><circle cx="76" cy="68" r="3.5" fill="#061a33"/>`;
 else if(f==='wink')o+=`<circle cx="48" cy="66" r="9" fill="#fff"/><circle cx="50" cy="67" r="4.5" fill="#061a33"/><path d="M64 67q8-7 16 0" stroke="#061a33" stroke-width="4" fill="none" stroke-linecap="round"/>`;
 else o+=`<circle cx="48" cy="66" r="9" fill="#fff"/><circle cx="72" cy="66" r="9" fill="#fff"/><circle cx="50" cy="67" r="4.5" fill="#061a33"/><circle cx="74" cy="67" r="4.5" fill="#061a33"/>`;
 o+='</g>';
 o+=f==='shock'?`<ellipse cx="60" cy="88" rx="6" ry="7" fill="#061a33"/>`:f==='sus'?`<path d="M50 88h20" stroke="#061a33" stroke-width="4" stroke-linecap="round"/>`:`<path d="M48 84Q60 94 72 84" stroke="#061a33" stroke-width="4" fill="none" stroke-linecap="round"/>`;
 if(h==='cap')o+=`<path d="M28 40Q60 6 92 40Z" fill="#0c3a6b"/><path d="M86 38Q104 36 110 44L88 44Z" fill="#0c3a6b"/><circle cx="60" cy="20" r="4" fill="#f9d71c"/>`;
 if(h==='crown')o+=`<path d="M36 32L40 12L52 24L60 8L68 24L80 12L84 32Z" fill="#f9d71c" stroke="#b8860b" stroke-width="2.5" stroke-linejoin="round"/>`;
 if(h==='headset')o+=`<path d="M24 60Q24 14 60 14Q96 14 96 60" stroke="#061a33" stroke-width="6" fill="none"/><rect x="14" y="54" width="14" height="22" rx="6" fill="#0c3a6b"/><rect x="92" y="54" width="14" height="22" rx="6" fill="#0c3a6b"/>`;
 if(h==='chef')o+=`<rect x="38" y="20" width="44" height="14" rx="3" fill="#fff" stroke="#cfcfcf" stroke-width="2"/><circle cx="44" cy="14" r="11" fill="#fff"/><circle cx="60" cy="8" r="12" fill="#fff"/><circle cx="76" cy="14" r="11" fill="#fff"/>`;
 if(h==='spy')o+=`<path d="M22 40h76" stroke="#061a33" stroke-width="6" stroke-linecap="round"/><path d="M34 40Q36 14 60 14Q84 14 86 40Z" fill="#1d1d1d"/><rect x="34" y="32" width="52" height="6" fill="#c0263f"/>`;
 return `<span class="av2${bounce&&!reduced?' bob':''}" style="animation-delay:${(Math.random()*2).toFixed(2)}s">${o}</svg></span>`;
}
/* avatar dans une pastille ronde */
const avc=(a,s=40)=>`<span class="avc" style="width:${s}px;height:${s}px">${avSVG(a,Math.round(s*.72),false)}</span>`;

/* ---------- Catalogue des jeux ---------- */
const GAMES={
 imposteur:{name:"L'Imposteur",kind:'room',need:3,players:'3 à 16',modes:['649 associations','3 difficultés','Dernière chance'],ico:'mask',
  tag:"Un mot pour tous, sauf un. Démasquez l'imposteur.",
  pitch:"Tout le monde reçoit le même mot secret, sauf l'imposteur. Écrivez un indice chacun votre tour, puis votez.",
  card:{bg:'#160c24',accent:'#e5484d',ink:'#fff',glow:'rgba(229,72,77,.45)'},
  rules:[["Le mot","Tout le monde reçoit le même mot, sauf l'imposteur qui reçoit un mot proche. Il ne sait pas lui-même qu'il est l'imposteur."],["Les tours","Chacun votre tour, écrivez un mot en lien avec votre mot secret. Tous les mots sont visibles."],["Le vote","À la fin des tours, chacun vote pour l'imposteur. On ne peut pas voter pour soi."],["Mr. White (facultatif)","Mr. White ne reçoit aucun mot et le sait. Il écoute, improvise ses indices et essaie de découvrir le mot des innocents. Avec Mr. White ou plusieurs imposteurs, la partie se joue en éliminations successives : chaque vote élimine un joueur et révèle son rôle. Éliminé, Mr. White a une dernière chance : s'il trouve le mot exact, il gagne seul. Il gagne aussi s'il ne reste plus que lui et un autre joueur."],["La dernière chance","Si l'imposteur est démasqué, il a 15 secondes (réglable) pour deviner le mot exact des autres, en une seule tentative. S'il le trouve, il gagne quand même."],["Victoire","L'imposteur gagne s'il n'est pas le plus voté (égalité en tête comprise) ou s'il réussit sa dernière chance : +3 points. Sinon, chaque autre joueur gagne 1 point."]]},
 jeopardy:{name:'Jeopardy',kind:'room',need:3,players:'1 animateur + 2 à 15',modes:['Plateau au hasard','Plateaux de la commu','Import JeopardyLabs'],ico:'tv',
  tag:"Choisis ta catégorie, buzze le premier, rafle les points.",
  pitch:"Un tableau de thèmes et de questions de 100 à 500 points. L'hôte anime, les autres buzzent.",
  card:{bg:'#071b4d',accent:'#f5c542',ink:'#1a1300',glow:'rgba(47,123,255,.5)'},
  rules:[["L'animateur","L'hôte du salon anime : il voit les réponses, valide ou refuse, et ne marque pas de points."],["Le tableau","Le joueur qui a la main choisit un thème et une valeur. La question s'affiche pour tout le monde."],["Le buzzer","Le premier qui buzze répond. Bonne réponse : il gagne les points et prend la main. Mauvaise : il les perd et les autres peuvent buzzer."],["Plateaux et casino","Joue un plateau de la commu ou importe le tien depuis JeopardyLabs. Sur le plateau au hasard, des cases Casino font miser à la roulette."]]},
 blindtest:{name:'Blind test',kind:'room',need:1,players:'1 à 16',modes:['Rap FR','Variété','Tubes','Films','Jeux vidéo','Séries'],ico:'headphones',
  tag:"30 secondes de son. Titre, artiste : le plus rapide gagne.",
  pitch:"Des extraits officiels de 30 secondes : rap FR, variété, tubes, films, jeux vidéo, séries et animés.",
  card:{bg:'#120b16',accent:'#ff4d6d',ink:'#fff',glow:'rgba(255,77,109,.45)'},
  rules:[["L'extrait","Un extrait officiel de 30 secondes se lance chez tout le monde en même temps. Montez le son !"],["Musique","Trouvez le titre et l'artiste : 2 points pour le premier qui trouve, 1 point pour les suivants, pour chacun des deux."],["Films, jeux, séries","Trouvez le nom de l'œuvre : 3 points pour le premier, 2 pour les suivants."],["Réponses","Autant d'essais que vous voulez. Fautes légères, accents et majuscules tolérés."]]},
 quiz:{name:'Quiz rapidité',kind:'room',need:1,players:'1 à 16',modes:['Facile','Moyen','Difficile','Mélange'],ico:'bolt',
  tag:"4 réponses, un chrono. La vitesse paie.",
  pitch:"Une question, quatre réponses et un chrono : plus tu réponds vite, plus tu marques.",
  card:{bg:'#11131f',accent:'#ffc312',ink:'#1a1300',glow:'rgba(46,134,255,.45)'},
  rules:[["Le principe","Une question, 4 réponses. Clique sur la bonne avant la fin du chrono."],["Les points","Jusqu'à 500 (facile), 750 (moyen) ou 1000 points (difficile). Plus tu es rapide, plus tu marques."],["La difficulté","L'hôte choisit Facile, Moyen, Difficile ou Mélange, le nombre de questions et le thème."],["Une seule chance","Ta première réponse est la bonne : pas de retour en arrière !"]]},
 langue:{name:'Devine la langue',kind:'hybrid',need:2,players:'Solo ou 2 à 10',modes:['Facile','Intermédiaire','Expert','Survie','Défi du jour'],ico:'globe',
  tag:"Écoute un extrait, trouve la langue parlée.",
  pitch:"Écoute une personne parler et trouve la langue. 72 langues, de vrais locuteurs natifs.",
  card:{bg:'#0c3a6b',accent:'#f9d71c',ink:'#0b1f3a',glow:'rgba(249,215,28,.35)'},
  rules:[["Le principe","Écoute une personne parler et trouve la langue. Réécoute autant que tu veux pendant les 30 secondes."],["Les points","Bonne réponse : 1 000 points, jusqu'à 500 de bonus de rapidité, et un bonus de série."],["Les modes","Facile, Intermédiaire, Expert, Survie et le Défi du jour, le même pour tout le monde."],["Progression","XP, niveaux, succès et classements du jour, de la semaine et de tous les temps."]]},
 qpuc:{name:'Question pour une Croquette',kind:'room',need:1,players:'1 à 12 + présentateur',modes:['Classique 3 manches','Partie rapide','4 à la suite','Duel','Équipes','Entraînement','Présentateur'],ico:'buzzer',isNew:true,
  tag:"Buzzer, 4 à la suite et face-à-face : le grand jeu de culture G.",
  pitch:"Trois manches comme à la télé : 9 points gagnants, 4 à la suite puis le face-à-face final. Avec ou sans présentateur, sur un écran partagé.",
  card:{bg:'#0a1633',accent:'#f2c14e',ink:'#1a1300',glow:'rgba(242,193,78,.4)'},
  rules:[["9 points gagnants","Buzzez pour répondre. Les questions valent 1, 2 ou 3 points. Les premiers à 9 points se qualifient."],["4 à la suite","Chaque qualifié choisit une catégorie et doit enchaîner 4 bonnes réponses en 40 secondes. Une erreur remet la série à zéro."],["Face-à-face","Deux finalistes, des indices du plus dur au plus facile : 4, 3, 2 puis 1 point. Premier à 12 points."],["Présentateur et TV","Un présentateur peut animer, valider les réponses orales et gérer les points. Le plateau s'affiche sur une télé, les téléphones servent de buzzer."]]},
 foodle:{name:'Foodle',kind:'solo',players:'Solo · un plat par jour',modes:['Plat du jour','Entraînement'],ico:'utensils',
  tag:"Un plat mystère par jour. 6 essais pour le trouver.",
  pitch:"Le même plat mystère pour tout le monde. Origine, ingrédient, cuisson : chaque essai te rapproche.",
  card:{bg:'#fbefdc',accent:'#e8743b',ink:'#fff',text:'#3b2a1e',light:true,glow:'rgba(232,116,59,.4)'},
  rules:[["Un plat par jour","Le même plat mystère pour tout le monde, il change chaque nuit à minuit (heure de Paris)."],["6 essais","Propose un plat. Chaque case indique si l'origine, le type, l'ingrédient, la cuisson, la température et le piquant correspondent."],["Les couleurs","Vert : exact. Orange : proche. Rouge : faux. Les flèches disent si le plat est plus ou moins piquant."],["Indices","Un indice après 3 essais ratés, la première lettre après 5."]]},
 rapdle:{name:'Rapdle',kind:'solo',players:'Solo · un rappeur par jour',modes:['Facile','Normal','Difficile'],ico:'mic',
  tag:"Un rappeur mystère par jour. Origine, débuts, style.",
  pitch:"Un rappeur ou groupe francophone mystère chaque jour, par niveau. 6 essais.",
  card:{bg:'#0b0b0b',accent:'#d4ff3a',ink:'#0b0b0b',glow:'rgba(212,255,58,.3)'},
  rules:[["Un rappeur par jour","Un rappeur ou groupe mystère par jour et par niveau, le même pour tout le monde."],["3 niveaux","Facile : les plus connus. Normal : un peu plus large. Difficile : toute la liste."],["Les cases","Origine, débuts (à 3 ans près, la flèche dit plus tôt ou plus tard), format et style."],["Indices","Un indice arrive après quelques essais ratés selon le niveau. 6 essais pour trouver."]]}
};
const ORDER_G=['qpuc','imposteur','jeopardy','blindtest','quiz','langue','foodle','rapdle'];
const GV={},SV={}; // vues des jeux en salon / jeux solo (remplies par les fichiers g-*.js)

/* ---------- État ---------- */
let VIEW={name:'hub',id:null};
let S=null,err='',lastChat=0,tick=null,LIVE=null;
const view=$('view'),page=$('page'),roomwrap=$('roomwrap'),app=$('app'),side=$('side'),au=$('au');
['app','board','roombar','msgs'].forEach(id=>MORPH.attach($(id)));
const socket=io();
/* actions de jeu : identifiant unique (pas de double prise en compte), phase visée (pas d'action appliquée à la
   question suivante après un ralentissement réseau) et accusé de réception du serveur */
let actN=0,slowWarn=0;
const act=(type,data)=>new Promise(res=>{
 const msg={type,data,ph:S?S.phase:null,id:Date.now().toString(36)+(++actN)};
 socket.timeout(6000).emit('act',msg,(e,r)=>{
  if(e){if(Date.now()-slowWarn>8000){slowWarn=Date.now();toast('Connexion lente : ton action n’a pas encore été confirmée','bad')}return res({ok:false,why:'timeout'})}
  res(r||{ok:true});
 });
});
const join=o=>socket.emit(o.ev,{...o,avatar:MYAV,token});
const myName=()=>(store.get('croq-name')||'').trim();

/* ---------- Notifications, fenêtres, effets ---------- */
function toast(t,cls){
 const box=$('toasts'),d=document.createElement('div');d.className='toast '+(cls||'');d.setAttribute('role','status');
 d.innerHTML=(cls==='good'?ic('check'):cls==='bad'?ic('alert'):ic('info'))+'<span>'+esc(t)+'</span>';
 box.appendChild(d);while(box.children.length>3)box.firstChild.remove();
 setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),260)},2600);
}
function modal(html,bind){
 let d=$('dlg');if(d)d.remove();
 d=document.createElement('dialog');d.id='dlg';d.className='modal';d.innerHTML=`<div class="modal-box">${html}</div>`;
 document.body.appendChild(d);d.addEventListener('close',()=>{d.remove();CA.play('ui-close',{bus:'ui',gap:120,vol:.8})});
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 d.showModal();CA.play('ui-open',{bus:'ui',gap:120});bind&&bind(d);return d;
}
function confetti(n=140){
 if(reduced)return;const c=document.createElement('canvas');c.className='confetti';document.body.appendChild(c);
 const W=c.width=innerWidth*devicePixelRatio,H=c.height=innerHeight*devicePixelRatio,x=c.getContext('2d'),cols=['#ffd21f','#ff4d6d','#4c8dff','#2fbf71','#ffffff','#f08a3c'];
 const P=Array.from({length:n},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*W*.018,vy:-Math.random()*H*.02-H*.006,r:(4+Math.random()*6)*devicePixelRatio,c:cols[Math.random()*cols.length|0],a:Math.random()*6,va:(Math.random()-.5)*.3}));
 let t=0;const step=()=>{x.clearRect(0,0,W,H);t++;for(const p of P){p.vy+=H*.0006;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()}if(t<200)requestAnimationFrame(step);else c.remove()};step();
}
function countTo(el,from,to,ms=700){
 if(!el)return;if(reduced||from===to){el.textContent=to;return}
 const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);
}
const fmt=n=>Number(n||0).toLocaleString('fr-FR');

/* ---------- Son (réglage commun : voir audio.js et sons.js) ---------- */
function applyVol(){
 const v=CA.mediaVol();au.volume=v;au.muted=v===0;const lga=$('lgau');if(lga){lga.volume=v;lga.muted=v===0}
 if(typeof SND!=='undefined')SND.bar();
}
$('volb').onclick=()=>{CA.unlock();CA.set('mute',!CA.get('mute'));applyVol()};
$('sndb').onclick=()=>{CA.unlock();SND.panel()};
CA.onChange(()=>{const v=CA.mediaVol();au.volume=v;au.muted=v===0;const lga=$('lgau');if(lga){lga.volume=v;lga.muted=v===0}});
function stopAudio(){try{au.pause()}catch(e){}}
function playTrack(url){
 if(au.dataset.src!==url){au.dataset.src=url;au.src=url;au.currentTime=0}
 applyVol();
 const p=au.play();if(p)p.then(()=>{const b=$('snd');if(b)b.hidden=true}).catch(()=>{const b=$('snd');if(b)b.hidden=false});
 setTimeout(()=>{const b=$('snd');if(b&&au.paused&&S&&S.phase==='play')b.hidden=false},1500);
}

/* ---------- Thème du jeu courant ---------- */
function setTheme(g){document.body.dataset.g=g||'';}

/* ---------- Barre du haut ---------- */
function topbar(){
 if(!$('logo').firstChild)$('logo').innerHTML=LOGO+'<b>La Croqueta</b>';
 $('logo').onclick=()=>{if(S)return toast('Quitte le salon pour revenir à l’accueil');go('hub')};
 const nm=myName();
 const mh=avc(MYAV,32)+`<span>${esc(nm||'Mon profil')}</span>`;if($('mechip')._h!==mh){$('mechip').innerHTML=mh;$('mechip')._h=mh}
 $('mechip').onclick=()=>profileModal();
 $('navgames').setAttribute('aria-current',!S&&VIEW.name==='hub'?'page':'false');
 $('navstudio').setAttribute('aria-current',!S&&VIEW.name==='studio'?'page':'false');
 $('navstudio').onclick=()=>{if(S)return toast('Quitte le salon pour ouvrir le Studio');go('studio')};
 $('navgames').onclick=()=>{if(S)return toast('Quitte le salon pour revenir à l’accueil');go('hub')};
}

/* ---------- Profil : pseudo + bonhomme ---------- */
function creatorHTML(){
 return `<div class="creator"><div class="pv" id="pv">${avSVG(MYAV,110)}</div><div>
 <div class="lbl" style="margin-bottom:6px">Couleur</div><div class="opts">${TINTS.map(([c,l])=>`<button type="button" class="sw" aria-label="${l}" aria-pressed="${MYAV.tint===c}" data-tint="${c}" style="background:${c}"></button>`).join('')}</div>
 <div class="lbl" style="margin-bottom:6px">Visage</div><div class="opts">${FACES.map(([v,l])=>`<button type="button" class="chip" aria-pressed="${MYAV.face===v}" data-face="${v}">${l}</button>`).join('')}</div>
 <div class="lbl" style="margin-bottom:6px">Accessoire</div><div class="opts">${HATS.map(([v,l])=>`<button type="button" class="chip" aria-pressed="${MYAV.hat===v}" data-hat="${v}">${l}</button>`).join('')}<button type="button" class="chip" id="rnd">${ic('dice','sm')} Au hasard</button></div>
 </div></div>`;
}
function bindCreator(root,onChange){
 const up=p=>{MYAV=okAv({...MYAV,...p});jset('croq-avatar',MYAV);root.querySelector('#pv').innerHTML=avSVG(MYAV,110);
  root.querySelectorAll('[data-tint]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tint===MYAV.tint));root.querySelectorAll('[data-face]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.face===MYAV.face));root.querySelectorAll('[data-hat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hat===MYAV.hat));onChange&&onChange()};
 root.querySelectorAll('[data-tint]').forEach(b=>b.onclick=()=>up({tint:b.dataset.tint}));
 root.querySelectorAll('[data-face]').forEach(b=>b.onclick=()=>up({face:b.dataset.face}));
 root.querySelectorAll('[data-hat]').forEach(b=>b.onclick=()=>up({hat:b.dataset.hat}));
 root.querySelector('#rnd').onclick=()=>up({tint:TINTS[Math.random()*8|0][0],face:FACES[Math.random()*4|0][0],hat:HATS[Math.random()*6|0][0]});
}
/* ouvre le profil ; then() est appelé avec le pseudo une fois validé */
function profileModal(then){
 modal(`<div class="modal-head">${ic('user','lg')}<h2>${then?'Avant de jouer':'Mon profil'}</h2><button class="btn icon sm ghost" id="mx" aria-label="Fermer">${ic('x')}</button></div>
 <label class="field" style="margin-bottom:16px"><span>Ton pseudo</span><input class="input" id="pnm" maxlength="16" autocomplete="nickname" value="${esc(myName())}" placeholder="Ex. Benji" enterkeyhint="done"></label>
 ${creatorHTML()}<p class="err" id="perr"></p>
 <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn primary" id="pok">${then?'Continuer':'Enregistrer'} ${ic('arrow','sm')}</button></div>`,d=>{
  bindCreator(d);d.querySelector('#mx').onclick=()=>d.close();
  const ok=()=>{const v=d.querySelector('#pnm').value.trim();if(!v){d.querySelector('#perr').textContent='Choisis un pseudo.';d.querySelector('#pnm').focus();return}store.set('croq-name',v);d.close();topbar();if(then)then(v);else if(!S)render()};
  d.querySelector('#pok').onclick=ok;d.querySelector('#pnm').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok()}};
  if(!myName())d.querySelector('#pnm').focus();
 });
}
const withName=fn=>{const n=myName();if(n)fn(n);else profileModal(fn)};

/* ---------- Navigation ---------- */
function go(name,id,push=true){
 if(VIEW.name==='studio'&&typeof SD!=='undefined'&&SD.cur&&SD.saveT){clearTimeout(SD.saveT);SD.saveT=0;sSave()}
 if(!(name==='studio'&&String(id||'').startsWith('edit/'))&&typeof SD!=='undefined')SD.cur=null;
 VIEW={name,id:id||null};
 if(push){try{history.pushState(null,'',name==='hub'?location.pathname:'#/'+name+(id?'/'+id:''))}catch(e){}}
 render();window.scrollTo({top:0,behavior:'instant'});
}
function routeFromHash(){
 const h=(location.hash||'').replace('#','');
 if(/^[A-Za-z]{4}$/.test(h))return {name:'hub',code:h.toUpperCase()};
 const m=h.match(/^\/(game|play)\/([a-z]+)/);
 if(m&&GAMES[m[2]])return {name:m[1],id:m[2]};
 const tvm=h.match(/^\/tv\/([A-Za-z]{4})/);if(tvm)return {name:'tv',code:tvm[1].toUpperCase()};
 const st=h.match(/^\/(studio)(?:\/(.+))?/);if(st)return {name:'studio',id:st[2]||null};
 return {name:'hub'};
}
addEventListener('popstate',()=>{if(S)return;const r=routeFromHash();VIEW={name:r.name,id:r.id||null};render()});

/* ---------- Rendu principal ---------- */
function render(){
 topbar();if(typeof SND!=='undefined')setTimeout(SND.nav,0);
 if(S)return renderRoom();
 clearInterval(tick);
 if(VIEW.name==='tv'){setTheme('');page.hidden=false;roomwrap.hidden=true;page.innerHTML=`<div class="tv-wait"><span class="spin"></span><p>Connexion à l’écran du salon <b>${esc(VIEW.code||'')}</b>…</p><p class="tiny">${esc(err)}</p></div>`;return}
 roomwrap.hidden=true;page.hidden=false;document.body.classList.remove('in-room');
 if(VIEW.name==='game'&&GAMES[VIEW.id]){const g=GAMES[VIEW.id];if(g.kind==='solo'||g.kind==='hybrid')return soloView(VIEW.id);return gamePage(VIEW.id)}
 if(VIEW.name==='play'&&SV[VIEW.id])return soloView(VIEW.id);
 if(VIEW.name==='studio'&&window.studioView)return studioView(VIEW.id);
 hub();
}

/* ---------- Accueil ---------- */
function gameCard(id,i){
 const g=GAMES[id],c=g.card,hot=LIVE&&LIVE.popular&&LIVE.popular.includes(id);
 const live=LIVE&&LIVE.rooms&&LIVE.rooms[id];
 return `<button type="button" class="gcard ${c.light?'light':''}" data-open="${id}" data-g="${id}" style="--c-bg:${c.bg};--c-accent:${c.accent};--c-accent-ink:${c.ink};--c-text:${c.text||'#fff'};--c-glow:${c.glow};animation-delay:${i*.05}s" aria-label="${esc(g.name)} : ${esc(g.tag)}">
  <div class="art">${ART[id]()}</div>
  ${g.isNew?`<span class="hot new">${ic('sparkles','sm')} Nouveau</span>`:hot?`<span class="hot">${ic('flame','sm')} Populaire</span>`:''}
  <span class="go">${g.kind==='solo'?'Jouer':'Lancer'} ${ic('arrow','sm')}</span>
  <div class="body"><h3>${esc(g.name)}</h3><p class="desc">${esc(g.tag)}</p>
  <div class="meta"><span>${ic('users','sm')}${esc(g.players)}</span>${live?`<span>${ic('chat','sm')}${live} salon${live>1?'s':''} en cours</span>`:''}${g.modes.slice(0,2).map(m=>`<span>${esc(m)}</span>`).join('')}</div></div></button>`;
}
function heroArt(){
 const tiles=[['imposteur',-10,8,6],['jeopardy',8,52,-4],['blindtest',56,4,8],['langue',62,52,-6]];
 return `<div class="hero-art"><div class="ha-tiles">${tiles.map(([g,x,y,r],i)=>`<div class="ha-tile" style="left:${x}%;top:${y}%;--r:${r}deg;animation-delay:${i*.6}s">${ART[g]()}</div>`).join('')}</div>
 <div class="ha-crew">${avSVG(MYAV,120)}${avSVG({tint:'#7fc8f8',face:'wink',hat:'headset'},96)}${avSVG({tint:'#f08a8a',face:'sus',hat:'spy'},96)}</div></div>`;
}
function hub(){
 setTheme('');
 const hash=routeFromHash().code||'';
 const pub=(LIVE&&LIVE.publicRooms)||[];
 page.innerHTML=`<div class="view-in">
 <section class="hero"><div>
  <span class="badge g" style="margin-bottom:14px">${ic('gamepad','sm')} Les jeux de la communauté La Croqueta</span>
  <h1>Ce soir,<br>on joue <em>à quoi&nbsp;?</em></h1>
  <p class="lead">Des jeux de soirée entre amis, chacun sur son téléphone ou son PC. Crée un salon en deux clics, partage le code, c'est parti.</p>
  <form class="joinbox" id="jf"><label class="sr" for="cd">Code du salon</label><input class="input code" id="cd" maxlength="4" placeholder="CODE" value="${esc(hash)}" autocomplete="off" autocapitalize="characters" enterkeyhint="go"><button class="btn primary lg">${ic('join')} Rejoindre</button></form>
  <p class="err">${esc(err)}</p>
  <div class="live-strip">${LIVE?`<span class="badge live">${LIVE.online} joueur${LIVE.online>1?'s':''} en ligne</span><span class="badge">${ic('grid','sm')} ${LIVE.roomCount} salon${LIVE.roomCount>1?'s':''} ouvert${LIVE.roomCount>1?'s':''}</span>`:''}</div>
 </div>${heroArt()}</section>
 ${pub.length?`<section style="margin-bottom:30px"><div class="sec-head"><h2>Parties publiques en attente</h2></div><div class="pubrooms" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px">${pub.map(r=>`<button type="button" data-room="${esc(r.code)}">${ic(GAMES[r.game]?.ico||'gamepad')}<span class="grow"><b>${esc(GAMES[r.game]?.name||r.game)}</b><br><small class="muted">Salon de ${esc(r.host)} · ${r.players}/${r.max}</small></span>${ic('arrow','sm')}</button>`).join('')}</div></section>`:''}
 <section class="hub-studio"><div class="hs-art">${ART.studio()}</div><div class="hs-txt"><span class="badge g">${ic('wand','sm')} Nouveau</span><h2>Croqueta Studio</h2><p>Crée tes propres parties de Question pour une Croquette et de Jeopardy : éditeur visuel, import de fichiers Excel, Word ou PDF, modèles à remplir et génération par IA.</p><div class="row"><button class="btn primary" id="hubstudio">${ic('edit','sm')} Ouvrir le Studio</button><button class="btn ghost" id="hubpre">${ic('grid','sm')} Parties prêtes à jouer</button></div></div></section>
 <section><div class="sec-head"><h2>Tous les jeux</h2><span class="tiny">${ORDER_G.length} jeux · nouveautés régulières</span></div>
 <div class="games">${ORDER_G.map(gameCard).join('')}</div></section></div>`;
 page.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>go('game',b.dataset.open));
 $('hubstudio').onclick=()=>go('studio');$('hubpre').onclick=()=>go('studio','presets');
 page.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>withName(n=>join({ev:'join',code:b.dataset.room,name:n})));
 const jf=$('jf');jf.onsubmit=e=>{e.preventDefault();const c=$('cd').value.trim().toUpperCase();if(c.length!==4){err='Le code fait 4 lettres.';return render()}withName(n=>join({ev:'join',code:c,name:n}))};
 $('cd').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'')};
}

/* ---------- Page d'un jeu en salon ---------- */
function gamePage(id){
 const g=GAMES[id];setTheme(id);
 const pub=((LIVE&&LIVE.publicRooms)||[]).filter(r=>r.game===id);
 const nm=myName();
 page.innerHTML=`<div class="view-in"><button class="back" id="bk">${ic('left','sm')} Tous les jeux</button>
 <div class="gl"><div><div class="gl-hero"><div class="art">${ART[id]()}</div><div class="txt"><span class="badge" style="background:rgba(0,0,0,.45);color:#fff">${ic('users','sm')} ${esc(g.players)}</span><h1>${esc(g.name)}</h1><p>${esc(g.pitch)}</p></div></div>
 <div class="steps">${g.rules.map((r,i)=>`<div class="step rise" style="animation-delay:${i*.06}s"><span class="n">${i+1}</span><h4>${esc(r[0])}</h4><p>${esc(r[1])}</p></div>`).join('')}</div></div>
 <aside class="card panel-play"><div class="who">${avc(MYAV,52)}<div class="grow" style="min-width:0"><label class="sr" for="nm">Pseudo</label><input class="input" id="nm" maxlength="16" placeholder="Ton pseudo" value="${esc(nm)}" autocomplete="nickname" style="min-height:42px"></div><button class="btn icon sm ghost" id="edav" aria-label="Modifier mon bonhomme">${ic('edit','sm')}</button></div>
 <button class="btn primary lg block" id="cr">${ic('plus')} Créer un salon privé</button>
 <button class="btn block" id="qk" style="margin-top:10px">${ic('users')} Rejoindre une partie publique</button>
 ${id==='qpuc'?`<button class="btn block ghost" id="solo" style="margin-top:10px">${ic('target')} S’entraîner seul</button>`:''}
 <div class="or">ou avec un code</div>
 <form id="jf" class="row" style="flex-wrap:nowrap"><label class="sr" for="cd">Code du salon</label><input class="input code" id="cd" maxlength="4" placeholder="CODE" autocomplete="off" style="flex:1"><button class="btn">${ic('join')}<span class="sr">Rejoindre</span></button></form>
 <p class="err">${esc(err)}</p>
 ${id==='qpuc'||id==='jeopardy'?`<div class="or">Ta partie</div><div class="gp-studio">${[['presets','grid','Prédéfinie'],['new/'+id,'edit','Créer'],['import','upload','Importer'],['ai','sparkles','Générer par IA'],['','layers','Mes créations'],['lib','globe','Partagées']].map(([r,i,l])=>`<button type="button" data-st="${r}">${ic(i,'sm')}<span>${l}</span></button>`).join('')}</div>`:''}
 ${pub.length?`<div class="or">Salons publics</div><div class="pubrooms">${pub.map(r=>`<button type="button" data-room="${esc(r.code)}">${avc(r.avatar,32)}<span class="grow">Salon de <b>${esc(r.host)}</b><br><small class="muted">${r.players}/${r.max} joueurs</small></span>${ic('arrow','sm')}</button>`).join('')}</div>`:''}
 </aside></div></div>`;
 $('bk').onclick=()=>go('hub');
 page.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const r=b.dataset.st;if(r==='lib'){if(typeof SD!=='undefined'){SD.libGame=id;SD.lib=null}go('studio')}else if(r===''){if(typeof SD!=='undefined')SD.filter='all';go('studio')}else{if(r==='import'&&typeof SD!=='undefined')SD.imp=null;go('studio',r)}});
 const nmv=()=>{const v=$('nm').value.trim();if(!v){err='Choisis un pseudo.';$('nm').focus();toast('Choisis un pseudo','bad');return null}store.set('croq-name',v);topbar();return v};
 $('nm').onchange=()=>{const v=$('nm').value.trim();if(v){store.set('croq-name',v);topbar()}};
 $('edav').onclick=()=>profileModal();
 $('cr').onclick=()=>{const n=nmv();if(n)join({ev:'create',game:id,name:n,isPublic:false})};
 $('qk').onclick=()=>{const n=nmv();if(n)join({ev:'quick',game:id,name:n})};
 if($('solo'))$('solo').onclick=()=>{const n=nmv();if(n){autoSolo=true;join({ev:'create',game:id,name:n,isPublic:false})}};
 $('jf').onsubmit=e=>{e.preventDefault();const n=nmv();const c=$('cd').value.trim().toUpperCase();if(!n)return;if(c.length!==4){toast('Le code fait 4 lettres','bad');return}join({ev:'join',code:c,name:n})};
 $('cd').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'')};
 page.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{const n=nmv();if(n)join({ev:'join',code:b.dataset.room,name:n})});
}
/* jeux solo (Foodle, Rapdle) et hybrides (Devine la langue) : la vue vit dans la coque de jeu */
function soloView(id){
 setTheme(id);page.hidden=true;roomwrap.hidden=false;roomwrap.classList.add('solo');side.hidden=true;$('fab').hidden=true;
 $('roombar').innerHTML=`<button class="back" id="bk" style="margin:0">${ic('left','sm')} Tous les jeux</button><div class="gname" style="margin-inline-start:12px"><i>${ic(GAMES[id].ico)}</i>${esc(GAMES[id].name)}</div>`;
 $('bk').onclick=()=>{if(id==='langue'&&typeof LG!=='undefined'&&LG.view!=='hub'){LG.view='hub';LG.loaded=false;return render()}go('hub')};
 app.className='stage';app.removeAttribute('data-room');
 (SV[id]||(()=>{app.innerHTML='<div class="loading"><span class="spin"></span>Chargement…</div>'}))();
}

/* ---------- Salon ---------- */
const P=id=>S.players.find(p=>p.id===id);
const nameOf=id=>P(id)?.name||'Joueur parti';
const avOf=id=>P(id)?.avatar;
const isHost=()=>S.you&&S.hostId===S.you.id;
const me=()=>S.you?S.you.id:null;
const TH=()=>'A';
let lastSig='',lastPhase='',sideOpen=false,unread=0,seenChat=0;
function renderRoom(){
 setTheme(S.game);page.hidden=true;roomwrap.hidden=false;roomwrap.classList.remove('solo');const tv=!S.you;document.body.classList.toggle('tvmode',tv);side.hidden=tv;$('fab').hidden=tv;document.body.classList.add('in-room');
 roombar();if(S.you){renderChat();renderScores()}
 if(S.phase!==lastPhase){lastPhase=S.phase;if(S.phase!=='lobby'||lastSig)window.scrollTo({top:0,behavior:'instant'})}
 const sig=JSON.stringify({...S,chat:0,now:0,ver:0});
 if(sig===lastSig&&app.dataset.room===S.code)return;lastSig=sig;app.dataset.room=S.code;
 if(S.phase==='lobby'){stopAudio();window.lgStop&&lgStop();app.className='stage lobbyst';return lobby()}
 app.className='stage play-'+S.game+' ph-'+S.phase;
 (GV[S.game]||(()=>{app.innerHTML='<div class="loading">Jeu inconnu</div>'}))();
}
function roombar(){
 const g=GAMES[S.game];
 if(!S.you){$('roombar').innerHTML=`<div class="gname"><i>${ic(g.ico)}</i><span>${esc(g.name)}<small class="tiny" style="display:block;font-family:var(--f-ui);font-weight:600">Écran partagé · rejoignez avec le code</small></span></div><span class="codechip big">${esc(S.code)}</span>`;return}
 $('roombar').innerHTML=`<div class="gname"><i>${ic(g.ico)}</i><span>${esc(g.name)}<small class="tiny" style="display:block;font-family:var(--f-ui);font-weight:600">${S.phase==='lobby'?'Salle d’attente':'Partie en cours'}</small></span></div>
 <button class="codechip" id="cchip" title="Copier le lien d'invitation">${esc(S.code)} ${ic('copy','sm')}</button>
 <button class="btn sm ghost" id="lv">${ic('logout','sm')}<span>Quitter</span></button>`;
 $('cchip').onclick=copyInvite;$('lv').onclick=leave;
}
const inviteLink=()=>location.origin+location.pathname+'#'+S.code;
function copyInvite(){navigator.clipboard?.writeText(inviteLink()).then(()=>toast('Lien d’invitation copié','good'),()=>toast('Copie impossible : '+inviteLink()))}
let lastBoard='';
function renderScores(){
 const sorted=S.players.slice().sort((a,b)=>b.score-a.score),hh=S.game==='jeopardy',lob=S.phase==='lobby';
 const prev={};$('board').querySelectorAll('[data-sc]').forEach(el=>prev[el.dataset.sc]=+el.textContent||0);
 const bh=`<div class="row" style="margin-bottom:8px"><h3 class="grow" style="margin:0;font-size:16px">${lob?'Joueurs':'Classement'}</h3><span class="badge">${S.players.filter(p=>p.online).length}/${S.maxPlayers}</span></div><ul class="plist">${(lob?S.players:sorted).map((p,i)=>`<li class="${p.online?'':'off'} ${p.id===me()?'me':''}">${lob?'':`<span class="rk">${hh&&p.id===S.hostId?'':i+1}</span>`}${avc(p.avatar,36)}<span class="nm">${esc(p.name)}${p.id===me()?' (toi)':''}<small>${p.id===S.hostId?(hh?'Animateur':'Hôte'):p.online?'':'Hors ligne'}</small></span>${lob||(hh&&p.id===S.hostId)?(p.id===S.hostId?ic('crown','sm'):''):`<b data-sc="${esc(p.id)}">${prev[p.id]??p.score}</b>`}</li>`).join('')}</ul>`;
 if(bh===lastBoard&&S.players.every(p=>prev[p.id]===undefined||prev[p.id]===p.score))return;lastBoard=bh;$('board').innerHTML=bh;
 $('board').querySelectorAll('[data-sc]').forEach(el=>{const p=P(el.dataset.sc);if(p){const from=prev[p.id]??p.score;countTo(el,from,p.score);if(p.id===me()&&p.score>from&&typeof SND!=='undefined')SND.score(p.score-from)}});
}
function renderChat(){
 const m=$('msgs'),last=S.chat.length?S.chat[S.chat.length-1].at:0;
 if(last===lastChat&&m.childElementCount)return;
 const fresh=S.chat.filter(c=>c.at>seenChat&&c.pid!==S.you?.id).length;
 lastChat=last;
 const atBottom=m.scrollHeight-m.scrollTop-m.clientHeight<60;
 m.innerHTML=S.chat.length?S.chat.map(c=>{const mine=c.pid===S.you?.id;return `<div class="msg ${mine?'mine':''}">${mine?'':avc(avOf(c.pid),26)}<div class="bub"><b>${esc(c.name)}</b>${esc(c.text)}</div></div>`}).join(''):'<p class="empty">Pas encore de message.<br>Dis bonjour !</p>';
 if(atBottom||true)m.scrollTop=m.scrollHeight;
 if(sideOpen||matchMedia('(min-width:981px)').matches){seenChat=last;unread=0}else unread=fresh;
 const dot=$('chatdot');if(dot){dot.hidden=!unread;dot.textContent=unread}
}
$('cf').onsubmit=e=>{e.preventDefault();const v=$('ci').value.trim();if(v){socket.emit('chat',v);$('ci').value=''}};
function openSide(which){
 sideOpen=true;side.classList.add('open');const s=document.createElement('div');s.className='scrim';s.id='scrim';s.onclick=closeSide;document.body.appendChild(s);
 if(which==='chat'){seenChat=lastChat;unread=0;$('chatdot').hidden=true;setTimeout(()=>$('ci').focus(),300)}
}
function closeSide(){sideOpen=false;side.classList.remove('open');$('scrim')?.remove()}
$('fabp').onclick=()=>openSide('players');$('fabc').onclick=()=>openSide('chat');

/* ---------- Chronomètres ---------- */
function timer(){
 clearInterval(tick);if(!S||!S.deadline)return;
 const skew=Date.now()-S.now,total=S.dur||(S.deadline-S.now);
 const up=()=>{const left=Math.max(0,S.deadline+skew-Date.now()),k=left/Math.max(1,total),warn=left<Math.min(5000,total*.25);if(typeof SND!=='undefined')SND.clock(left,total);
  document.querySelectorAll('.tm').forEach(el=>el.textContent=Math.ceil(left/1000)+(el.dataset.u===''?'':' s'));
  const bar=$('pg');if(bar){bar.style.width=(100*k)+'%';bar.parentElement.classList.toggle('warn',warn)}
  document.querySelectorAll('.tring').forEach(r=>{const fg=r.querySelector('.tr-fg'),C=+fg.dataset.c;fg.style.strokeDashoffset=C*(1-k);r.classList.toggle('warn',warn)})};
 up();tick=setInterval(up,250);
}
const timerBar=()=>S.deadline?`<div class="row" style="flex-wrap:nowrap;gap:12px"><div class="tbar grow"><i id="pg"></i></div><span class="badge tm" style="min-width:52px;justify-content:center"></span></div>`:'';
function tring(size=96,stroke=8,cls=''){const r=(size-stroke)/2,C=2*Math.PI*r;return `<div class="tring ${cls}" style="width:${size}px;height:${size}px;--ts:${Math.round(size*.3)}px"><svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle class="tr-bg" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${stroke}"/><circle class="tr-fg" data-c="${C}" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${C}"/></svg><span class="tm" data-u=""></span></div>`}

/* ---------- Salle d'attente ---------- */
const SETTINGS={
 imposteur:st=>[['mode','Mots','book',[['base','Base La Croqueta'],['perso','Mes mots']]],...(st.mode==='perso'?[]:[['diff','Difficulté','target',[['facile','Facile'],['normal','Normal'],['difficile','Difficile']]]]),['tours',"Tours d'écriture",'refresh',[1,2,3,4,5].map(n=>[n,n])],['turnTime','Temps par mot','clock',[[0,'Illimité'],[30,'30 s'],[45,'45 s'],[60,'60 s'],[90,'90 s']]],['imps','Imposteurs','mask',[[1,'1'],[2,'2'],[3,'3']]],['mw','Mr. White','ghost',[[0,'Non'],[1,'Oui']]],...(st.mw?[['mwN','Nombre de Mr. White','ghost',[[1,'1'],[2,'2'],[3,'3']]]]:[]),['lc','Dernière chance','bolt',[[1,'Activée'],[0,'Non']]],['lcTime','Durée de la dernière chance','clock',[[10,'10 s'],[15,'15 s'],[20,'20 s'],[30,'30 s']]],['randOrder','Ordre de passage','shuffle',[[1,'Aléatoire'],[0,'Ordre d’arrivée']]],...(st.mw?[['mwNotFirst','Mr. White ne commence pas','shield',[[1,'Oui'],[0,'Non']]]]:[]),...(st.mw||st.imps>1?[['showCompo','Composition visible','eye',[[1,'Oui'],[0,'Non']]]]:[])],
 quiz:st=>[['level','Difficulté','target',['Facile','Moyen','Difficile','Mélange'].map(x=>[x,x])],['count','Questions','list',[5,10,15,20,30].map(n=>[n,n])],['time','Temps par question','clock',[[10,'10 s'],[15,'15 s'],[20,'20 s'],[30,'30 s']]],['cat','Thème','book',S.cats.map(c=>[c,c]),'select']],
 blindtest:st=>[['cat','Catégorie','music',S.cats.map(c=>[c,c]),'select'],['rounds',"Nombre d'extraits",'list',[5,10,15,20,30].map(n=>[n,n])],['time','Temps par extrait','clock',[[15,'15 s'],[20,'20 s'],[30,'30 s']]]],
 langue:st=>[['mode','Mode','target',[['facile','Facile'],['intermediaire','Intermédiaire'],['expert','Expert']]],['rounds','Manches','list',[5,10,15,20].map(n=>[n,n])]],
 qpuc:st=>{const m=st.mode,L=[['pack','Questions','layers',[['','Banque Croqueta (1 008 questions)'],...((S.g&&S.g.packs)||[]).map(p=>[p.id,'Création : '+p.title])],'select'],['mode','Mode de jeu','gamepad',[['classique','Classique (3 manches)'],['rapide','Partie rapide (9 points)'],['suite','4 à la suite'],['duel','Duel (face-à-face)'],['equipes','Équipes'],['solo','Entraînement'],['perso','Personnalisé']],'select'],
  ...(m!=='solo'?[['host','Animation','mic',[['auto','Automatique'],['presentateur','Avec présentateur']]]]:[]),
  ...(st.pack?[]:[['theme','Thème des questions','book',S.cats.map(c=>[c,c]),'select'],['level','Difficulté','target',[['mix','Mélange'],['1','Facile'],['2','Moyen'],['3','Difficile']]]])];
  if(['classique','rapide','perso','equipes'].includes(m))L.push(['target',m==='equipes'?'Score à atteindre':'Points pour gagner la manche 1','trophy',[5,7,9,12,15].map(n=>[n,n])]);
  if(['classique','suite','perso'].includes(m))L.push(['suiteTime','Temps du 4 à la suite','clock',[[20,'20 s'],[30,'30 s'],[40,'40 s'],[60,'60 s']]]);
  if(['classique','duel','perso'].includes(m))L.push(['faceTarget','Points du face-à-face','flag',[8,12,16,20].map(n=>[n,n])]);
  if(m==='equipes')L.push(['teams',"Nombre d'équipes",'users',[2,3,4].map(n=>[n,n])]);
  if(m==='solo')L.push(['count','Questions','list',[10,15,20,30].map(n=>[n,n])]);
  if(m==='perso')L.push(['r1','Manche 1 : 9 points','check',[[1,'Oui'],[0,'Non']]],['r2','Manche 2 : 4 à la suite','check',[[1,'Oui'],[0,'Non']]],['r3','Manche 3 : face-à-face','check',[[1,'Oui'],[0,'Non']]]);
  return L},
 jeopardy:st=>{const pk=/^pack:/.test(st.board);return [['board','Plateau','grid',[['random','Questions Croqueta au hasard'],...(S.boards||[]).map(b=>[b.id,(b.pack?'Création : ':'')+b.name+(b.mine?' (importé)':'')])],'select'],...(st.board==='random'?[['themes','Thèmes','list',[3,4,5,6].map(n=>[n,n])],['casino','Cases casino','roulette',[[0,'Aucune'],[1,'1'],[2,'2']]]]:[]),
  ...(pk?[]:[['dd','Daily Double','star',[[0,'Aucun'],[1,'1'],[2,'2']]],['final','Final Jeopardy','flag',[[0,'Non'],[1,'Oui']]],['time','Temps pour buzzer','clock',[[0,'Illimité'],[15,'15 s'],[30,'30 s'],[60,'60 s']]]]),
  ['teams','Équipes','users',[[0,'Non'],[2,'2'],[3,'3'],[4,'4']]]]}
};
function settingHTML([k,label,icon,opts,type],st,h){
 const val=st[k];
 if(type==='select'||opts.length>5)return `<div class="setting"><label class="lbl" for="s-${k}">${ic(icon,'sm')} ${esc(label)}</label><select class="input" id="s-${k}" ${h?'':'disabled'}>${opts.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;
 return `<div class="setting"><span class="lbl">${ic(icon,'sm')} ${esc(label)}</span><div class="seg" role="group" aria-label="${esc(label)}">${opts.map(([v,l])=>`<button type="button" data-set="${k}" data-val="${esc(v)}" aria-pressed="${String(v)===String(val)}" ${h?'':'disabled'}>${esc(l)}</button>`).join('')}</div></div>`;
}
function lobby(){
 const h=isHost(),st=S.settings,g=GAMES[S.game],need=g.need||1,on=S.players.filter(p=>p.online).length;
 const defs=(SETTINGS[S.game]||(()=>[]))(st);
 const empties=Math.max(0,need-S.players.length);
 app.innerHTML=`<div class="lobby view-in">
 <div class="lob-top"><div><span class="badge g">${ic('users','sm')} ${S.players.length}/${S.maxPlayers} joueurs</span><h2 style="margin-top:10px">Salle d'attente</h2><p class="muted" style="margin:6px 0 0">Partage le code ou le lien : tes amis rejoignent depuis leur téléphone ou leur PC.</p>
  <div class="invite"><button class="btn sm primary" id="cp">${ic('link','sm')} Copier le lien</button>${navigator.share?`<button class="btn sm" id="sh">${ic('share','sm')} Partager</button>`:''}${h?`<button class="btn sm ghost" id="pubt">${ic(S.isPublic?'eye':'lock','sm')} ${S.isPublic?'Salon public':'Salon privé'}</button>`:''}</div></div>
  <div class="code-tiles" data-code="${esc(S.code)}" aria-label="Code du salon ${esc(S.code)}"><span class="code sr">${esc(S.code)}</span>${[...S.code].map((c,i)=>`<span style="animation-delay:${i*.06}s" aria-hidden="true">${esc(c)}</span>`).join('')}</div></div>
 <div class="ptiles">${S.players.map((p,i)=>`<div class="ptile ${p.online?'':'off'}" style="animation-delay:${i*.04}s">${p.id===S.hostId?`<span class="host" title="${S.game==='jeopardy'?'Animateur':'Hôte'}">${ic('crown','sm')}</span>`:h?`<button class="kick" data-k="${esc(p.id)}" aria-label="Retirer ${esc(p.name)}">${ic('x','sm')}</button>`:''}${avSVG(p.avatar,58)}<b>${esc(p.name)}</b><small class="tiny">${p.id===S.hostId?(S.game==='jeopardy'?'Animateur':'Hôte'):p.id===me()?'Toi':p.online?'Prêt':'Hors ligne'}</small></div>`).join('')}${Array.from({length:empties},()=>`<div class="ptile empty"><span class="ph"></span>En attente…</div>`).join('')}</div>
 ${defs.length?`<div class="card flat" style="background:var(--surface-2)"><h3 style="display:flex;gap:8px;align-items:center">${ic('sliders','sm')} Réglages ${h?'':'<span class="tiny" style="font-weight:600">(choisis par l’hôte)</span>'}</h3><div class="settings">${defs.map(d=>settingHTML(d,st,h)).join('')}</div>${lobbyExtra(h,st)}</div>`:lobbyExtra(h,st)}
 <div class="startbar">${h?`<button class="btn primary lg" id="go" ${on<need?'disabled':''}>${ic('play')} Lancer la partie</button><span class="muted">${on<need?'Il faut au moins '+need+' joueur'+(need>1?'s':'')+' connecté'+(need>1?'s':'')+'.':'Tout le monde est là ? C’est parti !'}</span>`:`<span class="spin" style="width:22px;height:22px"></span><span class="muted">En attente du lancement par l'hôte…</span>`}</div></div>`;
 $('cp').onclick=copyInvite;
 if($('sh'))$('sh').onclick=()=>navigator.share({title:'La Croqueta · '+g.name,text:'Rejoins ma partie de '+g.name+' ! Code : '+S.code,url:inviteLink()}).catch(()=>{});
 app.querySelectorAll('[data-team]').forEach(b=>b.onclick=()=>act('team',b.dataset.team));
 if($('cptv'))$('cptv').onclick=()=>navigator.clipboard?.writeText(location.origin+location.pathname+'#/tv/'+S.code).then(()=>toast('Lien de l’écran TV copié','good'));
 if(!h)return;
 const send=o=>socket.emit('settings',o);
 $('pubt').onclick=()=>send({isPublic:!S.isPublic});
 app.querySelectorAll('select[id^="s-"]').forEach(el=>el.onchange=()=>{const k=el.id.slice(2);const v=/^\d+$/.test(el.value)?+el.value:el.value;send({[k]:v})});
 app.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const v=/^\d+$/.test(b.dataset.val)?+b.dataset.val:b.dataset.val;send({[b.dataset.set]:v})});
 if($('w1')){const cw=()=>send({custom:[$('w1').value,$('w2').value]});$('w1').onchange=cw;$('w2').onchange=cw}
 app.querySelectorAll('[data-icat]').forEach(b=>b.onclick=()=>send(b.dataset.icat==='all'?{cats:[]}:{toggleCat:b.dataset.icat}));
 if($('irand'))$('irand').onchange=()=>send({rand:$('irand').checked?1:0});
 if($('ireco'))$('ireco').onclick=()=>send({reco:1});
 $('go').onclick=()=>socket.emit('start');
 if($('jimf'))$('jimf').onsubmit=e=>{e.preventDefault();const v=$('ji').value.trim();if(v){act('jimport',v);toast('Import en cours…')}};
 app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>socket.emit('kick',b.dataset.k));
}
function lobbyExtra(h,st){
 if(S.game==='imposteur'){
  if(st.mode==='perso')return h?`<div class="settings" style="margin-top:14px"><label class="field"><span>Mot des joueurs</span><input class="input" id="w1" maxlength="30" value="${esc(st.custom[0])}"></label><label class="field"><span>Mot de l'imposteur</span><input class="input" id="w2" maxlength="30" value="${esc(st.custom[1])}"></label></div>`:'<p class="muted" style="margin:14px 0 0">L’hôte a choisi ses propres mots.</p>';
  const nOn=S.players.filter(p=>p.online).length,mwN=st.mw?st.mwN:0,inn=nOn-st.imps-mwN,okC=st.imps>=1&&inn>=2&&inn>=st.imps+mwN;
  const rc=n=>n<=4?{imp:1,mw:0}:n<=7?{imp:1,mw:1}:n<=9?{imp:2,mw:1}:n<=13?{imp:2,mw:2}:{imp:3,mw:2},R0=rc(nOn),rTxt=c=>`${nOn-c.imp-c.mw} innocent${nOn-c.imp-c.mw>1?'s':''} · ${c.imp} imposteur${c.imp>1?'s':''}${c.mw?` · ${c.mw} Mr. White`:''}`;
  const roles=st.mw||st.imps>1,same=R0.imp===st.imps&&R0.mw===mwN;
  const compoBox=`<div class="impcompo ${okC?'':'bad'}"><div class="ic-row"><span class="ic-t">${ic('users','sm')} Composition pour ${nOn} joueur${nOn>1?'s':''}</span>
   <span class="ic-pills"><span class="ic-p inn"><b>${Math.max(0,inn)}</b> innocent${inn>1?'s':''}</span><span class="ic-p imp"><b>${st.imps}</b> imposteur${st.imps>1?'s':''}</span>${mwN?`<span class="ic-p mw"><b>${mwN}</b> Mr. White</span>`:''}</span></div>
   ${okC?'':`<p class="ic-warn">${ic('alert','sm')} Composition impossible : ${inn<2?'il faut au moins 2 innocents':'il faut au moins autant d’innocents que d’imposteurs et de Mr. White réunis'}.</p>`}
   <p class="tiny ic-reco">${same?`${ic('check','sm')} Composition recommandée pour ${nOn} joueurs.`:`Recommandé pour ${nOn} joueurs : ${rTxt(R0)}. ${h?`<button type="button" class="linkbtn" id="ireco">Appliquer</button>`:''}`}</p>
   ${roles?`<p class="tiny ic-rule">${ic('info','sm')} Partie à éliminations : après chaque vote, le joueur le plus suspecté est éliminé et son rôle révélé. ${mwN?'Mr. White ne reçoit aucun mot ; éliminé, il a une dernière chance de deviner le mot des innocents.':''}</p>`:''}</div>`;
  const all=!st.cats.length,info=(S.g&&S.g.catInfo)||{},di={facile:0,normal:1,difficile:2}[st.diff]??1;
  const n=id=>{const c=info[id];return c?c[di]:0};
  const desc={facile:'Différence repérable, mais assez de points communs pour bluffer (ex. Chat / Chien).',normal:'Mots proches avec beaucoup d’indices possibles (ex. Tennis / Padel).',difficile:'Mots très proches, différences subtiles (ex. Crocodile / Alligator).'}[st.diff]||'';
  return compoBox+`<div class="impcats"><span class="lbl">${ic('layers','sm')} Catégories ${all?'':`<small>${st.cats.length} choisie${st.cats.length>1?'s':''}</small>`}</span>
  <div class="chips" role="group" aria-label="Catégories de mots"><button type="button" class="chip" data-icat="all" aria-pressed="${all}" ${h?'':'disabled'}>Toutes</button>${(S.cats||[]).map(c=>`<button type="button" class="chip" data-icat="${esc(c.id)}" aria-pressed="${!all&&st.cats.includes(c.id)}" ${h?'':'disabled'}>${esc(c.label)}${info[c.id]?` <small>${n(c.id)}</small>`:''}</button>`).join('')}</div>
  <label class="snd-tg imp-rand"><span>Mode aléatoire<small>Une seule catégorie tirée au sort à chaque partie${all?'':' parmi celles choisies'}.</small></span><input type="checkbox" id="irand" ${st.rand?'checked':''} ${h?'':'disabled'}><i aria-hidden="true"></i></label>
  <p class="tiny" style="margin:10px 0 0">${ic('target','sm')} ${esc(desc)} ${st.lc?`Démasqué, l’imposteur aura ${st.lcTime} s pour deviner le mot des enquêteurs.`:''}</p></div>`}
 if(S.game==='qpuc'){
  const tvl=location.origin+location.pathname+'#/tv/'+S.code;
  let t='';
  if(st.mode==='equipes'&&S.g&&S.g.teams){const tm=S.g.teams,ids=['A','B','C','D'].slice(0,st.teams);
   t=`<div class="teampick">${ids.map(k=>`<div class="tcol" style="--tc:${TEAMC[k]}"><button class="btn sm" data-team="${k}" aria-pressed="${tm[me()]===k}">${ic('users','sm')} ${TEAMN[k]}</button><ul>${S.players.filter(p=>tm[p.id]===k).map(p=>`<li>${avc(p.avatar,24)} ${esc(p.name)}</li>`).join('')}</ul></div>`).join('')}</div>`}
  return `${t}<div class="qp-lobinfo"><div><b>${ic('tv','sm')} Écran partagé</b><span>Affiche le plateau sur une télé ou un 2e écran. Les joueurs gardent leur téléphone comme buzzer.</span></div><div class="row"><a class="btn sm" href="${tvl}" target="_blank" rel="noopener">${ic('tv','sm')} Ouvrir l’écran TV</a><button class="btn sm ghost" id="cptv">${ic('copy','sm')} Copier le lien</button></div></div>
  <p class="tiny" style="margin:12px 0 0">${st.host==='presentateur'?(h?"Tu es le présentateur : tu vois les réponses, tu valides les réponses orales, tu gères les buzzers, la pause et les points. Tu ne joues pas.":"L'hôte présente la partie : réponds à l'oral quand tu as buzzé."):"Mode automatique : le site pose les questions, gère le chrono et vérifie les réponses écrites (accents et petites fautes tolérés)."}${S.g&&S.g.bank?` · ${fmt(S.g.bank)} questions et 98 face-à-face, rédigés avec l’IA et relus, mais pas vérifiés un par un : signale toute erreur pendant la partie.`:''}</p>`}
 if(S.game==='jeopardy'){const b=(S.boards||[]).find(x=>x.id===st.board);
  let t='';if(st.teams&&S.g&&S.g.teams){const tm=S.g.teams,ids=S.g.teamIds||[];t=`<div class="teampick">${ids.map(k=>`<div class="tcol" style="--tc:${TEAMC[k]}"><button class="btn sm" data-team="${k}" aria-pressed="${tm[me()]===k}" ${me()===S.hostId?'disabled':''}>${ic('users','sm')} ${TEAMN[k]}</button><ul>${S.players.filter(p=>tm[p.id]===k).map(p=>`<li>${avc(p.avatar,24)} ${esc(p.name)}</li>`).join('')}</ul></div>`).join('')}</div>`}
  return `${t}${b&&b.cats.length?`<p class="muted" style="margin:14px 0 0">Thèmes : <b style="color:var(--text)">${b.cats.map(esc).join(' · ')}</b></p>`:''}${b&&b.pack?`<p class="muted" style="margin:14px 0 0">${ic('layers','sm')} Partie créée avec Croqueta Studio : ses réglages (valeurs, Daily Double, Final, temps) s'appliquent.</p>`:''}
  ${h?`<form class="row" id="jimf" style="margin-top:14px;flex-wrap:nowrap"><label class="sr" for="ji">Lien JeopardyLabs</label><input class="input" id="ji" placeholder="Importer un plateau : jeopardylabs.com/play/…" maxlength="200"><button class="btn">${ic('download','sm')} Importer</button></form>`:''}
  <p class="tiny" style="margin:12px 0 0">${h?"Tu es l'animateur : tu verras les réponses, tu valideras et tu pourras corriger les points.":"L'hôte est l'animateur de la partie."}</p>`}
 return '';
}
function leave(){socket.emit('leave');SND.leave();S=null;lastSig='';stopAudio();window.lgStop&&lgStop();closeSide();store.del('croq-room');try{history.replaceState(null,'',location.pathname+(VIEW.name==='game'?'#/game/'+VIEW.id:''))}catch(e){}render()}

/* ---------- Fin de partie ---------- */
function endButtons(){
 return `<div class="endbar">${isHost()?`<button class="btn primary lg" id="again">${ic('refresh')} Rejouer</button><button class="btn lg ghost" id="lb">${ic('users')} Retour au salon</button>`:`<span class="muted">${ic('clock','sm')} L'hôte peut relancer une partie.</span>`}</div>`;
}
function bindEnd(){if(isHost()){$('again').onclick=()=>socket.emit('start');$('lb').onclick=()=>socket.emit('lobby')}}
let lastPodium='';
function podium(hideId){
 const ps=S.players.filter(p=>p.id!==hideId).sort((a,b)=>b.score-a.score),top=[ps[1],ps[0],ps[2]];
 const key=S.code+ps.map(p=>p.id+p.score).join();if(key!==lastPodium){lastPodium=key;setTimeout(()=>confetti(),SND.podium(S.game,key))}
 return `<div class="podium">${top.map((p,i)=>p?`<div class="col c${[2,1,3][i]}"><div class="who" style="animation-delay:${[.5,.9,.2][i]}s">${i===1?`<span class="crown">${ic('crown','lg')}</span>`:''}${avSVG(p.avatar,i===1?92:72,false)}<b>${esc(p.name)}</b></div><div class="blk" style="animation-delay:${[.3,.6,0][i]}s"><span class="pl">${[2,1,3][i]}</span><span class="pt">${fmt(p.score)} pts</span></div></div>`:'').join('')}</div>
 ${ps.length>3?`<div class="card flat" style="max-width:520px;margin:0 auto"><table class="tbl"><tbody>${ps.slice(3).map((p,i)=>`<tr class="${p.id===me()?'me':''}"><td style="width:36px">${i+4}</td><td>${esc(p.name)}</td><td class="n">${fmt(p.score)}</td></tr>`).join('')}</tbody></table></div>`:''}`;
}

/* ---------- Connexion ---------- */
let rejoin=false;
const netUI=on=>{const n=$('net');n.classList.toggle('off',!on);n.querySelector('span').textContent=on?'En ligne':'Reconnexion…'};
socket.on('connect',()=>{netUI(true);if(VIEW.name==='tv'&&VIEW.code){socket.emit('screen',VIEW.code);return}const c=store.get('croq-room');if(c){rejoin=!!S;join({ev:'join',code:c,name:myName()})}});
socket.on('disconnect',()=>netUI(false));
socket.on('joined',d=>{store.set('croq-room',d.code);try{history.replaceState(null,'','#'+d.code)}catch(e){}});
socket.on('errorMsg',m=>{if(VIEW.name==='tv'){err=m;return render()}if(!S||rejoin){SND.leave();S=null;rejoin=false;lastSig='';stopAudio();store.del('croq-room');err=m;toast(m,'bad');render()}else toast(m,'bad')});
socket.on('toast',m=>toast(m));
socket.on('chat',m=>{if(!S)return;if(!S.chat.some(c=>c.at===m.at&&c.pid===m.pid))S.chat.push(m);if(S.chat.length>100)S.chat.shift();if(S.you)renderChat()});
socket.on('kicked',()=>{SND.leave();S=null;store.del('croq-room');err="L'hôte t'a retiré du salon.";stopAudio();closeSide();render()});
socket.on('state',st=>{if(S&&st.code===S.code&&st.ver&&S.ver>st.ver)return;const first=!S;S=st;rejoin=false;err='';if(first){lastSig='';window.scrollTo({top:0})}
 try{SND.state(st)}catch(e){console.warn(e)}
 if(autoSolo&&S.you&&S.phase==='lobby'&&isHost()&&S.game==='qpuc'){autoSolo=false;socket.emit('settings',{mode:'solo'});setTimeout(()=>socket.emit('start'),150)}
 if(autoSet&&S.you&&S.phase==='lobby'&&isHost()){const a=autoSet;autoSet=null;socket.emit('settings',a.settings);if(a.start)setTimeout(()=>socket.emit('start'),150)}
 render()});
let autoSolo=false,autoSet=null;
socket.on('guessResult',r=>{
 if(r.got.length)toast(r.got.map(g=>({title:'Titre',artist:'Artiste',work:'Bonne réponse'}[g.key]+' +'+g.pts)).join(' · ')+' !','good');
 else toast('« '+r.text+' » : raté','bad');
});
function loadLive(){fetch('/api/live').then(r=>r.json()).then(j=>{LIVE=j;if(!S&&(VIEW.name==='hub'||VIEW.name==='game')&&!document.activeElement?.matches?.('input'))render()}).catch(()=>{})}
