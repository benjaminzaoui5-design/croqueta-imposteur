/* L'Imposteur — univers espionnage : dossiers, carte de rôle, vote, dernière chance, révélation */
let IMPV={key:'',shown:false};
GV.imposteur=function(){
 if(S.g.ext)return impRoles();
 const g=S.g,n=g.order.length,phase=S.phase;
 const cur=phase==='write'?g.order[g.turn%n]:null,tour=Math.floor(g.turn/n)+1,my=cur===me();
 const wordsOf=id=>g.words.filter(w=>w.pid===id).map(w=>w.text);
 const result=phase==='result'?g.result:null,tally=g.tally||{};
 const last=phase==='last'?g.last:null,lastImp=last&&last.impId===me();
 const unmasked=result?result.impId:last?last.impId:null;
 const voting=phase==='vote'&&!g.myVote;
 const keep=$('wi')&&my?$('wi').value:'';
 const others=g.order.filter(id=>P(id));
 const key=S.code+'|'+g.myWord+'|'+g.order.join(',');
 if(IMPV.key!==key)IMPV={key,shown:false};
 const titles={write:'L’enquête',vote:'Le vote',last:'La dernière chance',result:'Verdict'};
 const theme=g.theme?`<span class="imp-theme">${ic('book','sm')} ${esc(g.theme)}${g.level?' · '+esc(g.level[0].toUpperCase()+g.level.slice(1)):''}</span>`:'';

 /* en-tête */
 const head=`<div class="imp-head"><div><span class="imp-k">Dossier ${esc(S.code)} · ${phase==='write'?'Tour '+tour+' / '+S.settings.tours:phase==='vote'?g.voted.length+' / '+S.players.filter(p=>p.online).length+' votes':phase==='last'?'Imposteur démasqué':'Affaire close'}</span><h2>${titles[phase]}</h2>${theme}</div>${S.deadline&&!result&&!last?tring(64,6):''}</div>`;

 /* carte de rôle (retournable) */
 const role=result||last?'':`<button type="button" class="rolecard ${IMPV.shown?'on':''}" id="rc" aria-pressed="${IMPV.shown}" aria-label="${IMPV.shown?'Cacher':'Révéler'} mon mot secret">
  <span class="rc-in"><span class="rc-f rc-back"><span class="rc-stamp">CONFIDENTIEL</span>${ic('eye','xl')}<b>Touche pour révéler ton mot</b><small>Assure-toi que personne ne regarde ton écran</small></span>
  <span class="rc-f rc-front"><small>Ton mot secret</small><b>${esc(g.myWord||'—')}</b><span class="rc-hint">${ic('eyeOff','sm')} Touche pour cacher</span></span></span></button>`;

 /* consigne */
 const line=phase==='write'?(my?`<b>À toi&nbsp;!</b> Écris un indice lié à ton mot, sans le donner.`:`${avc(avOf(cur),28)} <span><b>${esc(nameOf(cur))}</b> rédige son indice…</span>`)
  :phase==='vote'?(g.myVote?`${ic('check','sm')} Tu soupçonnes <b>${esc(nameOf(g.myVote))}</b>. Attends les autres…`:`${ic('target','sm')} Touche le dossier du suspect que tu veux démasquer.`):'';

 /* dossiers des suspects */
 const maxv=Math.max(1,...Object.values(tally)),showTally=!!(result||last);
 const files=`<div class="suspects">${others.map((id,i)=>{
  const w=wordsOf(id),isCur=id===cur,mine=g.myVote===id,isImp=unmasked&&id===unmasked,canVote=voting&&id!==me();
  const tag=canVote?'button':'div',v=tally[id]||0;
  return `<${tag} ${canVote?`type="button" data-v="${esc(id)}" aria-label="Voter contre ${esc(nameOf(id))}"`:`data-pid="${esc(id)}"`} class="dossier ${isCur?'cur':''} ${mine?'voted':''} ${canVote?'can':''} ${isImp?'unmask':''} ${unmasked&&!isImp?'dim':''}" style="animation-delay:${i*.05}s">
   <span class="tab">${String(i+1).padStart(2,'0')}</span>
   <span class="photo">${avSVG(avOf(id),68,isCur)}</span>
   <span class="who"><b>${esc(nameOf(id))}${id===me()?' <small>(toi)</small>':''}</b>
   ${isCur?`<span class="writing">${my?'À toi d’écrire':'écrit'}<i></i><i></i><i></i></span>`:''}
   ${phase==='vote'&&g.voted.includes(id)?`<span class="writing ok">${ic('check','sm')} a voté</span>`:''}</span>
   <span class="evid">${w.length?w.map(x=>`<span class="ev">${esc(x)}</span>`).join(''):'<span class="ev none">Aucun indice</span>'}</span>
   ${showTally?`<span class="tally"><span class="tbar2"><i style="--w:${100*v/maxv}%;animation-delay:${.4+i*.08}s"></i></span><b>${v}</b></span>`:''}
   ${mine&&!showTally?'<span class="stamp">SUSPECT</span>':''}
   ${isImp?`<span class="stamp red big">IMPOSTEUR</span>`:''}
   ${canVote?`<span class="vote-cta">${ic('target','sm')} Voter</span>`:''}
  </${tag}>`}).join('')}</div>`;

 /* formulaire d'indice */
 const form=phase==='write'&&my?`<form class="imp-form" id="wf"><label for="wi" class="sr">Ton indice</label><input class="input" id="wi" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Ton indice en un mot…" value="${esc(keep)}"><button class="btn primary">${ic('send','sm')} Déposer</button></form>`:'';

 /* journal de l'enquête */
 const hOpen=!!app.querySelector('details.histo[open]');
 const journal=`<details class="histo" ${hOpen?'open':''}><summary>${ic('book','sm')} Journal de l’enquête <span class="badge">${g.words.length} indice${g.words.length>1?'s':''}</span></summary><ol class="journal">${g.words.map(w=>`<li>${avc(avOf(w.pid),26)}<b>${esc(nameOf(w.pid))}</b><span>${esc(w.text)}</span></li>`).join('')||'<li class="muted">Rien pour l’instant.</li>'}</ol></details>`;

 /* la dernière chance */
 let lastc='';
 if(last){
  if(lastImp)lastc=`<section class="lastc me" aria-live="polite"><span class="lc-k">Tu as été démasqué</span><h3>La dernière chance</h3>
   <div class="lc-ring">${tring(132,9,'lc')}</div>
   <p class="lc-own">Ton mot était <b>${esc(g.myWord||'—')}</b>. Devine maintenant le mot exact des enquêteurs.</p>
   ${last.sent?`<p class="lc-sent">${ic('check','sm')} Réponse envoyée, verdict…</p>`:`<form class="lc-form" id="lcf"><label for="lcg" class="sr">Le mot des enquêteurs</label><input class="input" id="lcg" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Le mot des enquêteurs…" value="${esc($('lcg')?$('lcg').value:'')}"><button class="btn primary lg" id="lcb">${ic('bolt','sm')} Valider ma réponse</button></form>
   <p class="lc-one">${ic('alert','sm')} Une seule tentative. Accents et petites fautes tolérés.</p>`}</section>`;
  else lastc=`<section class="lastc" aria-live="polite"><span class="lc-k">Imposteur démasqué</span><h3>La dernière chance</h3>
   <div class="lc-who">${avSVG(avOf(last.impId),76)}<div><b>${esc(nameOf(last.impId))}</b><small>était l’imposteur</small></div></div>
   <div class="lc-ring">${tring(110,8,'lc')}</div>
   <p class="lc-msg">${last.sent?'Sa réponse est envoyée…':'Il tente de deviner <b>votre mot</b>. S’il le trouve, il gagne quand même&nbsp;!'}</p><div class="lc-dots" aria-hidden="true"><i></i><i></i><i></i></div>
   <p class="tiny">Ne donnez pas le mot dans le chat : les messages qui le contiennent sont bloqués.</p></section>`;
 }

 /* verdict */
 let verdict='';
 if(result){
  const youImp=result.impId===me(),won=youImp?result.impWin:!result.impWin,lc=result.last,steal=!!(lc&&lc.ok);
  const fromLast=!!lc,cls=steal?'steal':result.impWin?'escaped':'caught';
  const title=steal?'Retournement&nbsp;! L’imposteur gagne':result.impWin?'L’imposteur s’échappe&nbsp;!':'Les enquêteurs gagnent&nbsp;!';
  const kicker=steal?'Démasqué… mais il a trouvé le mot':result.impWin?'Affaire classée sans suite':fromLast?'Dernière chance ratée':'Affaire résolue';
  const lcLine=lc?`<div class="vd-lc ${lc.ok?'ok':'ko'}"><small>Dernière chance</small><b>${lc.timeout?'Temps écoulé, aucune réponse':'« '+esc(lc.guess)+' »'}</b><span>${lc.ok?ic('check','sm')+' Mot trouvé':ic('x','sm')+(lc.timeout?' Raté':' Mauvaise réponse')}</span></div>`:'';
  const rate=result.rated?`<div class="vd-rate"><span>Cette association de mots était…</span>${g.myRate?`<b class="vd-thx">${ic('check','sm')} Merci pour ton avis</b>`:`<div class="seg" role="group" aria-label="Évaluer l'association"><button type="button" data-rate="loin">Trop éloignée</button><button type="button" data-rate="ok">Bien équilibrée</button><button type="button" data-rate="proche">Trop proche</button></div>`}</div>`:'';
  verdict=`<div class="verdict ${fromLast?'vd-quick':''}">${fromLast?'':'<span class="vd-intro">Dépouillement des votes…</span>'}
   <div class="vd-banner ${cls}"><span class="imp-k">${kicker}</span><h3>${title}</h3>
   <p>${avc(avOf(result.impId),34)} <span>L’imposteur était <b>${esc(nameOf(result.impId))}</b>${!result.caught&&result.tie?' (égalité en tête)':''}</span></p>
   <div class="vd-words"><div><small>Mot des enquêteurs</small><b>${esc(result.word)}</b></div><div class="red"><small>Mot de l’imposteur</small><b>${esc(result.impWord)}</b></div></div>
   ${lcLine}
   <p class="vd-me ${won?'win':'lose'}">${ic(won?'trophy':'x','sm')} ${won?'Tu as gagné cette manche':'Tu as perdu cette manche'}</p>
   ${result.cat?`<p class="tiny vd-meta">${esc(result.cat)}${result.diff?' · niveau '+esc(result.diff):''}</p>`:''}</div>${rate}</div>`;
  if(IMPV.cel!==key){IMPV.cel=key;
   if(steal){[300,900,1600].forEach(t=>setTimeout(()=>confetti(110),t))}
   else if(won)setTimeout(()=>confetti(),fromLast?400:2300)}
 }

 app.innerHTML=`<div class="imp ${last?'is-last':''} ${result&&result.last&&result.last.ok?'is-steal':''}">${head}${result?verdict:last?lastc:`<div class="imp-top">${role}<div class="imp-line">${line}</div></div>`}${files}${form}${result?endButtons():last?'':journal}</div>`;

 const rc=$('rc');if(rc)rc.onclick=()=>{IMPV.shown=!IMPV.shown;if(IMPV.shown&&!IMPV.heard){IMPV.heard=1;CA.play('imp-role',{pr:2})}else CA.play(IMPV.shown?'card-flip':'card-flip2',{gap:0});rc.classList.toggle('on',IMPV.shown);rc.setAttribute('aria-pressed',IMPV.shown)};
 const wi=$('wi');if(wi){if(document.activeElement!==$('ci'))wi.focus({preventScroll:true});$('wf').onsubmit=e=>{e.preventDefault();const v=wi.value.trim();if(v)act('word',v)}}
 const lf=$('lcf');if(lf){const inp=$('lcg');if(document.activeElement!==$('ci')&&document.activeElement!==inp)inp.focus({preventScroll:true});
  lf.onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v||IMPV.sent===key)return;IMPV.sent=key;$('lcb').disabled=true;inp.disabled=true;act('guess',v).then(r=>{if(!r.ok){IMPV.sent='';$('lcb')&&($('lcb').disabled=false);inp.disabled=false}})}}
 app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{b.classList.add('stamping');act('vote',b.dataset.v)});
 app.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{b.classList.add('press');act('rate',b.dataset.rate)});
 if(result){clearInterval(tick);bindEnd()}else timer();
};

