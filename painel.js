(function(){
var CFG=window.PANELADA_CFG||{},$=function(s){return document.querySelector(s)};
var tok=sessionStorage.getItem('pn_tok'),vistos=null,tmr=null;
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function brl(n){return 'R$ '+Number(n).toFixed(2).replace('.',',')}
function api(p,o){o=o||{};o.headers=Object.assign({apikey:CFG.anon,Authorization:'Bearer '+(tok||CFG.anon),'Content-Type':'application/json'},o.headers||{});
 return fetch(CFG.url+p,o).then(function(r){if(r.status===401){sair();throw new Error('401')}if(!r.ok)throw new Error(r.status);return r.status===204?null:r.json()})}
function hojeBR(){return new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'})}
function entrar(e){e.preventDefault();$('#erro').textContent='';
 fetch(CFG.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:CFG.anon,'Content-Type':'application/json'},body:JSON.stringify({email:$('#em').value,password:$('#pw').value})})
 .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){tok=j.access_token;sessionStorage.setItem('pn_tok',tok);iniciar()})
 .catch(function(){$('#erro').textContent='E-mail ou senha incorretos.'})}
function sair(){tok=null;sessionStorage.removeItem('pn_tok');clearInterval(tmr);$('#app').hidden=true;$('#login').hidden=false;$('#sair').hidden=true}
function bip(){try{var c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.15;o.start();o.stop(c.currentTime+.35)}catch(e){}}
var COLS=[['novo','Novos'],['preparando','Preparando'],['pronto','Prontos'],['entregue','Entregues']],PROX={novo:'preparando',preparando:'pronto',pronto:'entregue'},TXT={novo:'Começar a preparar',preparando:'Pronto',pronto:'Entregue'};
function pedidos(){return api('/rest/v1/pedidos?dia=eq.'+hojeBR()+'&select=*&order=numero.asc').then(function(rows){
 var novos=rows.filter(function(r){return r.status==='novo'}).map(function(r){return r.id});
 if(vistos&&novos.some(function(i){return vistos.indexOf(i)<0}))bip();vistos=novos;
 document.title=(novos.length?'('+novos.length+') ':'')+'Painel de pedidos · Panelada';
 var ativos=rows.filter(function(r){return r.status!=='cancelado'}),tot=ativos.reduce(function(a,r){return a+Number(r.total)},0);
 $('#res').innerHTML='<div><b>'+ativos.length+'</b>pedidos hoje</div><div><b>'+brl(tot)+'</b>vendido hoje</div><div><b>'+(ativos.length?brl(tot/ativos.length):'R$ 0,00')+'</b>ticket médio</div>';
 var h='';COLS.forEach(function(c){var l=rows.filter(function(r){return r.status===c[0]});
  h+='<div class="cl"><h2>'+c[1]+'<span class="n">'+l.length+'</span></h2>';
  l.forEach(function(r){var hr=new Date(r.criado_em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
   h+='<article class="pd '+r.status+'"><h3>Nº '+r.numero+' <small>'+hr+'</small></h3><p><strong>'+esc(r.nome||'Sem nome')+'</strong> · '+esc(r.entrega)+(r.endereco?'<br>'+esc(r.endereco):'')+'</p><ul>'+r.itens.map(function(i){return '<li>'+i.qtd+'x '+esc(i.nome)+' ('+esc(i.variante)+')</li>'}).join('')+'</ul>'+(r.obs?'<p class="ob">Obs.: '+esc(r.obs)+'</p>':'')+'<p><strong>'+brl(r.total)+'</strong></p><div class="ac">'+(PROX[r.status]?'<button class="go" type="button" data-id="'+r.id+'" data-s="'+PROX[r.status]+'">'+TXT[r.status]+'</button>':'')+(r.status!=='entregue'?'<button type="button" data-id="'+r.id+'" data-s="cancelado">Cancelar</button>':'')+'</div></article>'});
  h+='</div>'});$('#cols').innerHTML=h})}
function cardapio(){return api('/rest/v1/produtos?select=nome,hoje,dia&dia=eq.true&order=nome').then(function(rows){var m={};rows.forEach(function(r){m[r.nome]=r.hoje});
 $('#hojel').innerHTML=Object.keys(m).map(function(n){return '<li><span>'+esc(n)+'</span><button class="sw" type="button" data-n="'+esc(n)+'" aria-pressed="'+m[n]+'">'+(m[n]?'Tem hoje':'Não tem')+'</button></li>'}).join('')})}
document.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.dataset.v){document.querySelectorAll('.ab button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('#v-pedidos').hidden=b.dataset.v!=='pedidos';$('#v-cardapio').hidden=b.dataset.v!=='cardapio';if(b.dataset.v==='cardapio')cardapio()}
 if(b.dataset.s)api('/rest/v1/pedidos?id=eq.'+b.dataset.id,{method:'PATCH',body:JSON.stringify({status:b.dataset.s})}).then(pedidos)
 if(b.dataset.n)api('/rest/v1/produtos?nome=eq.'+encodeURIComponent(b.dataset.n),{method:'PATCH',body:JSON.stringify({hoje:b.getAttribute('aria-pressed')!=='true'})}).then(cardapio)});
function iniciar(){$('#login').hidden=true;$('#app').hidden=false;$('#sair').hidden=false;pedidos().catch(function(){});clearInterval(tmr);tmr=setInterval(function(){if(!$('#v-pedidos').hidden)pedidos().catch(function(){})},10000)}
$('#login').addEventListener('submit',entrar);$('#sair').onclick=sair;
if(!CFG.url){$('#erro').textContent='Painel ainda não ligado ao banco (config.js).'}else if(tok)iniciar();
})();
