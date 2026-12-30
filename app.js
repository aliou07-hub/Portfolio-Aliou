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
  $$('.lang').forEach(function(e){e.classList.toggle('en',i===1)});
  if(save) store.set('aliou_lang',l);
  splitWords();splitHeads();if(f) live2();dockCur=-2;measure();if(dock) chrome(scrollY);
}
$$('.lang button').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.lang,true);clearErrors()})});

/* statement: typed letter by letter, once it is on screen */
var wordsEl=$('.words'),ty={n:0,txt:'',on:false,timer:0};
function splitWords(){
  if(!wordsEl) return;
  clearTimeout(ty.timer);
  var ended=ty.txt&&ty.n>=ty.txt.length;
  ty.txt=wordsEl.textContent;ty.n=calm||ended?ty.txt.length:0;
  wordsEl.innerHTML='<span class="done"></span><span class="rest"></span>';
  ty.a=wordsEl.firstChild;ty.b=wordsEl.lastChild;paint();if(ty.on) type();
}
function paint(){ty.a.textContent=ty.txt.slice(0,ty.n);ty.b.textContent=ty.txt.slice(ty.n)}
function type(){
  var now=performance.now(),ch='';
  if(!ty.due||now-ty.due>1500) ty.due=now;
  while(ty.n<ty.txt.length&&ty.due<=now){ /* keeps its rhythm even when the phone is busy */
    ch=ty.txt[ty.n++];
    ty.due+=/[.:]/.test(ch)?360:ch===','?160:ch===' '?46:16+Math.random()*36;
  }
  paint();
  var end=ty.n>=ty.txt.length;wordsEl.classList.toggle('idle',end);
  if(!end) ty.timer=setTimeout(type,Math.max(8,ty.due-now));
}
/* moving type: words, or words cut into letters */
var FX=[['.also h2,.about h2,.certs h2','fx-write',0],['.make h2,.serv h2','fx-rise',1],['.quote h2,.car-h h1','fx-soft',0],['.cs>h2,.wks h2','fx-write',0],['.proj h3,.foot .big','fx-post',1]];
function splitHeads(){
  if(calm) return;
  FX.forEach(function(x){$$(x[0]).forEach(function(h){
    var t=h.textContent,n=0;
    if(h.tagName!=='P') h.setAttribute('aria-label',t);
    h.textContent='';h.classList.add(x[1]);
    t.split(' ').forEach(function(w,i){
      if(i) h.appendChild(D.createTextNode(' '));
      var s=D.createElement('span');s.className='hw';s.setAttribute('aria-hidden','true');
      (x[2]?w.split(''):[w]).forEach(function(c){var e=D.createElement('i');e.style.setProperty('--i',n++);e.textContent=c;s.appendChild(e)});
      h.appendChild(s);
    });
    if(!h.dataset.seen){h.dataset.seen=1;if(h.closest('.proj')) return;if(io) io.observe(h);else h.classList.add('in')}
  })});
}
/* small things that wake up when they come on screen: lines draw, facts and fields settle one after the other */
function wake(sel,cls){$$(sel).forEach(function(e,i){e.classList.add(cls);e.style.setProperty('--n',i%6);io.observe(e)})}
var rest=0,io=!calm&&window.IntersectionObserver?new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting) return;io.unobserve(e.target);
  if(e.target===wordsEl){ty.on=true;setTimeout(type,350)} else e.target.classList.add('in');
})},{threshold:.3,rootMargin:'0px 0px -8% 0px'}):null;
if(io){addEventListener('scroll',function(){clearTimeout(rest);rest=setTimeout(function(){ /* a very fast scroll can jump over some blocks */
  $$('.up:not(.in),.ln:not(.in)').forEach(function(e){if(e.getBoundingClientRect().top<innerHeight*.9){e.classList.add('in');io.unobserve(e)}})},160)},{passive:true});wake('.ac,.job','ln');wake('.about dl div,.budget,.skl-g>div,.crt-g>*,.quote .direct a,#qform>*:not(.send):not(.msg)','up')}
if(wordsEl){if(io) io.observe(wordsEl);else ty.on=true}

