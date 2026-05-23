const API_BASE_URL = "https://www.omdbapi.com/";
const API_KEY = "thewdb";
const FAVORITES_KEY = "movieSearchFavorites";
const RECENT_SEARCHES_KEY = "movieSearchRecentSearches";

const form = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const statusBox = document.querySelector("#status");
const resultsContainer = document.querySelector("#results");
const resultCount = document.querySelector("#result-count");
const favoritesContainer = document.querySelector("#favorites");
const favoriteCount = document.querySelector("#favorite-count");
const recentSearchesContainer = document.querySelector("#recent-searches");
const clearRecentButton = document.querySelector("#clear-recent");
const movieDialog = document.querySelector("#movie-dialog");
const dialogBody = document.querySelector("#dialog-body");

let currentResults = [];
let favorites = loadFromStorage(FAVORITES_KEY, []);
let recentSearches = loadFromStorage(RECENT_SEARCHES_KEY, []);

function loadFromStorage(key, fallback) {
  try {
    const savedValue = localStorage.getItem(key);
    return savedValue ? JSON.parse(savedValue) : fallback;
  } catch (error) {
    console.warn(`Could not read ${key} from localStorage`, error);
    return fallback;
  }
}

function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}

function setStatus(message, type = "default") {
  statusBox.textContent = message;
  statusBox.className = `status ${type === "default" ? "" : type}`.trim();
}

function getPosterUrl(movie) {
  return movie.Poster && movie.Poster !== "N/A" ? movie.Poster : "";
}

function formatValue(value, fallback) {
  return value && value !== "N/A" ? value : fallback;
}

function formatActors(movie) {
  if (!movie.Actors || movie.Actors === "N/A") {
    return "Cast unavailable";
  }

  return movie.Actors.split(",")
    .map((actor) => actor.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(", ");
}

function isFavorite(imdbID) {
  return favorites.some((movie) => movie.imdbID === imdbID);
}

function renderPoster(movie) {
  const posterUrl = getPosterUrl(movie);
  const title = escapeHtml(movie.Title);

  if (!posterUrl) {
    return `<div class="poster"><span>${title}</span></div>`;
  }

  return `
    <div class="poster">
      <span class="fallback-title">${title}</span>
      <img
        src="${posterUrl}"
        alt="${title} poster"
        loading="lazy"
        onerror="this.parentElement.classList.add('poster-fallback'); this.remove();"
      />
    </div>
  `;
}

function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";
  const title = escapeHtml(movie.Title);
  const type = escapeHtml(formatValue(movie.Type, "movie"));

  card.innerHTML = `
    ${renderPoster(movie)}
    <div class="movie-content">
      <h3>${title}</h3>
      <p class="meta">${escapeHtml(formatValue(movie.Year, "Unknown year"))} - ${type}</p>
      <p class="meta">${escapeHtml(formatActors(movie))}</p>
    </div>
    <div class="movie-actions">
      <button class="details-button" type="button">Details</button>
      <button
        class="favorite-button ${isFavorite(movie.imdbID) ? "saved" : ""}"
        type="button"
        aria-label="${isFavorite(movie.imdbID) ? "Remove from favorites" : "Save to favorites"}"
      >
        ${isFavorite(movie.imdbID) ? "Saved" : "Save"}
      </button>
    </div>
  `;

  card.querySelector(".details-button").addEventListener("click", () => openDetails(movie));
  card.querySelector(".favorite-button").addEventListener("click", () => toggleFavorite(movie));

  return card;
}

function renderResults(movies) {
  resultsContainer.innerHTML = "";
  resultCount.textContent = `${movies.length} ${movies.length === 1 ? "title" : "titles"}`;

  movies.forEach((movie) => {
    resultsContainer.appendChild(createMovieCard(movie));
  });
}

function renderFavorites() {
  favoritesContainer.innerHTML = "";
  favoriteCount.textContent = `${favorites.length} saved`;

  if (favorites.length === 0) {
    favoritesContainer.innerHTML = `<p class="empty-note">Saved movies will appear here.</p>`;
    return;
  }

  favorites.forEach((movie) => {
    const item = document.createElement("div");
    item.className = "saved-item";
    const title = escapeHtml(movie.Title);
    const type = escapeHtml(formatValue(movie.Type, "movie"));

    item.innerHTML = `
      <button class="text-button" type="button">
        <strong>${title}</strong>
        <span>${escapeHtml(formatValue(movie.Year, "Unknown year"))} - ${type}</span>
      </button>
      <button class="remove-button" type="button" aria-label="Remove ${title}">X</button>
    `;

    item.querySelector(".text-button").addEventListener("click", () => openDetails(movie));
    item.querySelector(".remove-button").addEventListener("click", () => toggleFavorite(movie));
    favoritesContainer.appendChild(item);
  });
}

function renderRecentSearches() {
  recentSearchesContainer.innerHTML = "";

  if (recentSearches.length === 0) {
    recentSearchesContainer.innerHTML = `<p class="empty-note">Your recent searches will appear here.</p>`;
    clearRecentButton.disabled = true;
    return;
  }

  clearRecentButton.disabled = false;

  recentSearches.forEach((term) => {
    const chip = document.createElement("button");
    chip.className = "recent-chip";
    chip.type = "button";
    chip.textContent = term;
    chip.addEventListener("click", () => {
      searchInput.value = term;
      searchMovies(term);
    });
    recentSearchesContainer.appendChild(chip);
  });
}

