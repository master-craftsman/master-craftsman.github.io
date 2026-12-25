const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const each = (list, fn) => list.map(fn).join('');

const icon = (paths) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const icons = {
  download: icon('<path d="M12 15V3M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5"/>'),
  send: icon('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
  menu: icon('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  mail: icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  link: icon('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
  arrow: icon('<path d="M7 7h10v10M7 17 17 7"/>'),
};

const telegram = (c) => `https://t.me/${c.telegram.replace(/^@/, '')}`;

const jsonLd = (t, { url }) => {
  const { contacts } = t;
  const person = {
    '@type': 'Person',
    name: t.name,
    jobTitle: t.role,
    description: t.meta.description,
    email: contacts.email,
    ...(url && { url: `${url}/${t.lang}/`, image: `${url}/assets/arman-beokash.jpg` }),
    sameAs: [`https://${contacts.linkedin}`, `https://${contacts.github}`, telegram(contacts)],
    worksFor: { '@type': 'Organization', name: t.experience.jobs[0].company },
    alumniOf: { '@type': 'CollegeOrUniversity', name: t.education.school },
    knowsLanguage: ['ru', 'en'],
    knowsAbout: t.skills.groups.flatMap(([, items]) => items),
  };
  const data = { '@context': 'https://schema.org', '@type': 'ProfilePage', inLanguage: t.lang, mainEntity: person };
  return JSON.stringify(data).replace(/</g, '\\u003c');
};

const head = (t, { url, base }) => `
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.meta.title)}</title>
<meta name="description" content="${esc(t.meta.description)}">
<meta name="theme-color" content="#0D47DB">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(t.meta.title)}">
<meta property="og:description" content="${esc(t.meta.description)}">
<meta property="og:locale" content="${t.locale}">
${url ? `<meta property="og:url" content="${url}/${t.lang}/">
<meta property="og:image" content="${url}/assets/arman-beokash.jpg">
<link rel="canonical" href="${url}/${t.lang}/">
<link rel="alternate" hreflang="en" href="${url}/en/">
<link rel="alternate" hreflang="ru" href="${url}/ru/">
<link rel="alternate" hreflang="x-default" href="${url}/">
` : ''}<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%230D47DB' d='M0 0h32v32H0z'/%3E%3Cpath fill='%23fff' d='M10 6h12v20H10z'/%3E%3C/svg%3E">
<link rel="preload" href="${base}assets/jetbrains-mono-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/style.css">`;

const deco = (cls, text) => `<span class="deco ${cls}" data-text="${esc(text)}"></span>`;
const panelBar = (file, note) => `<div class="panel-bar"><span class="panel-tab">${file}</span>${deco('panel-note', note)}</div>`;
const cursor = '<span class="cursor" aria-hidden="true"></span>';
const time = ([iso, label]) => (iso ? `<time datetime="${iso}">${esc(label)}</time>` : esc(label));

const job = (j) => `
      <li class="job">
        <p class="job-when">${time(j.start)} — ${time(j.end)}</p>
        <div class="job-title">
          <h3>${esc(j.title)}</h3>
          <p class="job-company">${esc(j.company)}</p>
          <p class="job-location">${esc(j.location)}</p>
          <p class="job-about">${esc(j.about)}</p>
        </div>
        <ul class="job-results">${each(j.results, (r) => `<li>${esc(r)}</li>`)}</ul>
        ${j.end[0] ? deco('badge', 'PASSED') : deco('badge is-running', 'RUNNING')}
      </li>`;

export const page = (t, ctx) => {
  const { base, root } = ctx;
  const { contacts } = t;
  const links = [
    ['telegram', telegram(contacts), contacts.telegram],
    ['email', `mailto:${contacts.email}`, contacts.email],
    ['linkedin', `https://${contacts.linkedin}`, contacts.linkedin],
    ['github', `https://${contacts.github}`, contacts.github],
  ];
  const code = Object.entries(t.code);
  const lang = (l) => `<a href="${base}${l}/" data-lang="${l}" lang="${l}" hreflang="${l}"${l === t.lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`;
  const status = (cls) => `<p class="status ${cls}">${esc(t.status)}</p>`;

  return `<!doctype html>
<html lang="${t.lang}"${root ? ' data-root' : ''}>
<head>${head(t, ctx)}
<script type="application/ld+json">${jsonLd(t, ctx)}</script>
<script type="module" src="${base}assets/main.js"></script>
</head>
<body>
<a class="skip" href="#main">${esc(t.ui.skip)}</a>
<header class="header wrap">
  <a class="logo" href="${base}${t.lang}/"><span class="logo-mark" aria-hidden="true"></span>${esc(t.name)}</a>
  <nav id="nav" class="nav" aria-label="${esc(t.ui.menu)}">${each(Object.entries(t.nav), ([id, label]) => `<a href="#${id}">${esc(label)}</a>`)}</nav>
  <div class="header-right">
    ${status('status-header')}
    <div class="lang" role="group" aria-label="${esc(t.ui.language)}">${lang('en')}${lang('ru')}</div>
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="nav" aria-label="${esc(t.ui.menu)}">${icons.menu}</button>
  </div>
</header>
<main id="main">
  <div class="hero grid-bg">
    <div class="hero-main wrap">
      <div class="intro">
        ${status('status-hero')}
        <p class="eyebrow">${t.eyebrow.map(esc).join(' <span aria-hidden="true">//</span> ')}</p>
        <h1>${esc(t.heading)}${cursor}</h1>
        <p class="lead">${esc(t.lead)}</p>
        <div class="actions">
          <a class="button button-primary" href="${base}assets/Arman_Beokash_CV.pdf" hreflang="en" download>${esc(t.buttons.cv)}${icons.download}</a>
          <a class="button" href="${telegram(contacts)}">${esc(t.buttons.telegram)}${icons.send}</a>
        </div>
        <div class="quick-links">
          <a href="mailto:${esc(contacts.email)}">${icons.mail}${esc(contacts.email)}</a>
          <a href="https://${esc(contacts.linkedin)}">${icons.link}${esc(contacts.linkedin)}</a>
        </div>
      </div>
      <div class="panel photo">${panelBar('arman.jpeg', t.labels.profile)}
        <div class="photo-frame"><img src="${base}assets/arman-beokash.jpg" width="800" height="800" alt="${esc(t.ui.photoAlt)}"></div>
      </div>
    </div>
    <div class="wrap">
      <div class="panel">${panelBar('about_me.py', t.labels.lines)}
        <dl class="code" translate="no">${each(code, ([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)}</dl>
      </div>
    </div>
  </div>
  <section id="summary" class="summary"><div class="wrap">
    <div class="summary-text"><h2>${esc(t.summary.title)}</h2>${each(t.summary.text, (p) => `<p>${esc(p)}</p>`)}</div>
    <ul class="stats">${each(t.summary.stats, ([v, l]) => `<li><strong>${esc(v)}</strong> <span>${esc(l)}</span></li>`)}</ul>
  </div></section>
  <section id="experience" class="dark"><div class="wrap">
    <div class="section-head"><h2>${esc(t.experience.title)}</h2>${deco('total', t.experience.total)}</div>
    <ol class="jobs">${each(t.experience.jobs, job)}
    </ol>
  </div></section>
  <section id="skills"><div class="wrap">
    <h2>${esc(t.skills.title)}</h2>
    <div class="skills">${each(t.skills.groups, ([name, items]) => `
      <div class="skill-group"><h3>${esc(name)}</h3><ul>${each(items, (s) => `<li>${esc(s)}</li>`)}</ul></div>`)}
    </div>
  </div></section>
  <section id="education" class="dark"><div class="wrap two">
    <div><h2>${esc(t.education.title)}</h2>
      <div class="entry"><h3>${esc(t.education.school)}</h3><p>${esc(t.education.degree)}</p><p class="entry-note">${esc(t.education.period)}</p></div>
    </div>
    <div><h2>${esc(t.languages.title)}</h2>${each(t.languages.items, ([n, l]) => `
      <div class="entry"><h3>${esc(n)}</h3><p>${esc(l)}</p></div>`)}
    </div>
  </div></section>
  <section id="contact" class="contact grid-bg"><div class="wrap">
    <h2 class="display">${esc(t.contact.title)}${cursor}</h2>
    <div class="panel">${panelBar('contacts.py', t.labels.lines)}
      <ul class="contacts">${each(links, ([k, href, label]) => `<li><a href="${esc(href)}"><span>${k}</span> <strong>${esc(label).replace(/^github\.com\//, '<b class="host">$&</b>')}</strong>${icons.arrow}</a></li>`)}</ul>
    </div>
    <footer><span>${esc(t.footer)}</span><span>${esc(t.role)}</span></footer>
  </div></section>
</main>
</body>
</html>
`;
};
