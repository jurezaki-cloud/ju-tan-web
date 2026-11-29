# JU-TAN

Production marketing site for JU-TAN, a Slovenian software engineering studio: custom software, process automation, web applications, and AI agents.

Stack: Next.js App Router, React 19, TypeScript (strict), Tailwind CSS, Resend, Vercel.

## Product (now)

- Slovenian B2B homepage with sticky header, hero, services, process, technologies, projects, about, booking CTA, contact, privacy
- Contact API with Zod validation, GDPR consent, honeypot, rate limiting, HTML-escaped mail
- Production boot asserts Resend config; preview and `next dev` do not (the contact route still returns 503 if mail is unset)
- SEO: metadata, Open Graph, JSON-LD, sitemap, robots, canonical URLs
- Design tokens in `src/design/`

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Production/local contact mail uses `RESEND_API_KEY` and `EMAIL_FROM` (or legacy `FROM_EMAIL`). These production Vercel records must remain Production-only. Preview requires its own `CONTACT_PREVIEW_RESEND_API_KEY` and `CONTACT_PREVIEW_EMAIL_FROM` (Preview-only, independent sending key); it never falls back to production names. Preview intake additionally requires the existing durable inbox configuration and owner-confirmed `CONTACT_PREVIEW_ISOLATION_CONFIRMED=1`; keep that flag absent until all targets, keys and recipient are isolated. See `.env.example`. Existing deployments retain their old environment until an explicitly approved deployment/rebuild; changing scopes does not remove already embedded credentials.

```bash
npm run lint
npm run typecheck
npm run build
```

## Architecture notes

- App routes live in `app/`. UI in `components/`. Shared logic in `lib/`.
- Do not add product surfaces (CRM, admin, portal) until the marketing site is the lead engine and those products have a real backend.
- UI copy is Slovenian-only.

## Deploy

Vercel. Set `NEXT_PUBLIC_SITE_URL` to the production origin.
