import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tmdb } from "../api/tmdb";

const CATEGORIES = {
  popular: { label: "Popular", endpoint: "/movie/popular" },
  top_rated: { label: "Top Rated", endpoint: "/movie/top_rated" },
  now_playing: { label: "Now Playing", endpoint: "/movie/now_playing" },
};

function Home() {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("popular");

  const fetchByCategory = async (categoryKey) => {
    try {
      setLoading(true);
      setError("");

      const category = CATEGORIES[categoryKey] || CATEGORIES.popular;

      const res = await tmdb.get(category.endpoint);
      setMovies(res.data.results || []);
    } catch (err) {
      console.error("TMDB error (category):", err.response?.data || err.message);
      setError("Something went wrong loading movies. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const searchMovies = async () => {
    if (!query.trim()) {
      fetchByCategory(activeCategory);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await tmdb.get("/search/movie", {
        params: { query: query.trim() },
      });

      setMovies(res.data.results || []);
      if (!res.data.results || res.data.results.length === 0) {
        setError("No movies found for that search.");
      }
    } catch (err) {
      console.error("TMDB error (search):", err.response?.data || err.message);
      setError("Something went wrong while searching. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchByCategory(activeCategory);
  }, [activeCategory]);

  const handleSubmit = (e) => {
    e.preventDefault();
    searchMovies();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-6 font-sans">
        <h1 className="text-3xl font-bold mb-4">Movie Explorer</h1>

        {/* Search form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-2 mb-4 max-w-xl"
        >
          <input
            type="text"
            placeholder="Search for a movie..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 px-3 py-2 rounded-md border border-slate-600 bg-slate-900 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition"
          >
            Search
          </button>
        </form>

        {/* Category buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(CATEGORIES).map(([key, cat]) => (
            <button
              key={key}
              onClick={() => {
                setQuery("");
                setActiveCategory(key);
              }}
              className={`px-3 py-1 rounded-full text-sm font-medium border ${
                activeCategory === key
                  ? "bg-indigo-600 border-indigo-500 text-white"
                  : "bg-slate-900 border-slate-600 text-slate-200 hover:bg-slate-800"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {loading && <p>Loading...</p>}
        {!loading && error && <p className="text-red-400">{error}</p>}
        {!loading && !error && movies.length === 0 && (
          <p>No movies to display.</p>
        )}

        {/* Movies grid */}
        <div className="grid gap-4 mt-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
          {movies.map((movie) => (
            <Link
              key={movie.id}
              to={`/movie/${movie.id}`}
              className="no-underline text-inherit"
            >
              <div className="border border-slate-700 rounded-lg p-2 bg-slate-900 hover:border-indigo-500 hover:shadow-lg transition h-full flex flex-col">
                {movie.poster_path && (
                  <img
                    src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full rounded-md"
                  />
                )}
                <h3 className="text-sm font-semibold mt-2 line-clamp-2">
                  {movie.title}
                </h3>
                <p className="text-xs mt-1 text-slate-300">
                  Rating: {movie.vote_average?.toFixed(1)}
                </p>
                <p className="text-xs text-slate-400">
                  Release: {movie.release_date || "N/A"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;
