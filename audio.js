/* Croqueta Audio Engine — moteur audio commun à tous les jeux de La Croqueta.
   Web Audio API : bus (général, musique, ambiance, bruitages, interface, voix), fondus, priorités,
   anti-doublons, chargement à la demande par jeu, mise en cache, déverrouillage au premier geste.
   Sons : créations originales (synthèse) et bruitages Kenney (CC0). Voir sons/CREDITS.txt. */
const CA=(()=>{
 const V='c1a5e72f';
 const MAN={"achievement":{"p":"common","d":3.61},"applause":{"p":"common","d":5.3},"bad":{"p":"common","d":0.72},"bt-groove":{"p":"blindtest","d":12.203,"l":[2.0339,10.1695]},"bt-next":{"p":"blindtest","d":0.6},"bt-ok":{"p":"blindtest","d":1.67},"bt-rank":{"p":"blindtest","d":0.4},"bt-reveal":{"p":"blindtest","d":2.35},"bt-start":{"p":"blindtest","d":3.731},"bt-win":{"p":"blindtest","d":6.857},"card-flip":{"p":"common","d":0.636},"card-flip2":{"p":"common","d":0.601},"card-place":{"p":"common","d":0.777},"cheer":{"p":"common","d":4.8},"coins":{"p":"common","d":0.743},"count-go":{"p":"common","d":2.3},"count-tick":{"p":"common","d":0.5},"fd-chop":{"p":"foodle","d":0.24},"fd-lose":{"p":"foodle","d":2.3},"fd-miss":{"p":"foodle","d":0.697},"fd-music":{"p":"foodle","d":28.8,"l":[4.8,24.0]},"fd-near":{"p":"foodle","d":0.47},"fd-ok":{"p":"foodle","d":1.62},"fd-reveal":{"p":"foodle","d":3.4},"fd-tile":{"p":"foodle","d":0.459},"fd-win":{"p":"foodle","d":4.3},"game-start":{"p":"common","d":3.629},"imp-elim":{"p":"imposteur","d":4.1},"imp-final":{"p":"imposteur","d":5.7},"imp-heart":{"p":"imposteur","d":5.455,"l":[0.90909,4.54546]},"imp-heart-fast":{"p":"imposteur","d":3.214,"l":[0.53571,2.67857]},"imp-music":{"p":"imposteur","d":28.8,"l":[4.8,24.0]},"imp-role":{"p":"imposteur","d":3.35},"imp-steal":{"p":"imposteur","d":7.5},"imp-suspense":{"p":"imposteur","d":4.0},"imp-traitor":{"p":"imposteur","d":4.7},"imp-vote":{"p":"imposteur","d":3.07},"imp-win-civ":{"p":"imposteur","d":4.857},"imp-win-imp":{"p":"imposteur","d":6.071},"jeo-bad":{"p":"jeopardy","d":0.66},"jeo-buzz":{"p":"jeopardy","d":0.32},"jeo-dd":{"p":"jeopardy","d":4.012},"jeo-final":{"p":"jeopardy","d":5.0},"jeo-intro":{"p":"jeopardy","d":7.7},"jeo-lobby":{"p":"jeopardy","d":25.714,"l":[4.28571,21.42857]},"jeo-ok":{"p":"jeopardy","d":1.71},"jeo-pick":{"p":"jeopardy","d":1.003},"jeo-suspense":{"p":"jeopardy","d":3.0},"jeo-think":{"p":"jeopardy","d":55.385,"l":[9.23077,46.15385]},"jeo-win":{"p":"jeopardy","d":7.0},"join":{"p":"common","d":0.73},"leave":{"p":"common","d":0.74},"lg-bad":{"p":"langue","d":0.72},"lg-discover":{"p":"langue","d":4.0},"lg-music":{"p":"langue","d":30.0,"l":[5.0,25.0]},"lg-next":{"p":"langue","d":1.1},"lg-ok":{"p":"langue","d":1.88},"lg-start":{"p":"langue","d":3.9},"lg-step":{"p":"langue","d":0.6},"lg-win":{"p":"langue","d":5.0},"lose":{"p":"common","d":4.5},"m-hub":{"p":"hub","d":30.0,"l":[5.0,25.0]},"mw-reveal":{"p":"imposteur","d":5.9},"mw-win":{"p":"imposteur","d":7.937},"notify":{"p":"common","d":0.58},"ok":{"p":"common","d":1.775},"podium":{"p":"common","d":6.3},"point-tick":{"p":"common","d":0.18},"points":{"p":"common","d":0.36},"qp-applause":{"p":"qpuc","d":4.3},"qp-bad":{"p":"qpuc","d":0.45},"qp-buzz":{"p":"qpuc","d":1.63},"qp-clue":{"p":"qpuc","d":1.0},"qp-crowd":{"p":"qpuc","d":18.0,"l":[3.0,15.0]},"qp-face":{"p":"qpuc","d":19.459,"l":[3.24324,16.21621]},"qp-gong":{"p":"qpuc","d":5.5},"qp-intro":{"p":"qpuc","d":6.245},"qp-ok":{"p":"qpuc","d":2.72},"qp-qualif":{"p":"qpuc","d":4.25},"qp-r1":{"p":"qpuc","d":4.15},"qp-r2":{"p":"qpuc","d":6.192},"qp-r3":{"p":"qpuc","d":6.5},"qp-suite":{"p":"qpuc","d":11.803,"l":[1.96721,9.83605]},"qp-suite-fast":{"p":"qpuc","d":9.863,"l":[1.64383,8.21918]},"qp-win":{"p":"qpuc","d":7.3},"qz-bad":{"p":"quiz","d":0.668},"qz-buzz":{"p":"quiz","d":1.12},"qz-combo":{"p":"quiz","d":0.325},"qz-combo-big":{"p":"quiz","d":1.367},"qz-music":{"p":"quiz","d":22.5,"l":[3.75,18.75]},"qz-ok":{"p":"quiz","d":0.87},"qz-points":{"p":"quiz","d":0.406},"qz-tick":{"p":"quiz","d":0.12},"qz-tick-hurry":{"p":"quiz","d":0.12},"qz-win":{"p":"quiz","d":5.5},"ready":{"p":"common","d":0.8},"record":{"p":"common","d":3.2},"reveal":{"p":"common","d":2.62},"room-create":{"p":"common","d":2.953},"round":{"p":"common","d":3.42},"rp-bad":{"p":"rapdle","d":0.4},"rp-beat":{"p":"rapdle","d":16.364,"l":[2.72728,13.63637]},"rp-lose":{"p":"rapdle","d":1.5},"rp-near":{"p":"rapdle","d":1.15},"rp-ok":{"p":"rapdle","d":2.08},"rp-reveal":{"p":"rapdle","d":3.35},"rp-scratch":{"p":"rapdle","d":0.4},"rp-win":{"p":"rapdle","d":8.305},"streak":{"p":"common","d":1.619},"tick":{"p":"common","d":0.12},"tick-hurry":{"p":"common","d":0.12},"time-up":{"p":"common","d":1.1},"ui-click":{"p":"common","d":0.043},"ui-click2":{"p":"common","d":0.043},"ui-close":{"p":"common","d":0.225},"ui-open":{"p":"common","d":0.225},"ui-select":{"p":"common","d":0.128},"ui-type":{"p":"common","d":0.055},"whoosh":{"p":"common","d":0.5},"win":{"p":"common","d":6.857}};
 const DEF={master:.8,music:.45,sfx:.8,voice:.9,media:.9,ui:true,amb:true,mute:false};
 let ST={...DEF};
 try{const o=JSON.parse(localStorage.getItem('croq-audio')||'null');if(o)ST={...DEF,...o};else{
  const v=localStorage.getItem('croq-vol'),m=localStorage.getItem('croq-mute');if(v!==null)ST.master=Math.max(0,Math.min(1,(+v||0)/100*1.6));if(m==='1')ST.mute=true}}catch(e){}
 const AC=window.AudioContext||window.webkitAudioContext;
 let ctx=null,bus=null,unlocked=false;
 const buf=new Map(),loading=new Map(),lastAt=new Map(),onceKeys=new Map(),voices=new Set(),loops=new Map(),ducks=new Map();
 let mus=null,musWant=null,quiet=false,listeners=[];
 const hist=[];const log=(t,n)=>{hist.push([Math.round(performance.now()),t,n]);if(hist.length>300)hist.shift()};
 const now=()=>ctx?ctx.currentTime:0;
 function g(v){const n=ctx.createGain();n.gain.value=v;return n}
 function build(){
  ctx=new AC({latencyHint:'interactive'});
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.knee.value=8;comp.ratio.value=6;comp.attack.value=.003;comp.release.value=.2;
  bus={master:g(1),music:g(1),duck:g(1),amb:g(1),sfx:g(1),ui:g(1),voice:g(1)};
  bus.music.connect(bus.duck);bus.amb.connect(bus.duck);bus.duck.connect(bus.master);
  bus.sfx.connect(bus.master);bus.ui.connect(bus.sfx);bus.voice.connect(bus.master);
  bus.master.connect(comp);comp.connect(ctx.destination);
  apply(true);
 }
 function ramp(p,v,t=.25){if(!ctx)return;const c=ctx.currentTime;try{p.cancelScheduledValues(c);p.setValueAtTime(p.value,c);p.linearRampToValueAtTime(v,c+Math.max(.01,t))}catch(e){p.value=v}}
 function apply(instant){
  if(ctx){const t=instant?.01:.2;
   ramp(bus.master.gain,ST.mute?0:ST.master,t);ramp(bus.music.gain,ST.music,t);ramp(bus.amb.gain,ST.amb?ST.music*.9:0,t);
   ramp(bus.sfx.gain,quiet?ST.sfx*.15:ST.sfx,t);ramp(bus.ui.gain,ST.ui?1:0,t);ramp(bus.voice.gain,ST.voice,t);duckApply()}
  if(!ST.amb&&mus)stopMusic(.6);
  listeners.forEach(f=>{try{f(ST)}catch(e){}});
 }
 function duckApply(){if(!ctx)return;let v=1;ducks.forEach(x=>v=Math.min(v,x));ramp(bus.duck.gain,v,v<1?.35:.9)}
 function save(){try{localStorage.setItem('croq-audio',JSON.stringify(ST))}catch(e){}}
 /* ---------- chargement ---------- */
 const url=n=>'/sons/'+n+'.mp3?v='+V;
 function decode(ab){return new Promise((ok,ko)=>{try{const p=ctx.decodeAudioData(ab,ok,ko);if(p&&p.then)p.then(ok,ko)}catch(e){ko(e)}})}
 function load(n){
  if(!MAN[n])return Promise.reject(new Error('son inconnu '+n));
  if(buf.has(n))return Promise.resolve(buf.get(n));
  if(loading.has(n))return loading.get(n);
  if(!ctx)return Promise.reject(new Error('audio verrouillé'));
  const p=fetch(url(n),{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(decode).then(b=>{buf.set(n,b);loading.delete(n);return b}).catch(e=>{loading.delete(n);log('err',n);throw e});
  loading.set(n,p);return p;
 }
 function pack(p,withMusic){if(!ctx)return;Object.keys(MAN).forEach(n=>{const m=MAN[n];if(m.p===p&&(withMusic||!m.l))load(n).catch(()=>{})})}
 /* ---------- lecture ---------- */
 const PRIO={ui:0,sfx:1,jingle:2};
 function play(name,o={}){
  if(Array.isArray(name))name=name[Math.random()*name.length|0];
  if(!MAN[name])return null;
  if(!ctx||!unlocked||ST.mute)return null;
  if(o.bus==='ui'&&!ST.ui)return null;
  if(quiet&&!o.force)return null;
  const t=performance.now(),gap=o.gap??70,la=lastAt.get(name)||0;
  if(t-la<gap)return null;
  lastAt.set(name,t);
  if(voices.size>=16){const low=[...voices].sort((a,b)=>a.pr-b.pr||a.t0-b.t0)[0];if(low&&low.pr<=(o.pr??1))stopVoice(low,.05);else return null}
  const h={name,pr:o.pr??1,t0:t,src:null,gain:null,dead:false,stop(f){stopVoice(h,f)}};
  const start=b=>{
   if(h.dead)return;
   const late=(performance.now()-t)/1000;
   if(late>(o.maxLate??.45)){log('late',name);return}
   const s=ctx.createBufferSource();s.buffer=b;
   if(o.rate)s.playbackRate.value=o.rate;if(o.detune&&s.detune)s.detune.value=o.detune;
   const gn=g(o.vol??1);let out=gn;
   if(o.pan&&ctx.createStereoPanner){const pn=ctx.createStereoPanner();pn.pan.value=o.pan;gn.connect(pn);out=pn}
   s.connect(gn);out.connect(bus[o.bus||'sfx']||bus.sfx);
   const when=ctx.currentTime+Math.max(0,(o.delay||0)-late);
   s.start(when,o.offset||0);h.src=s;h.gain=gn;voices.add(h);
   s.onended=()=>{voices.delete(h);try{gn.disconnect()}catch(e){}};
   if(o.duck)duckFor(o.duck,(o.delay||0)+b.duration/(o.rate||1));
   log('play',name);
  };
  const b=buf.get(name);if(b)start(b);else load(name).then(start,()=>{});
  return h;
 }
 function stopVoice(h,f=.15){h.dead=true;if(!h.src)return;try{ramp(h.gain.gain,0,f);h.src.stop(ctx.currentTime+f+.02)}catch(e){}voices.delete(h)}
 /* un même événement de partie ne sonne qu'une fois (rendus multiples, reconnexions) */
 function once(key,name,o){const t=Date.now();if(onceKeys.has(key))return null;onceKeys.set(key,t);if(onceKeys.size>400){const k=onceKeys.keys().next().value;onceKeys.delete(k)}return play(name,o)}
 function seen(key){if(onceKeys.has(key))return true;onceKeys.set(key,Date.now());return false}
 function duckFor(level,sec){const k='j'+Math.random();ducks.set(k,level);duckApply();setTimeout(()=>{ducks.delete(k);duckApply()},sec*1000)}
 function duck(key,level){if(level===false||level==null){ducks.delete(key)}else ducks.set(key,level);duckApply()}
 /* ---------- boucles (musique, ambiance, battements…) ---------- */
 function startLoop(name,b,o){
  const s=ctx.createBufferSource();s.buffer=b;s.loop=true;const L=MAN[name].l;
  if(L){s.loopStart=L[0];s.loopEnd=Math.min(L[1],b.duration)}
  const gn=g(0);s.connect(gn);gn.connect(bus[o.bus]||bus.music);
  if(o.rate)s.playbackRate.value=o.rate;
  s.start(ctx.currentTime+(o.delay||0),o.offset||0);ramp(gn.gain,o.vol??1,o.fade??1.2);
  return {name,src:s,gain:gn,vol:o.vol??1};
 }
 function music(name,o={}){
  if(!name)return stopMusic(o.fade);
  musWant=name;
  if(mus&&mus.name===name){if(o.vol!=null&&o.vol!==mus.vol){mus.vol=o.vol;ramp(mus.gain.gain,o.vol,o.fade??.8)}return}
  if(!ctx||!unlocked||!ST.amb){return}
  load(name).then(b=>{
   if(musWant!==name||!ST.amb)return;
   if(mus&&mus.name===name)return;
   const old=mus;mus=startLoop(name,b,{...o,bus:'music',fade:o.fade??1.6});log('music',name);
   if(old){ramp(old.gain.gain,0,o.fade??1.2);try{old.src.stop(ctx.currentTime+(o.fade??1.2)+.1)}catch(e){}}
  },()=>{});
 }
 function stopMusic(f=1){musWant=null;if(!mus)return;const m=mus;mus=null;ramp(m.gain.gain,0,f);try{m.src.stop(ctx.currentTime+f+.1)}catch(e){}log('music','-')}
 function loop(id,name,o={}){
  if(!ctx||!unlocked)return;const cur=loops.get(id);
  if(cur&&cur.name===name){if(o.vol!=null&&o.vol!==cur.vol){cur.vol=o.vol;if(cur.gain)ramp(cur.gain.gain,o.vol,o.fade??.6);else cur.o={...cur.o,vol:o.vol}}return}
  if(cur)unloop(id,o.fade??.6);
  if(o.bus==='amb'&&!ST.amb)return;
  const tok={name,pending:true,o};loops.set(id,tok);
  load(name).then(b=>{if(loops.get(id)!==tok)return;loops.set(id,startLoop(name,b,{bus:'sfx',...tok.o}));log('loop',name)},()=>{});
 }
 function unloop(id,f=.6){const l=loops.get(id);if(!l)return;loops.delete(id);if(l.src){ramp(l.gain.gain,0,f);try{l.src.stop(ctx.currentTime+f+.1)}catch(e){}}}
 function stopAll(f=.4){stopMusic(f);[...loops.keys()].forEach(k=>unloop(k,f));[...voices].forEach(h=>stopVoice(h,f));ducks.clear();duckApply();quiet=false;apply()}
 /* extraits à écouter (blind test, langues) : musique coupée, bruitages quasi muets */
 function media(on){if(quiet===!!on)return;quiet=!!on;duck('media',on?0:null);apply();log('media',on?1:0)}
 /* ---------- voix (synthèse vocale du navigateur) ---------- */
 function speak(text,o={}){
  if(!('speechSynthesis' in window)||ST.mute||!ST.voice)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=o.lang||'fr-FR';u.rate=o.rate||1.02;u.volume=Math.min(1,ST.master*ST.voice*1.1);
   const v=speechSynthesis.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;
   u.onstart=()=>duck('voice',.3);u.onend=u.onerror=()=>duck('voice',null);
   speechSynthesis.speak(u);setTimeout(()=>duck('voice',null),Math.min(20000,1500+text.length*90))}catch(e){}
 }
 /* ---------- déverrouillage (règles de lecture automatique) ---------- */
 function unlock(){
  if(!AC)return;
  try{if(!ctx)build();if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(!unlocked){unlocked=true;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0);
    pack('common');log('unlock',ctx.state);
    if(musWant){const w=musWant;musWant=null;music(w)}
    pend.forEach(f=>{try{f()}catch(e){}});pend=[]}}catch(e){}
 }
 let pend=[];
 const ready=f=>{if(unlocked)f();else pend.push(f)};
 ['pointerdown','keydown','touchend'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
 document.addEventListener('visibilitychange',()=>{if(!ctx||!unlocked)return;if(document.hidden)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{})});
 /* ---------- réglages ---------- */
 function set(k,v){ST[k]=v;save();apply()}
 return {
  play,once,seen,music,stopMusic,loop,unloop,stopAll,media,duck,speak,pack,load,unlock,ready,set,
  get:k=>k?ST[k]:{...ST},reset(){ST={...DEF};save();apply()},onChange:f=>listeners.push(f),
  mediaVol:()=>ST.mute?0:Math.min(1,ST.master*ST.media*1.15),
  get musicName(){return mus?mus.name:null},get musicWanted(){return musWant},get unlocked(){return unlocked},get quiet(){return quiet},
  has:n=>!!MAN[n],dur:n=>MAN[n]?MAN[n].d:0,hist,MAN,get ctx(){return ctx}
 };
})();
