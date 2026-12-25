# Arman Beokash — CV

Сайт-резюме на английском и русском: https://master-craftsman.github.io

Статические страницы без зависимостей, нужен только Node.js 20+.

## Посмотреть у себя

```
npm start
```

Откроется на http://localhost:4173.

## Поправить резюме

Все тексты — в `content/content.json`, у каждого есть `en` и `ru`.

- **Через макет.** Поменяйте переменную `content-*` в `LoginPage.pen`, сохраните макет и выполните `npm run sync`. Команда заменит `content.json` текстами из макета.
- **Прямо на GitHub.** Откройте `content/content.json`, нажмите карандаш, сохраните. Ту же правку внесите в макет, иначе следующий `sync` её затрёт.

Новое место работы — ключи `job-<имя>-period`, `-location`, `-title`, `-company`, `-about`, `-result-1`…; порядок на сайте такой же, как в файле.

Заголовок и описание для поисковиков — `content/site.json`. Фото и PDF — `src/assets/`.

## Публикация

Каждый push в `main` собирает сайт и выкладывает его на GitHub Pages (`.github/workflows/deploy.yml`). В настройках репозитория один раз нужно выбрать Settings → Pages → Source → **GitHub Actions**.

Свой домен: укажите его в Settings → Pages и в `site.config.json`.

Шрифт JetBrains Mono — лицензия SIL OFL 1.1, текст в `src/assets/jetbrains-mono-LICENSE.txt`.
