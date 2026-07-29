# Функциональная спецификация

## 1. Структура страницы

1. Header.
2. Hero / Arrival.
3. Scroll story: Form.
4. Scroll story: Detail + hotspots.
5. Configurator.
6. Estimate.
7. Bureau credibility.
8. Lead form.
9. Footer.

Header остаётся минимальным: logo, progress/section nav и CTA «Рассчитать».

## 2. Capability gate

Перед загрузкой 3D клиент определяет наличие WebGL2.

Результат:

- `high`: единая максимальная сцена на desktop, tablet и mobile;
- `fallback`: no-WebGL или критическая ошибка.

Feature detection важнее user-agent sniffing.

Автоматический downgrade, manual quality override и видимый переключатель
качества отсутствуют. Старый query `experience=low` совместимо переводится в
`high`. Это утверждённое исключение переопределяет отдельный mobile quality tier
из `04-visual-system.md`.

## 3. Loading

Сразу отображаются server-rendered hero copy, navigation и чистый чёрный фон.
Fallback poster не используется как промежуточный кадр успешной 3D-загрузки.

3D загружается за непрозрачным чёрным reveal-слоем. Loader:

- сообщает статус и реальный progress через доступный `aria-live`, без видимой
  плашки;
- не блокирует чтение страницы;
- имеет timeout/error переход в fallback;
- не симулирует прогресс;
- после готовности сцены плавно убирает чёрный слой;
- не повторяется при возвращении к уже cached asset.

## 4. Scroll story

Страница содержит 4 нормализованные главы.

Каждая глава задаёт:

- диапазон scroll progress;
- camera position и target;
- состояние модели;
- видимый текстовый блок;
- доступные hotspots;
- аналитическое событие первого входа.

Переходы детерминированы: одинаковый progress даёт одинаковый кадр. Быстрый
scroll не должен оставлять сцену в промежуточном сломанном состоянии.

HTML остаётся естественно скроллируемым. Scroll hijacking запрещён.

## 5. Исследование здания

Пользователь может:

- открыть hotspot;
- закрыть hotspot;
- перейти к следующей главе;
- продолжить без взаимодействия с 3D.

Камера остаётся режиссируемой scroll story с лёгким pointer parallax. Свободный
orbit, отдельная фаза Explore и кнопка «Исследовать 3D» отсутствуют.

## 6. Hotspots

Планируется 5 точек:

1. консольный объём;
2. внутренний атриум;
3. панорамное остекление;
4. фасадный материал;
5. энергоэффективный контур.

Hotspot содержит:

- короткий title;
- описание до 240 символов;
- 1 числовой факт;
- optional detail image;
- CTA «Настроить» для связанной опции.

Поведение:

- hotspot имеет HTML/keyboard control;
- активный hotspot отражается визуально на модели;
- одновременно открыт максимум один;
- открытие не меняет конфигурацию без явного действия;
- на mobile контент открывается в bottom sheet;
- в fallback hotspots представлены теми же карточками.

## 7. Конфигуратор

### Группы

**Фасад**

- Light Limestone;
- Charred Timber;
- Graphite Metal.

**Остекление**

- Standard;
- Panoramic;
- Solar Control.

**Пакет**

- Shell;
- Comfort;
- Signature.

### Правила

- всегда выбран ровно 1 вариант в каждой группе;
- недоступные сочетания либо скрываются с объяснением, либо автоматически
  заменяются только после подтверждения;
- выбор меняет расчёт, URL и заявку; 3D остаётся в стабильной hero-версии;
- URL отражает выбранные значения;
- reset возвращает default configuration;
- выбор доступен через radio semantics и клавиатуру;
- visual swatch дополняется текстовым названием;
- каждое изменение пересчитывает estimate;
- configurator UI не пересоздаёт Canvas и не делает runtime remap материалов.

Default:

```text
Light Limestone + Standard + Comfort
```

## 8. Estimate

Estimate — ориентировочный диапазон, а не коммерческое предложение.

Вход:

- base project;
- façade coefficient;
- glazing coefficient;
- package coefficient;
- pricing version.

Выход:

- диапазон стоимости;
- ориентировочный срок;
- площадь;
- выбранные параметры;
- disclaimer;
- estimate id.

