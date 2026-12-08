/* Rapdle — hip-hop / streetwear : noir, blanc cassé, accent citron vert, typo éditoriale */
const RAPS=window.RAPPERS||[];
const RPOOL={facile:{seed:101,label:'Facile',list:RAPS.filter(r=>r[7]===1),hint:2,letter:4},normal:{seed:202,label:'Normal',list:RAPS.filter(r=>r[7]<=2),hint:3,letter:5},difficile:{seed:303,label:'Difficile',list:RAPS,hint:5,letter:99}};
const seedOrder=(n,seed)=>{let a=Array.from({length:n},(_,i)=>i),t=seed;const r=()=>{t|=0;t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
Object.values(RPOOL).forEach(p=>p.order=seedOrder(p.list.length,p.seed));
let R={diff:['facile','normal','difficile'].includes(store.get('rap-diff'))?store.get('rap-diff'):'normal',mode:'daily',practice:null,pg:[],sel:0};
const findRap=n=>RAPS.find(r=>r[0]===n);
function rState(){
 const P=RPOOL[R.diff];
 if(R.mode==='practice'){if(R.practice==null)R.practice=Math.floor(Math.random()*P.list.length);return{num:null,ans:P.list[R.practice],guesses:R.pg}}
 const num=parisDay(),o=ovr('rapdle:'+R.diff,num),ans=(o&&findRap(o))||P.list[P.order[((num-1)%P.list.length+P.list.length)%P.list.length]];
 return{num,ans,guesses:jget('rapdle-'+R.diff+'-'+num,[])};
}
function rcompare(g,a){
 const dy=a[3]-g[3];
 return [{v:g[1],c:g[1]===a[1]?'g':g[2]===a[2]?'o':'r'},{v:String(g[3]),c:!dy?'g':Math.abs(dy)<=3?'o':'r',arrow:dy?dy>0?'up':'down':''},{v:g[4],c:g[4]===a[4]?'g':'r'},{v:g[5],c:g[5]===a[5]?'g':'r'}];
}
const RKEYS=['Origine','Débuts','Format','Style'];
SV.rapdle=function(){
 const st=rState(),{ans,guesses}=st,P=RPOOL[R.diff],won=guesses.includes(ans[0]),over=won||guesses.length>=6,miss=guesses.length-(won?1:0);
 const SK='rapdle-stats-'+R.diff;
 const hints=[];if(!over&&miss>=P.hint)hints.push(['Indice',esc(ans[6])]);if(!over&&miss>=P.letter)hints.push(['Première lettre',`${esc(ans[0][0])} · ${ans[0].length} caractères`]);
 const share=()=>`Rapdle n°${st.num} (${P.label}) ${won?guesses.length:'X'}/6\n`+guesses.map(n=>rcompare(findRap(n),ans).map(c=>({g:'🟩',o:'🟧',r:'🟥'})[c.c]).join('')).join('\n')+`\n${location.origin}`;
 const rows=guesses.map((n,ri)=>{const g=findRap(n);if(!g)return'';const last=ri===guesses.length-1;return `<div class="rrow ${n===ans[0]?'win':''}"><div class="rr-name"><span class="rr-n">${String(ri+1).padStart(2,'0')}</span><b>${esc(n)}</b></div>${rcompare(g,ans).map((c,k)=>`<div class="rt ${c.c} ${last?'flip':''}" style="animation-delay:${last?k*.1:0}s"><small>${RKEYS[k]}</small><b>${esc(c.v)}${c.arrow?`<span class="arr ${c.arrow}" aria-label="${c.arrow==='up'?'plus tard':'plus tôt'}">${ic('arrow','sm')}</span>`:''}</b></div>`).join('')}</div>`}).reverse().join('');
 const diffs=`<div class="rdiff" role="group" aria-label="Niveau">${Object.entries(RPOOL).map(([k,p])=>`<button type="button" aria-pressed="${R.diff===k}" data-d="${k}">${p.label}</button>`).join('')}</div>`;
 const end=over?`<div class="r-end ${won?'w':'l'}"><span class="r-k">${won?'Bien vu':'Raté'}</span><h2>${esc(ans[0])}</h2><p>${esc(ans[1])} · débuts en ${ans[3]} · ${esc(ans[5])}</p><p class="muted">${esc(ans[6])}</p>
  ${R.mode==='daily'?dailyStats(SK,won,guesses.length)+`<div class="row"><button class="btn primary" id="rshare">${ic('copy','sm')} Copier mon résultat</button><button class="btn" id="rpr">${ic('refresh','sm')} Entraînement</button></div><p class="tiny" style="margin:10px 0 0">${ic('clock','sm')} Prochain rappeur dans <b id="rcd"></b></p>`:`<div class="row"><button class="btn primary" id="rnew">${ic('refresh','sm')} Un autre rappeur</button><button class="btn" id="rday">${ic('calendar','sm')} Rappeur du jour</button></div>`}</div>`:'';
 app.innerHTML=`<div class="rp">
 <div class="r-head"><div><span class="r-k">${R.mode==='daily'?'N°'+st.num+' · rappeur du jour':'Entraînement'}</span><h1>RAPDLE</h1></div><div class="r-ctl">${diffs}${over?'':R.mode==='daily'?`<button class="btn sm ghost" id="rpr">${ic('refresh','sm')} Entraînement</button>`:`<button class="btn sm ghost" id="rday">${ic('calendar','sm')} Rappeur du jour</button>`}</div></div>
 ${over?end:`<div class="r-in"><label for="ri" class="sr">Ton rappeur</label>${ic('mic')}<input class="input" id="ri" autocomplete="off" enterkeyhint="go" placeholder="Booba, IAM, PNL…" role="combobox" aria-expanded="false" aria-controls="rsug"><span class="r-try">${guesses.length+1}/6</span><ul class="fd-sug" id="rsug" role="listbox" hidden></ul></div>${hints.map(([t,v])=>`<div class="r-hint"><b>${t}</b> ${v}</div>`).join('')}`}
 <div class="rrows">${rows||`<div class="r-empty"><b>${P.list.length}</b><span>rappeurs et groupes possibles en ${P.label}. Lance-toi.</span></div>`}</div>
 <div class="fd-leg"><span class="g">Exact</span><span class="o">Proche (± 3 ans)</span><span class="r">Faux</span><span>${ic('arrow','sm')} débuts plus tôt ou plus tard</span></div></div>`;
 app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{R.diff=b.dataset.d;store.set('rap-diff',R.diff);R.practice=null;R.pg=[];SV.rapdle()});
 const pr=$('rpr');if(pr)pr.onclick=()=>{R.mode='practice';R.practice=null;R.pg=[];SV.rapdle()};
 const dy=$('rday');if(dy)dy.onclick=()=>{R.mode='daily';SV.rapdle()};
 const nw=$('rnew');if(nw)nw.onclick=()=>{R.practice=null;R.pg=[];SV.rapdle()};
 const sh=$('rshare');if(sh)sh.onclick=()=>navigator.clipboard?.writeText(share()).then(()=>toast('Résultat copié, colle-le sur Discord !','good'),()=>toast('Copie impossible'));
 if($('rcd')){clearInterval(tick);const up=()=>{const s=msUntilParisMidnight(),el=$('rcd');if(el)el.textContent=`${Math.floor(s/3600)} h ${String(Math.floor(s%3600/60)).padStart(2,'0')} min`};up();tick=setInterval(up,30000)}
 if(over){if(won&&R.cel!==st.num+R.mode+R.diff+guesses.length){R.cel=st.num+R.mode+R.diff+guesses.length;confetti(90)}return}
 const ri=$('ri'),sug=$('rsug');
 const list=()=>{const q=fnorm(ri.value);if(!q)return[];return P.list.filter(r=>!guesses.includes(r[0])&&fnorm(r[0]).includes(q)).sort((a,b)=>fnorm(a[0]).indexOf(q)-fnorm(b[0]).indexOf(q)).slice(0,8)};
 const draw=()=>{const L=list();R.sel=Math.min(R.sel,Math.max(0,L.length-1));sug.hidden=!L.length;ri.setAttribute('aria-expanded',L.length?'true':'false');sug.innerHTML=L.map((r,i)=>`<li role="option" data-n="${esc(r[0])}" aria-selected="${i===R.sel}">${esc(r[0])} <small>${esc(r[1])}</small></li>`).join('');sug.querySelectorAll('li').forEach(li=>li.onmousedown=e=>{e.preventDefault();submit(li.dataset.n)})};
 const submit=n=>{
  if(!findRap(n)||guesses.includes(n))return;
  guesses.push(n);let rec=false;
  if(R.mode==='daily'){
   jset('rapdle-'+R.diff+'-'+st.num,guesses);if(guesses.length===1)hit('rapdle');
   if(n===ans[0]||guesses.length>=6){const s=jget(SK,{played:0,wins:0,streak:0,max:0,dist:[0,0,0,0,0,0],last:0});if(s.last!==st.num){s.played++;if(n===ans[0]){s.wins++;s.dist[guesses.length-1]++;s.streak=s.last===st.num-1?s.streak+1:1;rec=s.streak>s.max&&s.streak>1;s.max=Math.max(s.max,s.streak)}else s.streak=0;s.last=st.num;jset(SK,s)}}
  }
  R.sel=0;SV.rapdle();const r2=$('ri');if(r2)r2.focus();
  SND.tiles('rapdle',rcompare(findRap(n),ans).map(c=>c.c),n===ans[0],n===ans[0]||guesses.length>=6,rec);
 };
 ri.oninput=()=>{R.sel=0;draw()};
 ri.onkeydown=e=>{const L=list();if(e.key==='ArrowDown'){e.preventDefault();R.sel=Math.min(R.sel+1,L.length-1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();R.sel=Math.max(R.sel-1,0);draw()}else if(e.key==='Enter'){e.preventDefault();if(L[R.sel])submit(L[R.sel][0])}else if(e.key==='Escape'){sug.hidden=true}};
 ri.onblur=()=>setTimeout(()=>{sug.hidden=true},150);
 if(matchMedia('(hover:hover)').matches)ri.focus();
};
