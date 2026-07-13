# Стек и скиллы

## 1. Зафиксированная основа

Текущий проект:

- Bun — package manager и runtime команд;
- Next.js `16.2.9`;
- React `19.2.4`;
- TypeScript `5.x`, strict mode;
- App Router;
- Tailwind CSS `4.x`;
- ESLint `9.x`.

Версии в `package.json` и `bun.lock` являются фактическим источником истины.
Этот файл описывает выбор технологий, но не должен вручную дублировать каждый
patch-релиз после обновления.

Перед использованием API Next.js необходимо читать релевантную документацию в
`node_modules/next/dist/docs/`, как требует корневой `AGENTS.md`.

## 2. Runtime-зависимости

### 3D

- `three`;
- `@react-three/fiber`;
- `@react-three/drei`;
- ограниченный `OrbitControls` через Drei.

`@react-three/postprocessing` добавляется только если конкретный эффект прошёл
визуальную и performance-проверку.

### Состояние и данные

- `zustand` — состояние сценария и конфигуратора;
- `zod` — общие схемы конфигурации, estimate и lead payload;
- нативные HTML-формы и `FormData` — форма заявки без отдельного form SDK.

### Наблюдаемость и качество

- Vercel Analytics — продуктовые события через типизированный adapter;
- Vercel Speed Insights — полевые performance-сигналы;
- Sentry — ошибки клиента, WebGL и серверной отправки;
- Playwright — основной пользовательский smoke/e2e;
- Vitest — только для чистых доменных функций, где тест приносит ценность.

Конкретная CRM выбирается через адаптер. На этапе портфолио по умолчанию
используется mock adapter; интеграция не должна быть зашита в UI.

## 3. Принципы выбора библиотек

- Сначала нативные возможности React, Next.js, Three.js и браузера.
- Новая runtime-зависимость требует конкретного use case.
- Не ставить библиотеку ради одного простого helper.
- Не использовать одновременно 2 библиотеки для одной категории анимаций.
- Нативный `requestAnimationFrame` управляет детерминированным anchor scroll.
- CSS управляет простыми hover/focus/opacity/transform переходами.
- `useFrame` используется для непрерывных 3D-изменений, но не как глобальный
  менеджер бизнес-состояния.
- React Spring не входит в базовый стек; добавить только при необходимости
  физически правдоподобных direct-manipulation переходов.
- Leva разрешена только как dev dependency и не попадает в production UI.

## 4. Установленные скиллы

| Скилл | Когда применять |
|---|---|
| `react-best-practices` | Любая реализация или ревью React/Next; особенно client boundary, bundle, waterfalls и re-render |
| `web-design-guidelines` | После создания или существенного изменения UI; accessibility, forms, motion, touch и UX audit |
| `r3f-fundamentals` | Canvas, scene graph, render loop, refs, disposal |
| `r3f-loaders` | GLB, textures, HDRI, Suspense, preload и fallback |
| `r3f-materials` | PBR-материалы, варианты фасада, стекло и material budgets |
| `r3f-lighting` | Environment, key light, shadows и lighting performance |
| `r3f-animation` | camera/object animation, scroll progress, refs и transient state |
| `r3f-interaction` | hotspots, raycasting, camera controls, touch и selection |

## 5. Матрица применения скиллов

### При создании 3D shell

Использовать:

- `react-best-practices`;
- `r3f-fundamentals`;
- `r3f-loaders`;
- `r3f-lighting`.

### При создании scroll story

Использовать:

- `r3f-animation`;
- `r3f-interaction`;
- `react-best-practices`.

### При создании конфигуратора

Использовать:

- `r3f-materials`;
- `r3f-animation`;
- `react-best-practices`;
- после реализации — `web-design-guidelines`.

### При создании формы

Использовать:

- `react-best-practices`;
- после реализации — `web-design-guidelines`.

### Перед релизом

Использовать:

- `web-design-guidelines` для всего UI;
- `react-best-practices` для client/server boundaries и bundle;
- релевантные R3F-скиллы для performance review сцены.

## 6. Ограничения скиллов

- Скиллы дают рекомендации, но эта спецификация выше них по приоритету.
- R3F-скиллы написаны для совместимых, но не обязательно текущих major-версий.
  Перед копированием API сверять установленную версию и официальные typings.
- Примеры из скиллов не являются готовой архитектурой проекта.
- Не активировать все скиллы на каждую задачу: только минимально релевантный
  набор.
- `web-design-guidelines` применяется как аудит существующих файлов, а не как
  повод заранее раздувать UI.

## 7. Команды проекта

Базовые:

```bash
bun install
bun run dev
bun run lint
bun run build
```

После добавления тестового контура должны появиться:

```bash
bun run typecheck
bun run test
bun run test:e2e
```

Все команды запускаются через Bun. Не создавать параллельный npm/pnpm/yarn
lockfile.

## 8. Browser matrix

Базовая совместимость следует текущему контракту установленного Next.js:
Chrome 111+, Edge 111+, Firefox 111+ и Safari 16.4+.

Релизная QA-матрица:

| Приоритет | Платформа | Браузер | Что проверяем |
|---|---|---|---|
| P0 | macOS | Chrome current | high-tier 3D, funnel, performance |
| P0 | macOS / iOS | Safari current | WebGL, scroll, touch, forms |
| P0 | Windows | Edge current | integrated GPU, full funnel |
| P0 | Android | Chrome current | low-tier 3D, touch, memory |
| P1 | macOS / Windows | Firefox current | functional parity и fallback |
| P1 | все | browser current − 1 | smoke основного funnel |
| P0 | любой современный | forced no-WebGL | полный functional fallback |

`current` означает stable release на момент проверки. Номера current-версий не
фиксируются в spec, чтобы документ не устаревал каждый месяц.

## 9. Референсные устройства

| Tier | Референс | Viewport | Цель |
|---|---|---|---|
| Desktop high | MacBook Air/Pro на Apple M1, 8 GB | 1440 × 900, DPR 2 | 50–60 FPS |
| Desktop medium | Windows laptop, Intel Iris Xe | 1920 × 1080, DPR 1 | не ниже 45 FPS |
| Mobile high | iPhone 13 | 390 × 844, DPR 3 | стабильные 30+ FPS |
| Mobile medium | Pixel 7 | 412 × 915, DPR около 2.6 | стабильные 30+ FPS |
| Constrained | iPhone SE 2022 или Android 360 px | 375 × 667 / 360 × 800 | low tier без jank |
| Fallback | WebGL2 выключен программно | desktop и mobile | 100% funnel без Canvas |

Рутинные проверки выполняются в Playwright emulation. FPS, memory, context loss
и thermal throttling перед релизом проверяются хотя бы на одном физическом
desktop и одном физическом mobile устройстве; эмуляция этого не заменяет.