/* scenes: each one gets a smoothed progress. 0 = its top meets the top of the screen, 1 = its end leaves */
var vh=innerHeight,vw=innerWidth,scenes=[];
function scene(el,fn,mode){if(el) scenes.push({el:el,fn:fn,mode:mode,p:null})}
function measure(){
  vh=innerHeight;vw=innerWidth;
  scenes.forEach(function(s){var r=s.el.getBoundingClientRect();s.top=r.top+scrollY;s.h=r.height;s.p=null});
  if(projs) projs.forEach(function(o){o.room=null});
  if(secs) secTop=secs.concat(quote).map(function(s){return s?s.getBoundingClientRect().top+scrollY:1e9});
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
    var c=cards[i],zi=(z>0?20:2)+Math.round(k*4),op=+(clamp(d*3,0,1)*clamp((1-heroP)*3,0,1)).toFixed(2);
    if(zi!==c.zi) c.style.zIndex=c.zi=zi;
    if(op!==c.op) c.style.opacity=c.op=op;
  }
}
/* the portrait first, then the nine sites one after the other */
if(N){var fill=function(){
  if(fill.done) return;fill.done=1;
  var left=N,go=function(){if(!--left) t0=performance.now()};t0=1e12;
  cards.forEach(function(c){var i=$('img',c);i.onload=i.onerror=go;i.src=i.dataset.src});
  setTimeout(function(){if(t0===1e12) t0=performance.now()},6000);
};if(me.complete) fill();else{me.addEventListener('load',fill);me.addEventListener('error',fill);setTimeout(fill,5000)}}
scene(hero,function(p){
  heroP=seg(p,.02,1);
  if(me) me.style.transform='translate(-50%,0) scale('+(1+heroP*.16).toFixed(3)+')';
  var a=$('.nm-a');
  a.parentNode.style.setProperty('--hp',(heroP*1.9).toFixed(3));
  var o=1-seg(heroP,.12,.5);
  [$('.pitch'),$('.acts')].forEach(function(e){e.style.opacity=o;e.style.visibility=o<.02?'hidden':'visible'});
});
if(hero&&!calm){
  var px=null;
  hero.addEventListener('pointerdown',function(e){px=e.clientX});
  addEventListener('pointermove',function(e){if(px===null)return;drag=clamp(-(e.clientX-px)*.0011,-.09,.09);px=e.clientX},{passive:true});
  addEventListener('pointerup',function(){px=null});addEventListener('pointercancel',function(){px=null});
}

/* the three extra sites tip up as they come in */
$$('.also-g a').forEach(function(a,i){scene(a,function(p){var k=1-ease(seg(p,.05+i*.07,.8+i*.07));a.style.transform=k?'perspective(1100px) translateY('+(k*90).toFixed(1)+'px) rotateX('+(k*-26).toFixed(1)+'deg)':'none'},'enter')});

