// Usage: node build.mjs   Reads *.src.html, writes ../index.html and ../parcours.html
// Text pairs are written [[français||english]] in the sources.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url));const rd=f=>fs.readFileSync(path.join(D,f),'utf8');
const {projects}=await import('./projects.mjs');
const panels=projects.map((p,i)=>`
<article class="proj"${p.shots?` data-shots="${p.shots}"`:''} data-bg="${p.bg}" style="--fg:${p.fg};--pbg:${p.bg}" id="p-${p.id}">
  <div class="dev" aria-hidden="true">
    <div class="lap"><div class="lid"><div class="scr"><img data-roll data-src="img/${p.id}-d.webp" alt="" width="1080" height="${p.h}" decoding="async"></div></div><div class="deck"></div></div>
    <div class="pho"><div class="scr"><img data-roll data-src="img/${p.id}-m.webp" alt="" width="400" height="${p.mh}" decoding="async"></div></div>
  </div>
  <div class="ptx">
    <p class="kind">[[${p.kind[0]}||${p.kind[1]}]]</p>
    <h3>${p.name}</h3>
    <p class="pd">[[${p.d[0]}||${p.d[1]}]]</p>
    <ul>${p.f.map(x=>`<li>[[${x[0]}||${x[1]}]]</li>`).join('')}</ul>
    <a class="btn" href="${p.url}" target="_blank" rel="noopener noreferrer"><span>[[Ouvrir le site||Open the site]]</span></a>
  </div>
</article>`).join('');
const {sectors}=await import('./sectors.mjs');
const pr=a=>`[[${a[0]}||${a[1]}]]`;
const tabs=sectors.map((s,i)=>`<button type="button" aria-pressed="${!i}"><span>${pr(s.tab)}</span></button>`).join('');
const demos=sectors.map((s,i)=>`<div class="sc${i?'':' on'}" style="--c:${s.c};--ct:${s.cta}">
<div class="d-chat">${s.chat.map((c,j)=>`<p class="${j%2?'out':'in'}">${pr(c)}</p>`).join('')}</div>
<div class="d-app"><div class="bx b-bar"><span>${pr(s.name)}</span></div><div class="bx b-hero">${s.art}<span>${pr(s.title)}</span></div><div class="b-grid">${s.cards.map(c=>`<div class="bx">${c[1]}<span>${pr(c[0])}</span></div>`).join('')}</div><div class="bx b-cta"><span>${pr(s.btn)}</span></div></div>
<div class="d-ping"><svg><use href="#i-wa"/></svg><span><b>${pr(s.ping[0])}</b><small>${pr(s.ping[1])}</small></span></div></div>`).join('');
const certs=rd('parcours.src.html').match(/<button type="button"><img[\s\S]*?<\/button>/g).map(b=>'<li>'+b.replace(' loading="lazy"',' loading="lazy" draggable="false"')+'</li>').join('');
const v=Date.now().toString(36);
// the style travels inside the page, so a slow connection shows something right away
const css=fs.readFileSync(path.join(D,'..','style.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'\n');
fs.writeFileSync(path.join(D,'..','sw.js'),rd('sw.src.js').replace(/__V__/g,v));
const js=fs.readFileSync(path.join(D,'..','app.js'),'utf8').replace(/\n\s*/g,'\n');
for(const f of ['index','parcours']){
  const T=[];let h=rd(f+'.src.html').replace('{{head}}',()=>rd('head.part.html').replace('{{css}}',()=>css)).replace('{{panels}}',()=>panels).replace('{{tabs}}',()=>tabs).replace('{{demos}}',()=>demos).replace('{{certs}}',()=>certs).replace('{{icons}}',rd('icons.part.html'));
  const nb=s=>s.replace(/ ([?!:;%])/g,'\u00a0$1');
  const id=(fr0,en)=>{const fr=nb(fr0);let i=T.findIndex(t=>t[0]===fr&&t[1]===en);if(i<0)i=T.push([fr,en])-1;return i};
  h=h.replace(/(placeholder|aria-label|alt|content)="\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]"/g,(m,a,fr,en)=>`${a}="${nb(fr)}" data-a="${a}:${id(fr,en)}"`);
  h=h.replace(/<([a-z0-9]+)([^<>]*)>\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]<\/\1>/g,(m,t,at,fr,en)=>`<${t}${at} data-t="${id(fr,en)}">${nb(fr)}</${t}>`);
  if(/\[\[|\{\{/.test(h)) throw new Error(f+': unresolved near '+h.slice(h.search(/\[\[|\{\{/),h.search(/\[\[|\{\{/)+120));
  h=h.replace('/*JS*/',()=>js);
  h=h.replace('/*T*/',()=>JSON.stringify(T).replace(/</g,'\\u003c'));
  if(h.includes('\u2014')) throw new Error(f+': em dash');
  fs.writeFileSync(path.join(D,'..',f+'.html'),h);console.log(f,(h.length/1024).toFixed(0)+'KB',T.length,'textes');
}
