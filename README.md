# Movie Search App

### Cook N Klean | Web Development Internship - Week 4 Deliverable

A responsive movie and television discovery application powered by the TMDB API, featuring dynamic search, interactive content details, recent search history, and secure server-side API integration.

**Project links**

- **GitHub repository:** [https://github.com/gamepatt78/silver-screen-ui](https://github.com/gamepatt78/silver-screen-ui)
- **Live application:** [https://sliverscreen-ui.netlify.app/](https://sliverscreen-ui.netlify.app/)

---

## Project overview

Movie Search App is a lightweight, responsive web application developed using HTML5, CSS3, and vanilla JavaScript. It enables users to discover movies and television series through an intuitive search interface powered by The Movie Database (TMDB) API.

The application uses a server-proxied API architecture with Netlify Functions, keeping production API credentials on the server rather than exposing them in client-side JavaScript.

## Key features

- **Multi-category search:** Search all supported content, movies, or television series.
- **Dynamic search results:** Display titles, release years, and poster artwork.
- **Interactive detail views:** Accessible dialogs with additional movie and series information.
- **Keyboard accessibility:** Close dialogs with Escape, the close button, or backdrop click.
- **Recent search history:** Persist up to five recent searches in browser local storage.
- **Case-insensitive deduplication:** Prevent duplicate recent searches regardless of letter casing.
- **Application states:** Loading, empty input, no-result, and API error feedback.
- **Responsive interface:** Dark-slate layout adapts to different screen sizes.
- **Fallback artwork:** Preserve the card layout when poster images are unavailable.
- **TMDB attribution:** Display the required third-party attribution.
- **Secure API integration:** Use server-side environment variables for production API credentials.

## Technical architecture

The application separates presentation logic from external API communication.

### Request lifecycle

1. The user submits a search query or requests a title's details.
2. The JavaScript client calls the Netlify Function endpoint.
3. The serverless function validates the action and input parameters.
4. The function reads `TMDB_API_KEY` from its server environment.
5. The function requests the corresponding data from TMDB.
6. It returns JSON to the client, which updates the interface.

### API proxy endpoints

| Operation | Endpoint |
| --- | --- |
| Search | `GET /.netlify/functions/tmdb?action=search` |
| Details | `GET /.netlify/functions/tmdb?action=details` |

**Security considerations**

- Production API credentials are stored in Netlify environment variables.
- Production browser requests do not contain the TMDB API key.
- The serverless function validates supported actions and request parameters.
- TMDB error statuses and messages are returned to the client.
- The key is not included in browser-facing function URLs.

## Technology stack

| Category | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript ES6+ |
| API integration | TMDB REST API v3 |
| Backend | Netlify Functions |
| Runtime | Node.js |
| Browser storage | LocalStorage |
| Deployment | Netlify |
| Version control | Git, GitHub |

## Project structure

```text
movie-search-app/
├── css/
│   └── style.css
├── js/
│   └── script.js
├── netlify/
│   └── functions/
│       └── tmdb.js
├── screenshots/
│   ├── .gitkeep
│   └── demo.mp4
├── .gitignore
├── index.html
├── netlify.toml
└── README.md
```

## Local development setup

### Prerequisites

- Node.js and npm
- Netlify CLI
- TMDB API key

### Installation and execution

1. Install the Netlify CLI:

   ```powershell
   npm install -g netlify-cli
   ```

2. In PowerShell, set the local server environment variable before launching Netlify Dev:

   ```powershell
   $env:TMDB_API_KEY = "your-tmdb-api-key"
   ```

3. From the project root, start the development server:

   ```powershell
   netlify dev
   ```

4. Open the local URL printed by Netlify CLI.

The application calls `/.netlify/functions/tmdb`; the function reads the API key from the server environment.

> **Security note:** Direct browser-to-TMDB requests are only for isolated static testing when you explicitly replace `YOUR_TMDB_API_KEY` in `js/script.js` locally. Restore the placeholder before staging or committing. Never commit a real API key to client-side JavaScript or source control.

## Production deployment

The application is deployed using Netlify.

### Environment configuration

1. Open the [Netlify Dashboard](https://app.netlify.com/).
2. Select the `sliverscreen-ui` project.
3. Go to **Site configuration → Environment variables**.
4. Add the following variable:

   | Variable | Value |
   | --- | --- |
   | `TMDB_API_KEY` | Your TMDB API key |

5. Save the configuration and trigger a new deploy so the function receives the updated value.

Never expose production credentials in `js/script.js`, `netlify.toml`, public GitHub commits, or browser URLs/client-side requests. If a production credential was previously exposed, revoke and regenerate it.

### Deploy using Netlify CLI

After confirming the production environment variable is configured, run from the project root:

```powershell
netlify deploy --prod --dir=.
```

## Testing and verification

| Test scenario | Result |
| --- | --- |
| Movie search (`Inception`) | Passed |
| Television series search (`Breaking Bad`) | Passed |
| All-content search (`Batman`) | Passed |
| API proxy communication | HTTP 200 |
| API key excluded from proxy URL | Verified |
| Recent-search chips and local storage | Passed |
| Details dialog close button, backdrop, and Escape | Passed |
| Empty-query and no-match states | Passed |
| Responsive interface | Implemented |

The production movie, series, and all-content search requests returned HTTP 200 during smoke testing. All observed TMDB requests went through the Netlify Function proxy without an `api_key` query parameter.

## Live Walkthrough Demo

<!-- Replace the placeholder below with GitHub's bare user-attachments URL. Do not wrap it in Markdown or HTML. -->
PASTE_GITHUB_USER_ATTACHMENT_URL_HERE

**Fallback video:** [screenshots/demo.mp4](screenshots/demo.mp4) (104,525 bytes; under 10 MB)

**Live application:** [https://sliverscreen-ui.netlify.app/](https://sliverscreen-ui.netlify.app/)

### Embed the demo on GitHub

1. Sign in to GitHub in your browser and open the [GitHub README editor](https://github.com/gamepatt78/silver-screen-ui/edit/main/README.md).
2. Drag and drop `screenshots/demo.mp4` from the local project into the README editing area.
3. Wait for GitHub to finish uploading the video.
4. Copy the generated `https://github.com/user-attachments/assets/...` URL.
5. Replace `PASTE_GITHUB_USER_ATTACHMENT_URL_HERE` with that exact URL on its own line. Do not wrap it in Markdown link brackets or a `<video>` tag.
6. Commit the README update to the `main` branch.

GitHub renders the bare user-attachments URL as an inline video player. The browser session used to prepare this README is signed out of GitHub, so the attachment upload must be completed interactively.

## Screenshots

The following screenshots have not been captured yet:

- `screenshots/search-results.png` - movie and television search results.
- `screenshots/loading-and-error.png` - validation, loading, and error states.

Capture them locally using `netlify dev` with `TMDB_API_KEY` configured. Search for a title and save the results as `screenshots/search-results.png`. Submit an empty query to display the validation message and capture `screenshots/loading-and-error.png`.

## Third-party attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. Movie and television metadata, including associated artwork, is provided through The Movie Database.

## Repository maintenance

To publish README updates after adding the GitHub user-attachments URL:

```powershell
git add README.md
git commit -m "Improve project documentation and demo"
git push origin main
```

After updating production environment variables or application code, trigger a new Netlify deployment.

---

**Project:** Movie Search App

**Organization:** Cook N Klean

**Program:** Web Development Internship

**Milestone:** Week 4 Deliverable

**Developer:** Athwin Videsh M.