/* projects: a laptop opens, the real site scrolls inside, the room takes the colour of the project */
var work=$('.work'),stage=$('.stage'),projs=$$('.proj').map(function(el){return{el:el,bg:el.dataset.bg,lid:$('.lid',el),pho:$('.pho',el),dev:$('.dev',el),tx:$('.ptx',el),h:calm?null:$('h3',el),rolls:$$('[data-roll]',el),shots:+el.dataset.shots||0,vis:null}});
function bring(i){if(i.dataset.src){i.src=vw<=600?i.dataset.src.replace('.webp','p.webp'):i.dataset.src;delete i.dataset.src}}
if(calm) $$('[data-roll]').forEach(function(i){i.loading='lazy';bring(i)});
var P=projs.length,ticks=$('#ticks'),curTick=-1;
if(ticks) projs.forEach(function(){ticks.appendChild(D.createElement('i'))});
/* how far each picture can slide, in % of its height: read once, not at every frame */
function room(o,im,j){if(!o.room) o.room=[];if(o.room[j]===undefined){var b=im.parentNode;o.room[j]=Math.max(0,1-b.clientHeight/(b.clientWidth*im.getAttribute('height')/im.getAttribute('width')||1))*100}return o.room[j]}
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
var cols=projs.map(function(p){return rgb(p.bg)});
/* screens stacked in one picture: the first and last changes slide, the dress changes on the spot */
function shot(n,r){var x=Math.min(r*n,n-.001),k=Math.floor(x),slide=k===0||k===n-2;return (k+(slide&&k<n-1?soft(seg(x-k,.55,1)):0))/n*100}
var LONG=.7;
scene(work,function(p0){
  var p=p0*(P-.12+LONG);p=p<1+LONG?p/(1+LONG):p-LONG; /* the first project stays longer on screen */
  var i=clamp(Math.floor(p),0,P-1),t=p-i;
  if(i<P-1){var k=soft(seg(t,.68,.96)),a=cols[i],b=cols[i+1];stage.style.backgroundColor='rgb('+a.map(function(v,j){return Math.round(v+(b[j]-v)*k)}).join(',')+')'}
  else stage.style.backgroundColor=projs[i].bg;
  projs.forEach(function(o,n){
    if(Math.abs(p-n)<1.7) o.rolls.forEach(bring);
    var u=p-n,lastOne=n===P-1,vis=u>-.42&&(u<1||lastOne);
    if(vis!==o.vis){o.vis=vis;o.el.style.visibility=vis?'visible':'hidden'}
    if(!vis) return;
    var live=u>-.12&&(u<.8||lastOne);o.el.inert=!live;
    if(o.h) o.h.classList.toggle('in',u>-.1&&(u<.76||lastOne));
    var inn=ease(seg(u,-.38,.06)),out=lastOne?0:Math.pow(seg(u,.66,.98),2),open=soft(seg(u,-.24,.12));
    o.dev.style.transform='translate3d(0,'+((1-inn)*85-out*105).toFixed(2)+'svh,0)';
    o.lid.style.transform='rotateX('+(-88*(1-open)).toFixed(2)+'deg)';
    o.pho.style.transform='translate3d(0,'+((1-ease(seg(u,-.02,.24)))*130).toFixed(1)+'%,0) rotate('+((1-seg(u,-.02,.24))*14).toFixed(1)+'deg)';
    o.pho.style.opacity=seg(u,-.04,.06);
    var roll=o.shots?seg(u,.13,.72):soft(seg(u,.14,.72));
    o.rolls.forEach(function(im,j){im.style.transform='translate3d(0,'+(o.shots?-shot(o.shots,roll):-room(o,im,j)*roll).toFixed(2)+'%,0)'});
    var tin=ease(seg(u,-.08,.1)),tout=lastOne?0:seg(u,.7,.84);
    o.tx.style.opacity=(tin*(1-tout)).toFixed(3);
    o.tx.style.transform='translate3d(0,'+((1-tin)*70-tout*70).toFixed(1)+'px,0)';
  });
  var tk=clamp(Math.floor(p+.2),0,P-1);
  if(tk!==curTick){curTick=tk;$$('i',ticks).forEach(function(e,j){e.classList.toggle('on',j===tk)})}
},'work');

/* process: the app builds itself */
var demo=$('#demo'),steps=$$('.steps li'),bubbles=$$('.d-chat p'),sets=$$('.sc'),tabs=$$('#tabs button'),sect=0,picked=false,live=false;
function sector(i){
  sect=i;
  sets.forEach(function(s,j){s.classList.toggle('on',i===j)});
  tabs.forEach(function(t,j){t.setAttribute('aria-pressed',i===j)});
  demo.classList.remove('swap');void demo.offsetWidth;demo.classList.add('swap');
}
tabs.forEach(function(t,i){t.addEventListener('click',function(){picked=true;sector(i)})});
if(demo&&!calm) setInterval(function(){if(live&&!picked&&!D.hidden) sector((sect+1)%sets.length)},3000);
scene($('.make'),function(p){
  var q=Math.min(p*4.7,4),s=clamp(Math.floor(q),0,3);
  steps.forEach(function(e,i){e.classList.toggle('on',i===s);e.style.setProperty('--s',clamp(q-i,0,1).toFixed(3))});
  bubbles.forEach(function(b,i){b.classList.toggle('show',q>.06+(i%4)*.19-.12)});
  var st=demo.style;
  st.setProperty('--chat',(1-soft(seg(q,.92,1.15))).toFixed(3));
  st.setProperty('--wire',ease(seg(q,1,1.6)).toFixed(3));
  st.setProperty('--fill',soft(seg(q,2,2.8)).toFixed(3));
  live=q>3.35&&p<1;
  st.setProperty('--live',ease(seg(q,3.05,3.4)).toFixed(3));
  if(vw<=860){st.transform='none';st.willChange='auto'} else st.transform='rotateY('+(-16+seg(q,0,3)*28-seg(q,3,3.5)*12).toFixed(2)+'deg) rotateX('+(5-seg(q,0,3.4)*5).toFixed(2)+'deg)';
});

