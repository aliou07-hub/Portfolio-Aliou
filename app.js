(function(){
'use strict';
var D=document,R=D.documentElement,T=window.T||[];
var $=function(s,c){return (c||D).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||D).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(calm) R.classList.add('calm');
var clamp=function(v,a,b){return v<a?a:v>b?b:v};
var seg=function(v,a,b){return clamp((v-a)/(b-a),0,1)};
var ease=function(t){return 1-Math.pow(1-t,3)},soft=function(t){return t*t*(3-2*t)};

/* language */
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var ask=new URLSearchParams(location.search).get('lang');
var lang=(ask==='en'||ask==='fr')?ask:(store.get('aliou_lang')||(/^fr/i.test(navigator.language||'fr')?'fr':'en'));
if(lang!=='en') lang='fr';
var TITLE={index:['Aliou Garga, développeur web et applications','Aliou Garga, web and app developer'],career:['Parcours d\'Aliou Garga Aboubikr','Aliou Garga Aboubikr, career']};
function setLang(l,save){
  lang=l;var i=l==='en'?1:0;R.lang=l;
  $$('[data-t]').forEach(function(e){e.innerHTML=T[+e.dataset.t][i]});
  $$('[data-a]').forEach(function(e){var p=e.dataset.a.split(':');e.setAttribute(p[0],T[+p[1]][i])});
  D.title=TITLE[D.body.classList.contains('car')?'career':'index'][i];
  $$('.lang button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===l)});
  if(save) store.set('aliou_lang',l);
  splitWords();measure();
}
$$('.lang button').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.lang,true);clearErrors()})});

/* statement, word by word */
var words=[],wordsEl=$('.words');
function splitWords(){
  if(!wordsEl) return;
  var txt=wordsEl.textContent;wordsEl.textContent='';words=[];
  txt.split(" ").forEach(function(w,i){
    if(i) wordsEl.appendChild(D.createTextNode(' '));
    var s=D.createElement('span');s.className='w';s.textContent=w;wordsEl.appendChild(s);words.push(s);
  });
}

/* scenes: each one gets a smoothed progress. 0 = its top meets the top of the screen, 1 = its end leaves */
var vh=innerHeight,vw=innerWidth,scenes=[];
function scene(el,fn,mode){if(el) scenes.push({el:el,fn:fn,mode:mode,p:null})}
function measure(){
  vh=innerHeight;vw=innerWidth;
  scenes.forEach(function(s){var r=s.el.getBoundingClientRect();s.top=r.top+scrollY;s.h=r.height;s.p=null});
  ringSize();
}

/* hero: the live sites orbit around the portrait */
var hero=$('.hero'),cards=$$('#ring i'),me=$('.me'),N=cards.length,rx=300,ry=60,t0=performance.now(),heroP=0,spin=Math.PI/N-.12,last=t0,drag=0,heroOn=true;
function ringSize(){
  if(!N) return;
  var m=vw<=860&&vw/vh<=.8,cw=m?clamp(vw*.2,66,120):clamp(Math.min(vw*.088,vh*.15),72,170);
  rx=m?vw*.41:Math.min(vw*.3,vh*.62);ry=m?vh*.05:vh*.07;
  $('#ring').style.setProperty('--cw',cw+'px');
}
function drawRing(now){
  var dt=Math.min(now-last,50);last=now;
  spin+=dt*.00022+drag;drag*=.93;
  var deal=calm?1:clamp((now-t0-250)/1700,0,1),grow=1+heroP*1.5;
  for(var i=0;i<N;i++){
    var d=calm?1:ease(clamp(deal*1.9-i*.1,0,1)),a=spin+heroP*2.4+i/N*Math.PI*2*d+Math.PI/2;
    var x=Math.cos(a),z=Math.sin(a),k=(z+1)/2;
    var s=(.62+.5*k)*(.3+.7*d)*(1+heroP*.5);
    cards[i].style.transform='translate3d('+(x*rx*grow*d).toFixed(1)+'px,'+((z*ry-(1-d)*-120)*grow+heroP*vh*.05).toFixed(1)+'px,0) perspective(900px) rotateY('+(-x*34).toFixed(1)+'deg) scale('+s.toFixed(3)+')';
    cards[i].style.zIndex=z>0?20+Math.round(k*4):2+Math.round(k*4);
    cards[i].style.opacity=clamp(d*3,0,1)*clamp((1-heroP)*3,0,1);
  }
}
scene(hero,function(p){
  heroP=seg(p,.02,1);
  if(me) me.style.transform='translate(-50%,0) scale('+(1+heroP*.16).toFixed(3)+')';
  var a=$('.nm-a'),b=$('.nm-b');
  a.style.transform='translate3d('+(-heroP*22)+'vw,0,0)';b.style.transform='translate3d('+(heroP*22)+'vw,0,0)';
  var o=1-seg(heroP,.12,.5);
  [$('.pitch'),$('.acts')].forEach(function(e){e.style.opacity=o;e.style.visibility=o<.02?'hidden':'visible'});
});
if(hero&&!calm){
  var px=null;
  hero.addEventListener('pointerdown',function(e){px=e.clientX});
  addEventListener('pointermove',function(e){if(px===null)return;drag=clamp(-(e.clientX-px)*.0011,-.09,.09);px=e.clientX},{passive:true});
  addEventListener('pointerup',function(){px=null});addEventListener('pointercancel',function(){px=null});
}

