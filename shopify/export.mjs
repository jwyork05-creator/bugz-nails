import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const { parse } = createRequire(require.resolve('vite'))('postcss');
const packageDir = 'dist/bugz-shopify';
const download = 'public/downloads/bugz-nailz-shopify.zip';
const prefix = 'bugz-{{ section.id }}-';
const scope = '.bugz-home';
const read = (file) => readFileSync(file, 'utf8');
const liquidAsset = (file) => `{{ '${file}' | asset_url }}`;
const decode = (text) => text.replace(/&(?:amp|quot|lt|gt|#x27|#39);/g, (entity) =>
  ({ '&amp;': '&', '&quot;': '"', '&lt;': '<', '&gt;': '>', '&#x27;': "'", '&#39;': "'" })[entity]);

// Render the live homepage at export time, not in a customer's browser. Any
// missing markup hook fails the export instead of creating an incomplete section.
const temp = mkdtempSync('.tmp-bugz-shopify-');
let html;
try {
  const { outputText } = ts.transpileModule(read('src/App.tsx'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const compiled = path.resolve(temp, 'homepage.cjs');
  writeFileSync(compiled, outputText);
  html = renderToStaticMarkup(createElement(require(compiled).default));
} finally {
  rmSync(temp, { recursive: true, force: true });
}

function edit(pattern, replacement) {
  assert.match(html, pattern, `Shopify export could not find homepage markup: ${pattern}`);
  html = html.replace(pattern, replacement);
}

const settings = [];
const assets = new Map();
function addAsset(source) {
  const file = `bugz-home-${path.basename(source)}`;
  assert(!assets.has(file) || assets.get(file) === source, `Duplicate asset filename: ${file}`);
  assets.set(file, source);
  return file;
}

function textSetting(id, label, value, type = 'text') {
  settings.push({ type, id, label, default: decode(value) });
  return `{{ section.settings.${id} | escape }}`;
}
const group = (content) => settings.push({ type: 'header', content });

edit(/<link [^>]*rel="preload"[^>]*>/g, '');
edit(/<main>([\s\S]*)<\/main>/, '<div class="bugz-home" data-bugz-home dir="ltr">$1</div>');
edit(/<button class="menu-toggle"/, `<button type="button" aria-controls="${prefix}nav" class="menu-toggle"`);
edit(/<nav class=/, `<nav id="${prefix}nav" aria-label="Bugz Nailz" class=`);
edit(/(<(?:section|div) [^>]* id=")(top|about|work|pricing|contact|faq)(")/g,
  '$1$2$3 tabindex="-1"');
edit(/(\b(?:id|aria-controls|aria-labelledby)="|href="#)(top|about|work|pricing|shop|contact|faq|filmstrip-title|archive-filmstrip)(?=")/g,
  `$1${prefix}$2`);
edit(/<ul id="[^"]+-archive-filmstrip"/, '<ul data-bugz-rail id="' + prefix + 'archive-filmstrip"');
edit(/<button([^>]*aria-label="(Previous|Next) photos"[^>]*)>/g,
  (_, attrs, direction) => `<button data-bugz-step="${direction === 'Previous' ? -1 : 1}"${attrs}>`);
edit(/<button([^>]*aria-pressed="(?:true|false)"[^>]*)>(All|Soft|Noise|Dark)<\/button>/g,
  (_, attrs, label) => `<button data-bugz-filter="${label}"${attrs}>${label}</button>`);
edit(/<div class="collection-grid">/,
  '<p class="sr-only" role="status" data-bugz-results></p><div class="collection-grid">');
const categories = { 'Veil Theory': 'Soft', 'Feedback Angel': 'Noise', 'Bruise Bloom': 'Dark',
  'Pearl Static': 'Soft', 'Dead Letter': 'Dark', Milkglass: 'Noise' };
let collectionCount = 0;
edit(/<article class="collection-card">([\s\S]*?<h3>([^<]+)<\/h3>)/g, (_, body, name) => {
  assert(categories[name], `Add a Shopify filter category for ${name}`);
  collectionCount++;
  return `<article class="collection-card" data-bugz-category="${categories[name]}">${body}`;
});
assert.equal(collectionCount, 6);

group('Studio and contact');
edit(/(<p class="hero-intro">)([^<]+)(<\/p>)/, (_, start, copy, end) =>
  start + textSetting('hero_intro', 'Homepage introduction', copy, 'textarea') + end);
edit(/<blockquote>([^<]+)<\/blockquote>/, (_, copy) =>
  `<blockquote>${textSetting('studio_quote', 'Studio quote', copy, 'textarea')}</blockquote>`);
edit(/href="mailto:([^"]+)">[^<]+</, (_, email) => {
  const value = textSetting('contact_email', 'Inquiry email', email);
  return `href="mailto:{{ section.settings.contact_email | strip | url_encode | replace: '%40', '@' }}">${value}<`;
});
edit(/href="(https:\/\/www\.instagram\.com\/[^"]+)"/, (_, url) => {
  settings.push({ type: 'url', id: 'instagram_url', label: 'Instagram link' });
  return `href="{{ section.settings.instagram_url | default: '${url}' | escape }}"`;
});

