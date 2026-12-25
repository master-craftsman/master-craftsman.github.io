// Собирает dist/ из content/*.json. Адрес сайта (canonical, hreflang, sitemap) — в site.config.json.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pageData } from './src/content.mjs';
import { page } from './src/template.mjs';

const at = (path) => new URL(path, import.meta.url);
const json = async (path) => JSON.parse(await readFile(at(path), 'utf8'));

const config = await json('site.config.json');
const url = config.url.replace(/\/+$/, '');
const content = await json('content/content.json');
const site = await json('content/site.json');
const langs = ['en', 'ru'].map((lang) => pageData(content, site, lang));

await rm(at('dist/'), { recursive: true, force: true });
await mkdir(at('dist/assets/'), { recursive: true });
await cp(at('src/assets/'), at('dist/assets/'), { recursive: true });
await cp(at('src/style.css'), at('dist/assets/style.css'));
await cp(at('src/main.js'), at('dist/assets/main.js'));

for (const t of langs) {
  await mkdir(at(`dist/${t.lang}/`), { recursive: true });
  await writeFile(at(`dist/${t.lang}/index.html`), page(t, { url, base: '../' }));
}
// Корень — английская страница; main.js уводит на /ru/, если выбран или предпочитается русский.
await writeFile(at('dist/index.html'), page(langs[0], { url, base: './', root: true }));

if (url) {
  const urls = langs.map((t) => `  <url><loc>${url}/${t.lang}/</loc></url>`).join('\n');
  await writeFile(at('dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  await writeFile(at('dist/robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`);
} else {
  console.warn('! url в site.config.json пустой: canonical, hreflang и sitemap не созданы.');
}
console.log('Готово: dist/');
