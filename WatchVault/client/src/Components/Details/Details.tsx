import "./Details.css";
import { useState } from "react";
import {
  Navigate,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Film,
  Loader2,
  Plus,
  Star,
  TrendingUp,
} from "lucide-react";
import type { WatchlistContext } from "../Layouts/RootLayout.js";
import api from "../../../service/axios.js";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC", // TMDB dates are plain YYYY-MM-DD; avoid off-by-one from local time zones
});
const compactNumber = new Intl.NumberFormat("en-US", { notation: "compact" });

function formatReleaseDate(value?: string) {
  if (!value) return "TBA";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "TBA" : dateFormatter.format(date);
}

function Details() {
  const location = useLocation();
  const navigate = useNavigate();
  const { watchList, setWatchList } = useOutletContext<WatchlistContext>();

  const [isDark] = useState(() => localStorage.getItem("isToggled") === "true");
  const [isAdding, setIsAdding] = useState(false);
  const [addFailed, setAddFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  // All hooks run before this early return (Rules of Hooks).
  const movie = location.state?.tryMovie;
  if (!movie) return <Navigate to="/" replace />;

  // Derived from the watchlist, so there's no extra state or effect to keep in sync.
  const isInWatchList = watchList.some(
    (item: { id: number }) => item.id === movie.id,
  );

  const hasPoster = Boolean(movie.poster_path) && !posterFailed;
  const backdropUrl = movie.backdrop_path
    ? `${TMDB_IMAGE_BASE}/w1280${movie.backdrop_path}`
    : movie.poster_path
      ? `${TMDB_IMAGE_BASE}/w500${movie.poster_path}`
      : null;

  const rating = Number(movie.vote_average);
  const votes = Number(movie.vote_count);
  const popularity = Number(movie.popularity);
  const hasRating = Number.isFinite(rating) && rating > 0;
  const overview = movie.overview?.trim() || "No synopsis available for this title yet.";

  const handleAddToWatchList = async () => {
    if (isInWatchList || isAdding) return;
    setIsAdding(true);
    setAddFailed(false);
    try {
      await api.post("/movies/add", movie);
      setWatchList((movies) => [...movies, movie]);
    } catch (error) {
      console.error("Error adding movie:", error);
      setAddFailed(true);
    } finally {
      setIsAdding(false);
    }
  };

  const ButtonIcon = isAdding ? Loader2 : isInWatchList ? Check : Plus;
  const buttonLabel = isAdding
    ? "Adding…"
    : isInWatchList
      ? "In watchlist"
      : "Add to watchlist";

  return (
    <section className={isDark ? "details" : "details details--light"}>
      {backdropUrl && (
        <div
          className={
            movie.backdrop_path
              ? "details__backdrop"
              : "details__backdrop details__backdrop--poster"
          }
          style={{ backgroundImage: `url("${backdropUrl}")` }}
          aria-hidden="true"
        />
      )}

      <div className="details__inner">
        <button
          type="button"
          className="details__back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Back
        </button>

        <article className="movie">
          <div className="movie__poster">
            {hasPoster ? (
              <img
                src={`${TMDB_IMAGE_BASE}/w500${movie.poster_path}`}
                srcSet={`${TMDB_IMAGE_BASE}/w342${movie.poster_path} 342w, ${TMDB_IMAGE_BASE}/w500${movie.poster_path} 500w`}
                sizes="(max-width: 720px) 58vw, 320px"
                width={500}
                height={750}
                alt={`Poster for ${movie.title}`}
                decoding="async"
                onError={() => setPosterFailed(true)}
              />
            ) : (
              <div
                className="movie__poster-fallback"
                role="img"
                aria-label="No poster available"
              >
                <Film size={40} strokeWidth={1.5} aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="movie__body">
            <h1 className="movie__title">{movie.title}</h1>

            <dl className="movie__stats">
              <div className="movie__stat movie__stat--rating">
                <dt>{votes > 0 ? `${compactNumber.format(votes)} votes` : "No votes yet"}</dt>
                <dd>
                  <Star size={18} aria-hidden="true" />
                  {hasRating ? (
                    <span>
                      {rating.toFixed(1)}
                      <span className="movie__unit">/10</span>
                    </span>
                  ) : (
                    <span>Not rated</span>
                  )}
                </dd>
              </div>

              <div className="movie__stat">
                <dt>Release date</dt>
                <dd>
                  <CalendarDays size={18} aria-hidden="true" />
                  <span>{formatReleaseDate(movie.release_date)}</span>
                </dd>
              </div>

              <div className="movie__stat">
                <dt>Popularity</dt>
                <dd>
                  <TrendingUp size={18} aria-hidden="true" />
                  <span>
                    {Number.isFinite(popularity)
                      ? Math.round(popularity).toLocaleString("en-US")
                      : "N/A"}
                  </span>
                </dd>
              </div>
            </dl>

            <p className="movie__overview">{overview}</p>

            <div className="movie__actions">
              <button
                type="button"
                className={`details__btn ${
                  isInWatchList ? "details__btn--added" : "details__btn--primary"
                }`}
                onClick={handleAddToWatchList}
                disabled={isInWatchList || isAdding}
                aria-busy={isAdding}
              >
                <ButtonIcon
                  size={18}
                  className={isAdding ? "details__spin" : undefined}
                  aria-hidden="true"
                />
                {buttonLabel}
              </button>
            </div>

            {addFailed && (
              <p className="movie__error" role="alert">
                Couldn’t add this movie. Check your connection and try again.
              </p>
            )}

            <p className="details__sr-only" role="status">
              {isInWatchList ? `${movie.title} is in your watchlist.` : ""}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}

export default Details;