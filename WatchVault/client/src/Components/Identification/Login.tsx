import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  CircleAlert,
  Clapperboard,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import "./Login-and-register.css";
import api from "../../../service/axios.js";
import { savedPendingMovie, type WatchlistMovie } from "../../utils/pendingMovie.js";
import type { WatchlistContext } from "../Layouts/RootLayout.js";

function getLoginErrorMessage(err: unknown): string {
  if (!isAxiosError(err)) return "Something went wrong. Please try again.";
  if (!err.response) return "Can’t reach the server. Check your connection and try again.";

  const serverMessage = err.response.data?.message;
  if (typeof serverMessage === "string" && serverMessage) return serverMessage;
  if (err.response.status >= 400 && err.response.status < 500) {
    return "Email or password is incorrect.";
  }
  return "Something went wrong on our end. Please try again.";
}

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { setWatchList } = useOutletContext<WatchlistContext>();

  // Router state wins; fall back to the saved theme when the page is opened directly.
  const isToggled: boolean =
    location.state?.isToggled ?? localStorage.getItem("isToggled") === "true";
  const returnTo = location.state?.returnTo === "/watchList" ? "/watchList" : "/";

  const fetchSavedMovies = async () => {
    const response = await api.get("/movies/get");
    if (!Array.isArray(response.data)) {
      throw new Error("The saved movies response was not a list");
    }

    const fetchedMovies: WatchlistMovie[] = response.data.map(
      (movie: {
        movieId: number;
        title: string;
        poster_path?: string | null;
        release_date?: string;
        vote_average?: number;
      }) => ({
        id: movie.movieId,
        title: movie.title,
        poster_path: movie.poster_path ?? "",
        ...(movie.release_date ? { release_date: movie.release_date } : {}),
        vote_average: movie.vote_average ?? 0,
      }),
    );
    setWatchList(fetchedMovies);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const { email, password } = form;

      let accessToken: string;
      try {
        const response = await api.post("/auth/login", { email, password });
        accessToken = response.data.accessToken;
      } catch (err) {
        setError(getLoginErrorMessage(err));
        return;
      }
      localStorage.setItem("accessToken", accessToken);

      const savedMovie = localStorage.getItem("pendingMovie");
      if (savedMovie) {
        try {
          await savedPendingMovie(JSON.parse(savedMovie) as WatchlistMovie);
        } catch (saveError) {
          console.error("Login succeeded, but the pending movie could not be saved:", saveError);
          setError("Login succeeded, but your movie could not be saved. Please try logging in again.");
          return;
        }
      }

      try {
        await fetchSavedMovies();
      } catch (fetchError) {
        console.error("Login succeeded, but saved movies could not be loaded:", fetchError);
        setError("Login succeeded, but your watchlist could not be loaded. Please try logging in again.");
        return;
      }

      localStorage.setItem("loggedin", "yes");
      navigate(returnTo, { replace: true, state: { isToggled } });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={isToggled ? "auth" : "auth auth--light"}>
      <aside className="auth__panel">
        <Link to="/" className="auth__brand">
          <Clapperboard size={22} aria-hidden="true" />
          WatchVault
        </Link>

        <div className="auth__pitch">
          <p className="auth__pitch-title">Pick up where you left off.</p>
          <p className="auth__pitch-text">
            Your watchlist is saved to your account, so it’s there on every device.
          </p>
        </div>
      </aside>

      <div className="auth__main">
        <Link to="/" className="auth__back">
          <ArrowLeft size={18} aria-hidden="true" />
          Back to movies
        </Link>

        <div className="auth__content">
          <h1 className="auth__title">Welcome back</h1>
          <p className="auth__subtitle">Log in to see your watchlist.</p>

          <form className="auth__form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="email">
                Email
              </label>
              <div className="auth-field__control">
                <Mail className="auth-field__icon" size={18} aria-hidden="true" />
                <input
                  id="email"
                  className="auth-field__input"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="password">
                Password
              </label>
              <div className="auth-field__control">
                <Lock className="auth-field__icon" size={18} aria-hidden="true" />
                <input
                  id="password"
                  className="auth-field__input auth-field__input--with-toggle"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="auth-field__toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label="Show password"
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="auth__error" role="alert">
                <CircleAlert size={18} aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <button type="submit" className="auth__submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={18} className="auth__spin" aria-hidden="true" />}
              {isSubmitting ? "Logging in…" : "Log in"}
            </button>

            <p className="auth__switch">
              New to WatchVault?{" "}
              <Link to="/register" replace state={{ isToggled, returnTo }}>
                Create an account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}