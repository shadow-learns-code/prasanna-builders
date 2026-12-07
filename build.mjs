import { writeFileSync } from 'node:fs';
import { C, cfg } from './content.mjs';
import { elevation, foundation, sheet, portrait, favicon } from './drawings.mjs';

const ph = s => s.replace(/\[\[(.+?)\]\]/g, '<span class="ph">$1</span>');
const head = `<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/ui/cards.css"><link rel="stylesheet" href="assets/motion/motion.css"><link rel="stylesheet" href="assets/layout/layout.css">`;
const pal = `:root{--p-bg:#dfdedb;--p-surface:#d3d2ce;--p-ink:#26251e;--p-muted:#5a5850;--p-accent:#2456d6;--p-accent-ink:#fff;--p-action:#2456d6;--p-action-ink:#fff;--p-inv-bg:#26251e;--p-inv-surface:#313029;--p-inv-ink:#dfdedb;--p-inv-muted:#9e9d99;--p-inv-accent:#dfdedb;--p-inv-accent-ink:#26251e;--p-inv-action:#dfdedb;--p-inv-action-ink:#26251e;--font-display:"Source Serif 4",Georgia,serif;--font-text:"Libre Franklin",system-ui,sans-serif;--display-weight:400;--display-tracking:-.02em;--display-tracking-xl:-.026em}`;

