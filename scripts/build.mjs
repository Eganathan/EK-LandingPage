import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const siteUrl = new URL(process.env.SITE_URL || 'http://127.0.0.1:1318/');
if (siteUrl.hostname.endsWith('.github.io') || siteUrl.hostname === 'eknath.dev' || siteUrl.hostname.endsWith('.eknath.dev')) siteUrl.protocol = 'https:';
if (!['https:', 'http:'].includes(siteUrl.protocol)) throw new Error('SITE_URL must be an HTTP(S) URL');
siteUrl.search = ''; siteUrl.hash = '';
if (!siteUrl.pathname.endsWith('/')) siteUrl.pathname += '/';
const publicUrl = siteUrl.href;
const publicImage = new URL('images/social-card.png', siteUrl).href;
const profile = JSON.parse(await readFile(path.join(root, 'data/profile.json'), 'utf8'));
const landing = JSON.parse(await readFile(path.join(root, 'data/landing.json'), 'utf8'));
const recent = JSON.parse(await readFile(path.join(root, 'data/recent.json'), 'utf8'));
const press = JSON.parse(await readFile(path.join(root, 'data/press.json'), 'utf8'));
const corner = JSON.parse(await readFile(path.join(root, 'data/corner.json'), 'utf8'));
const rawRedirects = JSON.parse(await readFile(path.join(root, 'data/redirects.json'), 'utf8'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const items = (list, origin) => (list || []).filter(item => new URL(item.url).origin === origin).slice(0, 3).map(item => {
  const date = new Date(item.date + 'T00:00:00Z');
  const time = Number.isNaN(date.getTime()) ? '' : `<time datetime="${escape(item.date)}">${escape(new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date))}</time>`;
  return `<li><a href="${escape(item.url)}"><strong title="${escape(item.title)}">${escape(item.title.split(' - ')[0])}</strong><small>${time}${escape(item.description)}</small></a></li>`;
}).join('\n');
const built = JSON.parse(await readFile(path.join(root, 'data/built.json'), 'utf8'));
// My stack: /uses/. The list is data/uses.json, the logos come from the shared set, data/ek-icons.json (edit it in EK-Design).
const uses = JSON.parse(await readFile(path.join(root, 'data/uses.json'), 'utf8'));
const usesIcons = JSON.parse(await readFile(path.join(root, 'data/ek-icons.json'), 'utf8')).icons;
// Two icon buttons per card: open it, and its code. The whole card also opens it.
const openIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg>';
const codeIcon = `<svg class="logo" viewBox="0 0 24 24" aria-hidden="true"><path d="${escape(usesIcons.github.path)}"/></svg>`;
const builtLink = (url, label, icon) => `<a class="ek-btn ek-btn-quiet ek-btn-icon ek-btn-sm" href="${escape(url)}" aria-label="${escape(label)}" title="${escape(label)}">${icon}</a>`;
for (const item of built.items) if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date || '')) throw new Error(`data/built.json: ${item.name} needs a date (the date of its page on projects.eknath.dev)`);
// Newest first. The sort is stable, so two on one day keep the order they are written in.
built.items.sort((a, b) => b.date.localeCompare(a.date));
const builtItems = built.items.map(item => `<li><h3>${escape(item.name)}</h3><p>${escape(item.text)}</p><div class="built-links">${builtLink(item.url, `Open ${item.name}`, openIcon)}${builtLink(item.code, `${item.name} code on GitHub`, codeIcon)}</div></li>`).join('\n');
const usesMark = item => {
  if (item.icon && !usesIcons[item.icon]) throw new Error(`Unknown icon ${item.icon} for ${item.name}`);
  if (item.image) return `<img src="../${escape(item.image)}" alt="">`;
  return item.icon ? `<svg viewBox="0 0 24 24"><path d="${escape(usesIcons[item.icon].path)}"/></svg>` : escape(item.name[0]);
};
const usesItems = uses.groups.flatMap(group => group.items);
const usesNow = uses.now.map(([k, v]) => `<div><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join('');
// The home page shows what I open every day, and each one opens the thing itself.
const dailyLogos = uses.daily.map(item => `<li><a href="${escape(item.url)}">${item.image ? `<img src="./${escape(item.image)}" alt="">` : item.icon ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${escape(usesIcons[item.icon].path)}"/></svg>` : ''}<b>${escape(item.name)}</b></a></li>`).join('');
const structuredData = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: profile.name, description: press.bios.find(b => b.id === 'bio-short').text, alternateName: profile.nickname, url: publicUrl, image: publicImage, jobTitle: profile.jobTitle, worksFor: { '@type': 'Organization', name: profile.organisation }, knowsAbout: profile.interests, sameAs: [profile.linkedin, 'https://github.com/Eganathan', 'https://x.com/eknath_dev', 'https://www.threads.com/@3kna7h__', 'https://stackoverflow.com/users/6462865/eknath', 'https://g.dev/eknath'] }).replace(/</g, '\\u003c');
const siteHeader = await readFile(path.join(root, 'src/partials/header.html'), 'utf8');
const cornerItems = corner.items.slice(0, 3).map(item => {
  const date = new Date(item.date + 'T00:00:00Z');
  const label = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
  return `<li><a href="${escape(item.url)}"><p>${escape(item.text)}</p><small><time datetime="${escape(item.date)}">${escape(label)}</time> · Threads</small></a></li>`;
}).join('\n');
const values = { siteHeader, openIcon, builtItems, cornerItems, cornerProfile: escape(corner.profile), usesNow, dailyLogos, usesCount: String(usesItems.length), ...Object.fromEntries(Object.entries({ ...profile, ...landing }).map(([key, value]) => [key, escape(value)])), siteUrl: escape(publicUrl), siteImage: escape(publicImage), structuredData, blogItems: items(recent.blog, 'https://md.eknath.dev'), projectItems: items(recent.projects, 'https://projects.eknath.dev'), quickrefItems: items(recent.quickref, 'https://qref.eknath.dev') };
const hash = async file => createHash('md5').update(await readFile(path.join(root, file))).digest('hex').slice(0, 8);
values.componentsHash = await hash('css/ek-components.css'); values.homeCssHash = await hash('css/home.css'); values.homeJsHash = await hash('js/home.js'); values.searchJsHash = await hash('js/ek-search.js');
const template = await readFile(path.join(root, 'src/index.html'), 'utf8');
const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => { if (!(key in values)) throw new Error(`Unknown template field ${key}`); return values[key]; });

