import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { tmdb } from "../api/tmdb";

function MovieDetails() {
  const { id } = useParams(); // gets movie ID from URL
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchMovie = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await tmdb.get(`/movie/${id}`);
      setMovie(res.data);
    } catch (err) {
      console.error("TMDB error (movie details):", err.response?.data || err.message);
      setError("Unable to load movie details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: "1.5rem", fontFamily: "sans-serif" }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "1.5rem", fontFamily: "sans-serif" }}>
        <p>{error}</p>
        <Link to="/">Back to home</Link>
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ padding: "1.5rem", fontFamily: "sans-serif" }}>
        <p>No movie found.</p>
        <Link to="/">Back to home</Link>
      </div>
    );
  }

  return (
    <div style={{ padding: "1.5rem", fontFamily: "sans-serif", maxWidth: "900px", margin: "0 auto" }}>
      <Link to="/" style={{ textDecoration: "none", color: "#2563eb" }}>
        ← Back to home
      </Link>

      <div style={{ display: "flex", gap: "1.5rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
        {movie.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w400${movie.poster_path}`}
            alt={movie.title}
            style={{ borderRadius: "8px", maxWidth: "300px", width: "100%" }}
          />
        )}

        <div>
          <h1 style={{ marginBottom: "0.5rem" }}>{movie.title}</h1>
          <p style={{ margin: "0.2rem 0", fontStyle: "italic" }}>
            {movie.tagline}
          </p>
          <p style={{ margin: "0.2rem 0" }}>
            <strong>Release date:</strong> {movie.release_date || "N/A"}
          </p>
          <p style={{ margin: "0.2rem 0" }}>
            <strong>Rating:</strong> {movie.vote_average?.toFixed(1)} ({movie.vote_count} votes)
          </p>
          <p style={{ margin: "0.2rem 0" }}>
            <strong>Runtime:</strong> {movie.runtime ? `${movie.runtime} min` : "N/A"}
          </p>
          <p style={{ margin: "0.2rem 0" }}>
            <strong>Genres:</strong>{" "}
            {movie.genres && movie.genres.length > 0
              ? movie.genres.map((g) => g.name).join(", ")
              : "N/A"}
          </p>

          <h3 style={{ marginTop: "1rem" }}>Overview</h3>
          <p>{movie.overview || "No overview available."}</p>
        </div>
      </div>
    </div>
  );
}

export default MovieDetails;
