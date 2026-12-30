# AnySub Dashboard Showcase

A standalone frontend showcase of the AnySub **"glide"** dashboard redesign.
This is a separate project from the main staging app — it has **no backend, no
API, and no live data**; it exists purely to present the design.

It is a Vite + React app. Conversion from the original single-file HTML design
is **phased, page by page**:

- **Converted to React:** app shell (top bar, sidebar, workspace switcher, credits and
  notification popovers) and the **Dashboard** page (KPI cards, projects table,
  needs-attention list, activity chart, best-times heat map, insights menu).
- **Still served from the legacy file:** Leads, Brand Mentions, Threads Tracker, Saved,
  Projects, Reddit Native Post/Reply, Post Blueprint and Find Subreddits. They render
  from `public/dashboard.html` in an embedded frame (`?embed=1` hides its own chrome)
  until each page is ported.

Source layout: `src/pages` (pages), `src/components` (shell and shared UI),
`src/data` (mock data), `src/styles` (tokens, shell and dashboard CSS).

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # outputs to dist/
npm run preview  # serve the production build locally
```

## Deploy to GitHub Pages

1. Create a new **empty** GitHub repo (e.g. `anysub-dashboard-showcase`).
2. Push this project to it:
   ```bash
   git init
   git add .
   git commit -m "AnySub dashboard showcase"
   git branch -M main
   git remote add origin https://github.com/<you>/anysub-dashboard-showcase.git
   git push -u origin main
   ```
3. In the repo on GitHub: **Settings → Pages → Build and deployment →
   Source: GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) builds and deploys on
   every push to `main`. It sets the Vite `base` to `/<repo-name>/`
   automatically, so **you don't need to edit `vite.config.js`** even if the
   repo name differs.
5. Your showcase will be live at:
   `https://<you>.github.io/<repo-name>/`

### Custom domain

If you later point a custom domain (e.g. `demo.anysub.ai`) at Pages, set
`base: '/'` in `vite.config.js` (or `BASE_PATH=/`), add the domain in
**Settings → Pages → Custom domain**, and commit a `public/CNAME` file
containing the domain.

## Updating the design

Converted pages live in `src/`. Pages not yet converted still come from
`public/dashboard.html`; edit that file for those and redeploy.
