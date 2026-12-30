

https://github.com/user-attachments/assets/e26a7139-b033-40b3-8fda-fc17844143c0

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

## Live Walkthrough Demo

<!-- Replace the placeholder below with GitHub's bare user-attachments URL. Do not wrap it in Markdown or HTML. -->
PASTE_GITHUB_USER_ATTACHMENT_URL_HERE

- Fallback video: [screenshots/demo.mp4](screenshots/demo.mp4) (104,525 bytes; under 10 MB)
- Live site: [https://sliverscreen-ui.netlify.app/](https://sliverscreen-ui.netlify.app/)

### Add inline GitHub playback

1. Sign in to GitHub in your browser and open [the README editor](https://github.com/gamepatt78/silver-screen-ui/edit/main/README.md).
2. In the editor, drag `screenshots/demo.mp4` from the local project into the README editing area and wait for GitHub to finish uploading it.
3. Copy the generated `https://github.com/user-attachments/assets/...` URL and replace `PASTE_GITHUB_USER_ATTACHMENT_URL_HERE` with that exact URL on its own line. Do not use Markdown link brackets or a `<video>` tag.
4. Commit the README change to `main`. GitHub renders the bare user-attachments URL as an inline video player.

The browser session used to prepare this README is signed out of GitHub, so the attachment upload must be completed interactively.

### Screenshots

`screenshots/search-results.png` and `screenshots/loading-and-error.png` have not been captured yet. To capture them locally, run `netlify dev` with `TMDB_API_KEY` configured and open its local URL in a browser. Search for a title, wait for the results, and save `screenshots/search-results.png`. Submit an empty query to show the validation message and save `screenshots/loading-and-error.png`.

## TMDB attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Publish README updates

After replacing the inline video placeholder with GitHub's generated URL, run from this folder:

```powershell
git add README.md
git commit -m "Add inline GitHub walkthrough video"
git push origin main
```

## Redeploy to Netlify

After confirming `TMDB_API_KEY` is set in the Netlify site's Environment variables, trigger a deploy from the Netlify dashboard or run:

```powershell
netlify deploy --prod --dir=.
```