/* about photo opens up */
scene($('.ab-ph'),function(p){$('.ab-ph').style.setProperty('--r',(1-ease(p)).toFixed(3))},'enter');

/* one loop for everything */
var dock=$('#dock'),dockLinks=dock?$$('a',dock):[],quote=$('#devis'),foot=$('.foot'),secs=['projets','methode','services','devis'].map(function(i){return D.getElementById(i)});
var dockCur=-2,lastY=-1,fLast=0,secTop=[];
function target(s,y){
  if(s.mode==='enter') return clamp((y+vh-s.top)/(vh*.85),0,1);
  var d=(y-s.top)/Math.max(1,s.h-vh);
  return clamp(d,s.mode==='work'?-.12:0,1);
}
function chrome(y){
  if(!dock) return;
  var show=y>vh*.75&&secTop[4]-y>vh*.55;
  dock.classList.toggle('on',show);dock.inert=!show;
  var cur=null;secs.forEach(function(s,i){if(secTop[i]-y<vh*.5) cur=i});
  if(cur===3) cur=null;
  if(cur!==dockCur){
    dockCur=cur;var a=cur===null?null:dockLinks[cur];
    dockLinks.forEach(function(e){e.classList.toggle('cur',e===a)});dock.classList.toggle('has',!!a);
    if(a){dock.style.setProperty('--dx',a.offsetLeft+'px');dock.style.setProperty('--dw',a.offsetWidth+'px')}
  }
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
      bad.forEach(function(k){var w=$('#f-'+k).closest('.f,fieldset');w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake')});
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
    card.classList.remove('sent');void card.offsetWidth;card.classList.add('sent');
    $('#f-ok').textContent=l(via==='mail'?'okmail':'okwa');
  });
}

/* the message writes itself while the visitor answers */
var NEED=['type','name','phone','act','msg'],card=$('#msg'),pg=$('.pg'),dotT=0,full=false;
function live2(){
  var n=0;
  NEED.forEach(function(k){
    var ok=RULE[k](),v=k==='type'?(ok?$('input[name=type]:checked',f).nextElementSibling.textContent:''):val(k),p=$('[data-m='+k+']',card);
    if(ok) n++;
    p.textContent=v.length>180?v.slice(0,180)+'…':v;p.classList.toggle('on',!!v);
    (k==='type'?$('#f-type'):$('#f-'+k).parentNode).classList.toggle('good',ok);
  });
  $$('i',pg).forEach(function(e,i){e.classList.toggle('on',i<n)});
  $('#pg-n').textContent=n+' / 5';
  card.classList.toggle('some',!!$('p.on',card));
  full=n===5;card.classList.toggle('full',full);f.classList.toggle('full',full);
}
if(f){
  f.addEventListener('input',function(e){live2();if(!e.target.closest('.more')&&!full){card.classList.add('typing');clearTimeout(dotT);dotT=setTimeout(function(){card.classList.remove('typing')},900)}else card.classList.remove('typing')});
  f.addEventListener('change',live2);
  f.addEventListener('focusin',function(){$$('.up',f).forEach(function(e){e.classList.add('in')})}); /* no field stays hidden once someone writes */
  addEventListener('pageshow',live2);
  /* beside the form on a computer, just above the buttons on a phone */
  var spot=function(){var big=innerWidth>860,to=big?$('.q-h'):f;if(card.parentNode!==to){if(big) to.appendChild(card);else f.insertBefore(card,$('.send'))}};
  spot();addEventListener('resize',spot);
}

