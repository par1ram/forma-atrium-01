# FORMA — ATRIUM 01

A flagship 3D landing page for an architecture studio. Visitors explore the
residence, configure a specification, receive a preliminary estimate, and send
the project to a manager.

## Stack

- Next.js 16, React 19, TypeScript, and Bun;
- React Three Fiber, Drei, and Three.js;
- Zustand, Zod, Vercel Analytics, and Speed Insights;
- Sentry and a server-side CRM adapter.

## Locales and routes

- `/en` is the canonical English experience;
- `/ru` is the canonical Russian experience;
- `/` redirects using the `site-locale` cookie, then `Accept-Language`; the
  client fallback checks `navigator.languages`; English is the final fallback;
- visiting `/en` or `/ru` stores the locale for one year with `Path=/`,
  `SameSite=Lax`, and `Secure` on HTTPS;
- locale selection never uses IP or geographic data;
- the only language control is the quiet alternate-language link in the
  footer. Each route renders one language, without hidden bilingual markup.

Canonical, `hreflang` (`en`, `ru`, and `x-default`), Open Graph, Twitter,
sitemap, robots, `lang`, and user-facing API responses are localized.

## Local development

```bash
bun install
cp .env.example .env.local
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). By default, the form uses
the in-memory CRM adapter and does not send contact details outside the app.

## Checks

```bash
bun run lint
bun run typecheck
bun run test
bun run build
bun run assets:check
bun run bundle:check
```

Environment variables are documented in `.env.example`. Real `.env*` files,
the source GLB, and local Vercel configuration are excluded from Git.

## Deployment notes

The locale resolver is implemented with the existing Next.js proxy/runtime and
requires no additional server or i18n dependency. Keep
`NEXT_PUBLIC_SITE_URL` set to the production origin so canonical and social
URLs are correct. Production CRM requires `CRM_MODE=webhook`, the webhook URL,
and both KV variables listed in `.env.example`; the default remains safe demo
mode. The localization does not modify the model, textures, camera, quality
tiers, preload/cache, fallback, motion, or GLB pipeline.

## Claims requiring owner confirmation

Before presenting this as a live studio offer, the owner must confirm:

- rights to use the FORMA name and ATRIUM 01 project identity;
- the stated 780 m² area, 92 m² atrium, 6.8 m cantilever, 4.4 m glazing,
  three finish options, and A+ target rating;
- the generated EUR price ranges and 18/22/28-month timelines;
- the promise to respond within one business day and the 30-minute brief;
- `hello@forma.example` and all other contact details;
- the privacy statement, analytics behavior, and whether demo or webhook CRM
  behavior is appropriate for production.

## Deferred visual QA

Visual verification was deliberately deferred because this change was made
without starting a browser, preview, or development server. Before merge,
verify exactly:

- `/en` and `/ru` at 1440×900: hero wrapping, story chapters, hotspot panel,
  configurator, estimate, approach, contact form, and footer;
- both locales at 375×812 and 390×844: no clipped headings, controls, cards,
  form fields, or footer language link;
- `/` routing for an existing cookie, Russian and English browser preferences,
  and the English fallback; query strings and hashes must survive redirects;
- footer language navigation in both directions and one-year cookie
  persistence;
- unchanged 3D loading reveal, fallback behavior, reduced motion, camera,
  quality, and mobile rendering;
- English and Russian Open Graph images for line clipping;
- DOM inspection for a single active language and page inspection for
  horizontal overflow.

## 3D asset

The model is based on
[Modern Coastal Hillside Villa by Visthétique](https://sketchfab.com/3d-models/modern-coastal-hillside-villa-7aa1124e2f0a4013a16f61404deb8259),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The
record of modifications is stored in `assets/atrium-01.asset.json`.

Rebuilding the KTX2 delivery requires `basisu` 2.1+:

```bash
brew install basis_universal
bun run assets:build
```
