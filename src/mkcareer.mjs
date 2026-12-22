// Builds parcours.src.html from the existing, already validated career texts
import fs from 'fs';
const src=fs.readFileSync(process.argv[2],'utf8').replace(/\bconst I18N/,'globalThis.I18N');(0,eval)(src);
const t=k=>`[[${I18N[k].fr}||${I18N[k].en}]]`;
const jobs=[['BeOps360',1,5],['Commercial Bank Cameroon (CBC)',2,4],['ENEO Cameroon',3,4],['Sodecoton',4,3]].map(([n,i,c])=>`<article class="job"><div><h3>${n}</h3><p>${t(`tl.${i}.r`)}</p><p>${t(`tl.${i}.p`)}</p></div><div><p class="key">${t(`tl.${i}.k`)}</p><ul>${Array.from({length:c},(_,j)=>`<li>${t(`tl.${i}.${j+1}`)}</li>`).join('')}</ul></div></article>`).join('\n');
const sk=[['sk.f',4],['sk.a',7],['sk.c',4]].map(([k,c])=>`<div><h3>${t(k+'.t')}</h3><ul>${Array.from({length:c},(_,j)=>`<li>${t(`${k}.${j+1}`)}</li>`).join('')}</ul></div>`).join('');
const cs=[['cert-gs','Goldman Sachs, Operations','cb.6','cb.d.aug'],['cert-kpmg','KPMG, Audit and Assurance','cb.7','cb.d.aug'],['cert-mc','Mastercard, Consulting Services','cb.8','cb.d.jul'],['cert2','ClickUp Novice','cb.2','cb.d.may'],['cert4','AI Fluency: Framework & Foundations','cb.3',null],['cert3','Claude Code 101','cb.5',null],['cert5','Introduction to agent skills','cb.4',null],['cert1','Claude 101','cb.1',null]].map(([f,n,d,w])=>`<button type="button"><img src="img/${f}.webp" alt="" loading="lazy" width="900" height="675"><b>${n.replace('&','&amp;')}</b><span>${t(d)}</span></button>`).join('\n');
fs.writeFileSync('parcours.src.html',`<!DOCTYPE html>
<html lang="fr">
<head>
<title>Parcours d'Aliou Garga Aboubikr</title>
<meta name="description" content="Comptabilité, finance et relation client : expériences, compétences, certificats et CV d'Aliou Garga Aboubikr.">
<meta property="og:title" content="Parcours d'Aliou Garga Aboubikr">
{{head}}
</head>
<body class="car">
{{icons}}
<header class="top"><a class="brand" href="index.html">[[Retour au portfolio||Back to the portfolio]]</a><div class="lang" role="group" aria-label="Langue / Language"><button type="button" data-lang="fr">FR</button><button type="button" data-lang="en">EN</button></div></header>
<main>
<section class="car-h"><h1>${t('rc.h1')}</h1><p>${t('rc.sub')}</p><div><a class="btn sun" href="Aboubikr_Aliou_Resume_CV.pdf" download><span>[[Télécharger mon CV||Download my CV]]</span></a><a class="btn line" href="mailto:aliougargaaboubikr@gmail.com"><span>${t('b.mail')}</span></a><a class="btn line" href="https://www.linkedin.com/in/aliou-garga-aboubikr-6222a62ba" target="_blank" rel="noopener noreferrer"><span>LinkedIn</span></a></div></section>
<section class="cs"><h2>${t('rc.ex.h2')}</h2>
${jobs}
</section>
<section class="cs skl"><h2>${t('rc.sk.h2')}</h2><div class="skl-g">${sk}<div><h3>${t('sk.t.t')}</h3><ul><li>${t('sk.t.excel')}</li><li>SAP</li><li>AMPLITUDE</li><li>Qonto, Pennylane</li><li>ClickUp, Canva</li></ul><h3 style="margin-top:28px">${t('sk.l.t')}</h3><ul><li>[[Français, langue maternelle||French, native]]</li><li>[[Anglais, professionnel||English, professional]]</li></ul></div></div></section>
<section class="cs"><h2>${t('rc.ed.t')}</h2><article class="job"><h3>IUG Douala</h3><p>${t('ed.1')}</p></article><article class="job"><h3>FSEG</h3><p>${t('ed.2')}</p></article></section>
<section class="cs skl"><h2>${t('rc.ce.t')}</h2><div class="crt-g">${cs}</div></section>
<section class="cs wks"><img src="img/desk.webp" alt="[[Mon bureau à la maison||My home office]]" loading="lazy" width="800" height="1067"><div><h2>${t('wk.h')}</h2><p>${t('av.d')}</p><ul><li>${t('wk.s1')}</li><li>${t('wk.s3')}</li><li>${t('wk.s2')}</li></ul></div></section>
</main>
<footer class="foot"><p class="big" aria-hidden="true">Aliou Garga</p><nav aria-label="[[Liens||Links]]"><a href="index.html">[[Mes projets web||My web projects]]</a><a href="https://wa.me/237698828298" target="_blank" rel="noopener noreferrer">WhatsApp</a><a href="mailto:aliougargaaboubikr@gmail.com">E-mail</a></nav></footer>
<dialog aria-label="[[Certificat||Certificate]]"><img alt=""><button class="btn sun" type="button"><span>[[Fermer||Close]]</span></button></dialog>
<script>window.T=/*T*/;</script>
<script src="app.js?v"></script>
</body>
</html>
`);