Формула живёт в `entities/estimate` и тестируется. Денежные значения
форматируются через `Intl.NumberFormat`.

На первом этапе валюта — EUR, локаль интерфейса — `ru-RU`. Тексты явно
указывают, что финальная стоимость определяется после брифа и участка.

## 9. Lead form

Поля:

- имя — обязательно;
- email — обязательно;
- телефон — optional;
- предпочтительный способ связи;
- комментарий — optional;
- consent — обязательно;
- скрытые attribution fields;
- configuration и estimate — автоматически.

Требования:

- labels, `name`, `autocomplete`, корректные types/inputmode;
- inline validation;
- после submit фокус переходит к первой ошибке;
- кнопка активна до начала запроса;
- во время запроса показывает «Отправляем…»;
- paste не блокируется;
- сервер повторно валидирует payload;
- honeypot и rate limit;
- повторная отправка одного payload идемпотентна;
- успех показывает estimate id и следующий шаг;
- ошибка объясняет, как повторить или связаться альтернативно;
- конфигурация не теряется при ошибке.

## 10. CRM

Endpoint принимает `LeadRequest`, пересчитывает estimate и вызывает
`LeadGateway`.

CRM получает:

- contact data;
- configuration codes и display labels;
- server estimate;
- landing source;
- UTM/referrer;
- anonymous session id;
- consent timestamp;
- технический context: quality tier и fallback flag.

Не отправлять в аналитику полный email, телефон или комментарий.

## 11. Analytics events

Минимальная таксономия:

```text
landing_viewed, hero_cta_clicked, experience_mode_selected
three_loading_started, three_loading_succeeded, three_loading_failed
story_chapter_viewed, hotspot_opened
configurator_viewed, config_option_selected, configuration_reset
estimate_viewed, lead_form_started, lead_submit_attempted
lead_submit_succeeded, lead_submit_failed, fallback_used
```

Каждое событие имеет:

- `eventVersion`;
- timestamp transport side;
- anonymous session id;
- viewport category;
- quality tier;
- reduced motion;
- актуальный chapter/config summary, если релевантно.

Scroll и pointer move не отправляются как поток событий.

## 12. SEO и social

- server-rendered semantic copy;
- один ясный H1;
- metadata title/description;
- canonical;
- Open Graph image;
- favicon и theme color;
- structured data `ProfessionalService` и `CreativeWork`, если контент им
  соответствует;
- meaningful alt у контентных изображений;
- 3D Canvas не является единственным носителем смысла.

## 13. Accessibility

- skip link;
- логичная heading hierarchy;
- видимый `focus-visible`;
- keyboard path по всей воронке;
- Canvas имеет текстовую альтернативу;
- hotspots доступны вне raycasting;
- async statuses используют `aria-live="polite"`;
- contrast соответствует WCAG AA;
- zoom страницы не блокируется;
- системный reduced motion не отключает и не понижает 3D-сцену; весь HTML
  остаётся доступен независимо от Canvas;
- focus не попадает в скрытые панели;
- dialogs/sheets управляют focus и scroll.

## 14. Performance и устойчивость

- 3D импортируется динамически;
- analytics/Sentry не блокируют hydration;
- critical asset preload ограничен действительно критичными файлами;
- no broad barrel imports;
- R3F state читается селекторами;
- frame-loop не меняет React state каждый кадр;
- inactive/offscreen animation приостанавливается;
- один delivery asset используется на всех экранах без quality downgrade;
- Canvas использует нативный DPR устройства в диапазоне 1–4, MSAA и `highp`
  без отдельного mobile override;
- геометрия сжимается без удаления деталей, текстуры доставляются в KTX2/Basis
  с mipmaps и сохраняют максимальное нативное разрешение исходника;
- если master не содержит реальных 8K-карт, апскейл до 8K не выполняется:
  он увеличивает память без добавления деталей;
- texture/material/light count контролируется;
- WebGL context loss обрабатывается переходом в fallback или попыткой
  безопасного восстановления.

## 15. Privacy

- до согласия не включать необязательный tracking, если это требуется выбранной
  конфигурацией аналитики;
- PII не пишется в console, analytics или client error breadcrumbs;
- CRM secret не попадает в client bundle;
- env валидируется при запуске;
- consent text и privacy link доступны рядом с формой.