/* ---------- Mode « rôles » : Mr. White et/ou plusieurs imposteurs, éliminations successives ---------- */
const ROLE_L={inn:'Innocent',imp:'Imposteur',mw:'Mr. White'};
const MW_SIL='<svg class="mw-sil" viewBox="0 0 120 140" aria-hidden="true"><defs><linearGradient id="mwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#9aa3b2"/></linearGradient></defs><path d="M60 14c-13 0-22 9-22 23 0 9 3 16 8 21-14 5-26 17-30 36l-2 12c-1 6 3 10 9 10h74c6 0 10-4 9-10l-2-12c-4-19-16-31-30-36 5-5 8-12 8-21 0-14-9-23-22-23z" fill="url(#mwg)"/><path d="M33 33c8-3 46-3 54 0l-3 6H36z" fill="#0d0f14"/><path d="M41 22h38l-4 12H45z" fill="#0d0f14"/><text x="60" y="58" text-anchor="middle" font-size="24" font-weight="900" fill="#0d0f14">?</text></svg>';
function impRoles(){
 const g=S.g,ph=S.phase,meAlive=g.alive.includes(me());
 const sp=g.order.filter(id=>g.alive.includes(id)&&P(id)),T=S.settings.tours;
 const cur=ph==='write'&&sp.length?sp[g.turn%sp.length]:null,my=cur===me(),tour=Math.floor(g.turn/Math.max(1,sp.length))+1;
 const result=ph==='result'?g.result:null,last=ph==='last'?g.last:null,now=g.elimNow;
 const tally=g.tally||{},showTally=!!(result||last||now);
 const elimOf=id=>g.elim.find(e=>e.pid===id);
 const voting=ph==='vote'&&meAlive&&!g.myVote;
 const key=S.code+'|'+g.order.join(',')+'|'+(g.myWord||g.myRole);
 if(IMPV.key!==key)IMPV={key,shown:false};
 const isMW=g.myRole==='mw';
 const titles={write:'L’enquête',vote:'Le vote',elim:'Élimination',last:'La dernière chance',result:'Verdict'};
 const kick=ph==='write'?`Manche ${g.cycle} · Tour ${tour} / ${T}`:ph==='vote'?`Manche ${g.cycle} · ${g.voted.length} / ${S.players.filter(p=>p.online&&g.alive.includes(p.id)).length} votes`:ph==='result'?'Affaire close':`Manche ${g.cycle}`;
 const theme=g.theme?`<span class="imp-theme">${ic('book','sm')} ${esc(g.theme)}${g.level?' · '+esc(g.level[0].toUpperCase()+g.level.slice(1)):''}</span>`:'';
 const cp=g.compo?`<span class="imp-compo"><span class="ic-p inn"><b>${g.compo.inn}</b> innocent${g.compo.inn>1?'s':''}</span><span class="ic-p imp"><b>${g.compo.imp}</b> imposteur${g.compo.imp>1?'s':''}</span>${g.compo.mw?`<span class="ic-p mw"><b>${g.compo.mw}</b> Mr. White</span>`:''}<span class="ic-p"><b>${g.alive.length}</b> en jeu</span></span>`:'';
 const head=`<div class="imp-head"><div><span class="imp-k">Dossier ${esc(S.code)} · ${kick}</span><h2>${titles[ph]||''}</h2>${theme}${cp}</div>${S.deadline&&!result&&!last?tring(64,6):''}</div>`;

 /* carte de rôle : le dos est identique pour tous, le son aussi — rien ne trahit Mr. White à distance */
 const role=result||last?'':`<button type="button" class="rolecard ${IMPV.shown?'on':''} ${isMW?'is-mw':''}" id="rc" aria-pressed="${IMPV.shown}" aria-label="${IMPV.shown?'Cacher':'Révéler'} mon rôle">
  <span class="rc-in"><span class="rc-f rc-back"><span class="rc-stamp">CONFIDENTIEL</span>${ic('eye','xl')}<b>Touche pour révéler ton mot</b><small>Assure-toi que personne ne regarde ton écran</small></span>
  ${isMW?`<span class="rc-f rc-front mw-front">${MW_SIL}<small>Ton rôle</small><b>TU ES MR. WHITE</b><em>Tu n’as reçu aucun mot. Écoute les autres, improvise et découvre leur secret.</em><span class="rc-hint">${ic('eyeOff','sm')} Touche pour cacher</span></span>`
  :`<span class="rc-f rc-front"><small>Ton mot secret</small><b>${esc(g.myWord||'—')}</b><span class="rc-hint">${ic('eyeOff','sm')} Touche pour cacher</span></span>`}</span></button>`;

 let line='';
 if(!meAlive&&ph!=='result')line=`${ic('eye','sm')} Tu as été éliminé : tu suis la fin de la partie.`;
 else if(ph==='write')line=my?`<b>À toi&nbsp;!</b> ${isMW?'Improvise un indice crédible.':'Écris un indice lié à ton mot, sans le donner.'}`:`${avc(avOf(cur),28)} <span><b>${esc(nameOf(cur))}</b> rédige son indice…</span>`;
 else if(ph==='vote')line=g.myVote?`${ic('check','sm')} Tu soupçonnes <b>${esc(nameOf(g.myVote))}</b>. Attends les autres…`:`${ic('target','sm')} Vote pour éliminer le joueur le plus suspect.`;

 const maxv=Math.max(1,...Object.values(tally));
 const files=`<div class="suspects">${g.order.filter(id=>P(id)).map((id,i)=>{
  const w=g.words.filter(x=>x.pid===id).map(x=>x.text),e=elimOf(id),out=!!e,isCur=id===cur,mine=g.myVote===id,canVote=voting&&id!==me()&&!out,tag=canVote?'button':'div',v=tally[id]||0;
  const showNow=now&&now.pid===id;
  return `<${tag} ${canVote?`type="button" data-v="${esc(id)}" aria-label="Voter contre ${esc(nameOf(id))}"`:`data-pid="${esc(id)}"`} class="dossier ${isCur?'cur':''} ${mine?'voted':''} ${canVote?'can':''} ${out?'out role-'+e.role:''} ${showNow?'unmask':''}" style="animation-delay:${i*.05}s">
   <span class="tab">${String(i+1).padStart(2,'0')}</span>
   <span class="photo">${avSVG(avOf(id),68,isCur)}</span>
   <span class="who"><b>${esc(nameOf(id))}${id===me()?' <small>(toi)</small>':''}</b>
   ${isCur?`<span class="writing">${my?'À toi d’écrire':'écrit'}<i></i><i></i><i></i></span>`:''}
   ${ph==='vote'&&g.voted.includes(id)?`<span class="writing ok">${ic('check','sm')} a voté</span>`:''}
   ${out?`<span class="rbadge r-${e.role}">${e.role==='mw'?ic('ghost','sm'):e.role==='imp'?ic('mask','sm'):ic('users','sm')} ${ROLE_L[e.role]}</span>`:''}</span>
   <span class="evid">${w.length?w.map(x=>`<span class="ev">${esc(x)}</span>`).join(''):'<span class="ev none">Aucun indice</span>'}</span>
   ${showTally&&v?`<span class="tally"><span class="tbar2"><i style="--w:${100*v/maxv}%"></i></span><b>${v}</b></span>`:''}
   ${mine&&ph==='vote'?'<span class="stamp">SUSPECT</span>':''}
   ${out?`<span class="stamp ${e.role==='inn'?'':'red'} ${e.role==='mw'?'white':''}">ÉLIMINÉ</span>`:''}
   ${canVote?`<span class="vote-cta">${ic('target','sm')} Éliminer</span>`:''}
  </${tag}>`}).join('')}</div>`;

 const form=ph==='write'&&my?`<form class="imp-form" id="wf"><label for="wi" class="sr">Ton indice</label><input class="input" id="wi" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Ton indice en un mot…" value="${esc($('wi')?$('wi').value:'')}"><button class="btn primary">${ic('send','sm')} Déposer</button></form>`:'';
 const hOpen=!!app.querySelector('details.histo[open]');
 const journal=`<details class="histo" ${hOpen?'open':''}><summary>${ic('book','sm')} Journal de l’enquête <span class="badge">${g.words.length} indice${g.words.length>1?'s':''}</span></summary><ol class="journal">${g.words.map(w=>`<li>${avc(avOf(w.pid),26)}<b>${esc(nameOf(w.pid))}</b><span>${esc(w.text)}</span><small>M${w.cycle}</small></li>`).join('')||'<li class="muted">Rien pour l’instant.</li>'}</ol></details>`;

 /* révélation d'une élimination */
 let elimBox='';
 if(now){
  if(now.tie)elimBox=`<section class="elimbox tie"><span class="lc-k">Égalité</span><h3>Personne n’est éliminé</h3><p>Les votes sont partagés. Une nouvelle manche d’indices commence.</p></section>`;
  else{const r=now.role,next=r==='mw'?'Il a une dernière chance de deviner votre mot…':r==='imp'&&S.settings.lc?'Démasqué… il a une dernière chance de deviner votre mot.':'La partie continue…';
   elimBox=`<section class="elimbox r-${r}"><span class="lc-k">${esc(nameOf(now.pid))} est éliminé</span><div class="eb-who">${r==='mw'?MW_SIL:avSVG(avOf(now.pid),84)}</div>
    <h3 class="eb-role">${r==='mw'?'C’était Mr. White&nbsp;!':r==='imp'?'C’était un imposteur&nbsp;!':'C’était un innocent…'}</h3><p>${next}</p></section>`}
 }

 /* dernière chance (imposteur ou Mr. White) */
 let lastc='';
 if(last){
  const mw=last.role==='mw',mine=last.pid===me();
  if(mine)lastc=`<section class="lastc me ${mw?'mw':''}" aria-live="polite"><span class="lc-k">${mw?'Mr. White démasqué':'Tu as été démasqué'}</span><h3>${mw?'Ta dernière chance':'La dernière chance'}</h3>
   <div class="lc-ring">${tring(132,9,'lc')}</div>
   <p class="lc-own">${mw?'Tu n’avais aucun mot. Trouve le mot exact des innocents&nbsp;: s’il est juste, tu gagnes seul.':`Ton mot était <b>${esc(g.myWord||'—')}</b>. Devine maintenant le mot exact des innocents.`}</p>
   ${last.sent?`<p class="lc-sent">${ic('check','sm')} Réponse envoyée, verdict…</p>`:`<form class="lc-form" id="lcf"><label for="lcg" class="sr">Le mot des innocents</label><input class="input" id="lcg" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Le mot des innocents…" value="${esc($('lcg')?$('lcg').value:'')}"><button class="btn primary lg" id="lcb">${ic('bolt','sm')} Valider ma réponse</button></form>
   <p class="lc-one">${ic('alert','sm')} Une seule tentative. Accents et petites fautes tolérés.</p>`}</section>`;
  else lastc=`<section class="lastc ${mw?'mw':''}" aria-live="polite"><span class="lc-k">${mw?'Mr. White démasqué':'Imposteur démasqué'}</span><h3>La dernière chance</h3>
   <div class="lc-who">${mw?MW_SIL:avSVG(avOf(last.pid),76)}<div><b>${esc(nameOf(last.pid))}</b><small>${mw?'était Mr. White':'était un imposteur'}</small></div></div>
   <div class="lc-ring">${tring(110,8,'lc')}</div>
   <p class="lc-msg">${last.sent?'Sa réponse est envoyée…':mw?'Mr. White tente de découvrir <b>votre mot</b>…':'Il tente de deviner <b>votre mot</b>…'}</p><div class="lc-dots" aria-hidden="true"><i></i><i></i><i></i></div>
   <p class="tiny">Ne donnez pas le mot dans le chat : les messages qui le contiennent sont bloqués.</p></section>`;
 }

 /* verdict */
 let verdict='';
 if(result){
  const w=result.winner,iWon=result.winners.includes(me()),lc=result.last,special=result.reason==='lc-mw'?'mwwin':result.reason==='lc-imp'?'steal':'';
  const T2={inn:'Les innocents gagnent&nbsp;!',imp:result.reason==='lc-imp'?'Retournement&nbsp;! Les imposteurs gagnent':'Les imposteurs gagnent&nbsp;!',mw:result.reason==='lc-mw'?'Mr. White a trompé tout le monde&nbsp;!':'Mr. White a survécu jusqu’au bout&nbsp;!'}[w];
  const K={'all-out':'Tous les imposteurs et Mr. White sont éliminés','parity':'Les imposteurs sont aussi nombreux que les innocents','survive':'Il ne reste plus que deux joueurs','lc-mw':'Il a trouvé le mot des innocents','lc-imp':'Démasqué… mais il a trouvé le mot'}[result.reason]||'';
  const rows=result.roles.map(r=>{const e=result.elim.find(x=>x.pid===r.pid);return `<li class="rr r-${r.role} ${result.winners.includes(r.pid)?'win':''}">${avc(avOf(r.pid),30)}<b>${esc(nameOf(r.pid))}</b><span class="rbadge r-${r.role}">${ROLE_L[r.role]}</span><span class="rw">${r.word?esc(r.word):'<i>aucun mot</i>'}</span><span class="rs">${r.alive?'en jeu':e?(e.left?'parti':'éliminé manche '+e.cycle):''}${e&&e.lc?` · dernière chance ${e.lc.ok?'réussie':e.lc.timeout?': temps écoulé':`: « ${esc(e.lc.guess||'')} »`}`:''}</span>${result.winners.includes(r.pid)?ic('trophy','sm'):''}</li>`}).join('');
  verdict=`<div class="verdict vd-quick"><div class="vd-banner ${special||(w==='inn'?'caught':w==='mw'?'mwwin':'escaped')} w-${w}"><span class="imp-k">${K}</span><h3>${T2}</h3>
   <div class="vd-words"><div><small>Mot des innocents</small><b>${esc(result.word)}</b></div><div class="red"><small>Mot des imposteurs</small><b>${esc(result.impWord)}</b></div></div>
   ${lc?`<div class="vd-lc ${lc.ok?'ok':'ko'}"><small>Dernière chance · ${esc(nameOf(lc.pid))}</small><b>${lc.timeout?'Temps écoulé, aucune réponse':'« '+esc(lc.guess||'')+' »'}</b><span>${lc.ok?ic('check','sm')+' Mot trouvé':ic('x','sm')+(lc.timeout?' Raté':' Mauvaise réponse')}</span></div>`:''}
   <ul class="vd-roles">${rows}</ul>
   <p class="vd-me ${iWon?'win':'lose'}">${ic(iWon?'trophy':'x','sm')} ${iWon?'Tu as gagné cette partie':'Tu as perdu cette partie'}</p>
   ${result.cat?`<p class="tiny vd-meta">${esc(result.cat)}${result.diff?' · niveau '+esc(result.diff):''}</p>`:''}</div>
   ${result.rated?`<div class="vd-rate"><span>Cette association de mots était…</span>${g.myRate?`<b class="vd-thx">${ic('check','sm')} Merci pour ton avis</b>`:`<div class="seg" role="group" aria-label="Évaluer l'association"><button type="button" data-rate="loin">Trop éloignée</button><button type="button" data-rate="ok">Bien équilibrée</button><button type="button" data-rate="proche">Trop proche</button></div>`}</div>`:''}</div>`;
  if(IMPV.cel!==key+'r'){IMPV.cel=key+'r';if(special)[300,900,1600].forEach(t=>setTimeout(()=>confetti(110),t));else if(iWon)setTimeout(()=>confetti(),400)}
 }

 const main=result?verdict:last?lastc:now?elimBox:`<div class="imp-top">${role}<div class="imp-line">${line}</div></div>`;
 app.innerHTML=`<div class="imp roles ${last?'is-last':''} ${last&&last.role==='mw'?'is-mw':''} ${result&&result.winner==='mw'?'is-mwwin':''}">${head}${main}${files}${form}${result?endButtons():last||now?'':journal}</div>`;

 const rc=$('rc');if(rc)rc.onclick=()=>{IMPV.shown=!IMPV.shown;if(IMPV.shown&&!IMPV.heard){IMPV.heard=1;CA.play('imp-role',{pr:2})}else CA.play(IMPV.shown?'card-flip':'card-flip2',{gap:0});rc.classList.toggle('on',IMPV.shown);rc.setAttribute('aria-pressed',IMPV.shown)};
 const wi=$('wi');if(wi){if(document.activeElement!==$('ci'))wi.focus({preventScroll:true});$('wf').onsubmit=e=>{e.preventDefault();const v=wi.value.trim();if(v)act('word',v)}}
 const lf=$('lcf');if(lf){const inp=$('lcg');if(document.activeElement!==$('ci')&&document.activeElement!==inp)inp.focus({preventScroll:true});
  lf.onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v||IMPV.sent===key+g.cycle)return;IMPV.sent=key+g.cycle;$('lcb').disabled=true;inp.disabled=true;act('guess',v).then(r=>{if(!r.ok){IMPV.sent='';$('lcb')&&($('lcb').disabled=false);inp.disabled=false}})}}
 app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{b.classList.add('stamping');act('vote',b.dataset.v)});
 app.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{b.classList.add('press');act('rate',b.dataset.rate)});
 if(result){clearInterval(tick);bindEnd()}else timer();
}
