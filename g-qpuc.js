/* Question pour une Croquette — plateau TV : bleu nuit, doré, blanc lumineux */
let QP={key:'',start:0,spoken:'',tts:store.get('qp-tts')==='1',lastScores:{},cel:''};
const qpSay=t=>{if(!QP.tts||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=1.02;const v=speechSynthesis.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}};
const QP_RULES={
 r1:'Buzzez pour répondre. Les questions valent 1, 2 ou 3 points. Une erreur laisse la main aux autres.',
 r1x:'Buzzez pour répondre. Le premier à atteindre le score cible gagne la partie.',
 r2:'Chacun son tour : choisis une catégorie et enchaîne 4 bonnes réponses en 40 secondes. Une erreur remet la série à zéro.',
 r2x:'Chacun son tour : choisis une catégorie et enchaîne 4 bonnes réponses. Une erreur remet la série à zéro.',
 r3:'Les indices vont du plus difficile au plus facile : 4, 3, 2 puis 1 point. Buzzez dès que vous savez.',
 team:'Les questions rapportent des points à votre équipe. Une erreur bloque toute l’équipe pour la question.',
 solo:'Écris ta réponse à chaque question. Les fautes légères et les accents sont tolérés.',
 tie:'Égalité ! Le premier qui trouve la bonne réponse prend la place qualificative.'
};
const QP_ICO={cg:'book',hist:'flag',geo:'globe',sci:'sparkles',foot:'target',sport:'trophy',cine:'tv',disney:'star',marvel:'bolt',musique:'music',rapfr:'mic',jv:'gamepad',gastro:'utensils',y90:'disc',y2000:'calendar',y2010:'headphones',france:'pin',actu:'info',marques:'heart',eco:'layers',insolite:'eye',famille:'users',soiree:'dice',cgdur:'hat'};
const TEAMC={A:'#4c8dff',B:'#ff5a6e',C:'#2fbf71',D:'#ffb020'};
const TEAMN={A:'Bleus',B:'Rouges',C:'Verts',D:'Oranges'};
function qpType(el,text,key,dur){
 if(!el)return;if(QP.key!==key){QP.key=key;QP.start=Date.now()}
 const el0=Date.now()-QP.start;if(reduced||el0>=dur){el.textContent=text;return}
 const step=()=>{const e=document.getElementById(el.id);if(!e||QP.key!==key)return;const k=Math.min(1,(Date.now()-QP.start)/dur);e.textContent=text.slice(0,Math.ceil(text.length*k));if(k<1)requestAnimationFrame(step)};step();
}
GV.qpuc=function(){
 const g=S.g,ph=S.phase,tv=!S.you,mine=S.you?me():null,pres=g.amPres,host=isHost();
 const C=S.players.filter(p=>!(g.pres&&p.id===S.hostId));
 const sc=id=>g.round==='r3'?(g.fs[id]||0):g.round==='r1'||g.round==='r1x'?(g.s[id]||0):(P(id)?.score||0);
 /* ----- en-tête ----- */
 const ttsBtn=tv?'':`<button class="btn xs ghost" id="qptts" aria-pressed="${QP.tts}" title="Lecture vocale des questions">${ic(QP.tts?'vol':'volOff','sm')}<span>Voix</span></button>`;
 const head=`<div class="qp-head"><div class="qp-brand"><span class="qp-k">${g.packTitle?esc(g.packTitle):'Question pour une Croquette'}</span><h2>${esc(g.roundName||'')}</h2></div><div class="qp-hr">${g.paused?`<span class="badge qp-pause">${ic('pause','sm')} Pause</span>`:''}${ttsBtn}${S.deadline&&!g.paused&&!['intro','trans','turnend','result'].includes(ph)?tring(70,6):''}</div></div>`;
 /* ----- pupitres ----- */
 const desk=(id,big)=>{const p=P(id);if(!p)return'';const isB=g.buzz===id,isOk=g.lastOk===id&&ph==='rev',lock=(g.locked||[]).includes(g.round==='team'?g.team[id]:id),q=g.round==='r1'&&g.qual.includes(id),out=g.out[id];
  const tgt=g.round==='r3'?g.faceTarget:g.target;const v=sc(id);
  const pips=(g.round==='r1'||g.round==='r1x')?`<span class="pips9">${Array.from({length:g.target},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('')}</span>`:g.round==='r3'?`<span class="fbar"><i style="width:${Math.min(100,100*v/tgt)}%"></i></span>`:'';
  return `<div class="desk ${big?'big':''} ${isB?'buzz':''} ${isOk?'ok':''} ${lock?'lock':''} ${q?'qual':''} ${out?'out':''} ${p.online?'':'off'} ${id===mine?'me':''}" ${g.round==='team'?`style="--tc:${TEAMC[g.team[id]]}"`:''}>
   <span class="dl"></span>${q?`<span class="ribbon">${ic('check','sm')} Qualifié</span>`:''}
   <span class="dav">${avSVG(p.avatar,big?84:52,isB)}</span><span class="dn">${esc(p.name)}${id===mine?' <small>(toi)</small>':''}</span>
   <b class="dsc" data-qs="${esc(id)}">${v}</b>${pips}
   ${pres&&!['result'].includes(ph)?`<span class="adj"><button data-qadj="${esc(id)}" data-d="-1" aria-label="Retirer un point à ${esc(p.name)}">${ic('minus','sm')}</button><button data-qadj="${esc(id)}" data-d="1" aria-label="Ajouter un point à ${esc(p.name)}">${ic('plus','sm')}</button></span>`:''}</div>`};
 const deskRow=ids=>`<div class="desks">${ids.map(id=>desk(id)).join('')}</div>`;
 /* ----- panneau présentateur ----- */
 const presBox=extra=>pres?`<div class="qp-pres"><small>${ic('mic','sm')} Présentateur</small>${g.answer?`<div class="qp-key"><span>Réponse</span><b>${esc(g.answer.a)}</b>${g.answer.alt.length?`<em>Aussi accepté : ${g.answer.alt.map(esc).join(' · ')}</em>`:''}</div>`:''}${extra||''}<div class="row">${['q','q3'].includes(ph)?`<button class="btn sm ghost" id="qpbz">${ic(g.buzzOpen?'lock':'bolt','sm')} ${g.buzzOpen?'Bloquer les buzzers':'Ouvrir les buzzers'}</button>`:''}${['q','q3','ans','check','sq'].includes(ph)?`<button class="btn sm ghost" id="qpskip">${ic('eye','sm')} Révéler</button>`:''}${ph==='run'?`<button class="btn sm ghost" id="qpskip">${ic('skip','sm')} Finir le tour</button>`:''}<button class="btn sm ghost" id="qppause">${ic(g.paused?'play':'pause','sm')} ${g.paused?'Reprendre':'Pause'}</button>${['rev','trans','intro','turnend'].includes(ph)?`<button class="btn sm primary" id="qpnext">${ic('arrow','sm')} Suivant</button>`:''}</div></div>`
  :(host&&!tv&&!g.pres&&!['result'].includes(ph)?`<div class="qp-hostbar">${['rev','trans','intro','turnend'].includes(ph)?`<button class="btn xs ghost" id="qpnext">${ic('arrow','sm')} Suivant</button>`:''}<button class="btn xs ghost" id="qppause">${ic(g.paused?'play':'pause','sm')} ${g.paused?'Reprendre':'Pause'}</button>${['q','q3','ans','check','sq'].includes(ph)?`<button class="btn xs ghost" id="qpskip">${ic('skip','sm')} Passer la question</button>`:''}</div>`:'');
 /* ----- carte question ----- */
 const qcard=(withText=true)=>g.q?`<div class="qp-card ${ph==='rev'?'rev':''}"><div class="qp-tag"><span>${esc(g.q.theme||'')}</span>${g.q.pts?`<b>${g.q.pts} pt${g.q.pts>1?'s':''}</b>`:''}</div>${withText&&g.q.text?`<p id="qptext" data-full="${esc(g.q.text)}"></p>`:''}</div>`:'';
 const reveal=()=>g.answer&&ph==='rev'?`<div class="qp-ans rise"><small>La réponse</small><b>${esc(g.answer.a)}</b>${g.lastOk?`<p>${avc(avOf(g.lastOk),28)} <span><b>${esc(nameOf(g.lastOk))}</b> marque ${g.pts} point${g.pts>1?'s':''}</span></p>`:'<p class="muted">Personne n’a trouvé.</p>'}${tv?'':`<button class="qp-rep" id="qprep">${ic('flag','sm')} Signaler une erreur</button>`}</div>`:'';
 /* ----- buzzer ----- */
 const canBuzz=!tv&&!pres&&['q','q3'].includes(ph)&&g.eligible.includes(mine)&&g.buzzOpen&&!g.paused;
 const amCont=!tv&&!pres&&C.some(p=>p.id===mine);
 const buzzer=()=>{if(!amCont)return'';const why=g.qual.includes(mine)&&g.round==='r1'?'Tu es qualifié':g.out[mine]?'Éliminé':(g.locked||[]).includes(g.round==='team'?g.team[mine]:mine)?'Bloqué pour cette question':!g.buzzOpen?'Buzzers fermés':g.round==='r3'&&!g.alive.includes(mine)?'Spectateur':g.round==='tie'&&!(g.tieIds||[]).includes(mine)?'Spectateur':'';
  return `<div class="qp-bz"><button id="bz" ${canBuzz?'':'disabled'} aria-label="Buzzer"><span>${canBuzz?'BUZZ':esc(why||'…')}</span></button>${canBuzz?'<small>ou barre d’espace</small>':''}</div>`};
 /* ----- réponse au buzzer ----- */
 const answering=()=>{
  if(ph==='ans'){const who=g.buzz;
   if(who===mine&&!g.pres){const keep=$('qpi')?$('qpi').value:'';return `<div class="qp-turn"><span class="qp-k">${ic('bolt','sm')} À toi de répondre</span><form class="qp-form" id="qpf"><label class="sr" for="qpi">Ta réponse</label><input class="input" id="qpi" maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="Ta réponse…" value="${esc(keep)}"><button class="btn primary">${ic('send','sm')} Valider</button></form></div>`}
   if(pres)return `<div class="qp-turn"><span class="qp-k">${avc(avOf(who),28)} ${esc(nameOf(who))} répond à l’oral</span><div class="row"><button class="btn ok lg" id="qpok">${ic('check')} Juste</button><button class="btn ko lg" id="qpko">${ic('x')} Faux</button></div></div>`;
   return `<div class="qp-turn wait">${avc(avOf(who),34)}<span><b>${esc(nameOf(who))}</b> a buzzé${g.pres?' et répond au présentateur':' et écrit sa réponse'}…</span></div>`}
  if(ph==='check'&&g.pend){const v=g.pend.by===mine;
   return `<div class="qp-turn check"><span class="qp-k">${ic('alert','sm')} Réponse proche : validation manuelle</span><p><b>${esc(nameOf(g.pend.pid))}</b> propose « ${esc(g.pend.text)} »</p>${v?`<p class="muted">Réponse attendue : <b>${esc(g.answer?.a||'')}</b>${g.answer&&g.answer.alt.length?' (ou '+g.answer.alt.map(esc).join(', ')+')':''}</p><div class="row"><button class="btn ok" id="qpok">${ic('check','sm')} J’accepte</button><button class="btn ko" id="qpko">${ic('x','sm')} Je refuse</button></div>`:`<p class="muted">${esc(nameOf(g.pend.by))} décide si la réponse est acceptée…</p>`}</div>`}
  if(g.lastWrong&&['q','q3'].includes(ph))return `<div class="qp-miss">${ic('x','sm')} ${esc(nameOf(g.lastWrong.pid))}${g.lastWrong.text?` : « ${esc(g.lastWrong.text)} »`:''} · raté</div>`;
  return '';
 };
 let body='';
 /* ===== écrans ===== */
 if(ph==='intro'){
  const lbl=g.round==='tie'?'Départage':`Manche ${g.ri+1}${g.plan.length>1?' / '+g.plan.length:''}`;
  body=`<div class="qp-intro"><span class="qp-k">${lbl}</span><h1>${esc(g.roundName)}</h1><p>${esc(QP_RULES[g.round]||'')}</p>${g.round==='r1'?`<p class="tiny">Les ${g.need} premiers à ${g.target} points se qualifient.</p>`:''}${g.round==='r3'?`<p class="tiny">Premier à ${g.faceTarget} points.</p>`:''}${g.round==='tie'?`<div class="desks">${(g.tieIds||[]).map(id=>desk(id)).join('')}</div>`:''}</div>${presBox()}`;
 }else if(ph==='trans'){
  const t=g.trans;
  body=`<div class="qp-trans"><span class="qp-k">${t.from==='r1'?'Fin de la manche 9 points gagnants':'Fin du 4 à la suite'}</span><h1>Les qualifiés</h1>
  <div class="qrow">${t.qual.map((id,i)=>`<div class="qcard2" style="animation-delay:${.3+i*.25}s">${avSVG(avOf(id),76,false)}<b>${esc(nameOf(id))}</b><span>${ic('check','sm')} Qualifié</span></div>`).join('')}</div>
  ${t.out.length?`<div class="orow">${t.out.map(id=>`<span>${avc(avOf(id),26)} ${esc(nameOf(id))}</span>`).join('')}<em>éliminé${t.out.length>1?'s':''}</em></div>`:''}</div>${presBox()}`;
  if(QP.cel!==S.code+'t'+g.ri){QP.cel=S.code+'t'+g.ri;if(t.qual.includes(mine))setTimeout(()=>confetti(70),600)}
 }else if(ph==='result'){
  const rk=g.rank||[];const top=[rk[1],rk[0],rk[2]];
  if(QP.cel!==S.code+'r'+rk.join()){QP.cel=S.code+'r'+rk.join();setTimeout(()=>confetti(),500)}
  const label=id=>g.mode==='equipes'?TEAMN[g.team[id]]:g.plan.includes('r3')?(id===rk[0]?'Champion':id===rk[1]?'Finaliste':g.out[id]==='r2'?'4 à la suite':g.out[id]==='r1'?'Manche 1':''):g.round==='r2x'?(((g.res2||{})[id]||{}).best||0)+' à la suite':'';
  body=`<div class="qp-end"><span class="qp-k">${ic('trophy','sm')} Fin de la partie</span>${g.mode==='equipes'&&g.teamRank?`<h1 style="color:${TEAMC[g.teamRank[0].t]}">Victoire des ${TEAMN[g.teamRank[0].t]}</h1><div class="tscores">${g.teamRank.map(t=>`<span style="--tc:${TEAMC[t.t]}"><b>${t.pts}</b>${TEAMN[t.t]}</span>`).join('')}</div>`:`<h1>${rk[0]?esc(nameOf(rk[0])):''}</h1><p class="muted">${g.plan.includes('r3')?'remporte le face-à-face':'termine en tête'}</p>`}
  <div class="podium">${top.map((id,i)=>id?`<div class="col c${[2,1,3][i]}"><div class="who" style="animation-delay:${[.5,.9,.2][i]}s">${i===1?`<span class="crown">${ic('crown','lg')}</span>`:''}${avSVG(avOf(id),i===1?92:72,false)}<b>${esc(nameOf(id))}</b></div><div class="blk" style="animation-delay:${[.3,.6,0][i]}s"><span class="pl">${[2,1,3][i]}</span><span class="pt">${esc(label(id)||P(id)?.score+' pts')}</span></div></div>`:'').join('')}</div>
  ${rk.length>3?`<div class="card flat qp-rest"><table class="tbl"><tbody>${rk.slice(3).map((id,i)=>`<tr class="${id===mine?'me':''}"><td style="width:36px">${i+4}</td><td>${esc(nameOf(id))}</td><td class="n">${g.out[id]==='r1'?'Éliminé en manche 1':g.out[id]==='r2'?'Éliminé au 4 à la suite':''}</td></tr>`).join('')}</tbody></table></div>`:''}</div>${tv?'':endButtons()}`;
 }else if(g.round==='r2'||g.round==='r2x'){
  const r=g.run,cur=r&&r.pid,meTurn=cur===mine&&!g.pres&&!tv;
  const standings=`<div class="qp-stand"><h3>${ic('list','sm')} Ordre de passage</h3><ol>${g.order.map((id,i)=>{const x=g.res2[id];return `<li class="${id===cur&&ph!=='turnend'?'cur':''} ${x?'done':''}">${avc(avOf(id),28)}<span class="nm">${esc(nameOf(id))}</span>${x?`<span class="sr4">${[0,1,2,3].map(k=>`<i class="${k<x.best?'on':''}"></i>`).join('')}</span>${x.t4!=null?`<small>${String(x.t4).replace('.',',')} s</small>`:''}`:id===cur?'<small>en jeu</small>':'<small>à venir</small>'}</li>`}).join('')}</ol></div>`;
  if(ph==='pick'){
   body=`<div class="qp-pick"><div class="qp-turn wait">${avc(avOf(cur),40)}<span><b>${esc(nameOf(cur))}</b> ${meTurn?'— à toi ! Choisis ta catégorie':'choisit sa catégorie…'}</span></div><div class="catgrid">${g.cats2.map((c,i)=>`<button class="catcard" data-cat="${esc(c.id)}" ${meTurn||pres?'':'disabled'} style="animation-delay:${i*.05}s"><span>${ic(QP_ICO[c.id]||'layers')}</span><b>${esc(c.name)}</b></button>`).join('')}</div></div>${standings}${presBox()}`;
  }else if(ph==='run'||ph==='turnend'){
   const streak=`<div class="streak4">${[0,1,2,3].map(k=>`<i class="${k<r.streak?'on':''}">${k+1}</i>`).join('')}</div>`;
   const last=r.last?`<div class="qp-last ${r.last.ok?'ok':r.last.passed?'pass':'ko'}">${ic(r.last.ok?'check':r.last.passed?'skip':'x','sm')}<span>${esc(r.last.q)}</span><b>${esc(r.last.a)}</b></div>`:'';
   if(ph==='turnend'){const x=g.res2[cur]||{best:0};body=`<div class="qp-turnend"><span class="qp-k">Fin du tour</span>${avSVG(avOf(cur),80,false)}<h2>${esc(nameOf(cur))}</h2><div class="streak4 big">${[0,1,2,3].map(k=>`<i class="${k<x.best?'on':''}">${k+1}</i>`).join('')}</div><p>${x.best>=4?`4 à la suite en ${String(x.t4).replace('.',',')} s !`:`Meilleure série : ${x.best}`}</p></div>${standings}${presBox()}`}
   else{const keep=$('qpi')&&meTurn?$('qpi').value:'';
    body=`<div class="qp-run"><div class="qp-runhead">${avc(avOf(cur),40)}<span><b>${esc(nameOf(cur))}</b><small>${esc(r.cat)} · question ${r.n}</small></span>${streak}</div>
    ${g.q?`<div class="qp-card"><p class="big">${esc(g.q.text)}</p></div>`:''}
    ${meTurn?`<form class="qp-form" id="qpr"><label class="sr" for="qpi">Ta réponse</label><input class="input" id="qpi" maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="Ta réponse…" value="${esc(keep)}"><button class="btn primary">${ic('send','sm')}</button><button type="button" class="btn ghost" id="qppass">${ic('skip','sm')} Passer</button></form>`:''}
    ${pres?`<div class="row"><button class="btn ok lg" id="qpok">${ic('check')} Juste</button><button class="btn ko lg" id="qpko">${ic('x')} Faux</button><button class="btn ghost lg" id="qppass">${ic('skip')} Passe</button></div>`:''}
    ${last}</div>${standings}${presBox()}`}
  }
 }else if(g.round==='r3'){
  const [a,b]=g.alive;
  const clues=(g.clues||[]);
  body=`<div class="qp-face"><div class="ff">${desk(a,true)}<span class="vs">VS</span>${desk(b,true)}</div>
  <div class="clues">${[0,1,2,3].map(k=>{const c=clues[k],shown=k<=g.ci||ph==='rev'||pres;return `<div class="clue ${k===g.ci&&ph!=='rev'?'cur':''} ${shown&&c?'on':''} ${pres&&k>g.ci&&ph!=='rev'?'pv':''}"><span class="cv">${4-k}</span><p>${shown&&c?esc(c):'…'}</p></div>`}).join('')}</div>
  ${reveal()}${answering()}${ph!=='rev'?buzzer():''}</div>${presBox(ph==='q3'?`<div class="row"><button class="btn sm" id="qpclue">${ic('right','sm')} Indice suivant</button></div>`:'')}`;
 }else if(g.round==='solo'){
  const m=g.mine,keep=$('qpi')?$('qpi').value:'';
  body=`<div class="qp-solo"><div class="qp-prog"><span>Question ${g.qn} / ${g.count}</span><span class="tbar"><i style="width:${100*g.qn/g.count}%"></i></span></div>${qcard()}
  ${ph==='sq'?(m?`<div class="qp-turn ${m.ok?'okb':'kob'}">${ic(m.ok?'check':'x','sm')} ${m.ok?(m.close?'Accepté (orthographe approchée) · +':'Bonne réponse · +')+m.pts:'Ce n’est pas ça…'}<span class="muted">${S.players.length>1?' · on attend les autres':''}</span></div>`:`<form class="qp-form" id="qps"><label class="sr" for="qpi">Ta réponse</label><input class="input" id="qpi" maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="Ta réponse…" value="${esc(keep)}"><button class="btn primary">${ic('send','sm')} Valider</button></form>`):''}
  ${ph==='rev'?`${reveal().replace(/<p>.*<\/p>/s,'')}<div class="qp-all">${C.map(p=>{const x=(g.all||{})[p.id];return `<span class="${x&&x.ok?'ok':'ko'}">${avc(p.avatar,26)}<b>${esc(p.name)}</b><em>${x?esc(x.text):'—'}</em>${x&&x.ok?'+'+x.pts:''}</span>`}).join('')}</div>`:''}</div>${presBox()}`;
 }else{
  /* manches à buzzer : 9 points, partie rapide, équipes, départage */
  const ids=g.round==='tie'?(g.tieIds||[]):g.round==='r1'?g.alive:C.map(p=>p.id);
  const teams=g.round==='team'?`<div class="tscores">${Object.keys(g.ts).map(t=>`<span style="--tc:${TEAMC[t]}"><b data-qt="${t}">${g.ts[t]}</b>${TEAMN[t]}<em>/ ${g.target}</em></span>`).join('')}</div>`:'';
  body=`<div class="qp-r1">${teams}${deskRow(ids)}${g.round==='r1'?`<p class="qp-need">${ic('target','sm')} ${g.qual.length} / ${g.need} qualifiés · premier à ${g.target} points</p>`:''}
  ${qcard()}${reveal()}${answering()}${ph!=='rev'?buzzer():''}</div>${presBox()}`;
 }
 app.innerHTML=`<div class="qp ${tv?'tv':''} ph-${ph}">${['result','intro','trans'].includes(ph)?'':head}${body}${ph==='result'||['intro','trans'].includes(ph)?'':(host&&!g.pres&&!tv?'':'')}</div>`;
 /* texte qui s'écrit + voix */
 const qt=$('qptext');
 if(qt&&g.q){const key=S.code+g.qn+g.round+g.q.text;qpType(qt,g.q.text,key,ph==='q'||ph==='sq'?Math.max(1500,(g.read||3000)*.85):0);if(QP.spoken!==key&&(ph==='q'||ph==='sq')){QP.spoken=key;qpSay(g.q.text)}}
 if(g.round==='r3'&&g.clues&&ph==='q3'&&!pres){const key=S.code+g.qn+'c'+g.ci;if(QP.spoken!==key){QP.spoken=key;qpSay(g.clues[g.ci])}}
 if(g.round==='r2'&&ph==='run'&&g.q){const key=S.code+g.qn+g.run.n+g.q.text;if(QP.spoken!==key){QP.spoken=key;if(!pres)qpSay(g.q.text)}}
 /* compteurs animés */
 app.querySelectorAll('[data-qs]').forEach(el=>{const id=el.dataset.qs,v=+el.textContent,o=QP.lastScores[id];if(o!=null&&o!==v){countTo(el,o,v,600);el.classList.add('bump')}QP.lastScores[id]=v});
 /* actions */
 const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
 on('qptts',()=>{QP.tts=!QP.tts;store.set('qp-tts',QP.tts?'1':'0');if(!QP.tts&&'speechSynthesis' in window)speechSynthesis.cancel();lastSig='';GV.qpuc()});
 on('bz',()=>{$('bz').classList.add('hit');act('buzz')});
 on('qpok',()=>act('judge',true));on('qpko',()=>act('judge',false));
 on('qppass',()=>act('pass'));on('qpskip',()=>act('skip'));on('qppause',()=>act('pause'));on('qpnext',()=>act('next'));on('qpclue',()=>act('next'));
 on('qpbz',()=>act('buzzers',!g.buzzOpen));on('qprep',()=>{act('report');$('qprep').disabled=true});
 app.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>act('pick',b.dataset.cat));
 app.querySelectorAll('[data-qadj]').forEach(b=>b.onclick=()=>act('adjust',{id:b.dataset.qadj,d:+b.dataset.d}));
 const form=$('qpf')||$('qpr')||$('qps');
 if(form){const i=$('qpi');if(document.activeElement!==$('ci'))i.focus({preventScroll:true});form.onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(v){act('answer',v);if(form.id==='qpr')i.value=''}}}
 if(ph==='result'){clearInterval(tick);if(!tv)bindEnd()}else timer();
};
document.addEventListener('keydown',e=>{if(e.code!=='Space'||!S||S.game!=='qpuc'||!S.you||!['q','q3'].includes(S.phase)||/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName))return;const b=$('bz');if(b&&!b.disabled){e.preventDefault();b.click()}});
