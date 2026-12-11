# Orders and content administration

See [the Bangla admin guide](docs/ADMIN-GUIDE.md) for orders, content publishing and deployment notes. Public content now reads D1 CMS overrides; source files supply starter defaults only. Public order requests persist to the separate `orders` table.

# Piecorn IT — website source

## First five improvements — current status

- Approved phone/WhatsApp: 01322-088080. Approved public/notification email: piecornitsolutions@gmail.com.
- Package names and prices persist into the short inquiry form. The server records the canonical package price; client-submitted price fields are ignored.
- Primary fields are name, phone, service and project details. Package is optional; extra business information is collapsed by default. Consent is required.
- Package quantities and commercial terms are in `docs/PACKAGE-DRAFT-REVIEW.md` for owner review. They are **not approved or published as promises**. Public cards show the topics to confirm in a proposal.
- No approved real client materials were supplied. Three clearly labeled concept demos now have detail pages. See `docs/REAL-PROJECT-CHECKLIST.md`.
- Notifications have a durable outbox, bounded retry logic and optional protected owner operations. **Live email sending is not enabled** until a sending API key and verified sender are configured. Queue retries run on new submissions or an owner operation; no timer is configured. See `docs/LEAD-NOTIFICATIONS.md`.
- `worker/business.js` controls contact details, package scope and approved project content. `worker/business-ui.js` renders the short form and work examples. `worker/leads.js` implements storage and notification processing.

Build and tests now cover 34 localized routes plus package integrity, duplicate submission prevention, consent timestamps, Bengali phone input, authorization and mocked notification retry. Test emails are never sent externally.

Bangla-first bilingual agency website, rendered by a Cloudflare Worker with D1 inquiry storage. Node.js 24+ is required for local development. No npm dependencies are needed.

## Run locally

From this directory:

```powershell
npm run build
npm run dev
```

Open `http://localhost:4173/bn/` or `http://localhost:4173/en/`. Alternatively, double-click `START-PREVIEW.cmd` in the parent directory. Close the server terminal to stop the preview. Change the port with the `PIECORN_PREVIEW_PORT` environment variable when needed.

The local preview uses SQLite at `.local/inquiries.sqlite` and applies `drizzle/` migrations automatically. Its inquiry form works locally. Local records and rate limits are separate from the hosted D1 database. No email is sent by the local preview. Do not commit or distribute `.local/`.

## Build and test

```powershell
npm run build
npm run validate
npm test
```

The tests check 34 baseline localized pages plus dynamic CMS and order routes, internal links, canonical metadata, database submission, validation, consent, spam rejection and rate limiting. The build embeds the transparent PNG logo and compiles application sources into `dist/server/index.js`. `dist/drizzle` contains hosting migrations. Always edit source files rather than `dist/`.

## Edit content and appearance

| File | Purpose |
| --- | --- |
| `worker/index.js` | Page templates, packages, demos, inquiry API, SEO and production domain |
| `worker/content.js` | Services, articles and `monthlyPackages` pricing (BDT per month); localized fields use `[Bangla, English]` |
| `worker/assets/piecorn-logo-transparent.png` | Transparent PNG used by the website |
| `worker/assets/piecorn-logo.jpg` | Original supplied logo retained as reference |
| `worker/style.css` | Base layout |
| `worker/motion.css` | Brand and motion foundations |
| `worker/editorial.css` | Typography and spacing |
| `worker/modern.css` | Modern hero, cards, hover and ambient motion |
| `worker/all-pages.css` | Shared interior headers, packages, portfolio, articles, privacy, contact and mobile layouts |
| `worker/laptop.css` | Transparent PNG emblem positioning and responsive HTML/CSS laptop concept |
| `worker/realistic-laptop.css` | Device materials, keyboard, trackpad, screen scroll, cursor and pause/resume motion |
| `worker/app.js` | Reveal animations, desktop pointer effects, mobile navigation, language-aware form and analytics hooks |

CSS files are applied in the order above. Reduced-motion preferences are respected. Pointer effects only run for fine pointers. All interior pages share animated navy headers, breadcrumbs and the same controls. Form fields use at least 16px text on mobile. Package and portfolio grids collapse at tablet and mobile breakpoints.

The one-time `*-update.mjs` and `brand-update.mjs` scripts record earlier source migrations; do not rerun them. Use the npm commands above for normal work.

## Hosted storage and optional integrations

`.openai/hosting.json` retains the existing project ID and binds D1 as `DB`. Schema migrations live in `drizzle/`. The API never exposes a public list of inquiries. Five validated submissions per hourly IP-hash bucket are allowed. Honeypot, timing and origin checks are enabled. Retention cleanup removes expired limits and inquiries older than 365 days after successful requests.

For optional hosted Resend notifications, configure server-only `RESEND_API_KEY`, `BUSINESS_EMAIL` and verified `FROM_EMAIL`. Without all three, inquiries are stored without email. Delivery failures are logged; there is no email retry queue.

Analytics events `consultation_click`, `quote_click` and `inquiry_success` are prepared; no external analytics tracker is enabled. Public phone, WhatsApp and booking details are omitted until supplied. Portfolio items are labeled concept demos. Canonical URLs target `https://piecornit.com`; this preview does not change that domain's DNS.

## Publishing

The existing private Site is `https://piecorn-it-business.rightgecko64.chatgpt.site`. Use the Sites source synchronization and archive deployment workflow. Preserve project identity and access settings. Keep credentials out of source and archives. Public access, custom-domain configuration, approved contacts, and any email or analytics integration remain owner configuration tasks.