group('Nail set products');
let productCount = 0;
edit(/<article class="price-card[^"]*">[\s\S]*?<\/article>/g, (card) => {
  const name = card.match(/<h3>([^<]+)<\/h3>/)[1];
  const id = `product_${++productCount}`;
  settings.push({ type: 'product', id, label: `${name} product` });
  const product = `section.settings.${id}`;
  return card
    .replace(/<strong>([^<]+)<\/strong>/, (_, price) =>
      `<strong>{% if ${product} != blank %}{{ ${product}.price_min | money }}{% else %}${price}{% endif %}</strong>`)
    .replace(/href="(https:\/\/bugznailz\.myshopify\.com\/products\/[^"]+)"/, (_, url) =>
      `href="{{ ${product}.url | default: '${url}' | escape }}"`);
});
assert.equal(productCount, 3);

group('Archive and hero photos');
let photoCount = 0;
edit(/<img([^>]*?)\ssrc="(\/images\/[^"]+)"([^>]*?)\/?>/g, (_, before, source, after) => {
  const hero = !source.startsWith('/images/archive/');
  const file = addAsset(`public${source}`);
  const id = hero ? 'hero_photo' : `photo_${photoCount}`;
  photoCount++;
  const alt = `${before}${after}`.match(/alt="([^"]+)"/)[1];
  const frame = source.match(/filmstrip-(\d+)/)?.[1];
  const set = Object.keys(categories)[photoCount - 2];
  settings.push({ type: 'image_picker', id, label: hero ? 'Hero photo' : frame ? `Filmstrip photo ${frame}` : `${set} photo` });
  const image = `section.settings.${id}`;
  const fallback = hero ? ` data-bugz-fallback="${liquidAsset(addAsset('public/images/bugz-apparition.webp'))}"` : '';
  const attrs = `${before}${after}`.replace(/\/$/, '').replace(/alt="[^"]+"/,
    `alt="{% if ${image}.alt != blank %}{{ ${image}.alt | escape }}{% else %}${alt}{% endif %}"`);
  return `<img data-bugz-photo${fallback}${attrs} src="{% if ${image} != blank %}{{ ${image} | image_url: width: ${hero ? 1600 : 900} }}{% else %}${liquidAsset(file)}{% endif %}"><p class="bugz-photo-fallback" hidden>Photo unavailable</p>`;
});
assert.equal(photoCount, 14);

group('Frequently asked questions');
let faqCount = 0;
edit(/(<summary><span>\d+<\/span>)([^<]+)(<i>\+<\/i><\/summary><p>)([^<]+)(<\/p>)/g,
  (_, start, question, separator, answer, end) => {
    const n = ++faqCount;
    return start + textSetting(`question_${n}`, `Question ${n}`, question) + separator +
      textSetting(`answer_${n}`, `Answer ${n}`, answer, 'textarea') + end;
  });
