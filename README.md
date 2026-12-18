# Конвертер температур (интерфейс) Л.р.№7

Веб-интерфейс для сервера из ЛР №6. Переводит температуру между шкалами Цельсия, Фаренгейта и Кельвина. Адрес сервера запрашивается у пользователя и сохраняется в `localStorage`.

Сайт: https://denisdruzhinin186.github.io/temp-converter-ui/

## Сервер

Docker-образ: `ghcr.io/denisdruzhinin186/temp-converter:latest`

```bash
docker run --rm -p 8000:8000 ghcr.io/denisdruzhinin186/temp-converter:latest
```

## Запуск интерфейса

```bash
npm ci
npm run dev -- --host
```

`npm ci` нужен один раз, чтобы установить библиотеки. Затем откройте адрес из строки `Local:` (обычно `http://localhost:5173/`), введите адрес сервера (например, `localhost:8000`), нажмите «Сохранить», введите температуру, выберите шкалы и нажмите «Перевести».

Опубликованный сайт работает по https, поэтому браузер разрешает ему обращаться к серверу только по https или по адресу `localhost`.

## Команды

- `npm run build` — сборка в папку `dist`
- `npm test` — автотесты (Vitest)
- `npm run lint` — проверка оформления кода (ESLint)

## GitHub Actions

- `ci.yml` — при Pull Request: тесты, проверка кода, сборка
- `deploy.yml` — при изменении `main`: публикация на GitHub Pages
