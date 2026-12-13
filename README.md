# Valence Joseph — Knights of Columbus Field Agent Website

Mobile-first landing page for **Valence Joseph**, Knights of Columbus Field Agent (Bouvier Agency), serving Catholic families in **Edmonton, Bonnyville & Cold Lake, Alberta**.

Built with clean **HTML + Tailwind CSS + Vanilla JS** and a zero-dependency **Resend** serverless callback endpoint.

---

## Project Structure

- `index.html` — Complete 8-section mobile-first landing page + Privacy Policy & Legal Disclosures modals + sticky mobile contact bar
- `css/styles.css` — Custom editorial styling, accessible focus states, mobile safe-area padding
- `js/config.js` — **Single place to swap placeholders** (phone number, booking calendar URL, real headshot/family photos, GA4 Measurement ID)
- `js/main.js` — Mobile drawer, service-card-to-form prefill, `.vcf` vCard download, Resend form submission, UTM & GA4 event tracking
- `assets/logos/` — Official Knights of Columbus vector assets (`kofc-emblem.svg` used across the site)
- `assets/images/` — Local Alberta community photography (`community-edmonton.jpg`, `community-bonnyville.jpg`, `community-cold-lake.jpg`)
- `functions/api/callback.js` — Cloudflare Pages Function (`POST /api/callback`) wired to Resend
- `api/callback.js` — Vercel Serverless Function wrapper (`POST /api/callback`)
- `server.mjs` — Zero-dependency local Node.js server to preview the site and test Resend locally

---

## Local Development & Resend Setup

1. Copy `.env.example` to `.env` and add your Resend credentials:
   ```env
   RESEND_API_KEY=re_xxxxxxxxx
   RESEND_FROM_EMAIL="Valence Joseph Website <inquiries@valencejoseph.ca>"
   RESEND_TO_EMAIL="Valence.Joseph@kofc.org"
   ```
   *(For quick initial testing before verifying `valencejoseph.ca` in Resend, you can use `onboarding@resend.dev` as `RESEND_FROM_EMAIL` and your Resend account email as `RESEND_TO_EMAIL`.)*

2. Start the local server (requires Node 18+ — no `npm install` needed):
   ```bash
   node server.mjs
   ```
   Open `http://127.0.0.1:3000`.

---

## Deploying to Cloudflare Pages (or Vercel)

- **Cloudflare Pages:** Deploy this folder directly (no build command needed, output directory `.`). Add `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `RESEND_TO_EMAIL` under **Settings → Environment variables**. `functions/api/callback.js` is automatically mounted at `/api/callback`.
- **Vercel:** Deploy this folder directly and add the same 3 environment variables; `api/callback.js` is automatically mounted at `/api/callback`.

---

## Replacing Placeholders Before Launch

Open `js/config.js` and update:
- `agent.phoneDisplay` and `agent.phoneHref` (direct business number)
- `agent.bookingUrl` and `agent.bookingOpensNewTab` (approved scheduling calendar)
- `photos.headshot` and `photos.familyOrCommunity` (drop authentic images into `assets/images/` and set their paths)
- `analytics.ga4MeasurementId` (when GA4 is approved)
