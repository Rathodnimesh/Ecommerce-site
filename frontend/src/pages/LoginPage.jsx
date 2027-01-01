import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, LogIn, Mail, ShoppingBag } from "lucide-react";
import { extractErrorMessage } from "../api/client";
import {
  NewYear2027AmbientCanvas,
  triggerCelebrate2027,
} from "../components/NewYear2027Fireworks";
import NewYear2027Visual from "../components/NewYear2027Visual";
import { useAuth } from "../context/AuthContext";
import useIndiaGreeting from "../hooks/useIndiaGreeting";

export default function LoginPage() {
  const { login, isBuyerAuthenticated, buyerLoading } = useAuth();
  const { text: greetingText } = useIndiaGreeting();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/";
  const registeredMessage = location.state?.registeredMessage || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!buyerLoading && isBuyerAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login({ email: email.trim(), password });
      triggerCelebrate2027({
        title: "Happy New Year 2027!",
        subtitle: `Welcome back, ${loggedInUser?.full_name || "Shopper"}!`,
        badge: "2027 LOGIN",
      });
      if (loggedInUser?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Login failed. Please check your credentials."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
      <NewYear2027AmbientCanvas />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-200 bg-white/95 p-8 shadow-xl shadow-indigo-500/10 backdrop-blur">
        <NewYear2027Visual variant="login" />
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-900 to-indigo-600 text-white shadow-md shadow-indigo-500/20">
            <ShoppingBag className="h-6 w-6 text-amber-300" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
            {greetingText}
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
            Sign in to{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              ShopKart
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to manage your cart and place orders on{" "}
            <span className="font-semibold text-indigo-600">ShopKart</span>.
          </p>
        </div>

        {registeredMessage && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {registeredMessage}
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:scale-[1.02] hover:shadow-xl active:scale-[0.99] disabled:opacity-60 dark:from-indigo-600 dark:via-indigo-600 dark:to-violet-600"
          >
            <LogIn className="h-4 w-4 text-amber-300 transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>{submitting ? "Signing in..." : "Login"}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to ShopKart?{" "}
          <Link
            to="/register"
            state={{ from: location.state?.from }}
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Create a Buyer Account
          </Link>
        </p>

        <p className="mt-3 text-center text-xs text-slate-500">
          Store Owner?{" "}
          <Link
            to="/admin-login"
            className="font-semibold text-slate-700 hover:text-indigo-600"
          >
            Admin Login →
          </Link>
        </p>
      </div>
    </div>
  );
}
