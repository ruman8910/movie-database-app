import { useEffect, useState } from "react";
import { tmdb } from "./api/tmdb";

function App() {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  const fetchPopular = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await tmdb.get("/movie/popular");
      setMovies(res.data.results || []);
    } catch (err) {
      console.error("TMDB error (popular):", err.response?.data || err.message);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const searchMovies = async () => {
    // If query is empty, just load popular again
    if (!query.trim()) {
      fetchPopular();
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
    // Load popular movies on first load
    fetchPopular();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    searchMovies();
  };

  return (
    <div style={{ padding: "1.5rem", fontFamily: "sans-serif" }}>
      <h1 style={{ marginBottom: "1rem" }}>Movie Explorer</h1>

      {/* Search form */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "1rem",
          maxWidth: "400px",
        }}
      >
        <input
          type="text"
          placeholder="Search for a movie..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            flex: 1,
            padding: "0.5rem 0.75rem",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "4px",
            border: "none",
            backgroundColor: "#111827",
            color: "white",
            cursor: "pointer",
          }}
        >
          Search
        </button>
      </form>

      {loading && <p>Loading...</p>}
      {!loading && error && <p>{error}</p>}
      {!loading && !error && movies.length === 0 && (
        <p>No movies to display.</p>
      )}

      {/* Movies grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1rem",
          marginTop: "1.5rem",
        }}
      >
        {movies.map((movie) => (
          <div
            key={movie.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "0.5rem",
              backgroundColor: "#f9fafb",
            }}
          >
            {movie.poster_path && (
              <img
                src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                alt={movie.title}
                style={{ width: "100%", borderRadius: "4px" }}
              />
            )}
            <h3 style={{ fontSize: "1rem", marginTop: "0.5rem" }}>
              {movie.title}
            </h3>
            <p style={{ margin: "0.2rem 0" }}>
              Rating: {movie.vote_average?.toFixed(1)}
            </p>
            <p style={{ margin: "0.2rem 0" }}>
              Release: {movie.release_date || "N/A"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
