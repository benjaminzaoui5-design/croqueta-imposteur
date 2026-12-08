/* Devine la langue — design d'origine conservé (bleu marine et jaune), icônes vectorielles */
const lgau=$('lgau');
const lgApi=(p,b)=>fetch('/api/lg/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})}).then(async r=>{const j=await r.json().catch(()=>({error:'Erreur réseau'}));if(!r.ok)throw new Error(j.error||'Erreur');return j});
const LGM=[['facile','Facile','4 propositions, des langues très connues.','headphones','#2a9d8f','#1d6f65'],['intermediaire','Intermédiaire','6 propositions, avec des langues qui se ressemblent.','layers','#7b61ff','#5642c2'],['expert','Expert','Aucune proposition : cherche toi-même parmi toutes les langues.','hat','#e84a5f','#a8293b'],['survie','Survie','Manches sans fin, 3 vies. De plus en plus dur.','heart','#f08a3c','#b85f1c'],['defi','Défi du jour','10 extraits identiques pour tout le monde. Un seul essai.','calendar','#1f8a4c','#145c32']];
const BICO={premiere:'headphones',assidu:'calendar',serie5:'flame',serie10:'sparkles',parfait:'target',eclair:'bolt',expert:'hat',survivant:'heart',poly15:'globe',poly40:'pin',defi5:'flag',multi:'trophy'};
const bico=b=>ic(BICO[b.id]||'star','lg');
let LG={view:'hub',tab:'board',period:'day',bmode:'facile',profile:null,board:null};
const lgName=()=>(store.get('croq-name')||'').trim();
const fnum=fmt;
/* son : lecture, onde, minuteur */
let actx=null,anl=null,wavRaf=0;
function lgAudioInit(){
 if(actx)return;try{actx=new (window.AudioContext||window.webkitAudioContext)();const s=actx.createMediaElementSource(lgau);anl=actx.createAnalyser();anl.fftSize=128;s.connect(anl);anl.connect(actx.destination)}catch(e){actx=null;anl=null}
}
function lgPlay(){lgAudioInit();if(actx&&actx.state==='suspended')actx.resume();applyVol();lgau.currentTime=0;return lgau.play()}
function lgStop(){try{lgau.pause()}catch(e){}cancelAnimationFrame(wavRaf)}
function lgWave(){
 cancelAnimationFrame(wavRaf);const cv=$('wv');if(!cv)return;const c=cv.getContext('2d'),data=new Uint8Array(64);let ph=0;
 const draw=()=>{const cvs=$('wv');if(!cvs)return;const w=cvs.width=cvs.clientWidth*devicePixelRatio,h=cvs.height=cvs.clientHeight*devicePixelRatio;c.clearRect(0,0,w,h);
  const live=!lgau.paused;if(anl&&live)anl.getByteFrequencyData(data);ph+=.08;const n=40,bw=w/n;
  for(let i=0;i<n;i++){let v=anl&&live?data[Math.floor(i*48/n)+2]/255:(live?.25+.2*Math.sin(ph+i*.5):.06+.04*Math.sin(ph/3+i*.4));v=Math.max(.05,v);const bh=v*h*.92;
   c.fillStyle=live?(i%3?'#f9d71c':'#f5b820'):'rgba(255,255,255,.25)';const x=i*bw+bw*.18,y=(h-bh)/2;c.beginPath();c.roundRect?c.roundRect(x,y,bw*.64,bh,bw*.3):c.rect(x,y,bw*.64,bh);c.fill()}
  wavRaf=requestAnimationFrame(draw)};draw();
}
let ringRaf=0;
function lgRing(deadline,skew,total,onEnd){
 cancelAnimationFrame(ringRaf);let fired=false;const C=2*Math.PI*52;
 const step=()=>{const fg=$('rfg');if(!fg)return;const left=Math.max(0,deadline+skew-Date.now());fg.style.strokeDasharray=C;fg.style.strokeDashoffset=C*(1-left/total);
  const sec=$('rsec');if(sec)sec.textContent=Math.ceil(left/1000)+' s';const rg=$('ring');if(rg)rg.classList.toggle('warn',left<8000);
  if(left<=0&&!fired){fired=true;onEnd&&onEnd();return}ringRaf=requestAnimationFrame(step)};step();
}
const ringHTML=(idle)=>`<div class="lgring" id="ring"><svg viewBox="0 0 118 118" aria-hidden="true"><circle class="bg" cx="59" cy="59" r="52" fill="none" stroke-width="9"/><circle class="fg" id="rfg" cx="59" cy="59" r="52" fill="none" stroke-width="9" stroke-linecap="round" style="stroke-dasharray:327;stroke-dashoffset:${idle?0:0}"/></svg><button type="button" id="pb" aria-label="Écouter l'extrait"><svg viewBox="0 0 24 24" width="40" height="40" fill="#0b1f3a" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button><span class="sec" id="rsec">30 s</span></div>`;
/* carte du monde (chargée à la demande) */
let mapLib=null;
const loadJS=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
function lgMap(el,codes){
 if(!el)return;
 if(!mapLib)mapLib=Promise.all([window.d3?0:loadJS('https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js'),window.topojson?0:loadJS('https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js')]).then(()=>fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')).then(r=>r.json());
 mapLib.then(w=>{
  const set=new Set(codes.map(Number)),land=topojson.feature(w,w.objects.countries).features.filter(f=>f.id!=='010');
  const W=600,H=300,pr=d3.geoNaturalEarth1().fitSize([W,H],{type:'Sphere'}),pa=d3.geoPath(pr);
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Carte des pays où la langue est parlée"><path d="${pa({type:'Sphere'})}" fill="#0b2f57"/>${land.map(f=>`<path d="${pa(f)}" fill="${set.has(Number(f.id))?'#f9d71c':'#2f5f93'}" stroke="#0b2f57" stroke-width=".5"/>`).join('')}</svg>`;
 }).catch(()=>{mapLib=null;el.textContent='Carte indisponible pour le moment.'});
}
function resultHTML(a,head,side){
 return `<div class="lgres"><div class="top"><div>${head||''}<h3>${esc(a.name)}</h3><div class="nat">${esc(a.native||'')}</div></div>${side||''}</div>
 <div class="lggrid2"><div class="lgmap" id="lgmap">Chargement de la carte…</div><div><div class="lgspk">${ic('users','sm')} <b>Locuteurs :</b> ${esc(a.speakers||'—')}</div><div class="lgcty">${(a.countries||[]).map(c=>`<span>${esc(c.name)}</span>`).join('')}</div><div class="lgfact">${ic('info','sm')} ${esc(a.fact||'')}</div></div></div></div>`;
}
/* recherche (mode expert) */
const lnorm=t=>String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
function bindSearch(list,onPick){
 const i=$('lgq'),u=$('lgs');if(!i)return;let sel=0;
 const L=()=>{const q=lnorm(i.value);return q?list.filter(l=>lnorm(l.name).includes(q)).sort((a,b)=>lnorm(a.name).indexOf(q)-lnorm(b.name).indexOf(q)).slice(0,8):[]};
 const draw=()=>{const r=L();sel=Math.min(sel,Math.max(0,r.length-1));u.hidden=!r.length;u.innerHTML=r.map((l,k)=>`<li role="option" aria-selected="${k===sel}" data-id="${esc(l.id)}">${esc(l.name)}</li>`).join('');u.querySelectorAll('li').forEach(li=>li.onmousedown=e=>{e.preventDefault();onPick(li.dataset.id)})};
 i.oninput=()=>{sel=0;draw()};
 i.onkeydown=e=>{const r=L();if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,r.length-1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);draw()}else if(e.key==='Enter'){e.preventDefault();if(r[sel])onPick(r[sel].id)}};
 i.focus();
}
const searchHTML=()=>`<div class="lgsearch"><label for="lgq" class="sr">Quelle langue ?</label><input class="input" id="lgq" autocomplete="off" placeholder="Tape le nom de la langue : swahili, coréen, serbe…" role="combobox" aria-controls="lgs" aria-expanded="false"><ul id="lgs" role="listbox" hidden></ul></div>`;
const choicesHTML=ch=>`<div class="lgchoices ${ch.length>4?'six':''}">${ch.map((c,i)=>`<button type="button" class="lgchoice" data-c="${esc(c.id)}" style="animation-delay:${i*.05}s"><span class="k">${'ABCDEF'[i]}</span>${esc(c.name)}</button>`).join('')}</div>`;
function markChoices(okId,chosen){
 app.querySelectorAll('.lgchoice').forEach(b=>{b.disabled=true;const id=b.dataset.c;if(id===okId)b.classList.add('right');else if(id===chosen)b.classList.add('wrong');else b.classList.add('dim')});
}
function flash(ok){const d=document.createElement('div');d.className='lgflash '+(ok?'ok':'ko');document.body.appendChild(d);setTimeout(()=>d.remove(),800)}