function saveRecentSearch(term) {
  recentSearches = [term, ...recentSearches.filter((item) => item.toLowerCase() !== term.toLowerCase())].slice(0, 8);
  saveToStorage(RECENT_SEARCHES_KEY, recentSearches);
  renderRecentSearches();
}

function toggleFavorite(movie) {
  if (isFavorite(movie.imdbID)) {
    favorites = favorites.filter((favorite) => favorite.imdbID !== movie.imdbID);
  } else {
    favorites = [movie, ...favorites];
  }

  saveToStorage(FAVORITES_KEY, favorites);
  renderFavorites();
  renderResults(currentResults);

  if (movieDialog.open) {
    renderDetails(movie);
  }
}

async function fetchMovieDetails(imdbID) {
  const url = `${API_BASE_URL}?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("The movie details service did not respond successfully.");
  }

  const data = await response.json();

  if (data.Response === "False") {
    throw new Error(data.Error || "Movie details were not found.");
  }

  return data;
}

async function addDetailsToResults(results) {
  return Promise.all(
    results.map(async (movie) => {
      try {
        const details = await fetchMovieDetails(movie.imdbID);
        return { ...movie, ...details };
      } catch (error) {
        console.error(error);
        return movie;
      }
    }),
  );
}

function renderDetails(movie, isLoading = false) {
  const saved = isFavorite(movie.imdbID);
  const posterUrl = getPosterUrl(movie);
  const title = escapeHtml(movie.Title);
  const description = escapeHtml(
    isLoading ? "Loading more details..." : formatValue(movie.Plot, "No description is available for this movie."),
  );

  dialogBody.innerHTML = `
    <div class="dialog-poster">
      ${
        posterUrl
          ? `<span class="fallback-title">${title}</span><img src="${posterUrl}" alt="${title} poster" onerror="this.parentElement.classList.add('poster-fallback'); this.remove();" />`
          : `<div class="poster"><span>${title}</span></div>`
      }
    </div>
    <div class="dialog-details">
      <h2>${title}</h2>
      <p class="meta">${description}</p>
      <dl>
        <div>
          <dt>Year</dt>
          <dd>${escapeHtml(formatValue(movie.Year, "Unknown year"))}</dd>
        </div>
        <div>
          <dt>Genre</dt>
          <dd>${escapeHtml(formatValue(movie.Genre, formatValue(movie.Type, "Movie")))}</dd>
        </div>
        <div>
          <dt>Rating</dt>
          <dd>${escapeHtml(formatValue(movie.imdbRating, "Rating unavailable"))}</dd>
        </div>
        <div>
          <dt>Runtime</dt>
          <dd>${escapeHtml(formatValue(movie.Runtime, "Runtime unavailable"))}</dd>
        </div>
        <div>
          <dt>Released</dt>
          <dd>${escapeHtml(formatValue(movie.Released, "Release date unavailable"))}</dd>
        </div>
        <div>
          <dt>Director</dt>
          <dd>${escapeHtml(formatValue(movie.Director, "Director unavailable"))}</dd>
        </div>
      </dl>
      <div class="dialog-actions">
        <button class="primary" id="dialog-favorite" type="button">${saved ? "Remove Favorite" : "Save Favorite"}</button>
        <button class="secondary" id="dialog-close" type="button">Close</button>
      </div>
    </div>
  `;

  dialogBody.querySelector("#dialog-favorite").addEventListener("click", () => toggleFavorite(movie));
  dialogBody.querySelector("#dialog-close").addEventListener("click", () => movieDialog.close());
}

async function openDetails(movie) {
  renderDetails(movie, true);

  if (!movieDialog.open) {
    movieDialog.showModal();
  }

  try {
    const details = await fetchMovieDetails(movie.imdbID);
    renderDetails({ ...movie, ...details });
  } catch (error) {
    console.error(error);
    renderDetails({
      ...movie,
      Plot: "More details could not be loaded right now. The saved search result is still available.",
    });
  }
}

async function searchMovies(searchTerm) {
  const term = searchTerm.trim();

  if (!term) {
    setStatus("Please enter a movie title before searching.", "error");
    return;
  }

  setStatus("Loading movies...");
  resultsContainer.innerHTML = "";
  resultCount.textContent = "0 titles";

  try {
    const url = `${API_BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(term)}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("The movie service did not respond successfully.");
    }

    const data = await response.json();
    saveRecentSearch(term);

    if (data.Response === "False") {
      currentResults = [];
      setStatus(`No results found for "${term}". Try a different title.`, "error");
      renderResults([]);
      return;
    }

    setStatus(`Found ${data.Search.length} titles for "${term}". Loading cast details...`);
    currentResults = await addDetailsToResults(data.Search || []);
    setStatus(`Found ${currentResults.length} titles for "${term}".`, "success");
    renderResults(currentResults);
  } catch (error) {
    console.error(error);
    currentResults = [];
    renderResults([]);
    setStatus("Something went wrong while fetching movies. Check your connection and try again.", "error");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchMovies(searchInput.value);
});

clearRecentButton.addEventListener("click", () => {
  recentSearches = [];
  saveToStorage(RECENT_SEARCHES_KEY, recentSearches);
  renderRecentSearches();
});

movieDialog.addEventListener("click", (event) => {
  if (event.target === movieDialog) {
    movieDialog.close();
  }
});

renderFavorites();
renderRecentSearches();