scene(wordsEl,function(p){
  var n=Math.round(p*words.length);
  for(var i=0;i<words.length;i++) words[i].classList.toggle('lit',i<n);
},'read');

/* projects: a laptop opens, the real site scrolls inside, the room takes the colour of the project */
var work=$('.work'),stage=$('.stage'),projs=$$('.proj').map(function(el){return{el:el,bg:el.dataset.bg,lid:$('.lid',el),pho:$('.pho',el),dev:$('.dev',el),tx:$('.ptx',el),rolls:$$('[data-roll]',el),vis:null}});
var P=projs.length,ticks=$('#ticks'),curTick=-1;
if(ticks) projs.forEach(function(){ticks.appendChild(D.createElement('i'))});
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
var cols=projs.map(function(p){return rgb(p.bg)});
scene(work,function(p0){
  var p=p0*(P-.12),i=clamp(Math.floor(p),0,P-1),t=p-i;
  if(i<P-1){var k=soft(seg(t,.68,.96)),a=cols[i],b=cols[i+1];stage.style.backgroundColor='rgb('+a.map(function(v,j){return Math.round(v+(b[j]-v)*k)}).join(',')+')'}
  else stage.style.backgroundColor=projs[i].bg;
  projs.forEach(function(o,n){
    var u=p-n,lastOne=n===P-1,vis=u>-.42&&(u<1||lastOne);
    if(vis!==o.vis){o.vis=vis;o.el.style.visibility=vis?'visible':'hidden'}
    if(!vis) return;
    var live=u>-.12&&(u<.8||lastOne);o.el.inert=!live;
    var inn=ease(seg(u,-.38,.06)),out=lastOne?0:Math.pow(seg(u,.66,.98),2),open=soft(seg(u,-.24,.12));
    o.dev.style.transform='translate3d(0,'+((1-inn)*85-out*105).toFixed(2)+'svh,0)';
    o.lid.style.transform='rotateX('+(-88*(1-open)).toFixed(2)+'deg)';
    o.pho.style.transform='translate3d(0,'+((1-ease(seg(u,-.02,.24)))*130).toFixed(1)+'%,0) rotate('+((1-seg(u,-.02,.24))*14).toFixed(1)+'deg)';
    o.pho.style.opacity=seg(u,-.04,.06);
    var roll=soft(seg(u,.14,.72));
    o.rolls.forEach(function(im){var room=1-im.parentNode.clientHeight/(im.clientHeight||1);im.style.transform='translate3d(0,'+(-Math.max(0,room)*100*roll).toFixed(2)+'%,0)'});
    var tin=ease(seg(u,-.08,.1)),tout=lastOne?0:seg(u,.7,.84);
    o.tx.style.opacity=(tin*(1-tout)).toFixed(3);
    o.tx.style.transform='translate3d(0,'+((1-tin)*70-tout*70).toFixed(1)+'px,0)';
  });
  var tk=clamp(Math.floor(p+.2),0,P-1);
  if(tk!==curTick){curTick=tk;$$('i',ticks).forEach(function(e,j){e.classList.toggle('on',j===tk)})}
},'work');