function page(L) {
  const o = L === 'ta' ? 'en' : 'ta';
  const t = x => ph(x[L]);
  const wa = `https://wa.me/${cfg.waNumber}?text=${encodeURIComponent(C.waText[L])}`;
  const self = L === 'en' ? 'index.html' : 'ta.html';
  const other = L === 'en' ? 'ta.html' : 'index.html';
  const biz = t(cfg.biz);
  const rows = (arr, valIsObj = true) => `<ul class="rows">${arr.map(r => `<li><span class="rows__name">${t(r.n)}${r.s ? `<small>${t(r.s)}</small>` : ''}</span><span class="rows__value">${typeof r.v === 'string' ? ph(r.v) : t(r.v)}</span></li>`).join('')}</ul>`;
  const stages = C.how.steps.map((s, i) => `<li class="mo-pc__step"><h3>${t(s.h)}</h3><p>${t(s.p)}</p><figure class="mo-pc__visual">${elevation(i + 1, s.alt[L]).replace('role="img"', 'role="img"')}</figure></li>`).join('');
  return `<!doctype html>
<html lang="${L}" data-type="service" data-radius="soft" data-buttons="solid" data-motion>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${C.htmlTitle[L]}</title>
<meta name="description" content="${C.desc[L]}">
<meta property="og:type" content="website"><meta property="og:title" content="${C.htmlTitle[L]}"><meta property="og:description" content="${C.desc[L]}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#dfdedb">
<link rel="alternate" hreflang="${o}" href="${other}"><link rel="alternate" hreflang="${L}" href="${self}">
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/hind-madurai-tamil-400-normal.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="assets/fonts/tiro-tamil-tamil-400-normal.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="assets/fonts/libre-franklin-latin-400-normal.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="assets/fonts/source-serif-4-latin-wght-normal.woff2" crossorigin><link rel="prefetch" href="${other}"><meta name="view-transition" content="same-origin"><meta name="site-kind" content="other"><meta name="page-type" content="service">
${head}
<link rel="stylesheet" href="site.css">
<style>${pal}</style>
<script type="importmap">{"imports":{"three":"./assets/vendor/three.module.js","three/addons/controls/OrbitControls.js":"./assets/vendor/OrbitControls.js","animejs":"./assets/vendor/anime.esm.min.js"}}</script>
<script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
<script>document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)</script>
<link rel="modulepreload" href="assets/moments/moments.js"><link rel="modulepreload" href="assets/moments/lib.js"><link rel="modulepreload" href="assets/moments/pinned-chapters/moment.js">
</head>
<body>
<header class="nav"><div class="wrap nav__bar">
<a class="skip-link" href="#top">${C.skip[L]}</a>
<a class="nav__logo" href="#top"><span class="mark" data-mark="ring" aria-hidden="true"></span>${biz}</a>
<nav class="nav__links" aria-label="Main">
<div class="nav__item"><a class="nav__link" href="#how">${C.nav.how[L]}</a></div>
<div class="nav__item"><a class="nav__link" href="#pay">${C.nav.pay[L]}</a></div>
<div class="nav__item"><a class="nav__link" href="#about">${C.nav.about[L]}</a></div>
<div class="nav__item"><a class="nav__link" href="#faq">${C.nav.faq[L]}</a></div>
</nav>
<div class="nav__actions"><a class="lang-switch" href="${other}" hreflang="${o}" lang="${o}">${C.nav.lang[L]}</a><a class="btn btn--primary" href="${wa}">${C.nav.wa[L]}</a></div>
<button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
</div></header>
<main id="top">
<section class="hero hero--split" data-enter aria-labelledby="hero-h"><div class="wrap"><div class="hero-text grid hero__grid">
<div class="hero__text span-5"><h1 id="hero-h">${t(C.hero.h1)}</h1><p class="hero__lead">${t(C.hero.lead)}</p>
<div class="btn-row"><a class="btn btn--primary" href="${wa}">${t(C.hero.cta)}</a><a class="btn btn--secondary" href="#pay">${t(C.hero.cta2)}</a></div></div>
<div class="hero__media span-6 start-7">${sheet(C.hero.alt[L])}<canvas id="house3d" aria-hidden="true" data-stages='${JSON.stringify(C.stages3d[L])}'></canvas><p class="stage-cap" id="stagecap" aria-live="off"></p><div class="hero-ctl"><button type="button" id="monsoon" aria-pressed="false">${C.monsoon[L]}</button><button type="button" id="replay">${C.replay[L]}</button></div>
<div class="ly-float"><div class="ly-float__row"><span>${t(C.hero.floatRow)}</span></div><div class="ly-float__title">${t(C.hero.floatTitle)}</div></div></div>
</div></div></section>

<section class="section" id="worries" aria-labelledby="worries-h"><div class="wrap grid grid--top">
<div class="span-5"><div class="section-head"><h2 id="worries-h">${t(C.fears.h)}</h2><p>${t(C.fears.p)}</p></div></div>
<div class="span-6 start-7">${rows([...C.fears.rows, ...C.homes.rows])}</div></div></section>

<section class="section" id="how" style="--h: 2" data-moment="pinned-chapters" aria-labelledby="how-h"><div class="wrap mo-pc__grid">
<div class="mo-pc__text"><h2 id="how-h">${t(C.how.h)}</h2><ol class="mo-pc__steps">${stages}</ol></div>
<div class="mo-pc__visuals frame"></div></div></section>

<section class="section" id="delta" aria-labelledby="delta-h"><div class="wrap grid grid--top">
<div class="span-5"><div class="section-head"><h2 id="delta-h">${t(C.delta.h)}</h2></div><div class="stack-p"><p>${t(C.delta.p1)}</p><p>${t(C.delta.p2)}</p></div></div>
<figure class="stage span-6 start-7">${foundation(C.delta.alt[L])}</figure></div></section>

<section class="section" id="contract" aria-labelledby="contract-h"><div class="wrap grid grid--top">
<div class="span-5"><div class="section-head"><h2 id="contract-h">${t(C.contract.h)}</h2><p>${t(C.contract.p)}</p></div></div>
<div class="span-6 start-7">${rows(C.contract.rows)}</div></div></section>

<section class="section" id="estimate" aria-labelledby="est-h"><div class="wrap grid grid--top">
<div class="span-5"><div class="section-head"><h2 id="est-h">${t(C.est.h)}</h2><p>${t(C.est.p)}</p></div></div>
<form class="est span-6 start-7" data-full="1800,2100" data-labour="1100,1300" data-unit="${C.est.unit[L]}" data-sep="${L === 'ta' ? ' முதல் ' : ' to '}" data-msg="${C.est.msg[L]}" data-wa="https://wa.me/${cfg.waNumber}" data-fl="${C.est.full[L]}" data-ll="${C.est.labour[L]}" onsubmit="return false">
<label>${C.est.area[L]}<input id="est-area" type="number" inputmode="numeric" min="300" max="10000" step="50" value="1200"></label>
<label>${C.est.type[L]}<select id="est-type"><option value="full">${C.est.full[L]}</option><option value="labour">${C.est.labour[L]}</option></select></label>
<p class="est__out"><span>${C.est.out[L]}</span><output id="est-out" for="est-area est-type">-</output></p>
<a class="btn btn--primary" id="est-send" href="${wa}">${C.est.send[L]}</a>
</form></div></section>

<section class="section" id="covers" aria-labelledby="covers-h"><div class="wrap grid grid--top">
<div class="span-5"><div class="section-head"><h2 id="covers-h">${t(C.covers.h)}</h2><p>${t(C.covers.p)}</p></div></div>
<div class="span-6 start-7">${rows(C.covers.rows)}</div></div></section>

<section class="section" id="pay" aria-labelledby="pay-h"><div class="wrap grid grid--top">
<div class="span-5"><div class="section-head"><h2 id="pay-h">${t(C.pay.h)}</h2><p>${t(C.pay.p)}</p></div></div>
<div class="span-6 start-7">${rows(C.pay.rows)}</div></div></section>

<section class="section" id="about" aria-labelledby="about-h"><div class="wrap grid grid--top">
<div class="span-5"><div class="section-head"><h2 id="about-h">${t(C.about.h)}</h2></div><div class="stack-p"><p>${t(C.about.p1)}</p><p>${t(C.about.p2)}</p><p>${t(C.about.p3)}</p><p>${t(C.about.p4)}</p></div></div>
<figure class="portrait span-5 start-7">${portrait(C.about.alt[L])}</figure></div></section>

<section class="section" id="faq" aria-labelledby="faq-h"><div class="wrap grid grid--top">
<div class="span-5"><div class="section-head"><h2 id="faq-h">${t(C.faq.h)}</h2></div></div>
<div class="span-6 start-7"><div class="faq">${C.faq.items.map(i => `<div class="faq__item"><h3>${t(i.q)}</h3><p>${t(i.a)}</p></div>`).join('')}</div></div></div></section>
</main>

<footer class="footer closing" id="contact" aria-labelledby="close-h"><div class="wrap">
<div class="closing__cta close--type"><div class="section-head"><h2 id="close-h">${t(C.close.h)}</h2><p class="t-lead">${t(C.close.p)}</p></div>
<a class="btn btn--primary btn--xl" href="${wa}">${t(C.close.cta)}</a><form class="enq" id="enq" data-wa="https://wa.me/${cfg.waNumber}" data-msg="${C.form.msg[L]}" data-err="${C.form.err[L]}" novalidate><h3>${C.form.h[L]}</h3>
<label>${C.form.name[L]}<input name="n" autocomplete="name"></label>
<label>${C.form.phone[L]}<input name="p" type="tel" inputmode="tel" autocomplete="tel" required></label>
<label>${C.form.town[L]}<input name="t"></label>
<button class="btn btn--secondary" type="submit">${C.form.send[L]}</button><p class="enq__err" role="alert" hidden></p></form></div>
<div class="closing__links"><div class="grid">
<div class="span-6 stack-5"><a class="nav__logo" href="#top"><span class="mark" data-mark="ring" aria-hidden="true"></span>${biz}</a><p class="footer__lede">${t(C.close.lede)}</p></div>
<div class="span-3 start-7 footer__col"><h4>${C.close.seeh[L]}</h4><ul><li><a href="#how">${C.nav.how[L]}</a></li><li><a href="#pay">${C.nav.pay[L]}</a></li><li><a href="#faq">${C.nav.faq[L]}</a></li></ul></div>
<div class="span-3 footer__col"><h4>${C.close.callh[L]}</h4><ul><li><a href="tel:+91XXXXXXXXXX">${ph(cfg.phone)}</a></li><li>${ph(cfg.email)}</li><li><a href="${other}" hreflang="${o}" lang="${o}">${C.nav.lang[L]}</a></li></ul></div>
</div><div class="footer__legal"><span>&copy; 2026 ${biz}. ${C.close.legal[L]}</span></div></div></div></footer>
<div class="actionbar"><a class="btn btn--secondary" href="tel:+91XXXXXXXXXX">${C.call[L]}</a><a class="btn btn--primary" href="${wa}">${C.nav.wa[L]}</a></div>
<script type="module" src="assets/system.js"></script><script type="module" src="assets/motion/motion.js"></script><script type="module" src="assets/layout/layout.js"></script><script type="module" src="fx.js"></script>
</body></html>`;
}
writeFileSync('index.html', page('en'));
writeFileSync('ta.html', page('ta'));
writeFileSync('favicon.svg', favicon());
console.log('built');
