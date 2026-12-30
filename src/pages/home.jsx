import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getPopularMovies } from "../services/tmdb";
import { getBackdropUrl, getPosterUrl } from "../services/tmdbImages";

function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadMovies() {
      try {
        const data = await getPopularMovies();
        setMovies(data.results || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadMovies();
  }, []);

  if (loading) return <p className="text-gray-400">Loading...</p>;
  if (error) return <p className="text-red-400">Error: {error}</p>;
  if (movies.length === 0) return <p className="text-gray-400">No movies found.</p>;

  const featured = movies[0];
  const recommendations = movies.slice(1, 9);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-white/5 bg-[#1c1c1c]">
        <div className="absolute inset-0">
          {featured.backdrop_path ? (
            <img
              src={getBackdropUrl(featured.backdrop_path, "w1280")}
              alt={featured.title}
              className="h-full w-full object-cover opacity-45"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-[#243b36] to-[#1a1a1a]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-2xl px-6 py-10 md:px-10 md:py-16">
          <span className="inline-flex rounded-full bg-[#1f3a36] px-4 py-1 text-xs font-semibold tracking-wide text-[#4fd1b3]">
            Now Popular
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight text-white md:text-6xl">
            {featured.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-3 text-sm text-gray-300">
            <span className="rounded-full border border-white/15 px-3 py-1">
              Rating: {featured.vote_average?.toFixed(1)}
            </span>
            <span className="rounded-full border border-white/15 px-3 py-1">
              {featured.release_date?.slice(0, 4) || "N/A"}
            </span>
            <span className="rounded-full border border-white/15 px-3 py-1">
              Movie
            </span>
          </div>
          <p className="mt-6 max-w-xl text-sm leading-7 text-gray-300 md:text-base">
            {featured.overview || "No description available."}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to={`/movie/${featured.id}`}
              className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-gray-200"
            >
              Watch Now
            </Link>
            <button className="rounded-full border border-white/20 px-7 py-3 text-sm font-medium text-white hover:border-[#4fd1b3] hover:text-[#4fd1b3]">
              Download
            </button>
            <button className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-gray-300 hover:border-white hover:text-white">
              ⋯
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">You might like</h2>
          <Link to="/search" className="text-sm text-gray-400 hover:text-[#4fd1b3]">
            See more
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {recommendations.map((movie) => (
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
                <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                  <span>{movie.release_date?.slice(0, 4) || "N/A"}</span>
                  <span className="text-[#4fd1b3]">★ {movie.vote_average?.toFixed(1)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
