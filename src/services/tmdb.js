const BASE_URL = "https://api.themoviedb.org/3";

const TOKEN = import.meta.env.VITE_TMDB_READ_TOKEN;

async function tmdbFetch(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${TOKEN}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `TMDB request failed: ${response.status}`
    );
  }

  return response.json();
}

// Popular movies
export function getPopularMovies(page = 1) {
  return tmdbFetch(`/movie/popular?page=${page}`);
}

// Trending movies
export function getTrendingMovies() {
  return tmdbFetch("/trending/movie/week");
}

// Top-rated movies
export function getTopRatedMovies(page = 1) {
  return tmdbFetch(`/movie/top_rated?page=${page}`);
}

// Movie details
export function getMovieDetails(movieId) {
  return tmdbFetch(`/movie/${movieId}`);
}

// Movie search
export function searchMovies(query) {
  return tmdbFetch(
    `/search/movie?query=${encodeURIComponent(query)}`
  );
}

// Movie credits
export function getMovieCredits(movieId) {
  return tmdbFetch(`/movie/${movieId}/credits`);
}

// Similar movies
export function getSimilarMovies(movieId) {
  return tmdbFetch(`/movie/${movieId}/similar`);
}