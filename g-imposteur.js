/* L'Imposteur — univers espionnage : dossiers, carte de rôle, vote, révélation */
let IMPV={key:'',shown:false};
GV.imposteur=function(){
 const g=S.g,n=g.order.length,phase=S.phase;
 const cur=phase==='write'?g.order[g.turn%n]:null,tour=Math.floor(g.turn/n)+1,my=cur===me();
 const wordsOf=id=>g.words.filter(w=>w.pid===id).map(w=>w.text);
 const result=phase==='result'?g.result:null,tally=g.tally||{};
 const voting=phase==='vote'&&!g.myVote;
 const keep=$('wi')&&my?$('wi').value:'';
 const others=g.order.filter(id=>P(id));
 const key=S.code+'|'+g.myWord+'|'+g.order.join(',');
 if(IMPV.key!==key)IMPV={key,shown:false};
 const titles={write:'L’enquête',vote:'Le vote',result:'Verdict'};

 /* en-tête */
 const head=`<div class="imp-head"><div><span class="imp-k">Dossier ${esc(S.code)} · ${phase==='write'?'Tour '+tour+' / '+S.settings.tours:phase==='vote'?g.voted.length+' / '+S.players.filter(p=>p.online).length+' votes':'Affaire close'}</span><h2>${titles[phase]}</h2></div>${S.deadline&&!result?tring(64,6):''}</div>`;

 /* carte de rôle (retournable) */
 const role=result?'':`<button type="button" class="rolecard ${IMPV.shown?'on':''}" id="rc" aria-pressed="${IMPV.shown}" aria-label="${IMPV.shown?'Cacher':'Révéler'} mon mot secret">
  <span class="rc-in"><span class="rc-f rc-back"><span class="rc-stamp">CONFIDENTIEL</span>${ic('eye','xl')}<b>Touche pour révéler ton mot</b><small>Assure-toi que personne ne regarde ton écran</small></span>
  <span class="rc-f rc-front"><small>Ton mot secret</small><b>${esc(g.myWord||'—')}</b><span class="rc-hint">${ic('eyeOff','sm')} Touche pour cacher</span></span></span></button>`;

 /* consigne */
 const line=phase==='write'?(my?`<b>À toi&nbsp;!</b> Écris un indice lié à ton mot, sans le donner.`:`${avc(avOf(cur),28)} <span><b>${esc(nameOf(cur))}</b> rédige son indice…</span>`)
  :phase==='vote'?(g.myVote?`${ic('check','sm')} Tu soupçonnes <b>${esc(nameOf(g.myVote))}</b>. Attends les autres…`:`${ic('target','sm')} Touche le dossier du suspect que tu veux démasquer.`):'';

 /* dossiers des suspects */
 const maxv=Math.max(1,...Object.values(tally));
 const files=`<div class="suspects">${others.map((id,i)=>{
  const w=wordsOf(id),isCur=id===cur,mine=g.myVote===id,isImp=result&&id===result.impId,canVote=voting&&id!==me();
  const tag=canVote?'button':'div',v=tally[id]||0;
  return `<${tag} ${canVote?`type="button" data-v="${esc(id)}" aria-label="Voter contre ${esc(nameOf(id))}"`:''} class="dossier ${isCur?'cur':''} ${mine?'voted':''} ${canVote?'can':''} ${isImp?'unmask':''} ${result&&!isImp?'dim':''}" style="animation-delay:${i*.05}s">
   <span class="tab">${String(i+1).padStart(2,'0')}</span>
   <span class="photo">${avSVG(avOf(id),68,isCur)}</span>
   <span class="who"><b>${esc(nameOf(id))}${id===me()?' <small>(toi)</small>':''}</b>
   ${isCur?`<span class="writing">${my?'À toi d’écrire':'écrit'}<i></i><i></i><i></i></span>`:''}
   ${phase==='vote'&&g.voted.includes(id)?`<span class="writing ok">${ic('check','sm')} a voté</span>`:''}</span>
   <span class="evid">${w.length?w.map(x=>`<span class="ev">${esc(x)}</span>`).join(''):'<span class="ev none">Aucun indice</span>'}</span>
   ${result?`<span class="tally"><span class="tbar2"><i style="--w:${100*v/maxv}%;animation-delay:${.4+i*.08}s"></i></span><b>${v}</b></span>`:''}
   ${mine&&!result?'<span class="stamp">SUSPECT</span>':''}
   ${isImp?`<span class="stamp red big">IMPOSTEUR</span>`:''}
   ${canVote?`<span class="vote-cta">${ic('target','sm')} Voter</span>`:''}
  </${tag}>`}).join('')}</div>`;

 /* formulaire d'indice */
 const form=phase==='write'&&my?`<form class="imp-form" id="wf"><label for="wi" class="sr">Ton indice</label><input class="input" id="wi" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Ton indice en un mot…" value="${esc(keep)}"><button class="btn primary">${ic('send','sm')} Déposer</button></form>`:'';

 /* journal de l'enquête */
 const hOpen=!!app.querySelector('details.histo[open]');
 const journal=`<details class="histo" ${hOpen?'open':''}><summary>${ic('book','sm')} Journal de l’enquête <span class="badge">${g.words.length} indice${g.words.length>1?'s':''}</span></summary><ol class="journal">${g.words.map(w=>`<li>${avc(avOf(w.pid),26)}<b>${esc(nameOf(w.pid))}</b><span>${esc(w.text)}</span></li>`).join('')||'<li class="muted">Rien pour l’instant.</li>'}</ol></details>`;

 /* verdict */
 let verdict='';
 if(result){
  const youImp=result.impId===me(),won=youImp?!result.caught:result.caught;
  verdict=`<div class="verdict"><span class="vd-intro">Dépouillement des votes…</span>
   <div class="vd-banner ${result.caught?'caught':'escaped'}"><span class="imp-k">${result.caught?'Affaire résolue':'Affaire classée sans suite'}</span><h3>${result.caught?'Les enquêteurs gagnent&nbsp;!':'L’imposteur s’échappe&nbsp;!'}</h3>
   <p>${avc(avOf(result.impId),34)} <span>L’imposteur était <b>${esc(nameOf(result.impId))}</b>${!result.caught&&result.tie?' (égalité en tête)':''}</span></p>
   <div class="vd-words"><div><small>Mot des enquêteurs</small><b>${esc(result.word)}</b></div><div class="red"><small>Mot de l’imposteur</small><b>${esc(result.impWord)}</b></div></div>
   <p class="vd-me ${won?'win':'lose'}">${ic(won?'trophy':'x','sm')} ${won?'Tu as gagné cette manche':'Tu as perdu cette manche'}</p></div></div>`;
  if(won&&IMPV.cel!==key){IMPV.cel=key;setTimeout(()=>confetti(),2300)}
 }

 app.innerHTML=`<div class="imp">${head}${result?verdict:`<div class="imp-top">${role}<div class="imp-line">${line}</div></div>`}${files}${form}${result?endButtons():journal}</div>`;

 const rc=$('rc');if(rc)rc.onclick=()=>{IMPV.shown=!IMPV.shown;if(IMPV.shown&&!IMPV.heard){IMPV.heard=1;CA.play('imp-role',{pr:2})}else CA.play(IMPV.shown?'card-flip':'card-flip2',{gap:0});rc.classList.toggle('on',IMPV.shown);rc.setAttribute('aria-pressed',IMPV.shown)};
 const wi=$('wi');if(wi){if(document.activeElement!==$('ci'))wi.focus({preventScroll:true});$('wf').onsubmit=e=>{e.preventDefault();const v=wi.value.trim();if(v)act('word',v)}}
 app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{b.classList.add('stamping');act('vote',b.dataset.v)});
 if(result){clearInterval(tick);bindEnd()}else timer();
};
