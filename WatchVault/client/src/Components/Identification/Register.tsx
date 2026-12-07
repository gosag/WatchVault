import "./Login-and-register.css";
import {
  Form, Link, replace, useActionData, useLocation, useNavigation,
  type ActionFunctionArgs,
} from "react-router-dom";
import { isAxiosError } from "axios";
import api from "../../../service/axios.js";
import { savedPendingMovie, type WatchlistMovie } from "../../utils/pendingMovie.js";
export default function Register() {
  const data = useActionData() as { error?: string } | undefined;
  const location = useLocation();
  const navigation = useNavigation();
  const isToggled = location.state?.isToggled ?? false;
  const returnTo = location.state?.returnTo === "/watchList" ? "/watchList" : "/";
  const isSubmitting = navigation.state === "submitting";
  
  return (
    <div className={`login-page ${isToggled ? "dark-theme" : ""}`}>
      <h2 className="login-title">Welcome to movie app!</h2>
      <Form method="post" className={`login-form ${isToggled ? "dark-form" : ""}`}>
        <input type="hidden" name="returnTo" value={returnTo} />
        <label htmlFor="username">Username:</label>
        <input type="text" id="username" name="username"
          autoComplete="username" minLength={3} maxLength={15} required />

        <label htmlFor="email">Email:</label>
        <input type="email" id="email" name="email" autoComplete="email" required />

        <label htmlFor="password">Password:</label>
        <input type="password" id="password" name="password"
          autoComplete="new-password" minLength={6} maxLength={64} required />

        {data?.error && <p role="alert" style={{ color: "red" }}>{data.error}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Registering..." : "Register"}
        </button>
        <Link className="register-link" to="/login" replace state={{ isToggled, returnTo }}>
          Already have an account? Login
        </Link>
        <Link className="go-back" to="/">Go Back</Link>
      </Form>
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
    const respose = await api.post("/auth/register", { username, email, password });
    const { accessToken } = respose.data;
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
    alert("Congrats! you have signed up. Enjoy the full feature now!")
    return replace(returnTo);
  } catch (err) {
    localStorage.removeItem("loggedin");
    const message = isAxiosError(err) ? err.response?.data?.message : undefined;
    return { error: message ?? "Registration failed. Please try again." };
  }
};