/* ----- accueil ----- */
function lgHome(){
 app.classList.add('lgx');clearInterval(tick);
 if(LG.view==='game')return lgGame();
 if(LG.view==='end')return lgEnd();
 lgStop();
 const p=LG.profile,lv=p&&p.level||{level:1,from:0,to:100},xp=p&&p.xp||0,rec=p&&p.records||{};
 app.innerHTML=`<div class="lghead"><div><h2>Devine la langue</h2><p class="tagline">Écoute une personne parler, trouve la langue. ${LG.count?LG.count+' langues, ':''}de vrais locuteurs natifs.</p></div></div>
 <div class="lgme">${avSVG(MYAV,46,false)}<label for="lgn" class="sr">Pseudo</label><input class="input" id="lgn" maxlength="16" placeholder="Ton pseudo" value="${esc(lgName())}"><div class="lvl"><b>${lv.level}</b><div style="flex:1"><div class="xpbar"><i style="width:${Math.min(100,100*(xp-lv.from)/Math.max(1,lv.to-lv.from))}%"></i></div><small>Niveau ${lv.level} · ${fnum(xp)} XP · prochain niveau à ${fnum(lv.to)}</small></div></div></div>
 <div class="modes">${LGM.map(([k,n,d,icn,c1,c2],i)=>`<button type="button" class="mode" data-m="${k}" style="--c1:${c1};--c2:${c2};animation-delay:${i*.06}s" ${k==='defi'&&p&&p.dailyDone!=null?'disabled':''}><i aria-hidden="true">${ic(icn,'lg')}</i><b>${n}</b><span>${d}</span>${k==='defi'&&p&&p.dailyDone!=null?`<span class="rec">Déjà joué aujourd'hui : ${fnum(p.dailyDone)} pts</span>`:rec[k]?`<span class="rec">Record : ${fnum(rec[k])}</span>`:''}</button>`).join('')}</div>
 <div class="lgmulti"><b>Entre amis</b><span style="color:#b9c9de;flex:1;min-width:200px">Salon privé de 2 à 10 joueurs, tout le monde écoute le même extrait.</span><button class="btn primary sm" id="lgcr">Créer un salon</button><form id="lgjf" class="row" style="gap:6px"><label for="lgcd" class="sr">Code du salon</label><input class="input" id="lgcd" maxlength="4" placeholder="CODE"><button class="btn ghost sm">Rejoindre</button></form></div>
 <p class="err">${esc(err)}</p>
 <div class="lgtabs" role="tablist">${[['board','Classements'],['stats','Mes stats'],['badges','Succès']].map(([k,l])=>`<button role="tab" aria-selected="${LG.tab===k}" data-t="${k}">${l}</button>`).join('')}</div>
 <div class="lgcard" id="lgpane">${lgPane()}</div>
 <p class="sub" style="margin-top:14px;font-size:13px">Extraits audio : jeu de données FLEURS (Google, licence CC BY 4.0), voix de locuteurs natifs, plus les extraits importés par l'admin.</p>`;
 const nm=()=>{const v=$('lgn').value.trim();if(!v){toast('Choisis un pseudo');$('lgn').focus();return null}store.set('croq-name',v);return v};
 $('lgn').onchange=()=>{const v=$('lgn').value.trim();if(v)store.set('croq-name',v)};
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const n=nm();if(n)lgStart(b.dataset.m,n)});
 $('lgcr').onclick=()=>{const n=nm();if(n)join({ev:'create',game:'langue',name:n,isPublic:false})};
 $('lgjf').onsubmit=e=>{e.preventDefault();const n=nm();const c=$('lgcd').value.trim().toUpperCase();if(!n)return;if(c.length!==4)return toast('Le code fait 4 lettres');join({ev:'join',code:c,name:n})};
 app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{LG.tab=b.dataset.t;lgHome()});
 lgBindPane();
 if(!LG.loaded){LG.loaded=true;lgLoad()}
}
function lgLoad(){
 Promise.all([lgApi('profile',{token}),lgApi('board',{period:LG.period,mode:LG.bmode,token}),fetch('/api/lg/info').then(r=>r.json())]).then(([p,b,i])=>{LG.profile=p;LG.board=b;LG.count=i.count;if(!S&&VIEW.name==='game'&&VIEW.id==='langue'&&LG.view==='hub')lgHome()}).catch(()=>{});
}
function lgPane(){
 const p=LG.profile;
 if(LG.tab==='board'){
  const b=LG.board;
  return `<div class="row" style="gap:8px;margin-bottom:10px"><label class="sr" for="lgp">Période</label><select class="input" id="lgp">${[['day','Aujourd’hui'],['week','Cette semaine'],['all','Depuis toujours']].map(([k,l])=>`<option value="${k}" ${LG.period===k?'selected':''}>${l}</option>`).join('')}</select><label class="sr" for="lgbm">Mode</label><select class="input" id="lgbm">${LGM.map(m=>`<option value="${m[0]}" ${LG.bmode===m[0]?'selected':''}>${m[1]}</option>`).join('')}</select>${b&&b.me?`<span style="margin-inline-start:auto;font-weight:800;color:var(--spot)">Ta place : ${b.me.rank}${b.me.rank===1?'re':'e'} / ${b.me.of}</span>`:''}</div>
  ${!b?'<p>Chargement…</p>':b.list.length?`<div class="scroll"><table><thead><tr><th>#</th><th>Joueur</th><th>Bonnes réponses</th><th style="text-align:end">Points</th></tr></thead><tbody>${b.list.map(r=>`<tr class="${r.me?'me':''}"><td>${r.rank}</td><td>${esc(r.name)}</td><td>${r.ok} / ${r.n}</td><td style="text-align:end">${fnum(r.score)}</td></tr>`).join('')}</tbody></table></div>`:'<p style="color:#b9c9de">Personne n’a encore joué dans ce mode sur cette période. À toi de lancer le classement !</p>'}`;
 }
 if(!p||!p.exists)return '<p style="color:#b9c9de">Joue une première partie pour voir tes statistiques et débloquer des succès.</p>'+(LG.tab==='badges'&&p?`<div class="lgbadges">${p.badges.map(b=>`<div class="lgbadge"><i>${bico(b)}</i><b>${esc(b.name)}</b><span>${esc(b.desc)}</span></div>`).join('')}</div>`:'');
 if(LG.tab==='badges')return `<div class="lgbadges">${p.badges.map(b=>`<div class="lgbadge ${b.got?'got':''}"><i>${bico(b)}</i><b>${esc(b.name)}</b><span>${esc(b.desc)}</span></div>`).join('')}</div>`;
 const M=Object.fromEntries(LGM.map(m=>[m[0],m[1]]));M.multi='Multijoueur';
 return `<div class="stats4"><div><b>${p.games}</b><span>Parties</span></div><div><b>${p.pct}%</b><span>Bonnes réponses</span></div><div><b>${p.avg!=null?String(p.avg).replace('.',',')+' s':'—'}</b><span>Temps moyen</span></div><div><b>${p.bestStreak}</b><span>Meilleure série</span></div></div>
 <h3 style="font-size:18px;margin:6px 0">Records</h3><div class="lchips ok" style="margin-bottom:10px">${Object.entries(p.records).map(([k,v])=>`<span>${esc(M[k]||k)} : ${fnum(v)}</span>`).join('')||'<span>—</span>'}</div>
 <h3 style="font-size:18px;margin:6px 0">Dernières parties</h3><div class="scroll"><table><tbody>${p.history.map(h=>`<tr><td>${new Date(h.at).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</td><td>${esc(M[h.mode]||h.mode)}</td><td>${h.ok} / ${h.n}</td><td style="text-align:end">${fnum(h.score)} pts</td></tr>`).join('')}</tbody></table></div>
 <h3 style="font-size:18px;margin:12px 0 6px">Tes langues</h3><div class="lchips ok">${p.langs.map(l=>`<span title="${l.ok} sur ${l.n}">${esc(l.name)} ${l.ok}/${l.n}</span>`).join('')}</div>
 <h3 style="font-size:18px;margin:12px 0 6px">Classement entre amis <small style="font-size:13px;color:#b9c9de">(les joueurs croisés en salon)</small></h3><div class="scroll"><table><tbody>${p.friends.map((f,i)=>`<tr class="${f.me?'me':''}"><td>${i+1}</td><td>${esc(f.name)}</td><td>Niv. ${f.level}</td><td style="text-align:end">${fnum(f.xp)} XP</td></tr>`).join('')}</tbody></table></div>`;
}
function lgBindPane(){
 const per=$('lgp'),bm=$('lgbm');
 const re=()=>{LG.board=null;$('lgpane').innerHTML=lgPane();lgBindPane();lgApi('board',{period:LG.period,mode:LG.bmode,token}).then(b=>{LG.board=b;if(LG.view==='hub'&&$('lgpane')&&LG.tab==='board'){$('lgpane').innerHTML=lgPane();lgBindPane()}}).catch(e=>toast(e.message))};
 if(per)per.onchange=()=>{LG.period=per.value;re()};
 if(bm)bm.onchange=()=>{LG.bmode=bm.value;re()};
}

/* ----- partie solo ----- */
async function lgStart(mode,name){
 if(LG.busy)return;LG.busy=true;toast('Préparation de l’extrait…');CA.play('lg-start',{pr:2});
 try{
  const r=await lgApi('start',{token,name,mode});
  LG={...LG,view:'game',sid:r.sid,mode,label:r.label,total:r.total,lives:r.lives,maxLives:r.lives,score:0,streak:0,round:r.round,langs:r.langs,res:null,summary:null,deadline:0,answered:false,dots:[]};
  err='';lgHome();
 }catch(e){err=e.message;lgHome()}finally{LG.busy=false}
}
function lgGame(){
 const r=LG.round,res=LG.res,n=r.n;
 const prog=LG.total?100*(n-(res?0:1))/LG.total:0;
 const hearts=LG.maxLives?`<span class="lghearts" aria-label="${LG.lives} vies">${Array.from({length:LG.maxLives},(_,i)=>`<span class="${i<LG.lives?'':'lost'}">${ic('heart')}</span>`).join('')}</span>`:'';
 app.innerHTML=`<div class="lgtop"><span class="badge">${esc(LG.label)}</span><span class="badge">Manche ${n}${LG.total?' / '+LG.total:''}</span>${hearts}${LG.streak>=2?`<span class="badge lgstreak">${ic('flame','sm')} Série de ${LG.streak}</span>`:''}<div class="lgscore"><b>${fnum(LG.score)}</b><small>points</small></div></div>
 ${LG.total?`<div class="rprog"><i style="width:${prog}%"></i></div>`:'<div style="height:12px"></div>'}
 <div class="lgplayer">${ringHTML()}<div class="wavebox"><canvas id="wv" aria-hidden="true"></canvas><p id="lgst">${res?'Tu peux réécouter l’extrait.':'Appuie sur lecture : le chrono démarre avec le son.'}</p><div class="row"><button class="btn ghost sm" id="rp">${ic('refresh','sm')} Réécouter</button>${res?'':'<button class="btn ghost sm" id="pass">Je ne sais pas</button>'}</div></div></div>
 ${r.choices?choicesHTML(r.choices):(res?'':searchHTML())}
 <div id="lgout"></div>`;
 lgWave();
 const startPlay=()=>{lgPlay().then(()=>{const st=$('lgst');if(st&&!LG.res)st.textContent='Écoute bien…';if(!LG.deadline&&!LG.res)lgGo()}).catch(()=>{const st=$('lgst');if(st)st.textContent='Le navigateur a bloqué le son : appuie sur lecture.'})};
 $('pb').onclick=startPlay;$('rp').onclick=startPlay;
 if($('pass'))$('pass').onclick=()=>lgAnswer(null);
 if(lgau.dataset.src!==r.audio){lgau.dataset.src=r.audio;lgau.src=r.audio;lgau.load();LG.deadline=0;startPlay()}
 if(LG.deadline&&!res)lgRing(LG.deadline,LG.skew,LG.roundMs||30000,()=>lgAnswer(null));
 lgau.onerror=()=>{const st=$('lgst');if(st)st.textContent='Extrait illisible. Clique sur « Je ne sais pas » pour passer.'};
 if(res){$('rsec').textContent='✓';markChoices(res.answer.id,res.chosen&&res.chosen.id);lgShowRes();return}
 app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>lgAnswer(b.dataset.c));
 if(!r.choices)bindSearch(LG.langs||[],id=>lgAnswer(id));
}
async function lgGo(){
 try{const g=await lgApi('go',{sid:LG.sid});LG.deadline=g.deadline;LG.skew=Date.now()-g.now;LG.roundMs=30000;if(!LG.res)lgRing(LG.deadline,LG.skew,30000,()=>lgAnswer(null))}catch(e){toast(e.message)}
}
async function lgAnswer(choice){
 if(LG.answered)return;LG.answered=true;cancelAnimationFrame(ringRaf);
 try{
  const res=await lgApi('answer',{sid:LG.sid,choice});
  LG.res=res;LG.score=res.score;LG.streak=res.streak;if(res.lives!=null)LG.lives=res.lives;LG.dots.push(res.ok);
  flash(res.ok);lgStop();lgGame();SND.lgSolo(res);
 }catch(e){LG.answered=false;toast(e.message);if(/introuvable/.test(e.message)){LG.view='hub';lgHome()}}
}
function lgShowRes(){
 const res=LG.res,a=res.answer,p=res.pts;
 const head=`<span class="lgverdict ${res.ok?'ok':'ko'}">${res.ok?'Bonne réponse !':res.late?'Temps écoulé…':res.chosen?'Raté : tu as répondu '+esc(res.chosen.name):'Pas de réponse'}</span>`;
 const html=resultHTML(a,head,`<div class="ptsbox"><b class="${p.total?'':'zero'}">+${fnum(p.total)}</b><small>${p.total?`1 000 + ${p.speed} rapidité${p.streak?' + '+p.streak+' série':''}`:'0 point'}</small></div>`);
 $('lgout').innerHTML=html+`<div class="row" style="justify-content:center;margin-top:16px"><button class="btn primary" id="nx">${res.over?'Voir le bilan':'Manche suivante'} ${ic('arrow','sm')}</button></div>`;
 lgMap($('lgmap'),a.countries.map(c=>c.code));
 const nx=$('nx');nx.focus({preventScroll:true});
 nx.onclick=async()=>{
  if(res.over){LG.summary=res.summary;LG.view='end';LG.loaded=false;return lgHome()}
  nx.disabled=true;nx.textContent='Chargement…';CA.play('lg-step',{bus:'ui'});
  try{const r=await lgApi('next',{sid:LG.sid});LG.round=r.round;LG.res=null;LG.answered=false;LG.deadline=0;lgGame();window.scrollTo({top:app.offsetTop-10,behavior:'smooth'})}
  catch(e){nx.disabled=false;nx.textContent='Réessayer';toast(e.message)}
 };
}
function lgEnd(){
 lgStop();const s=LG.summary;if(!s){LG.view='hub';return lgHome()}
 if(LG.heardEnd!==s){LG.heardEnd=s;SND.lgEnd(s)}
 const dots=LG.dots.map(ok=>ok?'🟩':'🟥').join('');
 const rk=r=>r?`${r.rank}${r.rank===1?'re':'e'} / ${r.of}`:'—';
 app.innerHTML=`<div class="lghead"><div><h2>Bilan · ${esc(s.label)}</h2><p class="tagline lgdots">${LG.dots.map(ok=>`<i class="${ok?'ok':'ko'}"></i>`).join('')}</p></div></div>
 <div class="lgbanner" style="animation:drop .6s both"><h3 style="color:#0b1f3a">${fnum(s.score)} points</h3><p style="margin:4px 0 0">${s.ok} bonne${s.ok>1?'s':''} réponse${s.ok>1?'s':''} sur ${s.n}${s.record.isNew?'<span class="newrec">Nouveau record !</span>':s.record.first?'<span class="newrec">Premier record !</span>':''}</p></div>
 <div class="lgendgrid"><div><b>${s.pct}%</b><span>Bonnes réponses</span></div><div style="animation-delay:.05s"><b>${s.avgTime!=null?String(s.avgTime).replace('.',',')+' s':'—'}</b><span>Temps moyen</span></div><div style="animation-delay:.1s"><b>${s.bestStreak}</b><span>Meilleure série</span></div><div style="animation-delay:.15s"><b>${fnum(s.record.best)}</b><span>Ton record</span></div><div style="animation-delay:.2s"><b>${rk(s.rank.day)}</b><span>Classement du jour</span></div><div style="animation-delay:.25s"><b>${rk(s.rank.all)}</b><span>Classement général</span></div></div>
 <div class="lgcard" style="margin-bottom:12px"><div class="lvl" style="max-width:none;margin:0"><b>${s.xp.level}</b><div style="flex:1"><div class="xpbar"><i style="width:${Math.min(100,100*(s.xp.total-s.xp.from)/Math.max(1,s.xp.to-s.xp.from))}%"></i></div><small>+${s.xp.gained} XP · ${fnum(s.xp.total)} XP au total${s.xp.up?' · <b style="color:var(--spot);font-size:13px;font-family:inherit">Niveau supérieur !</b>':''}</small></div></div>
 ${s.badges.length?`<div class="lgbadges" style="margin-top:12px">${s.badges.map(b=>`<div class="lgbadge got" style="animation:pop .5s both"><i>${bico(b)}</i><b>${esc(b.name)}</b><span>${esc(b.desc)}</span></div>`).join('')}</div>`:''}</div>
 <div class="lggrid2b" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px"><div class="lgcard"><h3 style="font-size:17px;margin:0 0 8px">Reconnues</h3><div class="lchips ok">${s.found.map(n=>`<span>${esc(n)}</span>`).join('')||'<span>Aucune</span>'}</div></div><div class="lgcard"><h3 style="font-size:17px;margin:0 0 8px">À retravailler</h3><div class="lchips ko">${s.missed.map(n=>`<span>${esc(n)}</span>`).join('')||'<span>Aucune</span>'}</div></div></div>
 <div class="row" style="margin-top:18px"><button class="btn primary" id="again" ${s.mode==='defi'?'disabled':''}>Rejouer</button><button class="btn" id="share">Partager mon résultat</button><button class="btn ghost" id="back">Retour à l'accueil</button></div>`;
 $('again').onclick=()=>lgStart(s.mode,lgName()||'Joueur');
 $('back').onclick=()=>{LG.view='hub';LG.loaded=false;lgHome()};
 $('share').onclick=()=>{const t=`🎧 Devine la langue · ${s.label}${s.day?' du '+s.day.split('-').reverse().join('/'):''}\n${s.ok}/${s.n} · ${fnum(s.score)} points · série de ${s.bestStreak}\n${dots}\n${location.origin}`;navigator.clipboard?.writeText(t).then(()=>toast('Résultat copié, colle-le sur Discord !','good'),()=>toast('Copie impossible'))};
}

