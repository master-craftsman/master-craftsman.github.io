// Превращает плоские ключи content.json в данные страницы для одного языка.
const month = (en) => {
  const date = new Date(`1 ${en} UTC`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 7);
};

export const pageData = (content, site, lang) => {
  const keys = Object.keys(content);
  const get = (key, l = lang) => {
    const value = content[key];
    const text = typeof value === 'object' ? value?.[l] : value;
    if (!text) throw new Error(`content.json: нет текста «${key}» (${l})`);
    return text;
  };
  // Номера по порядку: summary-1, summary-2, …
  const numbered = (pattern) => keys.map((k) => k.match(pattern)).filter(Boolean)
    .sort((a, b) => a[1] - b[1]).map((m) => m[0]);

  const period = (key) => {
    const labels = get(key).split(' — ');
    return get(key, 'en').split(' — ').map((en, i) => [month(en), labels[i]]);
  };
  const jobs = keys.map((k) => k.match(/^job-(.+)-period$/)?.[1]).filter(Boolean).map((id) => {
    const [start, end] = period(`job-${id}-period`);
    return {
      start, end,
      title: get(`job-${id}-title`),
      company: get(`job-${id}-company`),
      location: get(`job-${id}-location`),
      about: get(`job-${id}-about`),
      results: numbered(new RegExp(`^job-${id}-result-(\\d+)$`)).map((k) => get(k)),
    };
  });

  // Группа навыков — ключ skills-*, под ней идут её навыки skill-*.
  const groups = [];
  for (const k of keys) {
    if (k.startsWith('skills-')) groups.push([get(k), []]);
    else if (k.startsWith('skill-')) groups.at(-1)[1].push(get(k));
  }

  const section = (id) => get(`section-${id}`);
  return {
    lang, ...site[lang],
    name: get('name'), role: get('role'), heading: `${get('title-1')} ${get('title-2')}`,
    eyebrow: get('eyebrow').split(/\s*\/\/\s*/), status: get('status'), lead: get('lead'), footer: get('footer-name'),
    buttons: { cv: get('button-cv'), telegram: get('button-telegram') },
    labels: { profile: get('label-profile'), lines: get('label-lines') },
    nav: { summary: section('summary'), experience: section('experience'), skills: section('skills'), education: section('education'), contact: get('nav-contact') },
    code: { name: get('code-name'), stack: get('code-stack'), i_test: get('code-tests'), now: get('code-now') },
    summary: {
      title: section('summary'),
      text: numbered(/^summary-(\d+)$/).map((k) => get(k)),
      stats: numbered(/^stat-(\d+)-value$/).map((k) => [get(k), get(k.replace('value', 'label'))]),
    },
    experience: { title: section('experience'), total: get('jobs-total'), jobs },
    skills: { title: section('skills'), groups },
    education: { title: section('education'), school: get('education-school'), degree: get('education-degree'), period: get('education-period') },
    languages: { title: section('languages'), items: numbered(/^lang-(\d+)-name$/).map((k) => [get(k), get(k.replace('name', 'level'))]) },
    contact: { title: section('contact') },
    contacts: { telegram: get('contact-telegram'), email: get('contact-email'), linkedin: get('contact-linkedin'), github: get('contact-github') },
  };
};
