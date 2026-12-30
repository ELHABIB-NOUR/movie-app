import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMovieDetails } from "../services/tmdb";
import { getBackdropUrl, getPosterUrl } from "../services/tmdbImages";
import { useAuth } from "../hooks/useAuth";
import {
  addToWatchlist,
  isInWatchlist,
  removeFromWatchlist,
} from "../services/watchlist";

export default function Moviedetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [movieDetails, setMovieDetails] = useState(null);
  const [error, setError] = useState(null);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [watchlistError, setWatchlistError] = useState(null);
  const [savingWatchlist, setSavingWatchlist] = useState(false);

  useEffect(() => {
    async function loadMovieDetails() {
      try {
        const data = await getMovieDetails(id);
        setMovieDetails(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadMovieDetails();
  }, [id]);

  useEffect(() => {
    async function checkWatchlist() {
      if (!user || !id) {
        setInWatchlist(false);
        return;
      }

      try {
        const exists = await isInWatchlist(user.uid, id);
        setInWatchlist(exists);
      } catch (err) {
        console.error(err.message);
      }
    }

    checkWatchlist();
  }, [user, id]);

  async function handleWatchlist() {
    if (!user) return;

    setWatchlistError(null);
    setSavingWatchlist(true);

    try {
      if (inWatchlist) {
        await removeFromWatchlist(user.uid, id);
        setInWatchlist(false);
      } else {
        await addToWatchlist(user.uid, id);
        setInWatchlist(true);
      }
    } catch (err) {
      setWatchlistError(err.message);
      console.error(err.message);
    } finally {
      setSavingWatchlist(false);
    }
  }

  if (error) return <p className="text-red-400">Error: {error}</p>;
  if (!movieDetails) return <p className="text-gray-400">Loading...</p>;

  return (
    <div className="overflow-hidden rounded-3xl border border-white/5 bg-[#1a1a1a]">
      <div className="relative min-h-[420px]">
        {movieDetails.backdrop_path ? (
          <img
            src={getBackdropUrl(movieDetails.backdrop_path, "w1280")}
            alt={movieDetails.title}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-[#243b36] to-[#1a1a1a]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/85 to-[#141414]/20" />

        <div className="relative z-10 grid gap-8 p-6 md:p-10 lg:grid-cols-[280px_1fr]">
          <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl bg-[#2a2a2a] shadow-2xl">
            {movieDetails.poster_path ? (
              <img
                src={getPosterUrl(movieDetails.poster_path, "w500")}
                alt={movieDetails.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center text-gray-500">No image</div>
            )}
          </div>

          <div className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.25em] text-[#4fd1b3]">Movie</p>
            <h1 className="mt-3 text-4xl font-bold text-white md:text-5xl">{movieDetails.title}</h1>

            <div className="mt-5 flex flex-wrap gap-3 text-sm text-gray-300">
              <span className="rounded-full border border-white/15 px-3 py-1">
                ★ {movieDetails.vote_average?.toFixed(1)}
              </span>
              <span className="rounded-full border border-white/15 px-3 py-1">
                {movieDetails.release_date?.slice(0, 4) || "N/A"}
              </span>
              {movieDetails.runtime ? (
                <span className="rounded-full border border-white/15 px-3 py-1">
                  {movieDetails.runtime} min
                </span>
              ) : null}
            </div>

            <p className="mt-6 max-w-2xl text-sm leading-7 text-gray-300 md:text-base">
              {movieDetails.overview || "No description available."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {user ? (
                <button
                  onClick={handleWatchlist}
                  disabled={savingWatchlist}
                  className="rounded-full bg-[#4fd1b3] px-7 py-3 text-sm font-semibold text-black transition hover:bg-[#6fe0c8] disabled:opacity-60"
                >
                  {savingWatchlist
                    ? "Saving..."
                    : inWatchlist
                      ? "Remove from Favourites"
                      : "Add to Favourites"}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-black hover:bg-gray-200"
                >
                  Log in to save
                </Link>
              )}

              <Link
                to="/"
                className="rounded-full border border-white/20 px-7 py-3 text-sm font-medium text-white hover:border-[#4fd1b3] hover:text-[#4fd1b3]"
              >
                Back to Home
              </Link>
            </div>

            {watchlistError && <p className="mt-4 text-sm text-red-400">Error: {watchlistError}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
