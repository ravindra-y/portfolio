# RAVINDRA — Portfolio (Astro + TypeScript + Tailwind CSS v4 + Resend)

Neo-Brutalist developer portfolio migrated to **Astro**, **TypeScript**, **Tailwind CSS v4**, and **Resend**.

## Folder Structure

```text
portfolio-astro/
├── public/                     # Served statically from "/"
│   ├── favicon.png
│   ├── og-image.webp
│   ├── robots.txt
│   └── resume/ravindra-resume.pdf
├── src/
│   ├── assets/images/          # Build-optimized project & profile images
│   ├── components/
│   │   ├── ui/                 # Cursor, ProgressBar, Marquee
│   │   └── sections/           # Navbar, Hero, About, Skills, Experience, CodingStats, Projects, Reports, Contact, Footer
│   ├── data/                   # Typed content (site, skills, experience, projects, reports)
│   ├── layouts/BaseLayout.astro
│   ├── pages/
│   │   ├── index.astro
│   │   └── api/                # On-demand server routes (contact, stats, health)
│   ├── scripts/                # Modular client-side TS (cursor, reveal, coding-stats, contact-form)
│   ├── server/                 # Server-only validation, Resend client, email template
│   └── styles/global.css       # Tailwind v4 @theme tokens & custom animations
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

## Setup & Commands

```bash
npm install
copy .env.example .env   # Windows PowerShell/CMD
npm run dev              # Local dev server (http://localhost:4321)
npm run check            # Astro + TypeScript diagnostics
npm run build            # Build static site + standalone server entry
npm start                # Run production server (reads .env if present)
```

## Environment Variables

| Variable | Required | Description |
| :--- | :--- | :--- |
| `RESEND_API_KEY` | For email delivery | Resend API key. Without it, `POST /api/contact` saves locally to `submissions/contact-submissions.jsonl` (`202`). |
| `MAIL_TO` | Yes (with Resend) | Destination email address. |
| `MAIL_FROM` | Yes (with Resend) | Verified sender email address in Resend. |
| `GITHUB_TOKEN` | Optional | Increases GitHub API rate limit in `GET /api/stats`. |
| `PORT` / `HOST` | Optional | Defaults to `4321` / `0.0.0.0` (auto-set by hosts like Render). |

## API Endpoints

- `POST /api/contact` — Zod validation, honeypot check, in-memory rate limit (5 req / 15 min / IP), Resend delivery (or local fallback if unconfigured).
- `GET /api/stats` — Server-cached (15 min) proxy for GitHub profile, LeetCode badges, and LeetCode stats.
- `GET /api/health` — Reports `deliveryProvider` and any `missingEnv` keys.

## Deployment

- **Render (Node Web Service):** Build command `npm install && npm run build`, Start command `npm start`. Add `RESEND_API_KEY`, `MAIL_TO`, and `MAIL_FROM` in environment variables.
- **Vercel / Cloudflare:** Swap `@astrojs/node` in `astro.config.mjs` for `@astrojs/vercel` or `@astrojs/cloudflare`.
