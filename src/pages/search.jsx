import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { searchMovies } from "../services/tmdb";
import { getPosterUrl } from "../services/tmdbImages";

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q") || "";
    setQuery(q);
    if (!q.trim()) return;

    async function runSearch() {
      setLoading(true);
      setError(null);
      setSearched(true);
      try {
        const data = await searchMovies(q);
        setMovies(data.results || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    runSearch();
  }, [searchParams]);

  async function handleSearch(e) {
    e.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;
    setSearchParams({ q: trimmedQuery });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.25em] text-[#4fd1b3]">Explore</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Find your next movie</h1>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a movie..."
          className="w-full rounded-full border border-white/10 bg-[#1f1f1f] px-5 py-3 text-sm text-white placeholder:text-gray-500 outline-none focus:border-[#4fd1b3]"
        />
        <button
          type="submit"
          className="rounded-full bg-[#4fd1b3] px-6 py-3 text-sm font-semibold text-black hover:bg-[#6fe0c8]"
        >
          Search
        </button>
      </form>

      {loading && <p className="text-gray-400">Loading...</p>}
      {error && <p className="text-red-400">Error: {error}</p>}
      {!loading && !error && searched && movies.length === 0 && (
        <p className="text-gray-400">No results found.</p>
      )}

      {!loading && !error && movies.length > 0 && (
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
                <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                  <span>{movie.release_date?.slice(0, 4) || "N/A"}</span>
                  <span className="text-[#4fd1b3]">★ {movie.vote_average?.toFixed(1)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
