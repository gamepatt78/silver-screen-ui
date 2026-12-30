const API_KEY = "YOUR_TMDB_API_KEY";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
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
  if (statusElement) {
    statusElement.textContent = message;
  }
}

function isHttpEnvironment() {
  return typeof window !== "undefined"
    && (window.location.protocol === "http:" || window.location.protocol === "https:");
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
  if (!recentSearches) {
    return;
  }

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
        if (searchInput) {
          searchInput.value = query;
        }
        runSearch(query, typeFilter ? typeFilter.value : "");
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
  poster.src = movie.posterUrl;
  poster.alt = `Poster for ${movie.title}`;
  poster.loading = "lazy";
  poster.addEventListener("error", () => {
    poster.src = fallbackPoster;
  }, { once: true });

  const content = document.createElement("div");
  content.className = "movie-card-content";

  const title = document.createElement("h2");
  title.textContent = movie.title;

  const year = document.createElement("p");
  year.className = "movie-year";
  year.textContent = `${movie.year} · ${movie.mediaType === "tv" ? "Series" : "Movie"}`;

  const detailsButton = document.createElement("button");
  detailsButton.className = "details-button";
  detailsButton.type = "button";
  detailsButton.textContent = "Details";
  detailsButton.addEventListener("click", () => showDetails(movie));

  content.append(title, year, detailsButton);
  card.append(poster, content);
  return card;
}

async function fetchTmdbData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.status_message
        || errorData?.error
        || `TMDB request failed with status ${response.status}.`,
    );
  }

  const data = await response.json();
  if (data.status_message) {
    throw new Error(data.status_message);
  }
  return data;
}

async function requestTmdb(proxyParams, directPath, directParams) {
  const hasLocalApiKey = API_KEY && API_KEY !== "YOUR_TMDB_API_KEY";
  let proxyError;

  if (isHttpEnvironment()) {
    try {
      const proxyQuery = new URLSearchParams(proxyParams);
      return await fetchTmdbData(`/.netlify/functions/tmdb?${proxyQuery.toString()}`);
    } catch (error) {
      proxyError = error;
      if (!hasLocalApiKey) {
        throw error;
      }
    }
  }

  if (hasLocalApiKey) {
    const directQuery = new URLSearchParams({
      api_key: API_KEY,
      ...directParams,
    });
    return fetchTmdbData(`${BASE_URL}${directPath}?${directQuery.toString()}`);
  }

  if (proxyError) {
    throw proxyError;
  }
  throw new Error(
    "TMDB proxy is unavailable. Set TMDB_API_KEY in Netlify, or add your API key locally for testing.",
  );
}

async function runSearch(query, type = "") {
  const cleanQuery = typeof query === "string" ? query.trim() : "";
  if (!cleanQuery) {
    setStatus("Enter a movie or series title to search.");
    searchInput?.focus();
    return;
  }

  if ((!API_KEY || API_KEY === "YOUR_TMDB_API_KEY") && !isHttpEnvironment()) {
    setStatus("Use Netlify Dev or add your TMDB API key in js/script.js locally for testing.");
    return;
  }

  resultsElement?.replaceChildren();
  setStatus("Loading results...");

  const endpoint = type === "movie"
    ? "/search/movie"
    : type === "series"
      ? "/search/tv"
      : "/search/multi";
  const directParams = {
    query: cleanQuery,
    include_adult: "false",
  };
  const proxyParams = {
    action: "search",
    query: cleanQuery,
    type,
  };

  try {
    const data = await requestTmdb(proxyParams, endpoint, directParams);
    const results = Array.isArray(data.results) ? data.results : [];
    const movies = results
      .filter((item) => (
        type === "movie"
          || type === "series"
          || item.media_type === "movie"
          || item.media_type === "tv"
      ))
      .map((item) => {
        const mediaType = type === "series"
          ? "tv"
          : type === "movie"
            ? "movie"
            : item.media_type;
        const date = item.release_date || item.first_air_date || "";
        return {
          id: item.id,
          mediaType,
          title: item.title || item.name || "Untitled",
          year: date.slice(0, 4) || "Year unavailable",
          posterUrl: item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : fallbackPoster,
        };
      });

    if (movies.length === 0) {
      throw new Error("No matching movies or series found.");
    }

    if (resultsElement) {
      const fragment = document.createDocumentFragment();
      for (const movie of movies) {
        fragment.append(createMovieCard(movie));
      }
      resultsElement.replaceChildren(fragment);
    }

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
  const id = movie?.id;
  const mediaType = movie?.mediaType;
  const movieTitle = movie?.title || movie?.Title || "this title";

  if (!id || (mediaType !== "movie" && mediaType !== "tv")) {
    setStatus("Details are unavailable for this title.");
    return;
  }

  if ((!API_KEY || API_KEY === "YOUR_TMDB_API_KEY") && !isHttpEnvironment()) {
    setStatus("Use Netlify Dev or add your TMDB API key in js/script.js locally for testing.");
    return;
  }

  setStatus(`Loading details for ${movieTitle}...`);
  try {
    const directPath = `/${mediaType}/${encodeURIComponent(id)}`;
    const details = await requestTmdb({
      action: "details",
      id: String(id),
      mediaType,
    }, directPath, {});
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
    title.textContent = details.title || details.name || movieTitle;

    const year = (details.release_date || details.first_air_date || "").slice(0, 4)
      || "Year unavailable";
    const genres = Array.isArray(details.genres)
      ? details.genres.map((genre) => genre.name).filter(Boolean).join(", ")
      : "";
    const runtime = details.runtime
      ? `${details.runtime} min`
      : details.episode_run_time?.[0]
        ? `${details.episode_run_time[0]} min/ep`
        : details.number_of_seasons
          ? `${details.number_of_seasons} season(s)`
          : "Runtime unavailable";
    const rating = typeof details.vote_average === "number" && details.vote_average > 0
      ? details.vote_average.toFixed(1)
      : "N/A";

    const meta = document.createElement("p");
    meta.className = "detail-meta";
    meta.textContent = `${year} · ${genres || "Genre unavailable"} · ${runtime} · TMDB: ${rating}`;

    const plot = document.createElement("p");
    plot.className = "detail-plot";
    plot.textContent = details.overview || "No plot summary is available.";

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
    setStatus(`Details loaded for ${details.title || details.name || movieTitle}.`);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Unable to load title details.");
  }
}

if (searchForm) {
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    runSearch(searchInput ? searchInput.value : "", typeFilter ? typeFilter.value : "");
  });
}

document.addEventListener("DOMContentLoaded", renderRecentSearches);
