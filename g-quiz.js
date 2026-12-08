/* Quiz rapidité — arcade / esport : gros chrono, cartes réponses colorées, séries, classement animé */
let qzPrevRank={};
GV.quiz=function(){
 const g=S.g;
 if(S.phase==='result'){clearInterval(tick);app.innerHTML=`<div class="qz"><div class="qz-end"><span class="qz-k">${ic('trophy','sm')} Fin du quiz</span><h2>Podium</h2></div>${podium()}${endButtons()}</div>`;return bindEnd()}
 if(!g.q){app.innerHTML='<div class="loading"><span class="spin"></span>Chargement…</div>';return}
 const rev=S.phase==='reveal',mine=g.mine,streak=(g.streak||{})[me()]||0;
 const on=S.players.filter(p=>p.online).length;
 const head=`<div class="qz-head"><div class="qz-prog"><span class="qz-k">Question ${g.index+1}<small>/${g.total}</small></span><span class="qz-cat">${esc(g.q.cat)} · <span class="diff" aria-label="Difficulté ${g.q.diff} sur 3">${[1,2,3].map(i=>`<i class="${i<=g.q.diff?'on':''}"></i>`).join('')}</span></span></div>
  ${rev?'':`<div class="qz-timer">${tring(88,8)}</div>`}
  <div class="qz-streak ${streak>1?'hot':''}" title="Série de bonnes réponses">${ic('flame','sm')}<b>${streak}</b></div></div>`;
 const btns=g.q.choices.map((c,i)=>{const cls=['ansb','a'+i,mine===i?'mine':'',rev&&i===g.correct?'ok':'',rev&&i!==g.correct?'dim':'',!rev&&mine!=null&&mine!==i?'dim':''].join(' ');
  return `<button type="button" class="${cls}" data-a="${i}" ${mine!=null||rev?'disabled':''} style="animation-delay:${.15+i*.07}s"><span class="sh">${shape(i,30)}</span><span class="tx">${esc(c)}</span>${rev?`<span class="cnt">${ic('users','sm')}${g.counts[i]}</span>`:mine===i?`<span class="cnt">${ic('check','sm')}</span>`:''}</button>`}).join('');
 let foot='';
 if(rev){
  const gain=g.gains[me()];
  const lead=S.players.slice().sort((a,b)=>b.score-a.score);
  const rank={};lead.forEach((p,i)=>rank[p.id]=i);
  foot=`<div class="qres ${gain?'good':'bad'}">${gain?`<b>+${gain}</b><span>${streak>1?`Série de ${streak}&nbsp;!`:'Bien joué&nbsp;!'}</span>`:mine==null?'<b>Trop tard</b><span>Pas de réponse</span>':'<b>Raté</b><span>La bonne réponse est en vert</span>'}</div>
  <div class="qz-after">${g.fastest&&g.fastest.length?`<div class="fast"><h3>${ic('bolt','sm')} Les plus rapides</h3>${g.fastest.map((f,i)=>`<div class="fr" style="animation-delay:${i*.1}s"><span class="rk">${i+1}</span>${avc(avOf(f.id),30)}<b>${esc(nameOf(f.id))}</b><span class="t">${String(f.t).replace('.',',')} s</span></div>`).join('')}</div>`:''}
  <div class="qlead"><h3>${ic('trophy','sm')} Classement</h3><ol>${lead.slice(0,6).map((p,i)=>{const was=qzPrevRank[p.id],mv=was===undefined?0:was-i;return `<li class="${p.id===me()?'me':''}" style="--from:${mv*44}px"><span class="rk">${i+1}</span>${avc(p.avatar,30)}<b>${esc(p.name)}</b>${(g.streak||{})[p.id]>1?`<span class="st">${ic('flame','sm')}${g.streak[p.id]}</span>`:''}${g.gains[p.id]?`<span class="g">+${g.gains[p.id]}</span>`:''}<span class="sc">${fmt(p.score)}</span></li>`}).join('')}</ol></div></div>`;
  setTimeout(()=>{qzPrevRank=rank},50);
 }else foot=`<div class="answered">${S.players.map(p=>`<span class="${g.answered.includes(p.id)?'in':''}" title="${esc(p.name)}">${avc(p.avatar,34)}${g.answered.includes(p.id)?`<i>${ic('check','sm')}</i>`:''}</span>`).join('')}<small>${mine!=null?'Réponse envoyée · ':''}${g.answered.length}/${on} ont répondu</small></div>${isHost()?`<div class="row" style="justify-content:center"><button class="btn ghost sm" id="qsk">${ic('eye','sm')} Révéler maintenant</button></div>`:''}`;
 app.innerHTML=`<div class="qz ${rev?'rev':''}">${head}<div class="qcard" ${rev?'':'style="animation:pop .4s var(--spring) both"'}>${esc(g.q.text)}</div><div class="answers">${btns}</div>${foot}</div>`;
 app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{b.classList.add('press');act('answer',+b.dataset.a)});
 if($('qsk'))$('qsk').onclick=()=>act('skip');
 if(rev){clearInterval(tick);if(g.gains[me()])app.querySelector('.qres')?.classList.add('pop')}else timer();
};
document.addEventListener('keydown',e=>{if(!S||S.game!=='quiz'||S.phase!=='question'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;const i=['1','2','3','4'].indexOf(e.key);if(i>=0){const b=app.querySelector(`[data-a="${i}"]:not(:disabled)`);if(b)b.click()}});
