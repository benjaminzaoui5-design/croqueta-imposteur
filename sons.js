/* Direction sonore de La Croqueta : réglages audio, ambiances par écran, et bruitages
   déclenchés par l'état réel des parties (une seule fois par événement, synchronisés avec les animations). */
const SND=(()=>{
 const A=CA;
 /* ---------------- réglages (menu + bouton muet) ---------------- */
 function bar(){
  const b=$('volb'),s=$('sndb');if(!b)return;const off=A.get('mute');
  b.setAttribute('aria-label',off?'Remettre le son':'Couper le son');b.setAttribute('aria-pressed',off);b.innerHTML=ic(off?'volOff':A.get('master')<.45?'volLow':'vol','sm');
  if(s)s.innerHTML=ic('sliders','sm');
 }
 function panel(){
  const st=A.get();
  const sl=(k,l,ico,hint)=>`<div class="snd-row"><label for="snd-${k}">${ic(ico,'sm')}<span>${l}${hint?`<small>${hint}</small>`:''}</span></label><input type="range" id="snd-${k}" min="0" max="100" step="5" value="${Math.round(st[k]*100)}"><output id="snd-${k}-v">${Math.round(st[k]*100)} %</output></div>`;
  const tg=(k,l,hint)=>`<label class="snd-tg"><span>${l}<small>${hint}</small></span><input type="checkbox" id="snd-${k}" ${st[k]?'checked':''}><i aria-hidden="true"></i></label>`;
  modal(`<div class="modal-head"><span class="ic-badge">${ic('vol')}</span><h2>Son</h2><button class="btn icon sm ghost" id="sndx" aria-label="Fermer">${ic('x','sm')}</button></div>
  <div class="snd">${tg('mute','Mode silencieux','Coupe tous les sons du site, extraits compris.')}
  ${sl('master','Volume général','vol')}${sl('music','Musiques','music','Ambiances et thèmes des jeux')}${sl('sfx','Bruitages','bolt','Buzzers, jingles, réponses, applaudissements')}${sl('voice','Voix','mic','Lecture des questions (Question pour une Croquette)')}${sl('media','Extraits à deviner','disc','Blind test et Devine la langue')}
  ${tg('amb','Musiques d’ambiance','Musique de fond dans les menus, salons et jeux.')}${tg('ui','Sons d’interface','Clics, ouverture des fenêtres, arrivées de joueurs.')}
  <div class="row" style="justify-content:space-between;margin-top:6px"><button class="btn sm" id="sndt">${ic('play','sm')} Tester</button><button class="btn sm ghost" id="sndr">${ic('refresh','sm')} Valeurs par défaut</button></div>
  <p class="tiny" style="margin:10px 0 0">Réglages gardés sur cet appareil. Bruitages : créations originales La Croqueta et sons Kenney (CC0).</p></div>`,d=>{
   d.querySelector('#sndx').onclick=()=>d.close();
   ['master','music','sfx','voice','media'].forEach(k=>{const i=d.querySelector('#snd-'+k),o=d.querySelector('#snd-'+k+'-v');i.oninput=()=>{o.textContent=i.value+' %';A.set(k,+i.value/100);if(k==='master'&&A.get('mute'))A.set('mute',false),d.querySelector('#snd-mute').checked=false;if(k==='media')applyVol()};
    i.onchange=()=>{A.unlock();if(k==='sfx'||k==='master')A.play('ok',{gap:0});if(k==='voice')A.speak('Voici la voix du présentateur.');}});
   ['mute','amb','ui'].forEach(k=>{const i=d.querySelector('#snd-'+k);i.onchange=()=>{A.set(k,i.checked);applyVol();if(k==='amb'&&i.checked)view(true);if(k==='ui'&&i.checked)A.play('ui-select',{bus:'ui'})}});
   d.querySelector('#sndt').onclick=()=>{A.unlock();A.play('win',{gap:0,pr:2})};
   d.querySelector('#sndr').onclick=()=>{A.reset();applyVol();d.close();panel()};
  });
 }
 A.onChange(()=>{bar()});
 /* ---------------- interface ---------------- */
 document.addEventListener('click',e=>{
  const el=e.target.closest&&e.target.closest('button,a.btn,.gcard,[role=tab]');if(!el||el.disabled)return;
  if(el.closest('#volb,#sndb,.snd'))return;
  if(el.matches('.btn.primary,.btn.lg,.gcard,.hub-studio *'))A.play(['ui-click','ui-click2'],{bus:'ui',gap:90});
  else if(el.matches('.seg button,[data-set],[aria-pressed],[role=tab],[data-d],[data-st]'))A.play('ui-select',{bus:'ui',gap:90,vol:.8});
 },true);
 /* ---------------- extraits (blind test, langues) : priorité absolue ---------------- */
 let revealOpen=false;
 ['au','lgau'].forEach(id=>{const el=$(id);if(!el)return;
  el.addEventListener('playing',()=>{if(!revealOpen)A.media(true)});
  ['pause','ended','emptied','error'].forEach(ev=>el.addEventListener(ev,()=>A.media(false)));
 });
 /* ---------------- ambiances par écran ---------------- */
 const ROOMMUS={
  imposteur:{lobby:['imp-music',.55],write:['imp-music',.8],vote:['imp-music',.55],elim:['imp-music',.3],last:['imp-music',.35]},
  jeopardy:{lobby:['jeo-lobby',.8],board:['jeo-lobby',.55],reveal:['jeo-lobby',.45],finalbet:['jeo-think',.85],finalq:['jeo-think',.85]},
  qpuc:{lobby:['m-hub',.55],run:['qp-suite',.85],q3:['qp-face',.8],ans:null,check:null},
  blindtest:{lobby:['bt-groove',.75],loading:['bt-groove',.5],result:null},
  quiz:{lobby:['qz-music',.6],question:['qz-music',.55],reveal:['qz-music',.65]},
  langue:{lobby:['lg-music',.7]},
 };
 function wantMusic(){
  if(S){
   if(S.game==='qpuc'&&S.g&&S.g.round==='r3'&&['q3','ans','check','rev'].includes(S.phase))return ['qp-face',S.phase==='q3'?.85:.55];
   if(S.game==='qpuc'&&S.phase==='run'){const l=S.deadline?S.deadline-S.now-(Date.now()-SKEW.at):99e3;return [l<10500?'qp-suite-fast':'qp-suite',.85]}
   if(S.game==='qpuc'&&S.g&&S.g.paused)return null;
   const m=(ROOMMUS[S.game]||{})[S.phase];return m||null;
  }
  const v=VIEW.name;
  if(v==='play'||v==='game'){const id=VIEW.id;
   if(id==='foodle')return ['fd-music',.75];if(id==='rapdle')return ['rp-beat',.75];
   if(id==='langue')return typeof LG!=='undefined'&&LG.view==='game'?null:['lg-music',.65];
   return ['m-hub',.6];}
  if(v==='tv')return null;
  return ['m-hub',.6];
 }
 const SKEW={at:Date.now()};
 function view(force){
  const w=wantMusic();
  if(!w){if(A.musicName)A.stopMusic(1.2);return}
  A.music(w[0],{vol:w[1]});
 }
 setInterval(view,700);
 /* bruit de plateau (Question pour une Croquette) */
 function amb(){
  const on=S&&S.game==='qpuc'&&S.phase!=='lobby'&&S.phase!=='result';
  if(on)A.loop('crowd','qp-crowd',{bus:'amb',vol:S.phase==='q3'?.35:.6});else A.unloop('crowd',1.2);
  const hb=S&&S.game==='imposteur'&&(S.phase==='vote'||S.phase==='last');
  if(hb){const l=S.deadline?S.deadline-S.now-(Date.now()-SKEW.at):99e3;
   if(S.phase==='last'&&l<5200)A.loop('heart','imp-heart-fast',{vol:1,fade:.3});else A.loop('heart','imp-heart',{vol:S.phase==='last'||l<12000?1:.55})}
  else A.unloop('heart',.8);
 }
 setInterval(amb,500);
 /* ---------------- chronomètres ---------------- */
 let clk={k:'',s:-1};
 const TICK={quiz:['qz-tick','qz-tick-hurry',5],imposteur:['tick','tick-hurry',5],jeopardy:['tick','tick-hurry',5],qpuc:[null,null,0],blindtest:[null,null,0],langue:[null,null,0]};
 function clock(left,total){
  if(!S||!S.deadline)return;const k=S.code+S.phase+S.deadline;if(clk.k!==k)clk={k,s:-1};
  const s=Math.ceil(left/1000);if(s===clk.s)return;clk.s=s;
  const t=TICK[S.game]||['tick','tick-hurry',5];if(!t[0]||total<7000)return;
  if(S.game==='langue'&&S.phase==='ready'){if(s>0&&s<=3)A.play('count-tick',{gap:300});return}
  if(s>0&&s<=t[2])A.play(s<=3?t[1]:t[0],{gap:300,vol:s<=3?1:.8});
 }
 /* ---------------- partie en salon : différences d'état ---------------- */
 let prev=null;
 const P_=(st,id)=>st.players.find(p=>p.id===id);
 const myId=st=>st.you?st.you.id:null;
 function state(st){
  SKEW.at=Date.now();
  const p=prev;prev=st;
  if(!p||p.code!==st.code){ // arrivée dans un salon
   if(st.you&&st.phase==='lobby'&&st.hostId===st.you.id&&st.players.length===1)A.once('create'+st.code,'room-create',{pr:2});
   else if(st.you&&st.phase==='lobby')A.once('in'+st.code+st.you.id,'ready');
   A.pack(st.game);A.pack('common');view();return;
  }
  const mine=myId(st),tv=!st.you;
  // joueurs
  if(st.phase==='lobby'||true){
   st.players.forEach(x=>{const o=P_(p,x.id);if((!o||!o.online)&&x.online&&x.id!==mine)A.play('join',{bus:'ui',gap:250})});
   p.players.forEach(o=>{const x=P_(st,o.id);if(o.online&&(!x||!x.online)&&o.id!==mine)A.play('leave',{bus:'ui',gap:250})});
  }
  if(p.phase==='lobby'&&st.phase!=='lobby'){ // lancement
   const j={jeopardy:'jeo-intro',qpuc:'qp-intro',blindtest:'bt-start',langue:'lg-start'}[st.game]||'game-start';
   A.play(j,{pr:2,duck:.2,gap:0});
  }
  if(st.phase==='lobby'&&p.phase!=='lobby'){A.stopAll(.6)}
  const f=G[st.game];if(f&&st.g&&p.g)try{f(p,st,mine,tv)}catch(e){console.warn('son',e)}
  view();amb();
 }
 const k=(...a)=>a.join('|');
 const G={};
 /* ===== L'Imposteur ===== */
 G.imposteur=(p,s,me)=>{
  const g=s.g,o=p.g,base=s.code+(g.order||[]).join('');
  if(g.ext)return impRolesSnd(p,s,me,base);
  if(s.phase==='write'&&g.words.length>o.words.length){const w=g.words[g.words.length-1];A.once(k(base,'w',g.words.length),'card-place',{vol:.9});
   if(s.phase==='write'&&g.order[g.turn%g.order.length]===me)A.once(k(base,'my',g.turn),'notify',{delay:.35})}
  if(p.phase==='lobby'&&s.phase==='write'&&g.order[0]===me)A.once(k(base,'my',0),'notify',{delay:3.2});
  if(o.phase!=='vote'&&p.phase==='write'&&s.phase==='vote')A.once(k(base,'vote'),'imp-vote',{pr:2});
  if(s.phase==='write'&&g.turn>o.turn&&g.turn%g.order.length===0)A.once(k(base,'tour',g.turn),'round',{delay:.5,vol:.8});
  const on=s.players.filter(x=>x.online).length;
  if(s.phase==='vote'&&on>2&&g.voted.length===on-1&&o.voted.length<on-1)A.once(k(base,'sus'),'imp-suspense',{vol:.8});
  if(s.phase==='vote'&&g.voted.length>o.voted.length)A.play(g.myVote&&!o.myVote?'card-flip':'ui-type',{gap:120,vol:g.myVote&&!o.myVote?1:.7});
  // fin du vote : révélation (dans les deux cas, impact synchro avec le tampon « IMPOSTEUR » à 1,5 s)
  if(p.phase==='vote'&&(s.phase==='result'||s.phase==='last')){const K=k(base,'res');
   if(A.seen(K))return;
   A.play('imp-final',{delay:.3,pr:2,duck:.1});
   if(s.phase==='last'){A.play('imp-elim',{delay:1.5,pr:2,vol:.9});A.load('qp-gong').catch(()=>{});return}
   const r=g.result;A.play(r.caught?'imp-elim':'imp-traitor',{delay:1.5,pr:2,vol:.9});
   A.play(r.caught?'imp-win-civ':'imp-win-imp',{delay:2.2,pr:2,maxLate:3});
  }
  // fin de la dernière chance
  if(p.phase==='last'&&s.phase==='result'&&g.result&&g.result.last){const K=k(base,'lc');if(A.seen(K))return;const lc=g.result.last;
   if(lc.ok){A.play('imp-steal',{pr:2,duck:.1,maxLate:2})}
   else{A.play(lc.timeout?'qp-gong':'bad',{pr:2,maxLate:1.5});A.play('imp-win-civ',{delay:lc.timeout?1.2:.5,pr:2,maxLate:3})}
  }
  if(s.phase==='last'&&g.last&&g.last.sent&&!(o.last&&o.last.sent))A.once(k(base,'sent'),'card-place',{vol:.9}); };
 // mode « rôles » (Mr. White / plusieurs imposteurs) : chaque élimination a son moment sonore, identique pour tous
 function impRolesSnd(p,s,me,base){
  const g=s.g,o=p.g;
  if(s.phase==='write'&&g.words.length>o.words.length)A.once(k(base,'w',g.cycle,g.words.length),'card-place',{vol:.9});
  if(s.phase==='write'&&p.phase!=='write'&&g.cycle>1)A.once(k(base,'cy',g.cycle),'round',{vol:.8});
  if(s.phase==='vote'&&p.phase!=='vote')A.once(k(base,'v',g.cycle),'imp-vote',{pr:2});
  if(s.phase==='vote'&&g.voted.length>o.voted.length)A.play(g.myVote&&!o.myVote?'card-flip':'ui-type',{gap:120,vol:g.myVote&&!o.myVote?1:.7});
  if(s.phase==='elim'&&p.phase!=='elim'&&g.elimNow){const K=k(base,'el',g.cycle);if(!A.seen(K)){
   if(g.elimNow.tie)A.play('round',{pr:2});
   else{A.play('imp-final',{delay:.3,pr:2,duck:.1});const r=g.elimNow.role;A.play(r==='mw'?'mw-reveal':r==='imp'?'imp-elim':'lose',{delay:r==='mw'?.6:1.5,pr:2,vol:r==='inn'?.7:.95,maxLate:2.5});if(r!=='inn')A.load('qp-gong').catch(()=>{})}}}
  if(p.phase==='last'&&s.phase!=='last'){const lc=(g.elim.filter(e=>e.lc).slice(-1)[0]||{}).lc||(g.result&&g.result.last);const K=k(base,'lc',g.cycle);
   if(lc&&!A.seen(K)){if(!lc.ok)A.play(lc.timeout?'qp-gong':'bad',{pr:2,maxLate:1.5})}}
  if(s.phase==='result'&&p.phase!=='result'&&g.result){const r=g.result,K=k(base,'end');if(A.seen(K))return;
   const j=r.reason==='lc-mw'?'mw-win':r.reason==='lc-imp'?'imp-steal':r.winner==='mw'?'mw-win':r.winner==='imp'?'imp-win-imp':'imp-win-civ';
   A.play(j,{pr:2,duck:.1,delay:p.phase==='last'&&!(r.last&&r.last.ok)?1:0,maxLate:3})}
 }
 /* ===== Jeopardy ===== */
 G.jeopardy=(p,s,me,tv)=>{
  const g=s.g,o=p.g,cur=g.cur,K=s.code+(cur?cur.cat+cur.value:'')+(g.used||[]).flat().filter(Boolean).length;
  if(cur&&!o.cur){ // case choisie
   A.once(K+'pick','jeo-pick');
   const maxv=Math.max(...(g.values||[0]));
   if(cur.dd||s.phase==='dd')A.once(K+'dd','jeo-dd',{delay:.35,pr:2,duck:.2});
   else if(cur.casino||cur.value>=maxv)A.once(K+'sus','jeo-suspense',{delay:.4,vol:.8});
  }
  if(g.buzzer&&g.buzzer!==o.buzzer)A.once(K+'bz'+g.buzzer+g.failed.length,'jeo-buzz',{pr:2,gap:0});
  if(g.failed.length>o.failed.length)A.once(K+'f'+g.failed.length,'jeo-bad',{pr:2});
  if(s.phase==='reveal'&&p.phase!=='reveal'){
   if(g.lastOk){A.once(K+'ok','jeo-ok',{pr:2});A.once(K+'ap','applause',{delay:.35,vol:.45})}
   else if(!g.failed.length||g.failed.length===o.failed.length)A.once(K+'to','time-up');
  }
  if(s.phase==='finalbet'&&p.phase!=='finalbet')A.once(s.code+'fin','jeo-final',{pr:2});
  if(s.phase==='finalrev'&&p.phase!=='finalrev')A.once(s.code+'frev','reveal');
  if(g.fin&&o.fin&&g.fin.judged){const a=Object.keys(g.fin.judged).filter(id=>(o.fin.judged||{})[id]===undefined);
   a.forEach(id=>A.once(s.code+'fj'+id,g.fin.judged[id]?'jeo-ok':'jeo-bad',{gap:0}))}
 };
 /* ===== Question pour une Croquette ===== */
 G.qpuc=(p,s,me,tv)=>{
  const g=s.g,o=p.g,base=s.code+(g.plan||[]).join('')+g.ri+g.round,qk=base+'q'+g.qn;
  if(s.phase==='intro'&&p.phase!=='intro'){
   const first=g.ri===0&&g.round!=='tie';
   if(!first)A.once(base+'intro',g.round==='r2'||g.round==='r2x'?'qp-r2':g.round==='r3'?'qp-r3':'qp-r1',{pr:2,duck:.25});
  }
  if((s.phase==='q'||s.phase==='sq')&&(p.phase!==s.phase||g.qn!==o.qn))A.once(qk+'new','whoosh',{vol:.5});
  if(g.buzz&&g.buzz!==o.buzz)A.once(qk+'bz'+g.buzz+(g.locked||[]).length,'qp-buzz',{pr:2,gap:0});
  if(g.lastOk&&(g.lastOk!==o.lastOk||g.qn!==o.qn)&&g.round!=='r2'&&g.round!=='r2x'){
   A.once(qk+'ok'+g.lastOk,'qp-ok',{pr:2});A.once(qk+'ap','qp-applause',{delay:.25,vol:.55});
  }
  if(g.lastWrong&&(g.lastWrong!==o.lastWrong||(g.locked||[]).length>(o.locked||[]).length))A.once(qk+'ko'+g.lastWrong+(g.locked||[]).length,'qp-bad',{pr:2});
  if(s.phase==='rev'&&p.phase!=='rev'&&!g.lastOk&&g.round!=='solo')A.once(qk+'gong','qp-gong',{pr:2});
  if(s.phase==='q3'&&(p.phase!=='q3'||g.ci!==o.ci))A.once(qk+'c'+g.ci,'qp-clue');
  // 4 à la suite
  const r=g.run,or=o.run;
  if(r&&r.last&&(!or||!or.last||or.pid!==r.pid||or.last.q!==r.last.q)){const kk=base+'run'+r.pid+r.last.q;
   if(r.last.passed)A.once(kk,'whoosh',{vol:.6});
   else if(r.last.ok){A.once(kk,'streak',{detune:Math.min(3,Math.max(0,r.streak-1))*200,pr:2});if(r.streak>=4){A.once(kk+'4','qp-qualif',{delay:.2,pr:2});A.once(kk+'c','cheer',{delay:.6,vol:.5})}}
   else A.once(kk,'qp-bad',{pr:2});}
  if(s.phase==='turnend'&&p.phase==='run'&&!(r&&r.streak>=4))A.once(base+'te'+(r&&r.pid),'qp-gong',{vol:.8});
  if(s.phase==='pick'&&p.phase!=='pick')A.once(base+'pick'+g.turn,'whoosh',{vol:.6});
  if(s.phase==='run'&&p.phase==='pick')A.once(base+'go'+g.turn,'count-go',{vol:.7,pr:2});
  // qualifications et transitions
  if(s.phase==='trans'&&p.phase!=='trans'&&g.trans){A.once(base+'trans','qp-qualif',{delay:.25,pr:2});if(g.trans.qual.includes(me))A.once(base+'tme','achievement',{delay:1.1})}
  if(s.phase==='result'&&p.phase!=='result')A.once(s.code+'end'+(g.rank||[]).join(),'qp-win',{pr:2});
  // entraînement solo
  if(g.round==='solo'&&s.phase==='rev'&&p.phase!=='rev'){const m=(g.all||{})[me];A.once(qk+'solo',m&&m.ok?'ok':'bad',{pr:2})}
 };
 /* ===== Blind test ===== */
 let btFound=null;
 G.blindtest=(p,s,me)=>{
  const g=s.g,o=p.g,K=s.code+g.index;
  if((s.phase==='loading'&&p.phase!=='loading'&&g.index>=0)||(g.index>o.index&&o.index>=0))A.once(s.code+'nx'+(s.phase==='loading'?g.index+1:g.index),'bt-next');
  if(s.phase==='reveal'&&p.phase!=='reveal'){revealOpen=true;A.media(false);
   A.once(K+'rev','bt-reveal',{force:true,pr:2});const f=(g.mine||{});if(Object.keys(f).length)A.once(K+'ok','bt-ok',{delay:.5,force:true})}
  if(s.phase!=='reveal')revealOpen=false;
 };
 /* ===== Quiz ===== */
 G.quiz=(p,s,me)=>{
  const g=s.g,o=p.g,K=s.code+g.index+(g.q?g.q.text.slice(0,20):'');
  if(s.phase==='question'&&(p.phase!=='question'||g.index!==o.index))A.once(K+'q','whoosh',{vol:.6});
  if(g.mine!=null&&o.mine==null&&g.index===o.index)A.once(K+'my','qz-buzz',{gap:0});
  if(s.phase==='reveal'&&p.phase!=='reveal'){
   const gain=(g.gains||{})[me],st=(g.streak||{})[me]||0;
   if(gain){A.once(K+'ok','qz-ok',{pr:2});A.once(K+'pt','qz-points',{delay:.35});if(st>=5)A.once(K+'cb','qz-combo-big',{delay:.6});else if(st>=3)A.once(K+'cb','qz-combo',{delay:.55})}
   else if(me&&g.mine!=null)A.once(K+'ko','qz-bad',{pr:2});
   else if(me)A.once(K+'to','time-up');
  }
 };
 /* ===== Devine la langue (salon) ===== */
 G.langue=(p,s,me)=>{
  const g=s.g,K=s.code+g.n;
  if(s.phase==='reveal'&&p.phase!=='reveal'&&g.last){const m=(g.last.res||[]).find(x=>x.id===me);
   const ok=!!(m&&m.ok);
   A.once(K+'rv',ok?'lg-discover':m&&m.choice?'lg-bad':'lg-next',{pr:2});if(ok){A.once(K+'ok','lg-ok',{delay:.1});if(m.streak>=3)A.once(K+'st','streak',{delay:.5,detune:Math.min(4,m.streak-3)*200})}}
  if(s.phase==='ready'&&p.phase!=='ready'&&g.n>1)A.once(K+'nx','lg-next',{vol:.7});
 };
 /* ---------------- podium (salons) ---------------- */
 const WIN={jeopardy:['jeo-win',2.36],blindtest:['bt-win',2.36],quiz:['qz-win',1.4],langue:['lg-win',.5],imposteur:['win',2.36]};
 function podium(game,key){const w=WIN[game]||['podium',.9];if(A.seen('pod'+key))return 500;if(game==='blindtest')[0,.3,.6].forEach((d,i)=>A.play('bt-rank',{delay:d,detune:[0,300,700][i],gap:0,bus:'ui'}));A.play(w[0],{pr:2,duck:.15,maxLate:2});if(game!=='jeopardy')A.play('applause',{delay:w[1],vol:.55});return A.unlocked&&!A.get('mute')?w[1]*1000:500}
 /* ---------------- jeux solo ---------------- */
 // Foodle / Rapdle : une note par case retournée, calée sur l'animation
 function tiles(game,cls,won,over,rec){
  const fd=game==='foodle',step=fd?.11:.1,flip=.22;
  A.play(fd?'fd-chop':'rp-scratch',{gap:0});
  cls.forEach((c,i)=>A.play(fd?'fd-tile':'rp-near',{delay:flip+i*step,detune:c==='g'?300:c==='o'?0:-300,vol:c==='g'?1:.75,gap:0}));
  const end=flip+cls.length*step+.15;
  if(won){A.play(fd?'fd-reveal':'rp-reveal',{delay:end,pr:2,maxLate:2});A.play(fd?'fd-win':'rp-win',{delay:end+.5,pr:2,maxLate:3});if(rec)A.play('record',{delay:end+4.5,maxLate:6})}
  else if(over)A.play(fd?'fd-lose':'rp-lose',{delay:end,pr:2,maxLate:2});
  else{const g=cls.filter(c=>c==='g').length;A.play(g?(fd?(g>=3?'fd-ok':'fd-near'):'rp-ok'):(fd?'fd-miss':'rp-bad'),{delay:end,vol:g?.8:.7,maxLate:2})}
  return end;
 }
 function lgSolo(res){if(!res)return;A.play(res.ok?'lg-ok':'lg-bad',{pr:2,gap:0});if(res.ok&&res.streak>=3)A.play('streak',{delay:.35,detune:Math.min(4,res.streak-3)*200})}
 function lgEnd(s){if(!s)return;A.play(s.pct>=50?'lg-win':'lose',{pr:2});if(s.record&&s.record.isNew)A.play('record',{delay:2.2,maxLate:3});if(s.badges&&s.badges.length)A.play('achievement',{delay:s.record&&s.record.isNew?5:2.4,maxLate:6})}
 /* gain de points : un son qui accompagne le compteur animé (700 ms) */
 function score(d){
  if(!S||S.game==='quiz')return;
  A.play(d>=300?'coins':'points',{delay:.12,gap:200});
  const n=Math.min(6,Math.max(3,Math.round(Math.log2(d+1))));
  for(let i=0;i<n;i++)A.play('point-tick',{delay:.18+i*.09,detune:i*150,vol:.55,gap:0,bus:'ui'});
 }
 const celebrate=(ms,hit)=>A.unlocked&&!A.get('mute')?hit*1000:ms;
 /* ---------------- navigation ---------------- */
 function leave(){A.stopAll(.5);prev=null}
 let lastView='';
 function nav(){const k=VIEW.name+(VIEW.id||'');if(k!==lastView){lastView=k;if(GAMES[VIEW.id])A.pack(VIEW.id==='studio'?'hub':VIEW.id)}view()}
 return {bar,panel,state,clock,podium,tiles,lgSolo,lgEnd,leave,nav,view,score,celebrate};
})();
