# Архитектура

## 1. Подход

Используем строгие правила Feature-Sliced Design, адаптированные под Next.js App
Router.

Официальный слой FSD `pages` в этом проекте называется `views`, потому что
`src/pages` активировал бы Pages Router Next.js. Это единственное осознанное
переименование слоя.

Направление зависимостей:

```text
app → views → widgets → features → entities → shared
```

Слой может импортировать только слои ниже. Импорты между слайсами одного слоя
запрещены, кроме явно документированного shared API.

## 2. Целевая структура

```text
src/
├── app/                         # Next routes, metadata, providers, route handlers
├── views/
│   └── landing/
├── widgets/
│   ├── hero-experience/
│   ├── story-sections/
│   ├── configurator-panel/
│   ├── estimate-summary/
│   └── lead-section/
├── features/
│   ├── explore-building/
│   ├── inspect-hotspot/
│   ├── configure-building/
│   ├── calculate-estimate/
│   ├── submit-lead/
│   └── track-analytics/
├── entities/
│   ├── building/
│   ├── configuration/
│   ├── estimate/
│   └── lead/
└── shared/
    ├── api/
    ├── config/
    ├── lib/
    ├── model/
    ├── three/
    ├── types/
    └── ui/

public/
├── models/
├── textures/
├── environments/
├── images/
├── video/
└── fonts/
```

## 3. Назначение слоёв

### `src/app`

- routing;
- root layout и metadata;
- provider composition;
- server endpoints / route handlers;
- error, loading и not-found boundaries.

В `app` запрещены бизнес-правила, Zustand store, большие UI-компоненты и
реализация Three.js-сцены.

### `views`

Композиция полной страницы. `landing` связывает widgets и задаёт порядок
секций, но не реализует их внутреннее поведение.

### `widgets`

Крупные самостоятельные блоки страницы. Widget может собирать несколько
features и entities.

### `features`

Пользовательские действия и бизнес-возможности: открыть hotspot, выбрать фасад,
посчитать estimate, отправить lead.

### `entities`

Предметные модели и их UI-представления: building, configuration, estimate,
lead. Формулы и инварианты живут рядом с соответствующей entity.

### `shared`

Переиспользуемая инфраструктура без знания предметной области:

- UI primitives;
- 3D infrastructure;
- generic hooks;
- API helpers;
- env parsing;
- analytics transport interface;
- constants и utility types.

## 4. Структура слайса

Допустимые сегменты:

```text
slice/
├── api/
├── config/
├── lib/
├── model/
├── ui/
└── index.ts
```

Создавать только реально нужные сегменты. Пустые папки и «на будущее»
запрещены.

Публичный API слайса задаётся через `index.ts`. Внутри слайса разрешены прямые
relative imports. Между слайсами — только через public API.

Исключение: в `shared` избегаем большого общего barrel. Импортируем из
конкретного слайса, например `@/shared/ui/button`, чтобы не раздувать bundle.

## 5. Server и client boundaries

- По умолчанию компоненты серверные.
- `"use client"` ставится на минимальном интерактивном корне.
- 3D experience загружается динамически и не входит в server render.
- SEO-текст, заголовки, fallback, форма-каркас и контент остаются в HTML.
- В Client Components передаются минимальные сериализуемые props.
- Third-party analytics загружается после критического контента.
- Независимые серверные операции запускаются параллельно.

## 6. Архитектура 3D

Используем один постоянный `<Canvas>` на весь интерактивный сценарий.

```text
ExperienceShell
├── CapabilityGate
│   ├── WebGLExperience
│   └── VisualFallback
├── Canvas
│   ├── PerformanceController
│   ├── CameraRig
│   ├── LightingRig
│   ├── BuildingModel
│   ├── HotspotLayer
│   └── SceneEffects
└── HtmlOverlay
```

Правила:

- не создавать Canvas на каждую секцию;
- camera rig читает нормализованный progress, а не DOM напрямую;
- частые значения хранятся в refs/transient store и не вызывают React
  re-render каждый кадр;
- бизнес-состояние конфигурации отделено от состояния камеры;
- сложная видимая геометрия не обязана участвовать в raycasting — hotspots
  используют простые hit areas;
- ресурсы переиспользуются и корректно освобождаются;
- `preserveDrawingBuffer` выключен, если нет подтверждённой функции screenshot;
- DPR и качество адаптивны.

## 7. Состояние

Разделяем 4 категории:

1. **Domain state** — configuration, estimate, lead draft.
2. **Experience state** — active chapter, hotspot, interaction mode.
3. **Transient frame state** — camera progress, pointer smoothing, animation
   values; refs или imperative store access.
4. **Server state** — результат отправки lead и внешние ответы.

Zustand store не должен становиться свалкой. Domain-модели и чистые функции
остаются в entities. Store только координирует изменяемое состояние.

Состояние, которое полезно для deep link, хранится в URL:

- выбранный пакет;
- выбранный фасад;
- активная конфигурационная секция.

Не синхронизировать в URL покадровый scroll progress.

## 8. Данные и контракты

Все внешние payload валидируются Zod-схемами.

```text
ConfigurationSchema
EstimateInputSchema
EstimateResultSchema
LeadRequestSchema
LeadResponseSchema
AnalyticsEventSchema
```

Расчёт должен быть чистой детерминированной функцией:

```text
configuration + pricingVersion → estimate
```

Сервер повторно валидирует и пересчитывает estimate. Клиентская сумма не
считается доверенной.

CRM интегрируется через интерфейс:

```text
LeadGateway
├── MockLeadGateway
└── ProductionCrmLeadGateway
```

Секреты доступны только серверному адаптеру.
Production webhook получает заголовок `idempotency-key` и обязан
дедуплицировать повторную доставку с тем же ключом.

## 9. Аналитика

UI вызывает типизированную предметную функцию, а не SDK напрямую:

```text
track({ name: "config_option_selected", ...payload })
```

Transport заменяем:

- production: provider, зафиксированный в `02-stack-and-skills.md`;
- test: in-memory spy;
- unavailable/blocked: noop.

Analytics failure никогда не ломает основной сценарий.

## 10. Ошибки и fallback

Границы ошибок:

- route-level Next error boundary;
- 3D ErrorBoundary;
- asset loading fallback;
- lead submission error state;
- analytics transport isolation.

No-WebGL и 3D-error режимы показывают:

- качественный poster/video fallback;
- те же главы и hotspots как HTML-карточки;
- тот же конфигуратор;
- тот же estimate и lead flow.

## 11. Тестовая стратегия

- Unit: pricing, configuration rules, schemas, event mapping.
- Component: configurator controls и form states при необходимости.
- E2E: основной funnel, reduced-motion, fallback и mobile viewport.
- Visual QA: desktop, mobile, WebGL, fallback, loading, success, error.
- Performance QA: production build, throttled mobile profile и реальные
  ассеты.
