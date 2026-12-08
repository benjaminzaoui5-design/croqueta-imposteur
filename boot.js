/* La Croqueta — démarrage */
$('chico').outerHTML=ic('chat');
$('cfb').innerHTML=ic('send','sm');
$('fabp').innerHTML=ic('users');
$('fabc').insertAdjacentHTML('afterbegin',ic('chat'));
applyVol();
(()=>{
 const r=routeFromHash();
 VIEW={name:r.name,id:r.id||null,code:r.code||null};
 if(r.name==='tv'&&socket.connected)socket.emit('screen',r.code);
 render();
 // lien d'invitation : on rejoint directement (après le choix du pseudo si besoin)
 if(r.name==='hub'&&r.code&&!store.get('croq-room'))withName(n=>join({ev:'join',code:r.code,name:n}));
 loadLive();setInterval(()=>{if(!document.hidden)loadLive()},30000);
})();