/* ----- salon multijoueur ----- */
let lgKey='';
function lgRoom(){
 app.classList.add('lgx');
 const g=S.g,h=isHost(),ph=S.phase;clearInterval(tick);
 if(ph!=='question'&&ph!=='ready'&&ph!=='reveal')lgStop();
 if(ph!=='question')cancelAnimationFrame(ringRaf);
 const top=`<div class="lgtop"><span class="badge">${esc((LGM.find(m=>m[0]===g.mode)||[])[1]||'')}</span><span class="badge">Manche ${Math.max(1,g.n)} / ${g.total}</span>${ph==='question'?'<span class="badge tm"></span>':''}</div>${ph==='question'?timerBar():''}`;
 if(ph==='result'){
  const my=(g.records||{})[me()];
  app.innerHTML=`<div class="lghead"><h2>Fin de la partie !</h2></div>${g.error?`<p class="err">${esc(g.error)}</p>`:''}${podium()}${my?`<div class="lgcard" style="margin-top:12px">Toi : ${my.ok} / ${my.n} bonnes réponses · série de ${my.best} · <b style="color:var(--spot)">+${my.xp.gained} XP</b> (niveau ${my.xp.level})${my.badges.length?' · Nouveaux succès : '+my.badges.map(b=>esc(b.name)).join(', '):''}</div>`:''}`+endButtons();
  return bindEnd();
 }
 if(ph==='loading'){app.innerHTML=top+'<p style="text-align:center;margin:60px 0">Préparation de l’extrait…</p>';return}
 if(g.key&&lgKey!==g.key){lgKey=g.key;lgau.dataset.src=g.audio;lgau.src=g.audio;lgau.load()}
 if(ph==='ready'){app.innerHTML=top+`<div class="count3" id="c3">3</div><p style="text-align:center">Prépare tes oreilles…</p>`;const sk=Date.now()-S.now,dl=S.deadline,c=()=>{const e=$('c3');if(!e)return;e.textContent=Math.max(1,Math.ceil((dl+sk-Date.now())/1000));setTimeout(c,200)};c();return}
 const answered=`<div class="ansl">${S.players.map(p=>`<span class="${g.answered.includes(p.id)?'on':''}" title="${esc(p.name)}">${avSVG(p.avatar,38,false)}</span>`).join('')}</div>`;
 const player=`<div class="lgplayer">${ringHTML()}<div class="wavebox"><canvas id="wv" aria-hidden="true"></canvas><p id="lgst">${ph==='question'?(g.mine?'Réponse envoyée ! Attends les autres…':'Écoute et choisis la langue.'):'Tu peux réécouter.'}</p><div class="row"><button class="btn ghost sm" id="rp">${ic('refresh','sm')} Réécouter</button>${h&&ph==='question'?'<button class="btn ghost sm" id="sk">Révéler maintenant</button>':''}</div></div></div>`;
 if(ph==='question'){
  app.innerHTML=top+player+(g.choices?choicesHTML(g.choices):(g.mine?'':searchHTML()))+answered;
  if(lgau.paused&&!lgau.dataset.played?.includes(g.key)){lgau.dataset.played=g.key;lgPlay().catch(()=>{const st=$('lgst');if(st)st.textContent='Appuie sur lecture pour écouter.'})}
  if(g.mine&&g.choices)app.querySelectorAll('.lgchoice').forEach(b=>{b.disabled=true;if(b.dataset.c!==g.mine)b.classList.add('dim')});
  else{app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>act('answer',b.dataset.c));if(!g.choices&&!g.mine)bindSearch(g.langs||[],id=>act('answer',id))}
  lgRing(S.deadline,Date.now()-S.now,S.dur||30000,null);timer();
 }else{
  const L=g.last,res=L.res.slice().sort((a,b)=>(P(b.id)?.score||0)-(P(a.id)?.score||0)),mine=L.res.find(x=>x.id===me());
  app.innerHTML=top+player+(g.choices?choicesHTML(g.choices):'')+resultHTML(L.answer,mine?`<span class="lgverdict ${mine.ok?'ok':'ko'}">${mine.ok?'Bonne réponse ! +'+fnum(mine.pts):mine.choiceName?'Raté : tu as répondu '+esc(mine.choiceName):'Pas de réponse'}</span>`:'')+
  `<div class="lgcard mres" style="margin-top:14px"><table><thead><tr><th>#</th><th>Joueur</th><th>Réponse</th><th style="text-align:end">Manche</th><th style="text-align:end">Total</th></tr></thead><tbody>${res.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(nameOf(x.id))}${x.streak>=2?' '+ic('flame','sm')+x.streak:''}</td><td><span class="${x.ok?'ok':'ko'}">${x.choiceName?esc(x.choiceName):'—'}</span>${x.t!=null?` · ${String(x.t).replace('.',',')} s`:''}</td><td style="text-align:end">+${fnum(x.pts)}</td><td style="text-align:end">${fnum(P(x.id)?.score)}</td></tr>`).join('')}</tbody></table></div>`+
  (h?'<div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" id="lgnx">Manche suivante '+ic('arrow','sm')+'</button></div>':'<p style="text-align:center;margin-top:12px;color:#b9c9de">La manche suivante démarre toute seule…</p>');
  if(g.choices)markChoices(L.answer.id,g.mine);
  $('rsec').textContent='✓';
  lgMap($('lgmap'),L.answer.countries.map(c=>c.code));
  if($('lgnx'))$('lgnx').onclick=()=>act('next');
 }
 lgWave();
 const rp=()=>lgPlay().catch(()=>{});$('pb').onclick=rp;$('rp').onclick=rp;
 if($('sk'))$('sk').onclick=()=>act('skip');
}

SV.langue=lgHome;
GV.langue=lgRoom;
