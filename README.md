# GhanaMouth

Clean news and culture site for Ghana — built with **Next.js 16**, TypeScript, and Tailwind CSS.

## Sections

- **News** — Politics, Business, Africa, World
- **Entertainment** — Music
- **Lifestyle** — Relationships
- **Sports** — Ghana Sports, International
- **Health & Wellness**
- **Events**

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Stories live in `content/posts/` as Markdown with frontmatter. Edit in `/studio` when `STUDIO_PASSWORD` is set.

## Auto news wire (every 30 minutes)

GhanaMouth ingests **public RSS feeds** from popular Ghana publishers and auto-publishes short **attributed briefings** with a link back to the original. It does not scrape or reprint full articles.

```bash
npm run ingest:news:dry   # preview
npm run ingest:news       # publish markdown posts
```

- API: `GET/POST /api/ingest/news` (set `INGEST_SECRET` or `CRON_SECRET`)
- Vercel Cron: every 30 minutes via `vercel.json`
- GitHub Action: `.github/workflows/ingest-news.yml` commits new posts every 30 minutes (best for persistent publishing)

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm start` — start production server
- `npm run lint` — ESLint
- `npm run ingest:news` — pull RSS and publish briefings
- `npm run ingest:news:dry` — dry run without writing files
