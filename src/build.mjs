// Usage: node build.mjs   Reads *.src.html, writes ../index.html and ../parcours.html
// Text pairs are written [[français||english]] in the sources.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url));const rd=f=>fs.readFileSync(path.join(D,f),'utf8');
const {projects}=await import('./projects.mjs');
const panels=projects.map((p,i)=>`
<article class="proj" data-bg="${p.bg}" style="--fg:${p.fg};--pbg:${p.bg}" id="p-${p.id}">
  <div class="dev" aria-hidden="true">
    <div class="lap"><div class="lid"><div class="scr"><img data-roll src="img/${p.id}-d.webp" alt="" width="1080" height="${p.h}" loading="${i?'lazy':'eager'}" decoding="async"></div></div><div class="deck"></div></div>
    <div class="pho"><div class="scr"><img data-roll src="img/${p.id}-m.webp" alt="" width="400" height="${p.mh}" loading="${i?'lazy':'eager'}" decoding="async"></div></div>
  </div>
  <div class="ptx">
    <p class="kind">[[${p.kind[0]}||${p.kind[1]}]]</p>
    <h3>${p.name}</h3>
    <p class="pd">[[${p.d[0]}||${p.d[1]}]]</p>
    <ul>${p.f.map(x=>`<li>[[${x[0]}||${x[1]}]]</li>`).join('')}</ul>
    <a class="btn" href="${p.url}" target="_blank" rel="noopener noreferrer"><span>[[Ouvrir le site||Open the site]]</span></a>
  </div>
</article>`).join('');
const v=Date.now().toString(36);
for(const f of ['index','parcours']){
  const T=[];let h=rd(f+'.src.html').replace('{{head}}',rd('head.part.html')).replace('{{panels}}',panels).replace('{{icons}}',rd('icons.part.html'));
  const nb=s=>s.replace(/ ([?!:;%])/g,'\u00a0$1');
  const id=(fr0,en)=>{const fr=nb(fr0);let i=T.findIndex(t=>t[0]===fr&&t[1]===en);if(i<0)i=T.push([fr,en])-1;return i};
  h=h.replace(/(placeholder|aria-label|alt|content)="\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]"/g,(m,a,fr,en)=>`${a}="${nb(fr)}" data-a="${a}:${id(fr,en)}"`);
  h=h.replace(/<([a-z0-9]+)([^<>]*)>\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]<\/\1>/g,(m,t,at,fr,en)=>`<${t}${at} data-t="${id(fr,en)}">${nb(fr)}</${t}>`);
  if(/\[\[|\{\{/.test(h)) throw new Error(f+': unresolved near '+h.slice(h.search(/\[\[|\{\{/),h.search(/\[\[|\{\{/)+120));
  h=h.replace('/*T*/',()=>JSON.stringify(T).replace(/</g,'\\u003c')).replace(/\?v/g,'?v='+v);
  if(h.includes('\u2014')) throw new Error(f+': em dash');
  fs.writeFileSync(path.join(D,'..',f+'.html'),h);console.log(f,(h.length/1024).toFixed(0)+'KB',T.length,'textes');
}
