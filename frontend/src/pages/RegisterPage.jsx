import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail, Phone, ShoppingBag, User } from "lucide-react";
import { extractErrorMessage } from "../api/client";
import {
  NewYear2027AmbientCanvas,
  triggerCelebrate2027,
} from "../components/NewYear2027Fireworks";
import NewYear2027Visual from "../components/NewYear2027Visual";
import { useAuth } from "../context/AuthContext";
import useIndiaGreeting from "../hooks/useIndiaGreeting";

export default function RegisterPage() {
  const { register, isBuyerAuthenticated, buyerLoading } = useAuth();
  const { text: greetingText } = useIndiaGreeting();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/";

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    phone_number: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!buyerLoading && isBuyerAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const phoneDigits = form.phone_number.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone_number: phoneDigits,
      });
      triggerCelebrate2027({
        title: "Welcome to 2027!",
        subtitle: `Account created for ${form.full_name.trim()}!`,
        badge: "2027 NEW USER",
      });
      navigate("/login", {
        replace: true,
        state: {
          from: location.state?.from,
          registeredMessage:
            "Account created successfully! Please log in with your email and password.",
        },
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
      <NewYear2027AmbientCanvas />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-200 bg-white/95 p-8 shadow-xl shadow-indigo-500/10 backdrop-blur">
        <NewYear2027Visual variant="register" />
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-900 to-indigo-600 text-white shadow-md shadow-indigo-500/20">
            <ShoppingBag className="h-6 w-6 text-amber-300" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
            {greetingText}
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
            Join{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              ShopKart
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Join{" "}
            <span className="font-semibold text-indigo-600">ShopKart</span>{" "}
            to shop across all categories and track your orders.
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
              htmlFor="reg-name"
              className="block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <div className="relative mt-1">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-name"
                name="full_name"
                type="text"
                required
                value={form.full_name}
                onChange={handleChange}
                placeholder="Aarav Sharma"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="aarav@example.com"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-phone"
              className="block text-sm font-medium text-slate-700"
            >
              Phone Number
            </label>
            <div className="relative mt-1">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-phone"
                name="phone_number"
                type="tel"
                required
                value={form.phone_number}
                onChange={handleChange}
                placeholder="9876543210"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-password"
                name="password"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95 disabled:opacity-60 dark:from-indigo-600 dark:via-indigo-600 dark:to-violet-600"
          >
            {submitting ? "Creating account..." : "Create Account / Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
