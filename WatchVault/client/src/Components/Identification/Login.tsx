import { useState } from "react";
import "./Login-and-register.css";
import { Link, useNavigate, useLocation} from "react-router-dom";
import api from "../../../service/axios.js";
import { savedPendingMovie, type WatchlistMovie } from "../../utils/pendingMovie.js";
export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const navigate = useNavigate(); // for programmatic navigation
  const location = useLocation();
  const isToggled = location.state?.isToggled || false;
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async(e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { email: email, password } = form;
    try{
    const respose = await api.post("/auth/login", { email, password });
    console.log(respose);
    if (respose.status === 200) {
      const { accessToken } = respose.data;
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
      localStorage.setItem("loggedin","yes")
      return navigate("/", { state: { isToggled } });
    }
  }catch(err){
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
        <Link className="register-link" to="/register"
        state={{isToggled:isToggled}}
        >
          Don't have an account? Create one
        </Link>
        <Link className="go-back" to="/">Go Back</Link>
      </form>
    </div>
  );
}
