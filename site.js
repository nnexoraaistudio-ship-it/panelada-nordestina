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
var dest=$('#dest');
if(dest){var h='',f=[['Panelada','img/marmita-panelada.jpg','Marmita M R$ 18 · G R$ 23'],['Assado de panela','img/marmita-frango-ao-molho.jpg','Marmita M R$ 22 · G R$ 27'],['Frango ao molho','img/marmita-frango-ao-molho.jpg','Marmita M R$ 20 · G R$ 25']];
f.forEach(function(x){h+='<article class="card"><img src="'+x[1]+'" width="900" height="600" loading="lazy" alt="'+esc(x[0])+' (foto ilustrativa)"><h3>'+esc(x[0])+'</h3><p>'+esc(x[2])+'</p></article>'});dest.innerHTML=h}
var hj=$('#hoje');
if(hj){var o='';[['Panelada','Marmita M R$ 18 · G R$ 23'],['Assado de panela','Marmita M R$ 22 · G R$ 27'],['Frango ao molho','Marmita M R$ 20 · G R$ 25'],['Frango frito','Marmita M R$ 20 · G R$ 25'],['Bife de frango','Marmita M R$ 20 · G R$ 25']].forEach(function(x){var it=null;for(var k in M)M[k].forEach(function(y){if(y.n===x[0])it=y});if(it&&!tem(it))return;o+='<article>'+(IMG[x[0]]?'<img src="'+IMG[x[0]]+'" width="92" height="92" alt="'+esc(x[0])+' (foto ilustrativa)">':'')+'<div><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p></div></article>'});hj.innerHTML=o}
if(!$('#abas'))return;
var cart={},tab=Object.keys(M)[0],P={};
function key(n,v){return v?n+' ('+v+')':n}
Object.keys(M).forEach(function(k){M[k].forEach(function(x){(x.v||[]).forEach(function(v){P[key(x.n,v[0])]=v[1]})})});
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
abas();lista();
})();
