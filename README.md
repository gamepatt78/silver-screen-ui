# Movie Search App

**Cook N Klean Web Development Internship - Week 4 Deliverable**

Repository: [gamepatt78/silver-screen-ui](https://github.com/gamepatt78/silver-screen-ui)

## Overview

A responsive movie and series search app built with vanilla HTML, CSS, and JavaScript. It uses the OMDb API to show title results and additional details.

## Features

- Search titles and filter results to movies or series.
- View poster, title, year, type, and an accessible title-details dialog.
- Reuse up to five recent searches, stored in the browser with case-insensitive deduplication.
- Responsive dark-slate layout and an SVG fallback for unavailable posters.
- Clear loading, validation, and API error messages.

## Tech stack

- Semantic HTML5
- CSS3 (responsive layout and custom properties)
- Vanilla JavaScript (ES6+)
- OMDb API

No framework or build step is required.

## Folder structure

```text
movie-search-app/
|-- css/
|   `-- style.css
|-- js/
|   `-- script.js
|-- screenshots/
|   `-- .gitkeep
|-- .gitignore
|-- index.html
`-- README.md
```

## Run locally

1. Open this folder in Visual Studio Code.
2. Install/enable the **Live Server** extension if it is not already available.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Configure an OMDb API key as described below, then search for a title.

## OMDb API key configuration

Get an API key from [OMDb API](https://www.omdbapi.com/apikey.aspx). In `js/script.js`, replace the `YOUR_OMDB_API_KEY` value assigned to `API_KEY` with your key.

> **Security note:** This is a browser-only demo, so the key is visible to anyone who can inspect the page. Do not commit a real key to a public repository. For a public production app, proxy API requests through a server and keep the key in server-side configuration.

## Screenshots checklist

- [ ] `screenshots/search-results.png` - show a successful search and result cards.
- [ ] `screenshots/loading-and-error.png` - show loading and a validation/API error state.

## Live deployment

Live deployed URL: **[Add deployed URL here]**

## Publish to GitHub

Run these commands from the `movie-search-app` folder after adding your key and screenshots:

```powershell
git init
git add .
git commit -m "Complete Week 4 movie search app"
git branch -M main
git remote add origin https://github.com/gamepatt78/silver-screen-ui.git
git push -u origin main
```

## Deploy

Choose Firebase Hosting or Netlify:

```powershell
firebase init hosting
firebase deploy --only hosting
```

Or publish with Netlify:

```powershell
netlify deploy --prod --dir=.
```