/* light under the finger, and buttons that lean towards the mouse */
if(!calm){
  D.addEventListener('pointerdown',function(e){
    var b=e.target.closest&&e.target.closest('.btn');if(!b) return;
    var r=b.getBoundingClientRect(),s=D.createElement('span');s.className='rip';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';
    b.appendChild(s);setTimeout(function(){s.remove()},650);
  },{passive:true});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.btn').forEach(function(b){
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.14).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.22).toFixed(1)+'px'});
    b.addEventListener('pointerleave',function(){b.style.translate=''});
  });
  /* the big name at the bottom lights up around the finger */
  var big=$('.foot .big');
  if(big) $('.foot').addEventListener('pointermove',function(e){$$('i',big).forEach(function(c){var r=c.getBoundingClientRect();c.classList.toggle('lit',Math.abs(e.clientX-r.left-r.width/2)<r.width*1.1)})},{passive:true});
}

/* certificates */
var dlg=$('dialog');
if(dlg){
  $$('.crt-g button,.flow button').forEach(function(b){b.addEventListener('click',function(){
    var li=b.closest('.flow li');if(li&&!li.classList.contains('mid')){goCert(certs.indexOf(li));return}
    var i=$('img',dlg);i.src=$('img',b).src;i.alt=$('b',b).textContent;dlg.showModal()})});
  dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('button'))dlg.close()});
}
/* certificates turn like records in a box; swipe, arrows or by themselves */
var flow=$('#flow'),certs=flow?$$('li',flow):[],cur=-1,fan=calm?1:0,held=false,flowOn=false,cw=1;
function goCert(i){i=(i+certs.length)%certs.length;flow.scrollTo({left:i*cw,behavior:calm?'auto':'smooth'})}
function drawCerts(){
  if(!flow) return;
  cw=certs[0].offsetWidth||1;
  var pos=flow.scrollLeft/cw,near=clamp(Math.round(pos),0,certs.length-1);
  certs.forEach(function(li,i){
    var d=i-pos,a=clamp(d,-1,1),b=li.firstChild;
    li.style.zIndex=20-Math.round(Math.abs(d)*4);
    if(Math.abs(d)>3.5){b.style.visibility='hidden';return}
    b.style.visibility='';
    var x=-d*(1-fan)*100-a*30-(d-a)*62;
    b.style.transform=calm?'none':'perspective(1200px) translate3d('+x.toFixed(2)+'%,'+((1-fan)*(40+Math.abs(d)*8)).toFixed(1)+'px,'+(-Math.abs(a)*190).toFixed(0)+'px) rotateY('+(-a*46*fan).toFixed(1)+'deg) rotateZ('+((1-fan)*d*7).toFixed(1)+'deg)';
  });
  if(near!==cur){cur=near;certs.forEach(function(li,i){li.classList.toggle('mid',i===near)});$('#c-n').textContent=(near+1)+' / '+certs.length}
}
if(flow){
  flow.addEventListener('scroll',drawCerts,{passive:true});
  addEventListener('resize',drawCerts);
  ['pointerdown','wheel','keydown','focusin'].forEach(function(e){flow.addEventListener(e,function(){held=true},{passive:true})});
  $$('[data-go]').forEach(function(b){b.addEventListener('click',function(){held=true;goCert(cur+ +b.dataset.go)})});
  flow.style.scrollSnapType='none';flow.scrollLeft=certs[0].offsetWidth;flow.style.scrollSnapType='';
  scene(flow,function(p){fan=ease(seg(p,.25,.95));drawCerts()},'enter');
  if(window.IntersectionObserver) new IntersectionObserver(function(e){flowOn=e[0].isIntersecting},{threshold:.6}).observe(flow);
  if(!calm) setInterval(function(){if(flowOn&&!held&&!D.hidden&&!(dlg&&dlg.open)) goCert(cur+1)},3200);
  drawCerts();
}

setLang(lang,false);
if('serviceWorker' in navigator&&(location.protocol==='https:'||/[?&]sw/.test(location.search))) addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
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
  var net=navigator.connection||{},slow=net.saveData||/2g|3g/.test(net.effectiveType||'');
  if(!slow) addEventListener('load',function(){
    var q=$$('[data-roll]');
    (function next(){var i=q.shift();if(!i) return;bring(i);(i.decode?i.decode().catch(function(){}):Promise.resolve()).then(function(){setTimeout(next,60)})})();
  });
  requestAnimationFrame(frame);
}
})();
