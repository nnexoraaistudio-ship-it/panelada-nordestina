(function(){
var WA="5599988527820";
/* DISPONÍVEL HOJE: marque aqui os pratos que não saem todo dia e que têm hoje (nomes iguais ao cardápio). Pratos sem aviso de dia sempre aparecem como disponíveis. No painel (etapa 2) isso vira um botão. */
var HOJE=["Assado de panela","Frango ao molho"];
var M={"Marmitas": [{"n": "Panelada", "d": "Acompanha arroz, farinha, limão e pimenta.", "v": [["M", 18], ["G", 23]], "p": 1}, {"n": "Assado de panela", "d": "Acompanha arroz, salada, feijão e macarrão.", "v": [["M", 22], ["G", 27]], "dia": 1}, {"n": "Frango ao molho", "d": "Acompanha arroz, salada, feijão e macarrão.", "v": [["M", 20], ["G", 25]], "dia": 1}], "Porções": [{"n": "Panelada (porção)", "d": "Nossa panelada, para levar ou dividir.", "v": [["350 ml", 18], ["500 ml", 23], ["750 ml", 35]], "p": 1}, {"n": "Porção de arroz", "d": "", "v": [["Porção", 8]]}], "Outros pratos": [{"n": "Frango frito", "d": "Não é todo dia. Acompanha arroz, salada, feijão e macarrão.", "v": [["M", 20], ["G", 25]], "dia": 1}, {"n": "Bife de frango", "d": "Não é todo dia. Acompanha arroz, salada, feijão e macarrão.", "v": [["M", 20], ["G", 25]], "dia": 1}]};
var IMG={"Panelada":"img/marmita-panelada.jpg","Panelada (porção)":"img/marmita-panelada.jpg","Assado de panela":"img/marmita-assado-de-panela.jpg","Frango ao molho":"img/marmita-frango-ao-molho.jpg","Frango frito":"img/marmita-frango-frito.jpg","Bife de frango":"img/marmita-bife-de-frango.jpg"};
var $=function(s){return document.querySelector(s)};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function brl(n){return 'R$ '+n.toFixed(2).replace('.',',')}
function wa(t){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(t)}
document.querySelectorAll('[data-wa]').forEach(function(a){var t=a.getAttribute('data-wa');if(t)a.href=wa(t)});
var mb=$('#mb'),nv=$('#nv');mb.addEventListener('click',function(){var o=nv.classList.toggle('on');mb.setAttribute('aria-expanded',o)});
function tem(x){return !x.dia||HOJE.indexOf(x.n)>-1}
var CFG=window.PANELADA_CFG||{},DB=!!(CFG.url&&CFG.anon);
function minV(x){return x.v.reduce(function(a,b){return a[1]<=b[1]?a:b})}
function homeHoje(){var hj=$('#hoje');if(!hj)return;var o='';
M['Marmitas'].forEach(function(x){if(!x.v||!tem(x))return;
o+='<article class="hc rv on"><div class="im">'+(IMG[x.n]?'<img src="'+IMG[x.n]+'" width="600" height="450" loading="lazy" alt="'+esc(x.n)+' (foto ilustrativa)">':'')+(x.dia?'<span class="pl">Tem hoje</span>':'')+'</div><div class="tx"><h3>'+esc(x.n)+'</h3><p>'+x.v.map(function(v){return v[0]+' <b>'+brl(v[1])+'</b>'}).join(' · ')+'</p></div></article>'});hj.innerHTML=o}
homeHoje();
/* animações de entrada e cabeçalho */
(function(){var t=$('.topo');if(t)addEventListener('scroll',function(){t.classList.toggle('s',scrollY>20)},{passive:true});
var els=document.querySelectorAll('.rv:not(.on)');if(!('IntersectionObserver' in window)){els.forEach(function(n){n.classList.add('on')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.15});els.forEach(function(n){io.observe(n)})})();
function api(path,opt){opt=opt||{};opt.headers=Object.assign({apikey:CFG.anon,Authorization:'Bearer '+CFG.anon,'Content-Type':'application/json'},opt.headers||{});return fetch(CFG.url+path,opt).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function carregarBanco(){if(!DB)return Promise.resolve();return api('/rest/v1/produtos?select=nome,variante,preco,dia,hoje,ativo').then(function(rows){
var pr={},dias={};rows.forEach(function(r){if(!r.ativo)return;pr[r.nome+'|'+r.variante]=Number(r.preco);if(r.dia)dias[r.nome]=(dias[r.nome]||r.hoje)})
HOJE=Object.keys(dias).filter(function(n){return dias[n]});
Object.keys(M).forEach(function(k){M[k].forEach(function(x){if(x.v)x.v.forEach(function(v){var p=pr[x.n+'|'+v[0]];if(p!=null)v[1]=p})})});
rebuildP();homeHoje();if(window.__lista)window.__lista()}).catch(function(){})}
function rebuildP(){P={};Object.keys(M).forEach(function(k){M[k].forEach(function(x){(x.v||[]).forEach(function(v){P[key(x.n,v[0])]=v[1]})})})}
var P={};function key(n,v){return v?n+' ('+v+')':n}rebuildP();
carregarBanco();
if(!$('#abas'))return;
var cart={};
function abas(){var h='';Object.keys(M).forEach(function(k,i){h+='<a href="#c'+i+'">'+esc(k)+'</a>'});$('#abas').innerHTML=h}
function lista(){var h='';Object.keys(M).forEach(function(k,i){h+='<section class="cat" id="c'+i+'"><h2>'+esc(k)+'</h2>';M[k].forEach(function(x){var ok=tem(x),tag=x.dia?'<span class="tag '+(ok?'sim':'nao')+'">'+(ok?'Tem hoje':'Hoje não tem')+'</span>':'';
h+='<div class="pr'+(ok?'':' off')+'">'+(IMG[x.n]?'<img src="'+IMG[x.n]+'" width="110" height="110" loading="lazy" alt="'+esc(x.n)+' (foto ilustrativa)">':'')+'<div class="it"><h3>'+esc(x.n)+' '+tag+'</h3>'+(x.d?'<p>'+esc(x.d)+'</p>':'')+'<div class="vs">';
(x.v||[]).forEach(function(v){var kk=key(x.n,v[0]),q=cart[kk]||0;
h+='<div class="vr"><span>'+esc(v[0])+' <strong>'+brl(v[1])+'</strong></span>'+(ok?'<div class="qt">'+(q?'<button type="button" data-m="'+esc(kk)+'" aria-label="Diminuir">−</button><span>'+q+'</span>':'')+'<button type="button" class="mais" data-p="'+esc(kk)+'" aria-label="Adicionar '+esc(kk)+'">'+(q?'+':'Adicionar')+'</button></div>':'')+'</div>'});
h+='</div></div></div>'});h+='</section>'});
$('#lista').innerHTML=h}
function soma(){var n=0,t=0;for(var k in cart){n+=cart[k];t+=cart[k]*P[k]}return[n,t]}
function barra(){var s=soma();$('#sq').textContent=s[0]+(s[0]===1?' item':' itens')+' · '+brl(s[1]);$('#sacola').hidden=!s[0];if(!s[0])$('#gaveta').hidden=true}
function resumo(){var h='',s=soma();for(var k in cart)h+='<li><span>'+cart[k]+'x '+esc(k)+'</span><span>'+brl(cart[k]*P[k])+'</span></li>';$('#pl').innerHTML=h;$('#tt').textContent=brl(s[1]);msg()}
function msg(){var t='Olá! Gostaria de fazer um pedido:\n',s=soma(),e=document.querySelector('input[name=ent]:checked').value;
for(var k in cart)t+='• '+cart[k]+'x '+k+'\n';t+='\nTotal: '+brl(s[1])+'\n'+e;
if(e==='Entrega'&&$('#end').value)t+=': '+$('#end').value;if($('#nome').value)t+='\nNome: '+$('#nome').value;if($('#obs').value)t+='\nObs.: '+$('#obs').value;$('#env').href=wa(t)}
document.addEventListener('click',function(e){var t=e.target.closest('[data-t]'),m=e.target.closest('[data-m]'),p=e.target.closest('[data-p]');

if(p){cart[p.dataset.p]=(cart[p.dataset.p]||0)+1;lista();barra();if(!$('#gaveta').hidden)resumo()}
if(m){var k=m.dataset.m;cart[k]--;if(cart[k]<=0)delete cart[k];lista();barra();if(!$('#gaveta').hidden)resumo()}});
$('#abrir').onclick=function(){resumo();$('#gaveta').hidden=false};
$('#fechar').onclick=function(){$('#gaveta').hidden=true};
document.querySelectorAll('#gaveta input').forEach(function(i){i.addEventListener('input',function(){$('#endl').hidden=document.querySelector('input[name=ent]:checked').value!=='Entrega';msg()})});
$('#env').addEventListener('click',function(e){
var s=soma();if(!s[0]){e.preventDefault();return}
if(!DB)return; /* sem banco: segue o link do WhatsApp normalmente */
e.preventDefault();var btn=this,orig=btn.textContent;btn.textContent='Enviando...';
var itens=[];for(var k in cart){var m=k.match(/^(.*) \((.*)\)$/);itens.push({nome:m[1],variante:m[2],qtd:cart[k]})}
var ent=document.querySelector('input[name=ent]:checked').value;
api('/rest/v1/rpc/criar_pedido',{method:'POST',body:JSON.stringify({p_nome:$('#nome').value||null,p_entrega:ent,p_endereco:ent==='Entrega'?($('#end').value||null):null,p_obs:$('#obs').value||null,p_itens:itens})})
.then(function(r){var n=r[0]?r[0].numero:r.numero;var t=decodeURIComponent((btn.href.split('text=')[1]||''));
location.href=wa('Pedido nº '+n+'\n'+t);cart={};})
.catch(function(){btn.textContent=orig;location.href=btn.href})});
window.__lista=function(){lista();barra();if(!$('#gaveta').hidden)resumo()};
abas();lista();
})();
