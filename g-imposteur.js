/* L'Imposteur — univers espionnage : dossiers, carte de rôle, vote, dernière chance, révélation */
let IMPV={key:'',shown:false};
GV.imposteur=function(){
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
