import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getUserWatchlist } from "../services/watchlist";
import { getMovieDetails } from "../services/tmdb";
import { getPosterUrl } from "../services/tmdbImages";

export default function Watchlist() {
  const { user, loading: authLoading } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadWatchlist() {
      if (!user) {
        setMovies([]);
        setLoading(false);
        return;
      }

      try {
        const items = await getUserWatchlist(user.uid);
        const movieDetails = await Promise.all(
          items.map((item) => getMovieDetails(item.movieId))
        );
        setMovies(movieDetails);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading) {
      loadWatchlist();
    }
  }, [user, authLoading]);

  if (authLoading || loading) return <p className="text-gray-400">Loading...</p>;

  if (!user) {
    return (
      <div className="rounded-3xl border border-white/5 bg-[#1a1a1a] p-8">
        <h1 className="text-3xl font-bold text-white">Favourites</h1>
        <p className="mt-4 text-gray-400">You need to log in to see your watchlist.</p>
        <Link
          to="/login"
          className="mt-6 inline-block rounded-full bg-[#4fd1b3] px-6 py-3 text-sm font-semibold text-black"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  if (error) return <p className="text-red-400">Error: {error}</p>;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.25em] text-[#4fd1b3]">Your collection</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Favourites</h1>
      </div>

      {movies.length === 0 ? (
        <div className="rounded-3xl border border-white/5 bg-[#1a1a1a] p-8 text-gray-400">
          Your watchlist is empty.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {movies.map((movie) => (
            <Link
              key={movie.id}
              to={`/movie/${movie.id}`}
              className="group overflow-hidden rounded-2xl bg-[#1d1d1d] transition hover:-translate-y-1 hover:bg-[#242424]"
            >
              <div className="aspect-[2/3] overflow-hidden bg-[#2a2a2a]">
                {movie.poster_path ? (
                  <img
                    src={getPosterUrl(movie.poster_path, "w342")}
                    alt={movie.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-500">
                    No image
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="truncate text-sm font-semibold text-white">{movie.title}</h3>
                <p className="mt-2 text-xs text-gray-400">{movie.release_date?.slice(0, 4) || "N/A"}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
