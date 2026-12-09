# BioLink Studio — Link-in-Bio Page Builder

Build a beautiful link-in-bio page in minutes: add your profile, your links, pick a theme,
watch the phone preview update live — then download it as a standalone HTML page or share
it with one link. No sign-up, no backend, nothing uploaded.

## Live demo

👉 **https://biolink-studio-dilawars-projects-825d5766.vercel.app/**

## What it does

- **Profile editor** — display name, @handle, bio, and a profile photo (uploaded photos are
  cropped to a square and resized in your browser) or an initials avatar with 12 colours
- **Link manager** — add, edit, delete, reorder (up/down) and enable/disable links; every
  link gets an icon from 16 built-in icons, and bad URLs get a plain-English warning
- **Quick add** — type your username once for Instagram, YouTube, TikTok, X, GitHub,
  LinkedIn, WhatsApp, Email, Website or Portfolio and the full link is built for you
- **10 themes** — Midnight, Sunset, Forest, Ocean, Lavender, Minimal, Candy, Mono, Peach
  and Slate, each with its own page background, button style and corner radius
- **Live phone preview** — a phone mockup that updates as you type; links in the preview
  are clickable
- **Profile completeness meter** — 0–100% with the next step spelled out
- **Share link** — your whole page encoded into one URL (`?p=…`); opening it loads the page
  (your photo stays on your device — it is never put in the link)
- **Export** — download a fully self-contained standalone `.html` page (no external assets,
  works offline, host it anywhere), or copy the HTML / backup JSON, and import a backup later
- **Autosave** — everything is saved in your browser's localStorage automatically

## Tech stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS**
- Fully client-side — there is no server, no database and no API key

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Tests

The core logic in `lib/biolink.ts` (themes, URL validation, share-link encoding,
standalone-HTML export, completeness scoring) is covered by 38 unit tests:

```bash
npx tsx test-lib.mts
```
