# Movie Search App

**Cook N Klean Web Development Internship - Week 4 Deliverable**

- GitHub: [https://github.com/gamepatt78/silver-screen-ui](https://github.com/gamepatt78/silver-screen-ui)
- Live site: [https://sliverscreen-ui.netlify.app/](https://sliverscreen-ui.netlify.app/)

## Overview

A responsive movie and TV series search app built with vanilla HTML, CSS, and JavaScript. The browser sends searches and detail lookups through a same-origin Netlify Function proxy; the TMDB API key stays in the server environment.

## Feature checklist

- [x] Search all types, movies, and TV series.
- [x] Show posters, titles, years, and accessible movie/series detail dialogs.
- [x] Close details with the close button, backdrop, or Escape key.
- [x] Store up to five case-insensitively deduplicated recent searches in `localStorage`.
- [x] Show loading, empty-query, no-match, and API error states.
- [x] Use a responsive dark-slate layout and fallback poster.
- [x] Display the required TMDB attribution.
- [x] Keep the production API key server-side with the Netlify Function proxy.
- [x] Smoke-test the live movie, series, and all-types searches; proxy requests returned HTTP 200 without an `api_key` query parameter.

## Architecture

The client sends `GET /.netlify/functions/tmdb?action=search` for searches and `GET /.netlify/functions/tmdb?action=details` for detail lookups. The function in `netlify/functions/tmdb.js` validates the allowlisted action and input, reads `process.env.TMDB_API_KEY`, and makes the corresponding TMDB v3 request. It returns JSON and upstream error statuses to the client. On production HTTP(S), the browser does not send an API key to TMDB or include it in the function URL.

## Tech stack

- Semantic HTML5, CSS3, and vanilla JavaScript (ES6+)
- TMDB REST API v3
- Netlify Functions

## Folder structure

```text
movie-search-app/
|-- css/
|   `-- style.css
|-- js/
|   `-- script.js
|-- netlify/
|   `-- functions/
|       `-- tmdb.js
|-- screenshots/
|   |-- .gitkeep
|   `-- demo.mp4
|-- .gitignore
|-- index.html
|-- netlify.toml
`-- README.md
```

## Local testing

1. Install Node.js and the Netlify CLI if needed: `npm install -g netlify-cli`.
2. In PowerShell, set the local server environment variable before launching Netlify Dev: `$env:TMDB_API_KEY = "your-key"`.
3. From this folder, run `netlify dev`.
4. Open the local URL printed by Netlify Dev. The app calls `/.netlify/functions/tmdb`, and the function reads the key from the server environment.

For static Live Server or `file://` testing only, you may replace `YOUR_TMDB_API_KEY` in `js/script.js` locally. Direct browser-to-TMDB requests are used only when you explicitly replace that placeholder. Restore the placeholder before staging or committing; keys placed in browser code are visible to users.

## Netlify deployment and API key

In the Netlify dashboard, open the site at [sliverscreen-ui.netlify.app](https://sliverscreen-ui.netlify.app/), then go to **Site configuration → Environment variables** and add:

- Key: `TMDB_API_KEY`
- Value: your TMDB API key

Save the variable and trigger a new deploy so the function receives it. Never add the real value to this repository, `netlify.toml`, or `js/script.js`. If a real key was ever committed or shared, revoke/rotate it in TMDB.

## Demo and screenshots

- [Demo recording (104,525 bytes; under 10 MB)](screenshots/demo.mp4)
- `screenshots/search-results.png` - not captured yet.
- `screenshots/loading-and-error.png` - not captured yet.

To capture the PNGs locally, run `netlify dev` with `TMDB_API_KEY` configured and open its local URL in a browser. Search for a title, wait for the results, and save a screenshot as `screenshots/search-results.png`. Submit an empty query to show the validation message and capture `screenshots/loading-and-error.png`.

## TMDB attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Finalize on GitHub

From this folder, verify that `js/script.js` still contains only the `YOUR_TMDB_API_KEY` placeholder, then run:

```powershell
git add README.md screenshots/ index.html css/style.css js/script.js netlify.toml netlify/functions/tmdb.js
git commit -m "Add live demo recording, verify Netlify deployment, and update README"
git push origin main
```

## Redeploy to Netlify

After confirming `TMDB_API_KEY` is set in the Netlify site's Environment variables, trigger a deploy from the Netlify dashboard or run:

```powershell
netlify deploy --prod --dir=.
```
