# Роадмап

Статус проекта: `Published to GitHub and deployed to Vercel`
Следующая задача: подключить production CRM и при необходимости настроить домен.

## Как обновлять

- `[ ]` — не начато;
- `[-]` — в работе;
- `[x]` — завершено и проверено;
- `[!]` — заблокировано, причина указывается одной строкой.

Одновременно в работе максимум один пункт. После каждой завершённой задачи:

1. обновить checkbox;
2. при необходимости изменить строку `Следующая задача`;
3. не добавлять дневник выполненных действий;
4. значимое решение вне текущей спецификации внести в профильный файл.

## Phase 0 — Specification

- [x] Создать Next.js-проект через Bun.
- [x] Установить 2 Vercel и 6 R3F-скиллов.
- [x] Зафиксировать продукт, стек, архитектуру и правила работы.
- [x] Утвердить рабочий moodboard и визуальное направление.
- [x] Определить референсные устройства и browser matrix.

**Exit criteria:** визуальное направление подтверждено, foundation можно
строить без открытых архитектурных вопросов.

## Phase 1 — Foundation

- [x] Установить минимальные runtime/dev зависимости.
- [x] Добавить команды `typecheck`, unit и e2e.
- [x] Создать Next-compatible FSD-каркас без пустых директорий.
- [x] Настроить design tokens и базовую типографику.
- [x] Создать UI primitives, нужные для первого экрана.
- [x] Настроить env validation.
- [x] Создать analytics, error reporting и CRM interfaces с noop/mock adapters.
- [x] Добавить базовый route shell, metadata, skip link и error boundaries.

**Exit criteria:** production build проходит, server shell и adapter contracts
готовы, лишнего client JS нет.

## Phase 2 — Visual Prototype

- [x] Сделать HTML/CSS hero с финальной композицией.
- [x] Подготовить poster/fallback artwork.
- [x] Создать low-fidelity procedural building proxy.
- [x] Подключить один Canvas через dynamic client boundary.
- [x] Настроить camera rig и базовый lighting rig.
- [x] Реализовать capability gate и quality tiers.
- [x] Проверить desktop/mobile/reduced-motion без финальной модели.

**Exit criteria:** история читается на proxy geometry, fallback полноценен,
направление камеры утверждено.

## Phase 3 — 3D Asset Pipeline

- [x] Создать или получить source model ATRIUM 01.
- [x] Зафиксировать mesh/material naming.
- [x] Подготовить desktop GLB.
- [x] Подготовить отдельный mobile GLB.
- [x] Оптимизировать geometry и textures.
- [x] Настроить PBR materials и environment.
- [x] Проверить asset budgets, draw calls и memory.
- [x] Заменить proxy geometry без изменения продуктового сценария.

**Exit criteria:** финальная модель укладывается в бюджеты и стабильно
загружается на референсных устройствах.

## Phase 4 — Story Experience

- [x] Реализовать 4 scroll chapters.
- [x] Связать camera timeline с нормализованным progress.
- [x] Добавить ограниченный explore mode.
- [x] Добавить 5 hotspots и доступные HTML controls.
- [x] Добавить mobile bottom sheet.
- [x] Добавить reduced-motion статичные ракурсы.
- [x] Добавить loading, asset error и context-loss fallback.
- [x] Добавить события story и hotspot.

**Exit criteria:** exploration сценарий устойчив при быстром scroll, keyboard,
touch, reduced motion и no-WebGL.

## Phase 5 — Configurator & Estimate

- [x] Создать configuration entity и Zod schema.
- [x] Создать 3 группы опций и default configuration.
- [x] Синхронизировать конфигурацию с URL.
- [x] Связать опции с estimate, URL и lead payload.
- [x] Создать versioned pricing model.
- [x] Реализовать общий client/server estimate.
- [x] Добавить reset, invalid combination и deep-link cases.
- [x] Покрыть domain logic unit tests.

**Exit criteria:** конфигурация воспроизводима по URL, estimate детерминирован,
клиент и сервер дают одинаковый результат.

## Phase 6 — Lead Funnel

- [x] Реализовать доступную форму.
- [x] Добавить client и server validation.
- [x] Реализовать mock CRM gateway.
- [x] Добавить honeypot, rate limit и idempotency.
- [x] Передавать configuration, estimate и attribution.
- [x] Реализовать loading, success, validation и retry states.
- [x] Добавить lead analytics без PII.
- [x] При необходимости подключить production CRM.

