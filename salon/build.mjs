#!/usr/bin/env node
// Assembles the pages from _src/ into docs/, the folder that gets deployed.
//
//   node build.mjs
//
// Run it after changing a template in _src/, a price in docs/js/catalog.js or a business detail in
// docs/js/site.config.js. The output is plain HTML, so the host needs no build step: commit what this writes.
// It uses nothing outside Node itself.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SIZES, WOODS, STONES, METALS, NICHES, BASES, DRAWERS, DEFAULT_BUILD } from './docs/js/catalog.js';
import { quote, lowestPrice, money, signed, allowSale } from './docs/js/pricing.js';
import { validate, fromParams, toParams, byId } from './docs/js/build.js';
import { SITE } from './docs/js/site.config.js';
import { PAGES, EXAMPLES } from './_src/pages.mjs';
import { US_ZONES } from './docs/js/currency.js';

allowSale(false);   // the pages carry list prices in Canadian dollars; the browser applies the currency and any sale

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, '_src');
const args = process.argv.slice(2);
const outDir = args.includes('--out') ? path.resolve(args[args.indexOf('--out') + 1]) : path.join(ROOT, 'docs');
const withSearchMeta = args.includes('--search-meta');     // adds a description tag used by one preview host
const preview = args.includes('--preview');                // for a hosted preview that cannot carry vendor/: load the 3D library from a public CDN, and say so in the privacy policy
const read = (...p) => readFileSync(path.join(SRC, ...p), 'utf8');
const ICONS = JSON.parse(read('icons.json'));
const LOGO = JSON.parse(read('logo.json'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const inch = (mm) => (mm / 25.4).toFixed(1);
const LISTS = { wood: WOODS, stone: STONES, metal: METALS, niche: NICHES, casters: BASES };

/* ---------- pieces the templates can ask for ---------- */
const buildOf = (params) => validate({ ...DEFAULT_BUILD, ...fromParams(params) });
const hrefOf = (params) => 'configure.html?' + esc(toParams(buildOf(params)));

function price(key) {
  const [kind, ...rest] = key.split(':');
  const id = rest.join(':');
  if (kind === 'from') return money(lowestPrice());
  if (kind === 'size') return money(byId(SIZES, id).price);
  if (kind === 'build') return money(quote(buildOf(id)).total);
  if (LISTS[kind]) return signed(byId(LISTS[kind], id).price);
  throw new Error('Unknown price: ' + key);
}

const icon = (name) => {
  if (!ICONS[name]) throw new Error('Unknown icon: ' + name);
  return `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;
};
const LOGO_W = (63 + LOGO.wordmarkWidth).toFixed(1);
/* One hidden sheet per page holds the icons and the Selections logo; pages draw them with <use>.
   The logo takes its colours from the --lg-a and --lg-b custom properties of wherever it is used. */
const sprite = () => `<svg class="sprite" aria-hidden="true" focusable="false"><defs><mask id="logo-seam" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48"><rect width="48" height="48" fill="#fff"/><path d="${LOGO.seam}" fill="none" stroke="#000" stroke-width="2.6"/></mask></defs>`
  + `<symbol id="logo" viewBox="0 0 ${LOGO_W} 48"><g mask="url(#logo-seam)"><path style="fill:var(--lg-a,#14342a)" d="${LOGO.left}"/><path style="fill:var(--lg-b,#a07a45)" d="${LOGO.right}"/></g><path style="fill:currentColor" transform="translate(63 17.4)" d="${LOGO.wordmark}"/></symbol>`
  + `<symbol id="mark" viewBox="0 0 48 48"><g mask="url(#logo-seam)"><path style="fill:var(--lg-a,#14342a)" d="${LOGO.left}"/><path style="fill:var(--lg-b,#a07a45)" d="${LOGO.right}"/></g></symbol>`
  + Object.entries(ICONS).map(([k, paths]) => `<symbol id="i-${k}" viewBox="0 0 256 256">${paths.map((d) => `<path d="${d}"/>`).join('')}</symbol>`).join('') + '</svg>';
const logo = () => `<svg class="logo-svg" viewBox="0 0 ${LOGO_W} 48" aria-hidden="true" focusable="false"><use href="#logo"/></svg>`;
const mark = () => '<svg class="mark-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#mark"/></svg>';   // the two pieces without the name

/* The material board: every finish in the catalog, with what it adds to the price. */
function board() {
  const group = (title, kind, list) => `<div><h3>${title}</h3><ul class="chips">${list.map((o) =>
    `<li class="chip"><i style="background-image:url(assets/sw-${kind}-${o.id}.jpg)"></i><b>${esc(o.name)}</b><span>${esc(o.note)}</span><span class="pr" data-price="${kind}:${o.id}">${signed(o.price)}</span></li>`).join('')}</ul></div>`;
  return `<div class="board">${group('Wood', 'wood', WOODS)}${group('Stone', 'stone', STONES)}${group('Metal', 'metal', METALS)}</div>`;
}

/* An elevation with its width and height dimensioned. The drawings are in millimetres with the floor at
   zero, so the dimension lines are placed straight from the catalog. Inline, so the figures use the page's type. */
function drawing(s) {
  const inner = readFileSync(path.join(ROOT, 'docs', 'assets', `size-${s.id}.svg`), 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const l = -s.W / 2, r = s.W / 2, y = 96, x = l - 100, t = 20;
  const dims = `<g class="dim"><path d="M${l} ${y}H${r}M${l} ${y - t}V${y + t}M${r} ${y - t}V${y + t}M${x} 0V${-s.H}M${x - t} 0H${x + t}M${x - t} ${-s.H}H${x + t}"/>`
    + `<text x="0" y="${y + 76}" text-anchor="middle">${s.W}</text>`
    + `<text transform="translate(${x - 28} ${-s.H / 2}) rotate(-90)" text-anchor="middle">${s.H}</text></g>`;
  return `<svg class="size-dwg" viewBox="-1010 -1040 1920 1230" role="img" aria-label="Front elevation drawing of the ${s.name} size: ${s.W} mm wide, ${s.H} mm to the worktop" stroke-linecap="round" stroke-linejoin="round">${inner}${dims}</svg>`;
}

/* The three sizes, drawn to the same scale. */
function sizes() {
  return `<div class="sizes">${SIZES.map((s) => `<article class="size">
        ${drawing(s)}
        <h3>${s.name}</h3>
        <p class="mm">${s.W} × ${s.D} × ${s.H} mm</p>
        <p class="in">${inch(s.W)} × ${inch(s.D)} × ${inch(s.H)} in, ${byId(DRAWERS, s.drawers).name.toLowerCase()} drawers</p>
        <p class="pr">From <b data-price="size:${s.id}">${money(s.price)}</b></p>
        <a class="go" href="configure.html?size=${s.id}">Start from this size ${icon('arrow-right')}</a>
      </article>`).join('\n      ')}</div>`;
}

/* The example builds on the homepage. */
function examples() {
  return EXAMPLES.map((x) => `<article class="card">
        <img src="assets/${x.img}" width="800" height="800" loading="lazy" alt="${esc(x.alt)}">
        <h3>${esc(x.name)}</h3>
        <p>${esc(x.meta)}</p>
        <p class="card-pr"><span data-price="build" data-build="${esc(x.build)}">${price('build:' + x.build)}</span></p>
        <a class="go" href="${hrefOf(x.build)}">Start from this build ${icon('arrow-right')}</a>
      </article>`).join('\n      ');
}

/* A recommended build as a priced specification, with a link that opens it in the configurator. */
function spec(params) {
  const b = buildOf(params), q = quote(b);
  const rows = q.lines.map((l) => `<div><dt>${esc(l.label)}</dt><dd>${esc(l.value)}${l.detail ? `<small>${esc(l.detail)}</small>` : ''}</dd></div>`).join('');
  return `<aside class="spec" aria-label="Recommended build">
      <h2>Recommended build</h2>
      <dl>${rows}</dl>
      <p class="total"><span>As specified</span> <b data-price="build" data-build="${esc(params)}">${money(q.total)}</b></p>
      <a class="btn" href="${hrefOf(params)}">Start from this build</a>
    </aside>`;
}

/* A few lines that run before the page paints. They mark a running sale, so the banner is right from the
   first frame, and hold the prices back for a moment when the ones written in the page are about to
   change: during a sale, or for a visitor who will be shown US dollars. site.js then shows them. */
function early() {
  const end = SITE.sale && SITE.sale.percent > 0 ? Date.parse(SITE.sale.endsAt) : 0;
  return `<script>(function(){var c=document.documentElement.classList,s=Date.now()<${end},u='';`
    + `try{u=localStorage.getItem('salon.currency.v1')||''}catch(e){}`
    + `if(!u){try{u=${US_ZONES}.test(Intl.DateTimeFormat().resolvedOptions().timeZone)?'USD':'CAD'}catch(e){u='CAD'}}`
    + `if(s)c.add('sale-on');if(s||u==='USD'){c.add('prices-pending');setTimeout(function(){c.remove('prices-pending')},2500)}})()</script>`;
}

/* ---------- the template language: {{name}}, {{name argument}}, {{> partial}} ---------- */
function render(text, page, depth = 0) {
  if (depth > 6) throw new Error('Partials nested too deeply');
  return text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (whole, inner) => {
    const [head, ...tail] = inner.split(/\s+/);
    const arg = tail.join(' ');
    if (head === '>') return arg === 'notebar' && page.note === false ? '' : render(read('partials', arg + '.html'), page, depth + 1);
    switch (head) {
      case '$': return price(arg);
      case 'icon': return icon(arg);
      case 'logo': return logo();
      case 'mark': return mark();
      case 'sprite': return sprite();
      case 'board': return board();
      case 'sizes': return sizes();
      case 'examples': return examples();
      case 'spec': return spec(arg);
      case 'href': return hrefOf(arg);
      case 'current': return page.nav === arg ? ' aria-current="page"' : '';
      case 'house': return page.house === false ? '' : render(read('partials', 'house.html'), page, depth + 1);
      case 'searchMeta': return withSearchMeta && page.search ? `<meta name="claude:search" content="${esc(page.search)}">\n` : '';
      case 'title': return esc(page.title);
      case 'description': return esc(page.description);
      case 'ogTitle': return esc(page.ogTitle || page.title);
      case 'pageId': return page.nav || page.id;
      case 'bodyClass': return page.bodyClass || '';
      case 'body': return render(read('pages', page.src), page, depth + 1);
      case 'brand': return SITE.brand;
      case 'product': return SITE.product;
      case 'since': return String(SITE.since);
      case 'legalName': return esc(SITE.legalName);
      case 'parent': return esc(SITE.parent);
      case 'email': return SITE.contact.email;
      case 'phone': return SITE.contact.phone;
      case 'phoneHref': return SITE.contact.phoneHref;
      case 'hours': return SITE.contact.hours;
      case 'address': return SITE.contact.address.map(esc).join('<br>');
      case 'addressLine': return SITE.contact.address.map(esc).join(', ');
      case 'companySite': return SITE.companySite;
      case 'siteUrl': return SITE.siteUrl;
      case 'pageUrl': return SITE.siteUrl + (page.file === 'index.html' ? '' : page.file);
      case 'companySiteName': return SITE.companySite.replace(/^https?:\/\//, '');
      case 'weeks': return WORDS[SITE.shipWeeks] || String(SITE.shipWeeks);
      case 'cancelHours': return String(SITE.cancelHours);
      case 'saleName': return esc(SITE.sale.name);
      case 'salePercent': return String(SITE.sale.percent);
      case 'saleEnds': return esc(SITE.sale.endsText);
      case 'early': return early();
      case 'importmap': return JSON.stringify({ imports: preview
        ? { three: 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/' }
        : { three: './vendor/three/three.module.min.js', 'three/addons/': './vendor/three/addons/' } });
      case 'loadsNothing': return preview
        ? 'The website does not use cookies, analytics or advertising trackers. The configurator loads its 3D drawing library from jsDelivr, a public content delivery network, which sees your IP address when it does.'
        : 'The website does not use cookies, analytics or advertising trackers, and it loads nothing from other companies.';
      case 'currency': return SITE.currency;
      case 'updated': return SITE.legalUpdated;
      case 'year': return String(new Date().getFullYear());
      default: throw new Error(`Unknown template tag ${whole} in ${page.src}`);
    }
  });
}

mkdirSync(outDir, { recursive: true });
for (const page of PAGES) {
  const html = render(read(page.shell === 'bare' ? 'shell-bare.html' : 'shell.html'), page);
  writeFileSync(path.join(outDir, page.file), html);
  console.log('wrote', page.file, `${(html.length / 1024).toFixed(1)} KB`);
}
