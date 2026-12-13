import { useState } from "react";
import {
  Form,
  Link,
  replace,
  useActionData,
  useLocation,
  useNavigation,
  type ActionFunctionArgs,
} from "react-router-dom";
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
  User,
} from "lucide-react";
import "./Login-and-register.css";
import api from "../../../service/axios.js";
import { savedPendingMovie, type WatchlistMovie } from "../../utils/pendingMovie.js";

export default function Register() {
  const data = useActionData() as { error?: string } | undefined;
  const location = useLocation();
  const navigation = useNavigation();
  const [showPassword, setShowPassword] = useState(false);

  // Router state wins; fall back to the saved theme when the page is opened directly.
  const isToggled: boolean =
    location.state?.isToggled ?? localStorage.getItem("isToggled") === "true";
  const returnTo = location.state?.returnTo === "/watchList" ? "/watchList" : "/";
  const isSubmitting = navigation.state === "submitting";

  return (
    <div className={isToggled ? "auth" : "auth auth--light"}>
      <aside className="auth__panel">
        <Link to="/" className="auth__brand">
          <Clapperboard size={22} aria-hidden="true" />
          WatchVault
        </Link>

        <div className="auth__pitch">
          <p className="auth__pitch-title">Everything you want to watch, in one place.</p>
          <p className="auth__pitch-text">
            Save movies as you find them and get AI-powered recommendations for what to watch next.
          </p>
        </div>
      </aside>

      <div className="auth__main">
        <Link to="/" className="auth__back">
          <ArrowLeft size={18} aria-hidden="true" />
          Back to movies
        </Link>

        <div className="auth__content">
          <h1 className="auth__title">Create your account</h1>
          <p className="auth__subtitle">Save movies and get recommendations for what to watch next.</p>

          <Form method="post" className="auth__form">
            <input type="hidden" name="returnTo" value={returnTo} />

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="username">
                Username
              </label>
              <div className="auth-field__control">
                <User className="auth-field__icon" size={18} aria-hidden="true" />
                <input
                  id="username"
                  className="auth-field__input"
                  type="text"
                  name="username"
                  autoComplete="username"
                  aria-describedby="username-hint"
                  minLength={3}
                  maxLength={15}
                  required
                />
              </div>
              <p className="auth-field__hint" id="username-hint">
                3 to 15 characters
              </p>
            </div>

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
                  autoComplete="new-password"
                  aria-describedby="password-hint"
                  minLength={6}
                  maxLength={64}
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
              <p className="auth-field__hint" id="password-hint">
                At least 6 characters
              </p>
            </div>

            {data?.error && (
              <p className="auth__error" role="alert">
                <CircleAlert size={18} aria-hidden="true" />
                <span>{data.error}</span>
              </p>
            )}

            <button type="submit" className="auth__submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={18} className="auth__spin" aria-hidden="true" />}
              {isSubmitting ? "Creating account…" : "Create account"}
            </button>

            <p className="auth__switch">
              Already have an account?{" "}
              <Link to="/login" replace state={{ isToggled, returnTo }}>
                Log in
              </Link>
            </p>
          </Form>
        </div>
      </div>
    </div>
  );
}

export const registerAction = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const username = String(formData.get("username") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const returnTo = formData.get("returnTo") === "/watchList" ? "/watchList" : "/";

  if (!username || !email || !password) {
    return { error: "Please fill all the fields" };
  }

  try {
    const response = await api.post("/auth/register", { username, email, password });
    const { accessToken } = response.data;
    localStorage.setItem("accessToken", accessToken);

    const savedMovie = localStorage.getItem("pendingMovie");
    if (savedMovie) {
      try {
        await savedPendingMovie(JSON.parse(savedMovie) as WatchlistMovie);
      } catch (saveError) {
        console.error("Registration succeeded, but the pending movie could not be saved:", saveError);
        alert("Your account was created, but the movie could not be saved. Please log in to retry.");
        return replace("/login");
      }
    }

    localStorage.setItem("loggedin", "yes");
    alert("Congrats! you have signed up. Enjoy the full feature now!");
    return replace(returnTo);
  } catch (err) {
    localStorage.removeItem("loggedin");
    const message = isAxiosError(err) ? err.response?.data?.message : undefined;
    return { error: message ?? "Registration failed. Please try again." };
  }
};