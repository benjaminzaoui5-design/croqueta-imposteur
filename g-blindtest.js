/* Blind test — univers appli musicale : lecteur, visualiseur, chrono circulaire, classement en direct */
let btLast='';
GV.blindtest=function(){
 const g=S.g,t=g.track,playing=S.phase==='play',rev=S.phase==='reveal',loading=S.phase==='loading'||!t;
 if(S.phase==='result'){stopAudio();clearInterval(tick);app.innerHTML=`<div class="bt"><div class="bt-end"><span class="bt-k">${ic('disc','sm')} Fin de la playlist</span><h2>Le classement final</h2></div>${podium()}${endButtons()}</div>`;return bindEnd()}
 const need=t?(t.music?2:1):1;
 const stat=p=>{const f=g.found[p.id]||{},n=t?(t.music?(f.title?1:0)+(f.artist?1:0):(f.work?1:0)):0;return{n,done:n===need,f}};
 const idx=S.phase==='loading'?g.index+2:g.index+1;
 const m=g.mine||{},done=t&&(t.music?m.title&&m.artist:m.work),keep=$('gi')?$('gi').value:'';
 const key=S.code+g.index+S.phase;const fresh=btLast!==key;btLast=key;
 /* barres du visualiseur (simulées : les extraits viennent d'un autre site, leur son ne peut pas être analysé) */
 const bars=Array.from({length:32},(_,i)=>`<i style="--d:${(.5+(i*37%10)/12).toFixed(2)}s;--h:${30+(i*53%60)}%;animation-delay:-${((i*13)%9)/10}s"></i>`).join('');
 const cover=rev&&t.cover?`<img src="${esc(t.cover)}" alt="Pochette : ${esc(t.title)}" referrerpolicy="no-referrer">`:`<span class="q">${loading?'<span class="spin"></span>':ic('music','xl')}</span>`;
 const slots=t&&!loading?(t.music?[['title','Titre'],['artist','Artiste']]:[['work','Œuvre']]):[];
 const fc=slots.map(([k,l])=>`<div class="fslot ${m[k]?'ok':rev?'miss':''}"><span class="fi">${ic(m[k]?'check':rev?'x':'search','sm')}</span><span><small>${l}</small><b>${m[k]?'Trouvé':rev?'Raté':'À trouver'}</b></span></div>`).join('');
 const form=playing?(done?`<p class="bt-done">${ic('check','sm')} Tout trouvé&nbsp;! Attends les autres…</p>`:`<form class="bt-form" id="gf"><label for="gi" class="sr">Ta réponse</label><span class="lead-ico">${ic('search','sm')}</span><input class="input" id="gi" maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="${t.music?'Titre et/ou artiste…':'Quel film, jeu, série ou animé ?'}" value="${esc(keep)}"><button class="btn primary">${ic('send','sm')}<span>Proposer</span></button></form>`):'';
 const ranked=S.players.map(p=>({p,s:stat(p)})).sort((a,b)=>(b.s.n-a.s.n)||((a.s.f.t||99)-(b.s.f.t||99)));
 const live=`<div class="bt-live"><div class="row"><h3 class="grow">${ic('bolt','sm')} En direct</h3><span class="tiny">${ranked.filter(x=>x.s.done).length}/${S.players.length} ont tout trouvé</span></div><ol>${ranked.map((x,i)=>`<li class="${x.s.done?'done':x.s.n?'part':''} ${x.p.id===me()?'me':''}" style="animation-delay:${i*.04}s">${avc(x.p.avatar,30)}<span class="nm">${esc(x.p.name)}</span>${x.s.f.t?`<span class="t">${String(x.s.f.t).replace('.',',')} s</span>`:''}<span class="st">${x.s.done?ic('check','sm'):x.s.n?x.s.n+'/'+need:playing?'<i class="dots"><i></i><i></i><i></i></i>':'—'}</span></li>`).join('')}</ol></div>`;
 app.innerHTML=`<div class="bt">
 <div class="bt-top"><span class="bt-k">${ic('headphones','sm')} ${t&&!loading?esc(t.cat):'Blind test'}</span><span class="badge">Extrait ${Math.min(idx,g.rounds)} / ${g.rounds}</span></div>
 <div class="bt-grid"><div class="player ${playing?'on':''} ${rev?'rev':''}">
   <div class="cover ${rev&&fresh?'flip':''}">${cover}</div>
   ${rev?`<div class="np"><small>C’était</small><h2>${esc(t.title)}</h2>${t.artist?`<p>${esc(t.artist)}</p>`:''}</div>`:`<div class="np"><small>${loading?'Chargement de l’extrait…':'En écoute'}</small><h2>${loading?'Préparation':'Titre mystère'}</h2><p>${loading?'Encore un instant':'Écoute bien…'}</p></div>`}
   <div class="viz ${playing?'':'off'}" aria-hidden="true">${bars}</div>
   <div class="ptl">${playing?tring(78,6):`<span class="pbtn">${ic(rev?'check':'pause')}</span>`}</div>
   <button class="btn sm primary" id="snd" hidden>${ic('vol','sm')} Activer le son</button>
 </div>
 <div class="bt-side">${loading?'':`<div class="fslots ${slots.length===1?'one':''}">${fc}</div>`}${form}${live}${isHost()&&playing?`<button class="btn sm ghost" id="sk">${ic('skip','sm')} Passer l’extrait</button>`:''}</div></div></div>`;
 if(playing&&t){playTrack(t.preview);$('snd').onclick=()=>playTrack(t.preview)}
 if($('gf')){const gi=$('gi');if(document.activeElement!==$('ci'))gi.focus({preventScroll:true});$('gf').onsubmit=e=>{e.preventDefault();const v=gi.value.trim();if(v){act('guess',v);gi.value=''}}}
 if($('sk'))$('sk').onclick=()=>act('skip');
 if(playing)timer();else clearInterval(tick);
};
