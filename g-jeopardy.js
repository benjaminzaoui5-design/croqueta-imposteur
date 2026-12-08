/* Jeopardy — plateau TV : bleu profond, bleu électrique, or */
const JCAT={"Jeux vidéo":'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="12" r="1"/><circle cx="18" cy="14" r="1"/>',"Cinéma":'<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9l3-5 4 2 3-3 4 2 4-1"/>',"Séries":'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M9 3l3 3 3-3"/>',"Musique":'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',"Manga & anime":'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',"Sport":'<circle cx="12" cy="12" r="9"/><path d="M5 5c4 4 4 10 0 14M19 5c-4 4-4 10 0 14"/>',"Internet & streaming":'<path d="M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1"/>',"Culture G":'<path d="M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2"/><path d="M8 7h8"/>',"Bouffe":'<path d="M3 20L12 3l9 17z"/><circle cx="10" cy="13" r="1"/><circle cx="14" cy="16" r="1"/>',"Géographie":'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',"Dessins animés":'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="M8 14q4 4 8 0"/>',"Rap FR":'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',"Disney & Pixar":'<path d="M3 21V10l3 2V7l3 2V4l3 3 3-3v5l3-2v5l3-2v11z"/>',"Football":'<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/>',"Pokémon":'<circle cx="12" cy="12" r="9"/><path d="M3 12h6M15 12h6"/><circle cx="12" cy="12" r="3"/>'};
const jico=c=>JCAT[c]?`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${JCAT[c]}</svg>`:ic('grid');
const pics=l=>l&&l.length?`<div class="qimgs">${l.map(u=>`<img src="${esc(u)}" alt="Image de la question" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()">`).join('')}</div>`:'';
let casAmt=100,casSeen={},jLastQ='';
GV.jeopardy=function(){
 const g=S.g,h=isHost(),cols=g.cats.length;clearInterval(tick);
 const step=g.cur?g.cur.value:100;
 const lit=id=>(S.phase==='board'&&id===g.controller)||(S.phase==='answer'&&id===g.buzzer);
 /* pupitres des candidats */
 const prev={};app.querySelectorAll('[data-js]').forEach(el=>prev[el.dataset.js]=+el.textContent.replace(/\s/g,'')||0);
 const podiums=`<div class="jpods">${S.players.filter(p=>p.id!==S.hostId).map(p=>`<div class="jpod ${lit(p.id)?'on':''} ${g.failed&&g.failed.includes(p.id)&&S.phase!=='board'?'out':''} ${p.online?'':'off'}">
  <span class="jp-light"></span><span class="jp-av">${avSVG(p.avatar,46,false)}</span>
  <span class="jp-nm">${esc(p.name)}${p.id===me()?' (toi)':''}</span>
  <b class="jp-sc ${p.score<0?'neg':''}" data-js="${esc(p.id)}">${p.score}</b>
  ${h&&S.phase!=='result'?`<span class="adj"><button data-adj="${esc(p.id)}" data-d="${-step}" aria-label="Retirer ${step} points à ${esc(p.name)}">${ic('minus','sm')}</button><button data-adj="${esc(p.id)}" data-d="${step}" aria-label="Ajouter ${step} points à ${esc(p.name)}">${ic('plus','sm')}</button></span>`:''}</div>`).join('')}</div>`;
 const teamBar=g.teams&&g.teamScores?`<div class="tscores">${(g.teamIds||[]).map(t=>`<span style="--tc:${TEAMC[t]}"><b>${g.teamScores[t]}</b>${TEAMN[t]}</span>`).join('')}</div>`:'';
 const status=S.phase==='dd'?`${ic('star','sm')}<span><b>Daily Double</b> pour ${esc(nameOf(g.controller))}</span>`:S.phase.startsWith('final')?`${ic('flag','sm')}<span><b>Final Jeopardy</b></span>`:S.phase==='board'?(g.controller===me()?'<b>Tu as la main</b> : choisis une case':`${avc(avOf(g.controller),26)}<span><b>${esc(nameOf(g.controller))}</b> a la main</span>`)
  :S.phase==='question'?(h?'Lis la question, les candidats buzzent':'Buzze si tu as la réponse'):S.phase==='answer'?`${avc(avOf(g.buzzer),26)}<span><b>${esc(nameOf(g.buzzer))}</b> répond</span>`:S.phase==='reveal'?'Réponse':'';
 const head=`<div class="jhead"><div class="jlogo">JEOPARDY<span>${esc(g.board||'La Croqueta')}</span></div><div class="jstatus">${status}</div></div>`;
 const bindAdj=()=>{app.querySelectorAll('[data-adj]').forEach(b=>b.onclick=()=>act('adjust',{id:b.dataset.adj,d:+b.dataset.d}));app.querySelectorAll('[data-js]').forEach(el=>{const p=P(el.dataset.js);if(p&&prev[p.id]!==undefined)countTo(el,prev[p.id],p.score)})};
 if(S.phase==='result'){const ts=g.teamScores,best=ts?Object.keys(ts).sort((a,b)=>ts[b]-ts[a])[0]:null;app.innerHTML=`<div class="jeo">${head}<div class="jfinal"><span class="jk">Fin de l’émission</span><h2>${best?'Victoire des '+TEAMN[best]:'Le grand gagnant'}</h2></div>${teamBar}${g.fin&&g.fin.all?finalTable(true):''}${podium(S.hostId)}${S.you?endButtons():''}</div>`;return S.you&&bindEnd()}
 /* ----- Final Jeopardy ----- */
 function finalTable(done){return `<div class="card flat jfin-t"><table class="tbl"><tbody>${Object.entries(g.fin.all||{}).map(([id,x])=>`<tr><td>${avc(avOf(id),26)} ${esc(nameOf(id))}</td><td>« ${esc(x.ans||'—')} »</td><td class="n">${x.ok===true?'+':x.ok===false?'−':''}${x.bet}</td><td>${x.ok===true?ic('check','sm'):x.ok===false?ic('x','sm'):(isHost()&&!done?`<button class="btn xs ok" data-fj="${esc(id)}" data-ok="1">${ic('check','sm')}</button> <button class="btn xs ko" data-fj="${esc(id)}" data-ok="0">${ic('x','sm')}</button>`:'…')}</td></tr>`).join('')}</tbody></table></div>`}
 if(S.phase==='finalbet'||S.phase==='finalq'||S.phase==='finalrev'){
  const f=g.fin,meC=S.you&&!h,my=P(me());let body=`<div class="qbig open"><small>${ic('flag','sm')} Final Jeopardy · ${esc(f.cat||'')}</small>${S.phase==='finalbet'?`<h3>${ic('star','xl')} Misez !</h3><p class="long" style="text-align:center">La catégorie est annoncée. Chaque joueur mise une partie de ses points en secret, puis la question s'affiche pour tout le monde.</p>`:`<p>${esc(f.q||'')}</p>`}</div>`;
  if(S.deadline)body+=`<div class="jctl">${tring(64,6)}</div>`;
  if(S.phase==='finalbet'){
   if(meC)body+=f.myBet!=null?`<p class="jnote">${ic('check','sm')} Mise enregistrée : <b>${f.myBet}</b>. On attend les autres…</p>`:`<form class="jform" id="fbf"><label class="sr" for="fbi">Ta mise</label><input class="input" id="fbi" type="number" inputmode="numeric" min="0" max="${Math.max(0,my?my.score:0)}" value="${Math.max(0,Math.floor((my?my.score:0)/2))}"><button class="btn primary">${ic('check','sm')} Miser (max ${Math.max(0,my?my.score:0)})</button></form>`;
   body+=`<p class="jnote">${f.bets.length} mise${f.bets.length>1?'s':''} reçue${f.bets.length>1?'s':''}</p>`;
  }else if(S.phase==='finalq'){
   if(meC&&f.myBet!=null)body+=`<form class="jform" id="faf"><label class="sr" for="fai">Ta réponse</label><input class="input" id="fai" maxlength="80" autocomplete="off" placeholder="Ta réponse…" value="${esc($('fai')?$('fai').value:f.myAns)}"><button class="btn primary">${ic('send','sm')} ${f.myAns?'Modifier':'Envoyer'}</button></form>${f.myAns?`<p class="jnote">${ic('check','sm')} Réponse enregistrée : « ${esc(f.myAns)} »</p>`:''}`;
   body+=`<p class="jnote">${f.answered.length} réponse${f.answered.length>1?'s':''} reçue${f.answered.length>1?'s':''}</p>`;
   if(h)body+=`<div class="hostbox"><small>${ic('eye','sm')} Vue animateur · réponse</small><div class="ans"><b>${esc(f.a||'')}</b></div></div>`;
  }else{
   body+=h?`<div class="hostbox"><small>${ic('eye','sm')} Valide chaque réponse · attendu : <b>${esc(f.a||'')}</b></small>${finalTable(false)}</div>`:`<p class="jnote">L’animateur valide les réponses…</p>`;
  }
  if(h)body+=`<div class="jctl"><button class="btn ghost sm" id="fskip">${ic('skip','sm')} Terminer sans le Final</button></div>`;
  app.innerHTML=`<div class="jeo">${head}${teamBar}${body}${podiums}</div>`;
  if($('fbf'))$('fbf').onsubmit=e=>{e.preventDefault();act('finalbet',+$('fbi').value)};
  if($('faf')){const i=$('fai');if(document.activeElement!==$('ci'))i.focus({preventScroll:true});$('faf').onsubmit=e=>{e.preventDefault();act('finalans',i.value)}}
  app.querySelectorAll('[data-fj]').forEach(b=>b.onclick=()=>act('finaljudge',{id:b.dataset.fj,ok:b.dataset.ok==='1'}));
  if($('fskip'))$('fskip').onclick=()=>act('finalskip');
  if(S.deadline)timer();
  return bindAdj();
 }
 if(S.phase==='board'){
  jLastQ='';
  const can=h||g.controller===me();
  const heads=g.cats.map(c=>`<div class="hd">${jico(c)}<span>${esc(c)}</span></div>`).join('');
  const cells=g.values.map((v,i)=>g.cats.map((c,ci)=>{const u=g.used[ci][i];return `<button class="cell ${can&&!u?'can':''} ${u?'used':''}" data-c="${ci}" data-i="${i}" ${u||!can?'disabled':''} aria-label="${esc(c)} pour ${v}" style="animation-delay:${(i*cols+ci)*.025}s">${u?'':v}</button>`}).join('')).join('');
  const extras=[g.ddCount?`${ic('star','sm')} ${g.ddCount} Daily Double caché${g.ddCount>1?'s':''}`:'',g.hasFinal?`${ic('flag','sm')} Final Jeopardy à la fin`:''].filter(Boolean);
  app.innerHTML=`<div class="jeo">${head}${teamBar}<div class="scroll jscroll"><div class="board" style="grid-template-columns:repeat(${cols},minmax(var(--cw,92px),1fr))">${heads}${cells}</div></div>${extras.length?`<p class="jnote">${extras.join(' · ')}</p>`:''}${podiums}${h?`<div class="jhost"><span class="tiny">${ic('crown','sm')} Animateur : choisis une case pour le joueur ou laisse-le choisir. Les boutons + et − corrigent les scores.</span><button class="btn sm ghost" id="end">${ic('flag','sm')} Terminer la partie</button></div>`:''}</div>`;
  app.querySelectorAll('.cell:not(:disabled)').forEach(b=>b.onclick=()=>{b.classList.add('zoom');act('pick',{c:+b.dataset.c,i:+b.dataset.i})});
  if(h)$('end').onclick=()=>act('endgame');
  return bindAdj();
 }
 const q=g.cur,qk=q.cat+q.value+(q.q||''),fresh=jLastQ!==qk;jLastQ=qk;
 /* ----- Daily Double ----- */
 if(S.phase==='dd'){
  const mine=g.controller===me(),p=P(g.controller),max=Math.max(p?p.score:0,Math.max(...g.values));
  app.innerHTML=`<div class="jeo">${head}${teamBar}<div class="qbig casino dd ${fresh?'open':''}"><small>${esc(q.cat)}</small><h3>${ic('star','xl')} Daily Double</h3><p><b>${esc(nameOf(g.controller))}</b> mise entre 5 et ${max} points, puis répond seul.</p></div>
  ${mine?`<form class="jform" id="ddf"><label class="sr" for="ddi">Ta mise</label><input class="input" id="ddi" type="number" inputmode="numeric" min="5" max="${max}" value="${Math.min(max,Math.max(5,Math.round(max/2)))}"><button class="btn primary">${ic('check','sm')} Je mise</button></form>`:`<p class="jnote">${esc(nameOf(g.controller))} choisit sa mise…</p>`}
  ${h?`<div class="jctl"><button class="btn ghost" id="pass">${ic('skip','sm')} Passer la case</button></div>`:''}${podiums}</div>`;
  if($('ddf'))$('ddf').onsubmit=e=>{e.preventDefault();act('wager',+$('ddi').value)};
  if(h)$('pass').onclick=()=>act('pass');
  return bindAdj();
 }
 /* ----- case Casino ----- */
 if(q.casino){
  const bt=g.bet,mine=g.controller===me(),pl=S.players.find(p=>p.id===g.controller),max=Math.max(500,pl?pl.score:0);
  let body=`<div class="qbig casino ${fresh?'open':''}"><small>${esc(q.cat)} · ${q.value}</small><h3>${ic('roulette','xl')} Case casino</h3><p>Pas de question : <b>${esc(nameOf(g.controller))}</b> mise sur la roulette.<br>Rouge ou noir : mise ×1 · Le 0 vert : mise ×10.</p></div>`;
  if(!bt&&S.phase==='reveal'){
   app.innerHTML=`<div class="jeo">${head}${body}<p class="jnote">Case passée.</p>${h?`<div class="jctl"><button class="btn primary" id="nx">${ic('grid','sm')} Retour au tableau</button></div>`:''}${podiums}</div>`;
   if(h)$('nx').onclick=()=>act('next');return bindAdj();
  }
  if(!bt){
   if(mine){
    casAmt=Math.min(casAmt,max);
    const amts=[100,200,300,400,500].concat(max>500?[max]:[]);
    body+=`<div class="casbox"><span class="lbl">Ta mise</span><div class="seg">${amts.map(a=>`<button data-amt="${a}" aria-pressed="${a===casAmt}">${a===max&&max>500?'Tapis · '+a:a}</button>`).join('')}</div>
    <span class="lbl">Ta couleur</span><div class="chipsrow">${[['rouge','Rouge'],['noir','Noir'],['vert','0 vert ×10']].map(([k,l])=>`<button class="pchip ${k}" data-on="${k}"><i></i>${l}</button>`).join('')}</div></div>`;
   }else body+=`<p class="jnote">${esc(nameOf(g.controller))} choisit sa mise…</p>`;
   if(h)body+=`<div class="jctl"><button class="btn ghost" id="pass">${ic('skip','sm')} Passer la case</button></div>`;
   app.innerHTML=`<div class="jeo">${head}${body}${podiums}</div>`;
   app.querySelectorAll('[data-amt]').forEach(b=>b.onclick=()=>{casAmt=+b.dataset.amt;lastSig='';GV.jeopardy()});
   app.querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>act('bet',{amount:casAmt,on:b.dataset.on}));
   if(h)$('pass').onclick=()=>act('pass');
   return bindAdj();
  }
  const key=bt.pid+bt.n+bt.amount+bt.on;if(!casSeen[key])casSeen[key]=Date.now();
  const el=Math.min(4.8,(Date.now()-casSeen[key])/1000);
  const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],cl=n=>n===0?'vert':RED.includes(n)?'rouge':'noir';
  let x=bt.n*977+bt.amount+13;const nums=Array.from({length:66},(_,i)=>{if(i===56)return bt.n;x=(x*1103515245+12345)%2147483648;return (x>>>8)%37});
  const to=-(56*64+30);
  const res=bt.gain>0?`${esc(nameOf(bt.pid))} gagne <b>+${bt.gain}</b>`:`${esc(nameOf(bt.pid))} perd <b>${bt.gain}</b>`;
  body+=`<p class="jnote"><b>${esc(nameOf(bt.pid))}</b> mise ${bt.amount} sur ${bt.on==='vert'?'le 0 vert':bt.on}</p>
  <div class="wheel"><div class="strip" style="--to:${to}px;animation-delay:${-el}s">${nums.map(n=>`<i class="${cl(n)}">${n}</i>`).join('')}</div></div>
  <div class="ans late" style="animation-delay:${Math.max(0,4.8-el)}s">${bt.n} ${bt.color} · ${res}</div>`;
  if(S.phase==='reveal')body+=h?`<div class="jctl"><button class="btn primary" id="nx">${ic('grid','sm')} Retour au tableau</button></div>`:'<p class="jnote">L’animateur revient au tableau…</p>';
  app.innerHTML=`<div class="jeo">${head}${body}${podiums}</div>`;
  if(h&&$('nx'))$('nx').onclick=()=>act('next');
  return bindAdj();
 }
 const long=(q.q||'').length>110||(q.q||'').split('\n').length>2;
 const aud=q.media&&/\.(mp3|ogg|wav|m4a)(\?|$)/i.test(q.media)?`<audio controls src="${esc(q.media)}" preload="none"></audio>`:q.media?`<a class="btn sm ghost" href="${esc(q.media)}" target="_blank" rel="noopener noreferrer">${ic('link','sm')} Ouvrir le média</a>`:'';
 const card=`<div class="qbig ${fresh?'open':''}"><small>${jico(q.cat)} ${esc(q.cat)} · <b>${q.dd?'Daily Double · mise '+q.wager:q.value}</b></small>${q.q?`<p class="${long?'long':''}">${esc(q.q)}</p>`:''}${pics(q.qi)}${aud}${S.phase==='question'&&S.deadline?`<div class="qtm">${tring(56,5)}</div>`:''}</div>`;
 const failed=g.failed.length?`<p class="jnote">${ic('x','sm')} Déjà tenté : ${g.failed.map(id=>esc(nameOf(id))).join(', ')}</p>`:'';
 const answer=(q.a||(q.ai&&q.ai.length))?`<div class="ans">${q.a?`<b>${esc(q.a)}</b>`:''}${pics(q.ai)}${h&&q.hint?`<p>${ic('info','sm')} Indice à donner si besoin : ${esc(q.hint)}</p>`:''}</div>`:'';
 const canBuzz=!!S.you&&!h&&!g.failed.includes(me())&&!(g.teams&&g.failed.some(f=>g.teams[f]===g.teams[me()]))&&S.phase==='question';
 const buzzer=`<div class="jbz"><button id="bz" ${canBuzz?'':'disabled'} aria-label="Buzzer"><span>${canBuzz?'BUZZ':'Déjà tenté'}</span></button><p class="tiny">${canBuzz?'Ou appuie sur la barre d’espace':'Attends la prochaine question'}</p></div>`;
 if(S.phase==='question'){
  app.innerHTML=`<div class="jeo">${head}${card}${!S.you?'':h?`<div class="hostbox"><small>${ic('eye','sm')} Vue animateur · réponse</small>${answer||'<span class="muted">Pas de réponse enregistrée</span>'}<p class="tiny">Lis la question à voix haute. Le premier qui buzze répond.</p><div class="row"><button class="btn ghost" id="pass">${ic('eye','sm')} Personne ne trouve : révéler</button></div></div>`:buzzer}${failed}${podiums}</div>`;
  if(h)$('pass').onclick=()=>act('pass');else if(canBuzz)$('bz').onclick=()=>{$('bz').classList.add('hit');act('buzz')};
  if(S.deadline)timer();
  return bindAdj();
 }
 if(S.phase==='answer'){
  const mine=g.buzzer===me(),keep=$('pi')&&mine?$('pi').value:'';
  app.innerHTML=`<div class="jeo">${head}${card}<div class="order"><span class="first">${avc(avOf(g.buzzer),34)}<b>${esc(nameOf(g.buzzer))}</b> a buzzé</span>${g.failed.map(id=>`<span class="miss">${avc(avOf(id),28)}${esc(nameOf(id))} · raté</span>`).join('')}</div>
  ${g.proposal?`<div class="ans prop"><small>Réponse proposée</small><b>${esc(g.proposal)}</b></div>`:''}
  ${mine?`<form class="jform" id="pf"><label for="pi" class="sr">Ta réponse</label><input class="input" id="pi" maxlength="80" autocomplete="off" placeholder="Écris ta réponse (ou dis-la au micro)" value="${esc(keep)}" enterkeyhint="send"><button class="btn primary">${ic('send','sm')} Envoyer</button></form>`:''}
  ${h?`<div class="hostbox"><small>${ic('eye','sm')} Vue animateur · réponse</small>${answer}<div class="row"><button class="btn ok" id="ok">${ic('check','sm')} Juste +${q.value}</button><button class="btn ko" id="ko">${ic('x','sm')} Faux −${q.value}</button><button class="btn ghost" id="pass">Révéler</button></div></div>`:''}${podiums}</div>`;
  if(mine){const pi=$('pi');if(document.activeElement!==$('ci'))pi.focus({preventScroll:true});$('pf').onsubmit=e=>{e.preventDefault();if(pi.value.trim())act('propose',pi.value)}}
  if(h){$('ok').onclick=()=>act('judge',true);$('ko').onclick=()=>act('judge',false);$('pass').onclick=()=>act('pass')}
  return bindAdj();
 }
 app.innerHTML=`<div class="jeo">${head}${card}<div class="ans big rise"><small>La réponse</small>${q.a?`<b>${esc(q.a)}</b>`:''}${pics(q.ai)}${g.lastOk?`<p>${ic('trophy','sm')} Bien joué <b>${esc(nameOf(g.lastOk))}</b>&nbsp;!</p>`:''}</div>${h?`<div class="jctl"><button class="btn primary lg" id="nx">${ic('grid')} Retour au tableau</button></div>`:'<p class="jnote">L’animateur revient au tableau…</p>'}${podiums}</div>`;
 if(h)$('nx').onclick=()=>act('next');
 bindAdj();
};
document.addEventListener('keydown',e=>{if(e.code==='Space'&&S&&S.game==='jeopardy'&&S.phase==='question'&&!isHost()&&!S.g.failed.includes(me())&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();act('buzz')}});
