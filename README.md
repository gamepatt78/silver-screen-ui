# Movie Search App

**Cook N Klean Web Development Internship - Week 4 Deliverable**

- GitHub: [https://github.com/gamepatt78/silver-screen-ui](https://github.com/gamepatt78/silver-screen-ui)
- Live site: [https://sliverscreen-ui.netlify.app/](https://sliverscreen-ui.netlify.app/)

## Overview

A responsive movie and TV series search app built with vanilla HTML, CSS, and JavaScript. Searches and details are sent through a Netlify Function proxy, which keeps the TMDB API key on the server.

## Features

- Search all supported titles, movies only, or TV series only.
- View poster, title, release/air year, and an accessible title-details dialog.
- Reuse up to five recent searches, stored in the browser with case-insensitive deduplication.
- Responsive dark-slate layout and an SVG fallback for unavailable posters.
- Clear loading, validation, and API error messages.
- TMDB API attribution in the page footer.

## Tech stack

- Semantic HTML5, CSS3, and vanilla JavaScript (ES6+)
- TMDB REST API v3
- Netlify Functions (server-side API-key proxy)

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
|   |-- loading-and-error.png
|   `-- search-results.png
|-- .gitignore
|-- index.html
|-- netlify.toml
`-- README.md
```

## Local testing

1. Install Node.js and the Netlify CLI if needed: `npm install -g netlify-cli`.
2. From this folder, run `netlify dev`.
3. Set `TMDB_API_KEY` in the local environment used to launch Netlify Dev. For PowerShell, run `$env:TMDB_API_KEY = "your-key"` before `netlify dev`.
4. Open the local URL printed by Netlify Dev. The app calls `/.netlify/functions/tmdb`; the function reads the key from the server environment.

For static Live Server or `file://` testing only, you may replace `YOUR_TMDB_API_KEY` in `js/script.js` locally. The app only makes direct browser-to-TMDB requests when that value has been changed. Restore the placeholder before staging or committing; keys placed in browser code are visible to users.

## Netlify deployment and API key

In the Netlify dashboard, open the site at [sliverscreen-ui.netlify.app](https://sliverscreen-ui.netlify.app/), then go to **Site configuration → Environment variables** and add:

- Key: `TMDB_API_KEY`
- Value: your TMDB API key

Save the variable and trigger a new deploy so the function receives it. Never add the real value to this repository, `netlify.toml`, or `js/script.js`. If a real key was ever committed or shared, revoke/rotate it in TMDB before deployment.

## Screenshots

- [Search results](screenshots/search-results.png)
- [Loading and error states](screenshots/loading-and-error.png)

To capture them locally, run `netlify dev` with `TMDB_API_KEY` configured and open its local URL in a browser. Search for a title, wait for the results, then save a full-page screenshot as `screenshots/search-results.png`. For `screenshots/loading-and-error.png`, capture the app while a search is loading or submit an empty query and capture the validation message. The screenshots directory currently contains only `.gitkeep`; add the two PNG files before final submission.

## TMDB attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Publish changes to GitHub

From this folder, after verifying the placeholder remains in `js/script.js`:

```powershell
git add index.html css/style.css js/script.js README.md netlify.toml netlify/functions/tmdb.js
git commit -m "Add secure TMDB Netlify proxy"
git push origin main
```

## Redeploy to Netlify

After adding `TMDB_API_KEY` in the site's Environment variables and pushing the changes, trigger a deploy from the Netlify dashboard or run:

```powershell
netlify deploy --prod --dir=.
```
