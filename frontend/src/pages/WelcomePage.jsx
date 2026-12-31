import { Link } from "react-router-dom";
import {
  ArrowRight,
  LogIn,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  UserPlus,
} from "lucide-react";
import { NewYear2027AmbientCanvas } from "../components/NewYear2027Fireworks";
import NewYear2027Visual from "../components/NewYear2027Visual";
import useIndiaGreeting from "../hooks/useIndiaGreeting";

export default function WelcomePage() {
  const { text: greetingText, subtitle } = useIndiaGreeting();

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-indigo-50/30 to-slate-50 dark:from-slate-950 dark:via-indigo-950/20 dark:to-slate-950">
      <NewYear2027AmbientCanvas />
      {/* Subtle Ambient Brand Glow */}
      <div className="pointer-events-none absolute -left-28 -top-24 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-28 top-12 h-96 w-96 rounded-full bg-violet-500/15 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-11rem)] max-w-5xl flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full rounded-3xl border border-slate-200/90 bg-white/95 p-8 shadow-2xl shadow-slate-900/5 backdrop-blur sm:p-12">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto mb-6 max-w-md">
              <NewYear2027Visual variant="welcome" />
            </div>
            {/* Brand Emblem */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-900 to-indigo-600 text-white shadow-lg shadow-indigo-500/25">
              <ShoppingBag className="h-8 w-8 text-amber-300" />
            </div>

            {/* Highlighted IST Greeting Eyebrow */}
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.24em] text-indigo-600">
              {greetingText}
            </p>

            {/* Editorial Headline with Highlighted Brand Name */}
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              {greetingText},{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                Shopper.
              </span>
            </h1>

            <p className="mt-3 text-sm font-medium text-slate-500">
              {subtitle}
            </p>

            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              Discover curated electronics, fashion, sports gear, and workspace
              essentials on{" "}
              <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 font-bold text-indigo-700">
                ShopKart
              </span>
              . Sign in or create a buyer account to unlock the store.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                to="/login"
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.02] hover:shadow-xl sm:w-auto"
              >
                <LogIn className="h-5 w-5 text-amber-300" />
                Sign In
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-slate-200 bg-white px-8 py-3.5 text-base font-bold text-slate-800 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-700 sm:w-auto"
              >
                <UserPlus className="h-5 w-5 text-indigo-600" />
                Create Account
              </Link>
            </div>

            <div className="mt-6">
              <Link
                to="/admin-login"
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-900 hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Portal →
              </Link>
            </div>
          </div>

          {/* Value Proposition Cards */}
          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-slate-100 pt-8 sm:grid-cols-3">
            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-white p-5 text-center dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <Tag className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">
                Flat 10% Savings
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Automatic 10% discount applied on your Cart Subtotal at
                checkout.
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50/70 to-white p-5 text-center dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
                <Truck className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">
                Express Delivery
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Priority 1–2 day shipping at ₹199 or FREE standard delivery.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/70 to-white p-5 text-center dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">
                Flexible Payments
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Cash on Delivery on all items, UPI (GPay/PhonePe/Paytm) &amp;
                Debit Card.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
