/* Foodle — univers culinaire : crème, terracotta, vert herbe */
const D=window.DISHES||[];
const GROUP={"Bœuf":"Viande","Porc":"Viande","Poulet":"Viande","Agneau":"Viande","Canard":"Viande","Poisson":"Mer","Fruits de mer":"Mer","Légumes":"Végétal","Légumineuses":"Végétal","Fruits":"Végétal","Riz":"Féculent","Pâtes":"Féculent","Nouilles":"Féculent","Pain/pâte":"Féculent","Semoule":"Féculent","Fromage":"Laitier","Crème":"Laitier","Œufs":"Laitier","Chocolat":"Sucré"};
const SPICE=['Doux','Relevé','Épicé','Très épicé'];
const fnorm=t=>String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function parisDay(){
 const [y,m,d]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);
 return Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,11,7))/864e5)+1;
}
const ORDER=(()=>{let a=D.map((_,i)=>i),t=2525;const r=()=>{t|=0;t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a})();
let F={mode:'daily',practice:null,practiceGuesses:[],sel:0};
let OVR={num:null,overrides:{}};
fetch('/api/daily').then(r=>r.json()).then(j=>{OVR=j;if(!S&&VIEW.name==='game'&&(VIEW.id==='foodle'||VIEW.id==='rapdle'))render()}).catch(()=>{});
const ovr=(g,num)=>OVR.num===num&&OVR.overrides?OVR.overrides[g]:null;
const hit=g=>fetch('/api/hit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:g})}).catch(()=>{});
function fState(){
 if(F.mode==='practice'){if(F.practice==null)F.practice=Math.floor(Math.random()*D.length);return{num:null,ans:D[F.practice],guesses:F.practiceGuesses}}
 const num=parisDay(),o=ovr('foodle',num),ans=(o&&findDish(o))||D[ORDER[((num-1)%D.length+D.length)%D.length]];
 return{num,ans,guesses:jget('foodle-'+num,[])};
}
function compare(g,a){
 const cell=(v,c,arrow)=>({v,c,arrow});
 return [cell(g[1],g[1]===a[1]?'g':g[2]===a[2]?'o':'r'),cell(g[3],g[3]===a[3]?'g':'r'),cell(g[4],g[4]===a[4]?'g':GROUP[g[4]]===GROUP[a[4]]?'o':'r'),cell(g[5],g[5]===a[5]?'g':'r'),cell(g[6],g[6]===a[6]?'g':'r'),cell(SPICE[g[7]],g[7]===a[7]?'g':'r',g[7]===a[7]?'':a[7]>g[7]?'up':'down')];
}
const findDish=n=>D.find(d=>d[0]===n);
const KEYS=['Origine','Type','Ingrédient','Cuisson','Servi','Piquant'];
const msUntilParisMidnight=()=>{const p=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}));return 86400-(p.getHours()*3600+p.getMinutes()*60+p.getSeconds())};
/* bloc commun aux jeux du jour : statistiques + répartition */
function dailyStats(key,won,n){
 const s=jget(key,{played:0,wins:0,streak:0,max:0,dist:[0,0,0,0,0,0]}),mx=Math.max(1,...s.dist);
 return `<div class="dstats"><div><b>${s.played}</b><span>Parties</span></div><div><b>${s.played?Math.round(100*s.wins/s.played):0}%</b><span>Victoires</span></div><div><b>${s.streak}</b><span>Série</span></div><div><b>${s.max}</b><span>Record</span></div></div>
 <div class="ddist">${s.dist.map((v,i)=>`<div><span>${i+1}</span><i class="${won&&n===i+1?'me':''}" style="--w:${Math.max(7,100*v/mx)}%">${v}</i></div>`).join('')}</div>`;
}
SV.foodle=function(){
 const st=fState(),{ans,guesses}=st,won=guesses.includes(ans[0]),over=won||guesses.length>=6,miss=guesses.length-(won?1:0);
 const tiles=(n,ri)=>{const g=findDish(n);if(!g)return'';const last=ri===guesses.length-1;return `<div class="fguess ${n===ans[0]?'win':''}"><div class="fg-name"><span class="fg-n">${ri+1}</span><b>${esc(n)}</b>${n===ans[0]?`<span class="badge ok-b">${ic('check','sm')} Trouvé</span>`:''}</div><div class="fg-tiles">${compare(g,ans).map((c,k)=>`<div class="ft ${c.c} ${last?'flip':''}" style="animation-delay:${last?k*.11:0}s"><small>${KEYS[k]}</small><b>${esc(c.v)}${c.arrow?`<span class="arr ${c.arrow}" aria-label="${c.arrow==='up'?'plus piquant':'moins piquant'}">${ic("arrow","sm")}</span>`:''}</b></div>`).join('')}</div></div>`};
 const hints=[];if(!over&&miss>=3)hints.push(['Indice',esc(ans[8])]);if(!over&&miss>=5)hints.push(['Première lettre',`${esc(ans[0][0])} · ${ans[0].length} caractères`]);
 const left=Math.max(0,6-guesses.length);
 const pips=`<div class="pips" aria-label="${guesses.length} essais sur 6">${Array.from({length:6},(_,i)=>`<i class="${i<guesses.length?(guesses[i]===ans[0]?'w':'u'):''}"></i>`).join('')}</div>`;
 const side=`<aside class="fd-side"><div class="cloche ${over?'open':''}">${over?`<div class="dish rise">${esc(ans[0])}<small>${esc(ans[1])}</small></div>`:''}<svg viewBox="0 0 240 170" aria-hidden="true"><g class="steam" fill="none" stroke="#c9a98a" stroke-width="3" stroke-linecap="round"><path d="M95 40q-8-12 0-24t0-24"/><path d="M120 34q-8-12 0-24t0-24"/><path d="M145 40q-8-12 0-24t0-24"/></g><ellipse cx="120" cy="150" rx="112" ry="14" fill="#e8d8c0"/><ellipse cx="120" cy="146" rx="96" ry="10" fill="#fff"/><g class="dome"><path d="M30 142a90 90 0 0 1 180 0z" fill="url(#dg)"/><path d="M56 120a66 66 0 0 1 40-52" stroke="#fff" stroke-width="7" fill="none" opacity=".55" stroke-linecap="round"/><rect x="110" y="44" width="20" height="12" rx="6" fill="#9aa0aa"/><circle cx="120" cy="42" r="9" fill="#b9bec6"/></g><defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e9ee"/><stop offset="1" stop-color="#a8afba"/></linearGradient></defs></svg></div>
  <div class="fd-meta"><span class="fd-k">${F.mode==='daily'?'Plat du jour n°'+st.num:'Entraînement'}</span>${pips}<span class="tiny">${over?(won?'Trouvé en '+guesses.length+' essai'+(guesses.length>1?'s':''):'Plus d’essais'):left+' essai'+(left>1?'s':'')+' restant'+(left>1?'s':'')}</span></div>
  ${hints.map(([t,v])=>`<div class="fd-hint">${ic('info','sm')}<span><b>${t}</b> ${v}</span></div>`).join('')}
  ${over?'':`<p class="tiny" style="margin:0">${D.length} plats du monde entier, le même pour tout le monde. Il change à minuit (heure de Paris).</p>`}</aside>`;
 const input=over?'':`<div class="fd-in"><label for="fi" class="sr">Ton plat</label>${ic('search')}<input class="input" id="fi" autocomplete="off" placeholder="Tape un plat : pizza, ramen, couscous…" role="combobox" aria-expanded="false" aria-controls="fsug" enterkeyhint="go"><button type="button" class="btn primary" id="bell" aria-label="Proposer ce plat">${ic('utensils','sm')}<span>Proposer</span></button><ul class="fd-sug" id="fsug" role="listbox" hidden></ul></div>`;
 const end=over?`<div class="fd-end ${won?'w':'l'}"><span class="fd-k">${won?'Bien joué, chef':'Service terminé'}</span><h2>${won?'Bravo&nbsp;!':'Raté pour cette fois'}</h2><p>C’était <b>${esc(ans[0])}</b> (${esc(ans[1])}). ${esc(ans[8])}</p>
  ${F.mode==='daily'?dailyStats('foodle-stats',won,guesses.length)+`<div class="row"><button class="btn primary" id="fshare">${ic('copy','sm')} Copier mon résultat</button><button class="btn" id="fpr">${ic('refresh','sm')} Mode entraînement</button></div><p class="tiny" style="margin:10px 0 0">${ic('clock','sm')} Prochain plat dans <b id="fcd"></b></p>`:`<div class="row"><button class="btn primary" id="fnew">${ic('refresh','sm')} Un autre plat</button><button class="btn" id="fday">${ic('calendar','sm')} Plat du jour</button></div>`}</div>`:'';
 const mode=over?'':F.mode==='daily'?`<button class="btn sm ghost" id="fpr">${ic('refresh','sm')} Entraînement</button>`:`<button class="btn sm ghost" id="fday">${ic('calendar','sm')} Plat du jour</button>`;
 app.innerHTML=`<div class="fd"><div class="fd-title"><h1>Foodle</h1>${mode}</div><div class="fd-grid">${side}<div class="fd-main">${end}${input}
  <div class="fguesses">${guesses.length?guesses.map(tiles).reverse().join(''):`<div class="fd-empty">${ic('chef','xl')}<p>Le premier essai ne donne que des indices&nbsp;: lance-toi&nbsp;!</p></div>`}</div>
  <div class="fd-leg"><span class="g">Exact</span><span class="o">Proche</span><span class="r">Faux</span><span>${ic('arrow','sm')} plus ou moins piquant</span></div></div></div></div>`;
 const pr=$('fpr');if(pr)pr.onclick=()=>{F.mode='practice';F.practice=null;F.practiceGuesses=[];SV.foodle()};
 const dy=$('fday');if(dy)dy.onclick=()=>{F.mode='daily';SV.foodle()};
 const nw=$('fnew');if(nw)nw.onclick=()=>{F.practice=null;F.practiceGuesses=[];SV.foodle()};
 const sh=$('fshare');if(sh)sh.onclick=()=>{
  const gridTxt=guesses.map(n=>compare(findDish(n),ans).map(c=>({g:'🟩',o:'🟧',r:'🟥'})[c.c]).join('')).join('\n');
  navigator.clipboard?.writeText(`Foodle n°${st.num} ${won?guesses.length:'X'}/6\n${gridTxt}\n${location.origin}`).then(()=>toast('Résultat copié, colle-le sur Discord !','good'),()=>toast('Copie impossible'));
 };
 if($('fcd')){clearInterval(tick);const up=()=>{const s=msUntilParisMidnight(),el=$('fcd');if(el)el.textContent=`${Math.floor(s/3600)} h ${String(Math.floor(s%3600/60)).padStart(2,'0')} min`};up();tick=setInterval(up,30000)}
 if(over){if(won&&F.cel!==st.num+F.mode+guesses.length){F.cel=st.num+F.mode+guesses.length;confetti(90)}return}
 const fi=$('fi'),sug=$('fsug');
 const list=()=>{const q=fnorm(fi.value);if(!q)return[];return D.filter(d=>!guesses.includes(d[0])&&(fnorm(d[0]).includes(q)||fnorm(d[1]).startsWith(q))).sort((a,b)=>fnorm(a[0]).indexOf(q)-fnorm(b[0]).indexOf(q)).slice(0,8)};
 const draw=()=>{const L=list();F.sel=Math.min(F.sel,Math.max(0,L.length-1));sug.hidden=!L.length;fi.setAttribute('aria-expanded',L.length?'true':'false');sug.innerHTML=L.map((d,i)=>`<li role="option" data-n="${esc(d[0])}" aria-selected="${i===F.sel}">${esc(d[0])} <small>${esc(d[1])}</small></li>`).join('');sug.querySelectorAll('li').forEach(li=>li.onmousedown=e=>{e.preventDefault();submit(li.dataset.n)})};
 const submit=n=>{
  const d=findDish(n);if(!d||guesses.includes(n))return;
  guesses.push(n);let rec=false;
  if(F.mode==='daily'){
   jset('foodle-'+st.num,guesses);if(guesses.length===1)hit('foodle');
   if(n===ans[0]||guesses.length>=6){const s=jget('foodle-stats',{played:0,wins:0,streak:0,max:0,dist:[0,0,0,0,0,0],last:0});if(s.last!==st.num){s.played++;if(n===ans[0]){s.wins++;s.dist[guesses.length-1]++;s.streak=s.last===st.num-1?s.streak+1:1;rec=s.streak>s.max&&s.streak>1;s.max=Math.max(s.max,s.streak)}else s.streak=0;s.last=st.num;jset('foodle-stats',s)}}
  }
  F.sel=0;SV.foodle();const f2=$('fi');if(f2)f2.focus();
  SND.tiles('foodle',compare(d,ans).map(c=>c.c),n===ans[0],n===ans[0]||guesses.length>=6,rec);
 };
 fi.oninput=()=>{F.sel=0;draw()};
 fi.onkeydown=e=>{const L=list();if(e.key==='ArrowDown'){e.preventDefault();F.sel=Math.min(F.sel+1,L.length-1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();F.sel=Math.max(F.sel-1,0);draw()}else if(e.key==='Enter'){e.preventDefault();if(L[F.sel])submit(L[F.sel][0])}else if(e.key==='Escape'){sug.hidden=true}};
 fi.onblur=()=>setTimeout(()=>{sug.hidden=true},150);
 $('bell').onclick=()=>{const L=list();if(L[F.sel])submit(L[F.sel][0]);else toast('Choisis un plat dans la liste')};
 if(matchMedia('(hover:hover)').matches)fi.focus();
};
