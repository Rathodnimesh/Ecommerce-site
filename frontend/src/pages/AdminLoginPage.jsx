import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { extractErrorMessage } from "../api/client";
import {
  NewYear2027AmbientCanvas,
  triggerCelebrate2027,
} from "../components/NewYear2027Fireworks";
import NewYear2027Visual from "../components/NewYear2027Visual";
import { useAuth } from "../context/AuthContext";

export default function AdminLoginPage() {
  const { login, logout, isAdmin, adminLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!adminLoading && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login({ email: email.trim(), password });
      if (loggedInUser?.role !== "admin") {
        logout();
        setError("Access denied. Only Admin accounts can sign in here.");
        return;
      }
      triggerCelebrate2027({
        title: "Admin Portal 2027!",
        subtitle: "Live buyer analytics & orders unlocked.",
        badge: "2027 ADMIN",
      });
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        extractErrorMessage(err, "Admin login failed. Check your credentials.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
      <NewYear2027AmbientCanvas />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-200 bg-white/95 p-8 shadow-xl shadow-slate-900/10 backdrop-blur">
        <NewYear2027Visual variant="admin" />
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-md">
            <ShieldCheck className="h-6 w-6 text-indigo-400" />
          </div>
          <p className="mt-4 inline-block rounded-full bg-slate-900 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
            Admin Portal
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Admin Login
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in with your Admin credentials to view buyer login data &amp;
            orders.
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-slate-700"
            >
              Admin Email
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shopkart.com"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-slate-700"
            >
              Admin Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            {submitting ? "Verifying Admin..." : "Login as Admin"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Are you a buyer?{" "}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Buyer Login
          </Link>
        </p>
      </div>
    </div>
  );
}
