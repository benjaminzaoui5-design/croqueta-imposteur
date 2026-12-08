/* La Croqueta — démarrage */
$('chico').outerHTML=ic('chat');
$('cfb').innerHTML=ic('send','sm');
$('fabp').innerHTML=ic('users');
$('fabc').insertAdjacentHTML('afterbegin',ic('chat'));
applyVol();
(()=>{
 const r=routeFromHash();
 VIEW={name:r.name,id:r.id||null};
 render();
 // lien d'invitation : on rejoint directement (après le choix du pseudo si besoin)
 if(r.code&&!store.get('croq-room'))withName(n=>join({ev:'join',code:r.code,name:n}));
 loadLive();setInterval(()=>{if(!document.hidden)loadLive()},30000);
})();
