<div align="center">

# `RAVINDRA.exe`

**A NeoBrutalist developer portfolio — raw borders, loud colors, terminal vibes.**

<br/>

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=22&duration=3000&pause=800&color=39FF14&center=true&vCenter=true&width=640&lines=%24+whoami+%E2%86%92+Ravindra;%24+cat+role.txt+%E2%86%92+Full+Stack+Developer;%24+npm+run+dev+%E2%86%92+building+bold+things;%24+echo+%22NeoBrutalist+by+design%22" alt="Terminal typing animation: Ravindra, Full Stack Developer" />

<br/>

[![Live](https://img.shields.io/badge/LIVE-ravindrayadav.me-39FF14?style=for-the-badge&logo=vercel&logoColor=black&labelColor=121212)](https://ravindrayadav.me)
[![Astro](https://img.shields.io/badge/Astro-7-FF5D01?style=for-the-badge&logo=astro&logoColor=white&labelColor=121212)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=121212)](https://www.typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=121212)](https://tailwindcss.com)
[![Zod](https://img.shields.io/badge/Zod-v4-3E67B1?style=for-the-badge&logo=zod&logoColor=white&labelColor=121212)](https://zod.dev)
[![Resend](https://img.shields.io/badge/Resend-Email-FF2E93?style=for-the-badge&logo=resend&logoColor=white&labelColor=121212)](https://resend.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-FFFFFF?style=for-the-badge&logo=vercel&logoColor=black&labelColor=121212)](https://vercel.com)

<br/>

[About](#about) · [Features](#features) · [Projects](#projects) · [Structure](#structure) · [Setup](#setup) · [API](#api) · [Deploy](#deploy)

</div>

---

## `~/about`

```console
ravindra@portfolio:~$ cat about.md
```

A static-first developer portfolio built with **Astro**, **TypeScript**, **Tailwind CSS v4**, and **Resend**. Designed around bold typography, hard drop shadows, high-contrast color tokens, and subtle terminal details — with live GitHub & LeetCode stats and a production-ready contact API.

- **Live site:** [ravindrayadav.me](https://ravindrayadav.me)
- **Sections:** Hero · Marquee · About · Skills · Experience · Coding Stats · Projects · Reports · Contact
- **Content:** Typed and centralized in `src/data/` so updating copy, skills, or projects never touches layout code

<div align="center">
  <img src="src/assets/images/pic.webp" alt="Ravindra avatar" width="150" />
  &nbsp;&nbsp;
  <img src="public/gojo-satoru-ok.gif" alt="Gojo Satoru OK" width="150" />
</div>

---

## `~/features`

- **NeoBrutalist UI** — bold palette, hard borders/shadows, custom cursor, scroll-reveal animations, and reading progress bar
- **Animated contact UX** — Sakuga submit button (`public/button.js`) with Gojo success GIF feedback
- **Live coding stats** — GitHub profile + LeetCode badges/stats fetched through a cached `/api/stats` proxy
- **Hardened contact form** — Zod v4 validation, honeypot trap (`honey` / `_honey`), IP rate limiting (`5 req / 15 min`), and Resend delivery with local JSONL fallback
- **SEO & metadata** — OpenGraph/Twitter tags, canonical URL, `Person` JSON-LD schema, and `robots.txt`
- **Resume download** — direct link served from `/resume/ravindra-resume.pdf`
- **Static-first + serverless API** — Astro static output with on-demand API routes via `@astrojs/vercel`

---

## `~/projects`

```console
ravindra@portfolio:~$ ls -la ./projects
```

| Preview | Project | Stack |
| :---: | :--- | :--- |
| <img src="src/assets/images/night-sky.webp" alt="NightSky CG preview" width="220" /> | **[NightSky CG](https://github.com/ravindra-y/VisionFlow)**<br/>Dark-mode stargazing tracker for Chhattisgarh with an interactive district map and visibility metrics (cloud cover, Bortle/SQM, humidity). | `AI/ML` `Python` `Browser-Extension` `Frontend` |
| <img src="src/assets/images/FocusTrack.webp" alt="FocusTrack preview" width="220" /> | **[FocusTrack](https://github.com/ravindra-y/FocusTrack)**<br/>Lightweight browser-based productivity tool to log tasks quickly and visualize where your time goes. | `JavaScript` `HTML` `CSS` |
| <img src="src/assets/images/Dependency-Trust-Analyzer.webp" alt="Dependency Trust Analyzer preview" width="220" /> | **[Dependency Trust Analyzer](https://github.com/ravindra-y/Dependency-Trust-Analyzer)**<br/>AI-powered CLI that scores trust signals, scans licenses, and flags risky JavaScript packages. | `Node.js` `JavaScript` `CLI` `License Scan` |
| <img src="src/assets/images/Ai-Media-Player.webp" alt="AI Media Player preview" width="220" /> | **[AI Media Player](https://github.com/ravindra-y/Ai-Media-Player)**<br/>High-fidelity web media player featuring AI search, animated visuals, and smooth playback interactions. | `HTML` `CSS` `JavaScript` `Tailwind CSS` |
| <img src="src/assets/images/leethub.webp" alt="LeetHub preview" width="220" /> | **[LeetHub](https://github.com/ravindra-y?tab=repositories)**<br/>Maintained Chrome extension that automatically syncs accepted LeetCode solutions to GitHub. | `JavaScript` `Chrome Extension` `GitHub API` `Automation` |

---

## `~/structure`

```text
portfolio/
├── public/                     # Static assets served from "/"
│   ├── button.js               # Sakuga submit button interaction
│   ├── favicon.png
│   ├── gojo-satoru-ok.gif
│   ├── og-image.webp           # Used for OpenGraph / JSON-LD metadata
│   ├── robots.txt
│   └── resume/
│       └── ravindra-resume.pdf
├── src/
│   ├── assets/images/          # Build-optimized project & avatar images
│   ├── components/
│   │   ├── ui/                 # Cursor, Marquee, ProgressBar
│   │   └── sections/           # Navbar, Hero, About, Skills, Experience,
│   │                           # CodingStats, Projects, Reports, Contact, Footer
│   ├── data/                   # Typed content (site, skills, experience, projects, reports)
│   ├── layouts/BaseLayout.astro
│   ├── pages/
│   │   ├── index.astro
│   │   └── api/                # contact.ts, stats.ts, health.ts (prerender = false)
│   ├── scripts/                # Client TS (coding-stats, contact-form, cursor, reveal)
│   ├── server/
│   │   ├── validation.ts       # Zod schema + in-memory rate limiter
│   │   └── email/              # Resend client, local JSONL fallback, HTML/text templates
│   └── styles/global.css       # Tailwind v4 @theme tokens & animations
├── .env.example
├── astro.config.mjs
├── tsconfig.json               # Strict Astro TS config with @/* path alias
└── package.json
```

---

## `~/setup`

> **Prerequisite:** Node.js `>= 22.23.4`

```bash
git clone https://github.com/ravindra-y/portfolio.git
cd portfolio
npm install
cp .env.example .env      # macOS / Linux (on Windows: copy .env.example .env)
npm run dev               # http://localhost:4321
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Astro dev server |
| `npm run check` | Run Astro and TypeScript diagnostics |
| `npm run build` | Build the production bundle |
| `npm run preview` | Preview the production build locally |
| `npm start` | Run `./dist/server/entry.mjs` (loads `.env` if present) |

---

## `~/.env`

Copy `.env.example` to `.env` and fill in the values you need:

| Variable | Required | Description |
| :--- | :---: | :--- |
| `RESEND_API_KEY` | For email | Resend API key. If unset (or placeholder), `POST /api/contact` saves submissions locally to `submissions/contact-submissions.jsonl` and returns `202`. |
| `MAIL_TO` | With Resend | Destination email address for contact submissions. |
| `MAIL_FROM` | With Resend | Verified sender email address in Resend. |
| `GITHUB_TOKEN` | Optional | Personal access token to raise GitHub API rate limits in `GET /api/stats`. |
| `PORT` / `HOST` | Optional | Standalone server binding (defaults: `4321` / `0.0.0.0`). |

---

## `~/api`

All API routes opt out of prerendering (`export const prerender = false`):

| Endpoint | Method | Behavior |
| :--- | :---: | :--- |
| `/api/contact` | `POST` | Validates payload with Zod (`name`, `email`, `message`, optional `source`), silently drops honeypot hits (`honey` / `_honey`), rate-limits per IP (`5` req / `15 min`), and delivers via Resend (`200`) or falls back to local JSONL storage (`202`). |
| `/api/stats` | `GET` | Aggregates GitHub profile, LeetCode badges, and LeetCode stats with a `6s` per-upstream timeout, `15 min` in-memory cache, and `Cache-Control: public, s-maxage=900, stale-while-revalidate=3600`. |
| `/api/health` | `GET` | Non-cached health check returning `{ ok, deliveryProvider: "resend", missingEnv }`. |

---

## `~/deploy`

This repository is preconfigured with `@astrojs/vercel` in `astro.config.mjs`:

1. Import the repository on **Vercel**.
2. Add `RESEND_API_KEY`, `MAIL_TO`, and `MAIL_FROM` (plus optional `GITHUB_TOKEN`) in **Project Settings → Environment Variables**.
3. Deploy.

> To deploy elsewhere, swap the adapter in `astro.config.mjs` (for example `@astrojs/node` or `@astrojs/cloudflare`).

---

<div align="center">

```console
ravindra@portfolio:~$ echo "Let's build something loud." && exit
```

[![Website](https://img.shields.io/badge/Web-ravindrayadav.me-FFD400?style=flat-square&logo=googlechrome&logoColor=black&labelColor=121212)](https://ravindrayadav.me)
[![Email](https://img.shields.io/badge/Email-ravindray.dev@gmail.com-FF2E93?style=flat-square&logo=gmail&logoColor=white&labelColor=121212)](mailto:ravindray.dev@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-ravindra--y-39FF14?style=flat-square&logo=github&logoColor=black&labelColor=121212)](https://github.com/ravindra-y)
[![LeetCode](https://img.shields.io/badge/LeetCode-ravindra--y-FFA116?style=flat-square&logo=leetcode&logoColor=black&labelColor=121212)](https://leetcode.com/u/ravindra-y/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-ravindra--ya-0A66C2?style=flat-square&logo=linkedin&logoColor=white&labelColor=121212)](https://www.linkedin.com/in/ravindra-ya/)

</div>
