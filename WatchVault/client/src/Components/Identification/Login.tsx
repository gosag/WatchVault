import { useState } from "react";
import "./Login-and-register.css";
import { Link, useNavigate, useLocation, useOutletContext } from "react-router-dom";
import api from "../../../service/axios.js";
import { savedPendingMovie, type WatchlistMovie } from "../../utils/pendingMovie.js";
import type { WatchlistContext } from "../Layouts/RootLayout.js";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const navigate = useNavigate(); // for programmatic navigation
  const location = useLocation();
  const { setWatchList } = useOutletContext<WatchlistContext>();
  const isToggled = location.state?.isToggled || false;
  const returnTo = location.state?.returnTo === "/watchList" ? "/watchList" : "/";
  const [error, setError] = useState<string | null>(null);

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

  const handleSubmit = async(e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const { email: email, password } = form;
    try{
      const response = await api.post("/auth/login", { email, password });
      const { accessToken } = response.data;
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

      localStorage.setItem("loggedin","yes")
      return navigate(returnTo, { replace: true, state: { isToggled } });
    } catch(err) {
      setError("Login failed. Please check your credentials.");
    }
  };

  return (
    <div className={`login-page ${isToggled ? "dark-theme" : ""}`}>
      <h2 className="login-title">Welcome back!</h2>
      <form onSubmit={handleSubmit} className={`login-form ${isToggled ? "dark-form" : ""}`}>
        <label htmlFor="email">Email:</label>
        <input
          id="email"
          value={form.email}
          autoComplete="on"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          type="email"
          required
        />

        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          value={form.password}
          autoComplete="off"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          minLength={6}
          maxLength={20}
          required
        />

        {error && <p role="alert" style={{ color: "red" }}>{error}</p>}
        <button type="submit">Login</button>
        <Link className="register-link" to="/register" replace
        state={{ isToggled, returnTo }}
        >
          Don't have an account? Create one
        </Link>
        <Link className="go-back" to="/">Go Back</Link>
      </form>
    </div>
  );
}