/* process: the app builds itself */
var demo=$('#demo'),steps=$$('.steps li'),bubbles=$$('.d-chat p');
scene($('.make'),function(p){
  var q=p*4,s=clamp(Math.floor(q),0,3);
  steps.forEach(function(e,i){e.classList.toggle('on',i===s);e.style.setProperty('--s',clamp(q-i,0,1).toFixed(3))});
  bubbles.forEach(function(b,i){b.classList.toggle('show',q>.06+i*.19-.12)});
  var st=demo.style;
  st.setProperty('--chat',(1-soft(seg(q,.92,1.15))).toFixed(3));
  st.setProperty('--wire',ease(seg(q,1,1.6)).toFixed(3));
  st.setProperty('--fill',soft(seg(q,2,2.8)).toFixed(3));
  st.setProperty('--live',ease(seg(q,3.05,3.4)).toFixed(3));
  st.transform='rotateY('+(-16+seg(q,0,3)*28-seg(q,3,3.5)*12).toFixed(2)+'deg) rotateX('+(5-seg(q,0,3.4)*5).toFixed(2)+'deg)';
});

/* about photo opens up */
scene($('.ab-ph'),function(p){$('.ab-ph').style.setProperty('--r',(1-ease(p)).toFixed(3))},'enter');

/* one loop for everything */
var dock=$('#dock'),dockLinks=dock?$$('a',dock):[],quote=$('#devis'),foot=$('.foot'),secs=['projets','methode','services','devis'].map(function(i){return D.getElementById(i)});
var lastY=-1,fLast=0;
function target(s,y){
  if(s.mode==='enter') return clamp((y+vh-s.top)/(vh*.85),0,1);
  if(s.mode==='read') return clamp((y+vh*.82-s.top)/(s.h+vh*.38),0,1);
  var d=(y-s.top)/Math.max(1,s.h-vh);
  return clamp(d,s.mode==='work'?-.12:0,1);
}
function chrome(y){
  if(!dock) return;
  var q=quote.getBoundingClientRect(),show=y>vh*.75&&q.top>vh*.55;
  dock.classList.toggle('on',show);dock.inert=!show;
  var cur=null;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<vh*.5) cur=i});
  dockLinks.forEach(function(a,i){a.classList.toggle('cur',i===cur&&i<3)});
}
function frame(now){
  var y=scrollY,k=1-Math.exp(-Math.min(now-fLast,100)/(vw<=860?55:115));fLast=now;
  if(y!==lastY){chrome(y);lastY=y}
  scenes.forEach(function(s){
    if(y+vh*1.6<s.top||y>s.top+s.h+vh*.6){ if(s.p!==null&&s.near===false) return; s.near=false } else s.near=true;
    var t=target(s,y),n=s.p===null?t:s.p+(t-s.p)*k;
    if(Math.abs(t-n)<.0004) n=t;
    if(n!==s.p){s.p=n;s.fn(n)}
  });
  if(N&&y<hero.offsetHeight) drawRing(now);
  requestAnimationFrame(frame);
}

/* services */
$$('.ac').forEach(function(ac,i){
  var b=$('button',ac);if(i===0) ac.classList.add('open');
  b.addEventListener('click',function(){
    var on=!ac.classList.contains('open');
    $$('.ac').forEach(function(o){o.classList.remove('open');$('button',o).setAttribute('aria-expanded','false')});
    if(on){ac.classList.add('open');b.setAttribute('aria-expanded','true')}
    setTimeout(measure,560);
  });
});
$$('[data-pick]').forEach(function(a){a.addEventListener('click',function(){var r=$('input[name=type][value="'+a.dataset.pick+'"]');if(r) r.checked=true})});