// Press kit: /press/ plus a machine-readable press.json.
const attr = escape;
const pressValues = {
  ...values,
  siteHeader: siteHeader.replace(/href="\.\/"/g, 'href="../"').replace('aria-current="page"', ''),
  socialImage: escape(publicImage),
  bios: press.bios.map(b => `<article class="bio"><div class="bio-top"><h3>${escape(b.label)}</h3><button type="button" class="ek-btn ek-btn-sm copy-email" data-copy-text="${attr(b.text)}" data-copy-done="Bio copied" hidden>Copy</button></div><p id="${escape(b.id)}">${escape(b.text)}</p></article>`).join(''),
  facts: press.facts.map(([k, v]) => `<div><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join(''),
  topics: press.topics.map(t => `<li><a href="${escape(t.url)}"><h3>${escape(t.title)}</h3><p>${escape(t.text)}</p></a></li>`).join(''),
  assets: press.assets.map(a => `<li><a class="asset" href="../${escape(a.file)}" download><span class="asset-thumb"><img src="../${escape(a.file)}" alt="" loading="lazy"></span><span><strong>${escape(a.name)}</strong><small>${escape(a.note)}</small></span></a></li>`).join(''),
  swatches: press.brand.colors.map(([n, hex, use]) => `<li><span class="swatch" style="background:${escape(hex)}"></span><strong>${escape(n)}</strong><code>${escape(hex)}</code><small>${escape(use)}</small></li>`).join(''),
  fonts: press.brand.fonts.map(escape).join(' and '),
  links: press.links.map(([n, u]) => `<li><a href="${escape(u)}">${escape(n)}<span>${escape(u.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span></a></li>`).join(''),
};
const pressTemplate = await readFile(path.join(root, 'src/press.html'), 'utf8');
const pressHtml = pressTemplate.replace(/\{\{(\w+)\}\}/g, (_, key) => { if (!(key in pressValues)) throw new Error(`Unknown press field ${key}`); return pressValues[key]; });
const pressJson = { name: profile.name, nickname: profile.nickname, role: profile.role, tagline: profile.tagline, url: publicUrl, email: 'mail@eknath.dev', bios: Object.fromEntries(press.bios.map(b => [b.id.replace('bio-', ''), b.text])), facts: Object.fromEntries(press.facts), links: Object.fromEntries(press.links), assets: press.assets.map(a => ({ name: a.name, url: new URL(a.file, siteUrl).href })) };

const usesValues = {
  ...values,
  siteHeader: siteHeader.replace(/href="\.\/"/g, 'href="../"').replace('aria-current="page"', ''),
  socialImage: escape(publicImage),
  usesJsHash: await hash('js/uses.js'),
  usesIntro: escape(uses.intro),
  usesUpdated: escape(uses.updated),
  usesUpdatedText: escape(new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(uses.updated + 'T00:00:00Z'))),
  usesMineCount: String(usesItems.filter(item => item.mine).length),
  usesJumps: uses.groups.map(g => `<a href="#${escape(g.id)}">${escape(g.name)}</a>`).join(''),
  usesGroups: uses.groups.map(g => `<section class="press-block uses-group" id="${escape(g.id)}" aria-labelledby="u-${escape(g.id)}"><div class="uses-group-head"><h2 id="u-${escape(g.id)}">${escape(g.name)}</h2><p>${escape(g.text)}</p></div><ul class="uses-list">${g.items.map(item => `<li${item.mine ? ' data-mine' : ''}><a href="${escape(item.url)}"><span class="uses-mark${item.image ? ' uses-mark-image' : ''}" aria-hidden="true">${usesMark(item)}</span><span class="uses-body"><strong>${escape(item.name)}</strong>${item.mine ? '<span class="mine-tag">Built by me</span>' : ''}<span class="uses-why">${escape(item.text)}</span></span></a></li>`).join('')}</ul></section>`).join('\n    '),
};
const usesTemplate = await readFile(path.join(root, 'src/uses.html'), 'utf8');
const usesHtml = usesTemplate.replace(/\{\{(\w+)\}\}/g, (_, key) => { if (!(key in usesValues)) throw new Error(`Unknown uses field ${key}`); return usesValues[key]; });

// People I'm grateful for: /thanks/. The list is data/thanks.json, a name, why, and optionally a link.
const thanks = JSON.parse(await readFile(path.join(root, 'data/thanks.json'), 'utf8'));
const thanksValues = { ...usesValues, thanksIntro: escape(thanks.intro), people: thanks.people.map(([name, why, url]) => `<li><h2>${url ? `<a href="${escape(url)}">${escape(name)}</a>` : escape(name)}</h2><p>${escape(why)}</p></li>`).join('') };
const thanksHtml = (await readFile(path.join(root, 'src/thanks.html'), 'utf8')).replace(/\{\{(\w+)\}\}/g, (_, key) => { if (!(key in thanksValues)) throw new Error(`Unknown thanks field ${key}`); return thanksValues[key]; });

const reservedTopLevel = new Set(['press', 'uses', 'thanks', 'css', 'js', 'images', 'fonts', 'webfonts', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'llms.txt', 'index.html', '404.html']);
const redirects = Object.create(null);
for (const [rawSlug, target] of Object.entries(rawRedirects)) {
  const slug = String(rawSlug).replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!slug || !/^[a-z0-9/_-]+$/.test(slug) || slug.split('/').some(seg => !seg || seg === '.' || seg === '..')) {
    throw new Error(`Invalid redirect slug: ${rawSlug}`);
  }
  const topSegment = slug.split('/')[0];
  if (reservedTopLevel.has(topSegment)) throw new Error(`Redirect slug collides with site asset: ${slug}`);
  if (slug in redirects) throw new Error(`Duplicate redirect slug after normalization: ${slug}`);
  const parsed = new URL(String(target));
  if (!['https:', 'http:', 'mailto:'].includes(parsed.protocol)) {
    throw new Error(`Unsupported redirect URL protocol for ${slug}: ${target}`);
  }
  redirects[slug] = parsed.href;
}

const redirectShell = ({ title, headMeta, bodyContent, script }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${escape(title)}</title>
  ${headMeta}
  <style>
    :root{color-scheme:dark light;--bg:#0d1422;--text:#edf2fa;--muted:#a5b2c7;--accent:#9db8ff}
    @media(prefers-color-scheme:light){:root{--bg:#f5f7fa;--text:#172033;--muted:#667085;--accent:#315efb}}
    body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:var(--bg);color:var(--text);font:400 16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    main{max-width:520px;text-align:center}
    p{margin:0 0 12px;color:var(--muted)}
    a{color:var(--accent)}
  </style>
  <script>${script}</script>
</head>
<body>
  <main>${bodyContent}</main>
</body>
</html>
`;

const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await writeFile(path.join(output, 'index.html'), html);
await writeFile(path.join(output, '.nojekyll'), '');
await mkdir(path.join(output, 'press'), { recursive: true });
await writeFile(path.join(output, 'press/index.html'), pressHtml);
await writeFile(path.join(output, 'press/press.json'), JSON.stringify(pressJson, null, 2) + '\n');
await mkdir(path.join(output, 'uses'), { recursive: true });
await writeFile(path.join(output, 'uses/index.html'), usesHtml);
await mkdir(path.join(output, 'thanks'), { recursive: true });
await writeFile(path.join(output, 'thanks/index.html'), thanksHtml);
await writeFile(path.join(output, 'robots.txt'), [
  'User-agent: *',
  'Allow: /',
  '',
  '# AI agents welcome: explicit allowances (agent-legibility, EK-Tools#1)',
  'User-agent: meta-webindexer',
  'Allow: /',
  '',
  'User-agent: Google-Agent',
  'Allow: /',
  '',
  'User-agent: Claude-Agent',
  'Allow: /',
  '',
  `Sitemap: ${new URL('sitemap.xml', siteUrl).href}`,
  '',
].join('\n'));
await writeFile(path.join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(publicUrl)}</loc></url><url><loc>${escape(publicUrl + 'press/')}</loc></url><url><loc>${escape(publicUrl + 'uses/')}</loc></url><url><loc>${escape(publicUrl + 'thanks/')}</loc></url></urlset>\n`);
await writeFile(path.join(output, 'llms.txt'), `# ${profile.name} (${profile.nickname})\n\n> ${profile.metaDescription}\n\n${profile.shortBio}\n\n## Website\n\n- [Profile](${publicUrl})\n- [Blog](https://md.eknath.dev/): Engineering articles and notes.\n- [Projects](https://projects.eknath.dev/): Projects and experiments.\n- [QuickRef](https://qref.eknath.dev/): Developer references.\n- [Press kit](${publicUrl}press/): Bios, facts, photo and logo.\n- [My stack](${publicUrl}uses/): What I use for apps, backend, websites and AI, and why.\n- [GitHub](https://github.com/Eganathan)\n- [LinkedIn](${profile.linkedin})\n`);

for (const [slug, targetUrl] of Object.entries(redirects)) {
  const targetDir = path.join(output, slug);
  await mkdir(targetDir, { recursive: true });
  const pageHtml = redirectShell({
    title: `Redirecting · ${profile.nickname}`,
    headMeta: `<meta http-equiv="refresh" content="0; url=${escape(targetUrl)}">`,
    bodyContent: `<p>Redirecting to destination…</p><p><a href="${escape(targetUrl)}">${escape(targetUrl)}</a></p>`,
    script: `window.location.replace(${safeJson(targetUrl)});`,
  });
  await writeFile(path.join(targetDir, 'index.html'), pageHtml);
}

// 404.html is two things. A known short link (eknath.dev/gh and so on) redirects at once, before anything is drawn. Any other
// address is a real "page not found": the common 404 page (shared with the other sites), not a silent redirect to the home page.
const notFoundScript = [
  `const redirects=${safeJson(redirects)};`,
  `const basePath=${safeJson(siteUrl.pathname)};`,
  `const rawPath=window.location.pathname;`,
  `const relPath=rawPath.startsWith(basePath)?rawPath.slice(basePath.length):rawPath;`,
  `const slug=relPath.replace(/^\\/+|\\/+$/g,'').toLowerCase();`,
  `if(Object.prototype.hasOwnProperty.call(redirects,slug)){document.documentElement.style.visibility='hidden';window.location.replace(redirects[slug]);}`,
  // HopCode: eknath.dev/htf (also /h:tf and /h/tf) hops to hop.eknath.dev/tf, so a code never needs the whole address typed.
  `const hop=slug.match(/^h[:\\/]?([a-z0-9][a-z0-9-]{0,39})$/);`,
  `if(hop){document.documentElement.style.visibility='hidden';window.location.replace('https://hop.eknath.dev/'+hop[1]);}`,
].join('');
const notFoundContent = (await readFile(path.join(root, 'src/partials/404-content.html'), 'utf8')).replaceAll('{{homeUrl}}', escape(publicUrl));
const notFoundHtml = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="color-scheme" content="dark light">
  <title>Page not found · ${escape(profile.name)} (${escape(profile.nickname)})</title>
  <link rel="icon" type="image/svg+xml" href="${escape(new URL('images/icons/favicon.svg', siteUrl).href)}">
  <script src="${escape(new URL('js/ek-theme-preference.js', siteUrl).href)}"></script>
  <link rel="stylesheet" href="${escape(new URL('css/ek-tokens.css', siteUrl).href)}">
  <link rel="stylesheet" href="${escape(new URL('css/ek-theme.css', siteUrl).href)}">
  <link rel="stylesheet" href="${escape(new URL('css/ek-header.css', siteUrl).href)}">
  <script>${notFoundScript}</script>
</head>
<body>
  ${siteHeader.replace(/href="\.\/"/g, `href="${escape(publicUrl)}"`).replace('aria-current="page"', '')}
  <main id="main" class="shell">${notFoundContent}</main>
  <script src="${escape(new URL('js/ek-theme.js', siteUrl).href)}" defer></script>
  <script src="${escape(new URL('js/ek-search.js', siteUrl).href)}" defer></script>
  <script src="${escape(new URL('js/ek-404.js', siteUrl).href)}" defer></script>
</body>
</html>
`;
await writeFile(path.join(output, '404.html'), notFoundHtml);

// Explicit public assets only: PHP endpoints, deployment scripts and source stay out.
for (const name of ['css', 'js', 'images', 'fonts', 'webfonts', 'favicon.ico']) await cp(path.join(root, name), path.join(output, name), { recursive: true });
console.log(`Static landing page built in dist/ (${Object.keys(redirects).length} redirects).`);