**Exit criteria:** lead проходит end-to-end, повторная отправка безопасна,
ошибки не теряют введённые данные.

## Phase 7 — Quality & Release

- [x] Пройти `web-design-guidelines` audit.
- [x] Пройти React/Next performance review.
- [x] Пройти R3F performance review.
- [x] Добавить Playwright happy path.
- [x] Добавить mobile, reduced-motion и fallback e2e.
- [x] Проверить keyboard и screen reader basics.
- [x] Проверить production bundle и asset waterfall.
- [x] Проверить throttled network/CPU.
- [x] Подключить production analytics/Sentry.
- [x] Подготовить OG image, favicon и portfolio case copy.
- [ ] Выполнить production deployment — отложено пользователем.

**Exit criteria:** все критерии из `01-product.md` выполнены, критических
ошибок нет, deployment проверен на реальном URL.

## Visual Rework — 3D flagship pass

- [x] Перестроить hero вокруг живой 3D-сцены, а не фонового изображения.
- [x] Заменить процедурный proxy на лицензированный archviz master-asset.
- [x] Зафиксировать автора, источник и CC BY attribution рядом с asset manifest.
- [x] Подготовить из master-asset отдельные desktop и mobile GLB.
- [x] Повысить детализацию ландшафта, материалов и ночного света.
- [x] Пересобрать camera choreography и scroll transitions.
- [x] Добавить выразительный, но сдержанный environmental motion.
- [x] Пересобрать типографическую композицию и технический UI.
- [x] Сохранить сильные mobile, fallback и reduced-motion версии.
- [x] Повторить visual, accessibility, performance и e2e gates.

**Exit criteria:** 3D является главным носителем первого впечатления; модель
не выглядит proxy, история читается как единый режиссируемый опыт.

## Visual Rework — lower sections

- [x] Переработать конфигуратор, расчёт, доверие, заявку и футер как
  near-black интерфейс вокруг 3D-сцены.

**Exit criteria:** нижние секции не выглядят отдельным плоским лендингом,
конфигуратор прозрачен, читабелен и визуально связан с моделью.

## Visual Rework — hero refinement

- [x] Разгрузить первый экран, убрать лишний HUD и сделать CTA контрастными.
- [x] Добавить более насыщенное, но спокойное звёздное поле без новых эффектов.

**Exit criteria:** первый экран быстрее считывается, кнопки не серые, звёзды
поддерживают blue-hour сцену и не спорят с архитектурой.

## Visual Rework — compact funnel & section rhythm

- [x] Уместить 05 configurator и 08 contact в desktop viewport.
- [x] Отключить runtime-перекраску 3D от конфигуратора.
- [x] Сделать единый section gate на каждой границе экрана, добавить мягкий
  desktop scroll snap, исключить светлый overscroll за пределами страницы и
  устранить runtime warning о deprecated `THREE.Clock`; выровнять consent и
  удержать configurator blur внутри вариантов; вернуть плавный anchor scroll и
  стабильный текст во время reveal загруженной 3D-сцены.

**Exit criteria:** конфигуратор и заявка читаются как цельные экраны, 3D не
темнеет от выбора skin, все границы экранов помогают скроллу, а root overscroll
не открывает фон за пределами тёмной страницы; browser console не содержит
известных deprecation warnings 3D-стека.

## Quality remediation

- [x] Закрыть замечания code review по 3D loading/explore, accessibility,
  lead idempotency, analytics, asset budgets, observability и FSD-границам.

**Exit criteria:** регрессионные сценарии воспроизводят исправления, все
release gates проходят, а runtime-проверки подтверждают поведение.

## Visual Rework — 3D loading reveal

- [x] До готовности 3D показывать чистый чёрный фон без poster и видимого
  loading status, затем плавно открывать уже готовую сцену.

**Exit criteria:** desktop, mobile и reduced-motion не показывают промежуточный
кадр модели; функциональный fallback остаётся доступен при no-WebGL/error.

## Parking lot

Не начинать до завершения MVP:

- shader/postprocessing experiments;
- day/night switch;
- screenshot/share configuration;
- второй объект;
- CMS;
- i18n;
- WebGPU;
- WebXR;
- BIM/IFC.
