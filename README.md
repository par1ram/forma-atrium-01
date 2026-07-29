# FORMA — ATRIUM 01

Флагманский 3D-лендинг архитектурного бюро: пользователь исследует дом,
собирает конфигурацию, получает предварительный расчёт и отправляет проект
менеджеру.

## Стек

- Next.js 16, React 19, TypeScript и Bun;
- React Three Fiber, Drei и Three.js;
- Zustand, Zod, Vercel Analytics и Speed Insights;
- Sentry и серверный CRM adapter.

## Локальный запуск

```bash
bun install
cp .env.example .env.local
bun run dev
```

Откройте [http://localhost:3000](http://localhost:3000). По умолчанию форма
работает с in-memory CRM adapter и не отправляет контакты наружу.

## Проверки

```bash
bun run lint
bun run typecheck
bun run test
bun run assets:check
bun run build
```

Переменные окружения перечислены в `.env.example`. Реальные `.env*`, исходный
тяжёлый GLB и локальная конфигурация Vercel исключены из Git.

## 3D asset

Модель основана на
[Modern Coastal Hillside Villa by Visthétique](https://sketchfab.com/3d-models/modern-coastal-hillside-villa-7aa1124e2f0a4013a16f61404deb8259),
лицензия [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Список
внесённых изменений зафиксирован в `assets/atrium-01.asset.json`.

Для повторной сборки KTX2 delivery нужен `basisu` 2.1+:

```bash
brew install basis_universal
bun run assets:build
```