/* local time in Douala */
var clock=$('#clock');
function tick(){try{clock.textContent=new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Douala'}).format(new Date())+' (GMT+1)'}catch(e){}}
if(clock){tick();setInterval(tick,20000)}

/* quote form */
var f=$('#qform'),L={
 name:['Indiquez votre nom.','Enter your name.'],phone:['Indiquez un numéro d\'au moins 8 chiffres.','Enter a number with at least 8 digits.'],email:['Cet e-mail semble incomplet. Vérifiez-le ou laissez vide.','This email looks incomplete. Check it or leave it empty.'],type:['Choisissez ce que vous voulez créer.','Choose what you want to create.'],act:['Dites-moi ce que vous faites.','Tell me what you do.'],msg:['Décrivez votre besoin en quelques mots.','Describe your need in a few words.'],
 head:['Nouvelle demande de devis','New quote request'],subj:['Demande de devis de ','Quote request from '],
 okwa:['Votre demande est prête dans WhatsApp. Appuyez sur envoyer là-bas.','Your request is ready in WhatsApp. Press send there.'],okmail:['Votre demande est prête dans votre messagerie. Appuyez sur envoyer là-bas.','Your request is ready in your email app. Press send there.']};
var l=function(k){return L[k][lang==='en'?1:0]};
var val=function(k){return $('#f-'+k).value.trim()};
var RULE={type:function(){return !!$('input[name=type]:checked',f)},name:function(){return val('name').length>1},phone:function(){return val('phone').replace(/\D/g,'').length>7},act:function(){return val('act').length>2},msg:function(){return val('msg').length>9},email:function(){var v=val('email');return !v||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)}};
function check(k){var ok=RULE[k](),e=$('#f-'+k),m=$('#f-'+k+'-e');m.textContent=ok?'':l(k);if(k!=='type')e.setAttribute('aria-invalid',!ok);return ok}
function clearErrors(){if(!f)return;Object.keys(RULE).forEach(function(k){if($('#f-'+k+'-e').textContent) check(k)})}
if(f){
  Object.keys(RULE).forEach(function(k){
    if(k==='type'){$$('input[name=type]',f).forEach(function(r){r.addEventListener('change',function(){check('type')})});return}
    var e=$('#f-'+k);
    e.addEventListener('blur',function(){if(e.value.trim())check(k)});
    e.addEventListener('input',function(){if(e.getAttribute('aria-invalid')==='true')check(k)});
  });
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var via=(ev.submitter&&ev.submitter.dataset.send)||'wa',bad=Object.keys(RULE).filter(function(k){return !check(k)});
    if(bad.length){
      if(bad.indexOf('email')>-1) $('.more').open=true;
      var el=bad[0]==='type'?$('input[name=type]',f):$('#f-'+bad[0]);
      el.focus({preventScroll:true});(el.closest('.f,fieldset')).scrollIntoView({behavior:calm?'auto':'smooth',block:'center'});return;
    }
    var lab=function(id){return $('label[for="f-'+id+'"]').textContent.replace(/\s*\*$/,'').replace(/\s*\?$/,'')};
    var sel=function(id){return $('#f-'+id).selectedOptions[0].textContent};
    var have=$$('input[name=have]:checked',f).map(function(c){return c.nextElementSibling.textContent});
    var out=[l('head'),'',$('input[name=type]:checked',f).nextElementSibling.textContent,'',lab('name')+' : '+val('name'),lab('phone')+' : '+val('phone')];
    if(val('email')) out.push('E-mail : '+val('email'));
    if(val('city')) out.push(lab('city')+' : '+val('city'));
    out.push('',lab('act')+' : '+val('act'),'',lab('msg')+' :',val('msg'),'',lab('budget')+' : '+sel('budget'),lab('when')+' : '+sel('when'));
    if(have.length) out.push(have.join(', '));
    var text=encodeURIComponent(out.join('\n'));
    if(via==='mail') location.href='mailto:aliougargaaboubikr@gmail.com?subject='+encodeURIComponent(l('subj')+val('name'))+'&body='+text;
    else window.open('https://wa.me/237698828298?text='+text,'_blank','noopener');
    $('#f-ok').textContent=l(via==='mail'?'okmail':'okwa');
  });
}

/* certificates */
var dlg=$('dialog');
if(dlg){
  $$('.crt-g button').forEach(function(b){b.addEventListener('click',function(){var i=$('img',dlg);i.src=$('img',b).src;i.alt=$('b',b).textContent;dlg.showModal()})});
  dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('button'))dlg.close()});
}

setLang(lang,false);
if(calm){
  if(demo){['--wire','--fill','--live'].forEach(function(k){demo.style.setProperty(k,1)});demo.style.setProperty('--chat',0)}
  if(N) drawRing(performance.now());
  addEventListener('scroll',function(){chrome(scrollY)},{passive:true});
  addEventListener('resize',function(){measure();if(N) drawRing(performance.now())});
}else{
  var w0=vw;
  addEventListener('resize',function(){if(innerWidth===w0&&Math.abs(innerHeight-vh)<140) return;w0=innerWidth;measure()});
  var bh=0;
  if(window.ResizeObserver) new ResizeObserver(function(){var h=D.body.offsetHeight;if(Math.abs(h-bh)>1){bh=h;measure()}}).observe(D.body);
  /* prepare the project pictures before they are needed, one by one */
  addEventListener('load',function(){
    var q=$$('[data-roll]');
    (function next(){var i=q.shift();if(!i) return;i.loading='eager';(i.decode?i.decode().catch(function(){}):Promise.resolve()).then(function(){setTimeout(next,60)})})();
  });
  requestAnimationFrame(frame);
}
})();