assert.equal(faqCount, 6);
assert.equal(settings.length, new Set(settings.map((setting) => setting.id ?? setting.content)).size);
assert(settings.length <= 50);
assert.doesNotMatch(html, /(?:src="\/images|href="#(?!bugz-)|<main\b|<script\b)/);

const schema = {
  name: 'Bugz Nailz homepage',
  limit: 1,
  enabled_on: { templates: ['index'] },
  settings,
  presets: [{ name: 'Bugz Nailz homepage' }],
};
const liquid = [
  "{% comment %}Bugz Nailz homepage. Install the matching assets with this section.{% endcomment %}",
  "{{ 'bugz-home.css' | asset_url | stylesheet_tag }}",
  `<script src="${liquidAsset('bugz-home.js')}" defer="defer"></script>`,
  // Keep the generated markup readable at block boundaries for the theme editor.
  html.replace(/><(?=\/?(?:article|section|details|header|footer|nav)\b)/g, '>\n<'),
  '{% schema %}', JSON.stringify(schema, null, 2), '{% endschema %}', '',
].join('\n');

const cssFiles = readdirSync('dist/assets').filter((file) => file.endsWith('.css'));
assert.equal(cssFiles.length, 1, 'Expected one homepage stylesheet from Vite');
const stylesheet = parse(read(`dist/assets/${cssFiles[0]}`));
// Expand the compiled Tailwind layers in their declared order. Otherwise a
// host theme's unlayered element defaults could override even the local reset.
for (const node of [...stylesheet.nodes]) {
  if (node.type === 'atrule' && node.name === 'layer') {
    if (node.nodes) node.replaceWith(...node.nodes);
    else node.remove();
  }
}
stylesheet.walkRules((rule) => {
  if (rule.parent.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return;
  rule.selectors = rule.selectors.map((selector) => {
    if (/^(?::root|:host|body|main)(?=[:\s]|$)/.test(selector)) {
      return selector.replace(/^(?::root|:host|body|main)/, scope);
    }
    if (/^html(?=[:\s]|$)/.test(selector)) {
      return selector.replace(/^html/, scope);
    }
    return `${scope} ${selector}`;
  });
  rule.selectors = [...new Set(rule.selectors)];
});
stylesheet.walkAtRules((rule) => {
  if (rule.name.endsWith('keyframes') && rule.params === 'crawl') rule.params = 'bugz-home-crawl';
  if (rule.name === 'media') rule.params = absoluteUnits(rule.params);
});
stylesheet.walkDecls((declaration) => {
  if (declaration.prop === 'animation') declaration.value = declaration.value.replace(/\bcrawl\b/, 'bugz-home-crawl');
  declaration.value = absoluteUnits(declaration.value);
});

// Shopify themes such as Dawn use a 10px root font size. Keep the export
// dimensions independent without changing utility class names or the theme root.
function absoluteUnits(value) {
  return value.replace(/(?<![\w-])(-?(?:\d*\.)?\d+)rem\b/g, (_, size) => `${Number(size) * 16}px`);
}
const css = stylesheet.toString()
  .replace(/--tw-/g, '--bugz-tw-') + `
.bugz-home { font-size: 16px; line-height: 1.5; letter-spacing: normal; text-align: left; isolation: isolate; }
.bugz-home [hidden] { display: none !important; }
.bugz-home .bugz-photo-fallback { position: absolute; inset: 25% 0 auto; padding: 0 8px; text-align: center; font-size: 14px; }
.bugz-home .hero-image-wrap .bugz-photo-fallback { color: var(--pearl); }
.bugz-home [data-bugz-rail] li > div { position: relative; }
.bugz-home:not([data-bugz-ready]) .filters,
.bugz-home:not([data-bugz-ready]) [data-bugz-step] { display: none; }
@media (max-width: 900px) {
  .bugz-home .menu-toggle { min-width: 44px; min-height: 44px; font-size: 14px; }
  .bugz-home:not([data-bugz-ready]) .menu-toggle { display: none; }
  .bugz-home:not([data-bugz-ready]) .site-header { height: auto; min-height: 88px; grid-template-columns: 1fr; gap: 10px; }
  .bugz-home:not([data-bugz-ready]) .site-header nav { display: flex; position: static; flex-flow: row wrap; padding: 0 0 12px; }
}
`;

mkdirSync(`${packageDir}/sections`, { recursive: true });
mkdirSync(`${packageDir}/assets`, { recursive: true });
mkdirSync(path.dirname(download), { recursive: true });
writeFileSync(`${packageDir}/sections/bugz-home.liquid`, liquid);
writeFileSync(`${packageDir}/assets/bugz-home.css`, css);
copyFileSync('shopify/bugz-home.js', `${packageDir}/assets/bugz-home.js`);
copyFileSync('shopify/README.md', `${packageDir}/README.md`);
for (const [file, source] of assets) copyFileSync(source, `${packageDir}/assets/${file}`);

execFileSync('python3', ['-c', `
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
import sys
root, target = map(Path, sys.argv[1:])
with ZipFile(target, 'w') as archive:
    for item in sorted(root.rglob('*')):
        if item.is_file():
            archive.writestr(ZipInfo(item.relative_to(root).as_posix()), item.read_bytes(), compress_type=ZIP_DEFLATED)
with ZipFile(target) as archive:
    assert archive.testzip() is None
    assert len([name for name in archive.namelist() if name.endswith('.webp')]) == 15
`, packageDir, download], { stdio: 'inherit' });
mkdirSync('dist/downloads', { recursive: true });
copyFileSync(download, 'dist/downloads/bugz-nailz-shopify.zip');
console.log(`Shopify section and ${assets.size} photo assets exported to ${download}`);
