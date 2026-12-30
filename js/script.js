const API_KEY = "YOUR_OMDB_API_KEY";
const BASE_URL = "https://www.omdbapi.com/";
const RECENT_SEARCHES_KEY = "movie_search_recent_v1";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const typeFilter = document.querySelector("#type-filter");
const recentSearches = document.querySelector("#recent-searches");
const statusElement = document.querySelector("#status");
const resultsElement = document.querySelector("#results");

const fallbackPoster = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900"><rect width="600" height="900" fill="#111c31"/><path d="M250 360h100v130H250zM270 330h60v30h-60z" fill="#334155"/><text x="300" y="550" fill="#94a3b8" font-family="sans-serif" font-size="28" text-anchor="middle">Poster unavailable</text></svg>',
)}`;

let activeDialog = null;

function setStatus(message) {
  statusElement.textContent = message;
}

function readRecentSearches() {
  const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
  if (!saved) {
    return [];
  }

  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
    throw new Error("Saved recent searches have an invalid format.");
  }

  return parsed.slice(0, 5);
}

function renderRecentSearches() {
  recentSearches.replaceChildren();

  try {
    const queries = readRecentSearches();
    if (queries.length === 0) {
      return;
    }

    const label = document.createElement("span");
    label.className = "recent-label";
    label.textContent = "Recent:";
    recentSearches.append(label);

    for (const query of queries) {
      const chip = document.createElement("button");
      chip.className = "recent-chip";
      chip.type = "button";
      chip.textContent = query;
      chip.addEventListener("click", () => {
        searchInput.value = query;
        runSearch(query, typeFilter.value);
      });
      recentSearches.append(chip);
    }
  } catch (error) {
    setStatus(`Recent searches could not be loaded: ${error.message}`);
  }
}

function saveRecentSearch(query) {
  const previous = readRecentSearches();
  const updated = [
    query,
    ...previous.filter((item) => item.toLocaleLowerCase() !== query.toLocaleLowerCase()),
  ].slice(0, 5);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
}

function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";

  const poster = document.createElement("img");
  poster.className = "movie-poster";
  poster.src = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : fallbackPoster;
  poster.alt = `Poster for ${movie.Title}`;
  poster.loading = "lazy";
  poster.addEventListener("error", () => {
    poster.src = fallbackPoster;
  }, { once: true });

  const content = document.createElement("div");
  content.className = "movie-card-content";

  const title = document.createElement("h2");
  title.textContent = movie.Title;

  const year = document.createElement("p");
  year.className = "movie-year";
  year.textContent = `${movie.Year || "Year unavailable"} · ${movie.Type || "Title"}`;

  const detailsButton = document.createElement("button");
  detailsButton.className = "details-button";
  detailsButton.type = "button";
  detailsButton.textContent = "Details";
  detailsButton.addEventListener("click", () => showDetails(movie));

  content.append(title, year, detailsButton);
  card.append(poster, content);
  return card;
}

async function runSearch(query, type = "") {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    setStatus("Enter a movie or series title to search.");
    searchInput.focus();
    return;
  }

  if (!API_KEY || API_KEY === "YOUR_OMDB_API_KEY") {
    setStatus("Add your OMDb API key in js/script.js before searching.");
    return;
  }

  resultsElement.replaceChildren();
  setStatus("Loading results...");

  const params = new URLSearchParams({
    apikey: API_KEY,
    s: cleanQuery,
  });
  if (type) {
    params.set("type", type);
  }

  try {
    const response = await fetch(`${BASE_URL}?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}.`);
    }

    const data = await response.json();
    if (data.Response === "False") {
      throw new Error(data.Error || "No matching movies found.");
    }

    const movies = Array.isArray(data.Search) ? data.Search : [];
    if (movies.length === 0) {
      throw new Error("No matching movies found.");
    }

    const fragment = document.createDocumentFragment();
    for (const movie of movies) {
      fragment.append(createMovieCard(movie));
    }
    resultsElement.replaceChildren(fragment);

    try {
      saveRecentSearch(cleanQuery);
      renderRecentSearches();
      setStatus(`Found ${movies.length} result${movies.length === 1 ? "" : "s"}.`);
    } catch (error) {
      setStatus(`Results loaded, but recent searches could not be saved: ${error.message}`);
    }
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "The search could not be completed.");
  }
}

function closeDialog() {
  if (!activeDialog) {
    return;
  }

  document.removeEventListener("keydown", activeDialog.onKeydown);
  activeDialog.backdrop.remove();
  activeDialog.returnFocus?.focus();
  activeDialog = null;
}

async function showDetails(movie) {
  if (!movie.imdbID) {
    setStatus("Details are unavailable for this title.");
    return;
  }

  if (!API_KEY || API_KEY === "YOUR_OMDB_API_KEY") {
    setStatus("Add your OMDb API key in js/script.js before loading details.");
    return;
  }

  setStatus(`Loading details for ${movie.Title}...`);
  const params = new URLSearchParams({
    apikey: API_KEY,
    i: movie.imdbID,
    plot: "short",
  });

  try {
    const response = await fetch(`${BASE_URL}?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}.`);
    }

    const details = await response.json();
    if (details.Response === "False") {
      throw new Error(details.Error || "Unable to load title details.");
    }

    closeDialog();
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";

    const dialog = document.createElement("section");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "details-title");

    const closeButton = document.createElement("button");
    closeButton.className = "modal-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close details");
    closeButton.textContent = "×";
    closeButton.addEventListener("click", closeDialog);

    const title = document.createElement("h2");
    title.id = "details-title";
    title.textContent = details.Title || movie.Title;

    const meta = document.createElement("p");
    meta.className = "detail-meta";
    meta.textContent = [
      details.Year || "Year unavailable",
      details.Genre || "Genre unavailable",
      details.Runtime || "Runtime unavailable",
      `IMDb: ${details.imdbRating && details.imdbRating !== "N/A" ? details.imdbRating : "N/A"}`,
    ].join(" · ");

    const plot = document.createElement("p");
    plot.className = "detail-plot";
    plot.textContent = details.Plot || "No plot summary is available.";

    const closeTextButton = document.createElement("button");
    closeTextButton.className = "details-button";
    closeTextButton.type = "button";
    closeTextButton.textContent = "Close";
    closeTextButton.addEventListener("click", closeDialog);

    dialog.append(closeButton, title, meta, plot, closeTextButton);
    backdrop.append(dialog);
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) {
        closeDialog();
      }
    });

    const returnFocus = document.activeElement;
    const onKeydown = (event) => {
      if (event.key === "Escape") {
        closeDialog();
      }
    };
    activeDialog = { backdrop, onKeydown, returnFocus };
    document.addEventListener("keydown", onKeydown);
    document.body.append(backdrop);
    closeButton.focus();
    setStatus(`Details loaded for ${details.Title || movie.Title}.`);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Unable to load title details.");
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSearch(searchInput.value, typeFilter.value);
});

document.addEventListener("DOMContentLoaded", renderRecentSearches);
