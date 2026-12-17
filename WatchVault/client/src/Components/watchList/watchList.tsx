import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import type { WatchlistContext } from "../Layouts/RootLayout.js";
import api from "../../../service/axios.js";
import "./watchList.css";

type Movie = WatchlistContext["watchList"][number];

function WatchList() {
  const { watchList, setWatchList } = useOutletContext<WatchlistContext>();
  const [error, setError] = useState("");
  const isDark = localStorage.getItem("isToggled") === "true";
  const count = watchList.length;

  async function removeMovie(movie: Movie) {
    const index = watchList.findIndex((m) => m.id === movie.id);
    setError("");
    setWatchList((list) => list.filter((m) => m.id !== movie.id));

    try {
      await api.delete(`/movies/delete/${movie.id}`);
    } catch (err) {
      console.error("Error removing movie:", err);
      // The server still has it, so put it back where it was
      setWatchList((list) =>
        list.some((m) => m.id === movie.id)
          ? list
          : [...list.slice(0, index), movie, ...list.slice(index)]
      );
      setError(`Couldn’t remove “${movie.title}”. Please try again.`);
    }
  }

  return (
    <div className={isDark ? "wl" : "wl wl--light"}>
      <div className="wl-inner">
        <Link to="/" className="wl-back">
          <i className="fa-solid fa-chevron-left" aria-hidden="true" />
          Back to movies
        </Link>

        <header className="wl-head">
          <h1>My watchlist</h1>
          {count > 0 && (
            <p>
              {count} {count === 1 ? "movie" : "movies"} saved
            </p>
          )}
        </header>

        {count === 0 ? (
          <div className="wl-empty">
            <div className="wl-ghosts" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <h2>Nothing saved yet</h2>
            <p>Movies you add to your watchlist show up here.</p>
            <Link to="/" className="wl-cta">
              Browse movies
            </Link>
          </div>
        ) : (
          <ul className="wl-grid">
            {watchList.map((movie) => (
              <li className="wl-card" key={movie.id}>
                <div className="wl-poster">
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      alt={movie.title}
                      loading="lazy"
                    />
                  ) : (
                    <span>No poster</span>
                  )}
                </div>
                <h2 className="wl-title" title={movie.title}>
                  {movie.title}
                </h2>
                <div className="wl-meta">
                  <span className="wl-rating">
                    <span aria-hidden="true">★</span>
                    {movie.vote_average
                      ? Number(movie.vote_average).toFixed(1)
                      : "NR"}
                  </span>
                  <button
                    type="button"
                    className="wl-remove"
                    onClick={() => removeMovie(movie)}
                    aria-label={`Remove ${movie.title} from watchlist`}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p className="wl-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default WatchList;