// Переносит тексты из макета PurpleFlow (переменные content-*) в content/content.json.
// Макет: npm run sync -- путь/к/LoginPage.pen (по умолчанию ../LoginPage.pen).
import { readFile, writeFile } from 'node:fs/promises';

const pen = process.argv[2] ?? new URL('../LoginPage.pen', import.meta.url);
const out = new URL('content/content.json', import.meta.url);
const { variables } = JSON.parse(await readFile(pen, 'utf8'));
const old = JSON.parse(await readFile(out, 'utf8').catch(() => '{}'));

const fresh = {};
for (const [name, { value }] of Object.entries(variables)) {
  if (!name.startsWith('content-')) continue;
  fresh[name.slice('content-'.length)] = Array.isArray(value)
    ? Object.fromEntries(value.map((v) => [v.theme.lang, v.value]))
    : value;
}
if (!Object.keys(fresh).length) throw new Error('В макете нет переменных content-*. Он сохранён?');

// Порядок задаёт content.json (по нему идут работы и навыки): новые ключи встают в конец.
const keys = [...Object.keys(old).filter((k) => k in fresh), ...Object.keys(fresh).filter((k) => !(k in old))];
const next = Object.fromEntries(keys.map((k) => [k, fresh[k]]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (const k of keys) if (!same(old[k], next[k])) console.log(k in old ? `изменён  ${k}` : `добавлен ${k}`);
for (const k of Object.keys(old)) if (!(k in next)) console.log(`удалён   ${k}`);
await writeFile(out, JSON.stringify(next, null, 2) + '\n');
console.log(`Готово: ${keys.length} текстов в content/content.json`);
