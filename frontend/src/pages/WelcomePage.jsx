import { Link } from "react-router-dom";
import {
  ArrowRight,
  LogIn,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  UserPlus,
} from "lucide-react";
import useIndiaGreeting from "../hooks/useIndiaGreeting";

export default function WelcomePage() {
  const { text: greetingText, emoji: greetingEmoji, indiaTime } = useIndiaGreeting();
  return (
    <div className="relative overflow-hidden">
      {/* Subtle Decorative Gradient Blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-fuchsia-400/20 blur-3xl" />

      <div className="mx-auto flex min-h-[calc(100vh-8.5rem)] max-w-5xl flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        {/* Stylish Welcome Card */}
        <div className="w-full rounded-3xl border border-slate-200/80 bg-white/90 p-8 shadow-xl shadow-indigo-500/10 backdrop-blur sm:p-12">
          <div className="mx-auto max-w-2xl text-center">
            {/* Animated Brand & India IST Greeting Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-gradient-to-r from-indigo-50 via-violet-50 to-fuchsia-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-indigo-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-600" />
              Welcome to ShopKart • {indiaTime} IST
            </div>

            {/* Stylish Brand Icon */}
            <div className="mx-auto mt-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30">
              <ShoppingBag className="h-8 w-8" />
            </div>

            {/* Dynamic IST Greeting Headline */}
            <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
              {greetingEmoji} {greetingText},{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
                User!
              </span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Step into{" "}
              <span className="font-bold text-slate-800">ShopKart</span> —
              your modern destination for electronics, fashion, sports gear, and
              everyday essentials. Sign in or create a buyer account to start
              shopping.
            </p>

            {/* Primary Action Buttons: Login & Create Account / Register */}
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to="/login"
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:scale-[1.02] hover:shadow-xl sm:w-auto"
              >
                <LogIn className="h-5 w-5" />
                Login
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-indigo-200 bg-white px-8 py-3.5 text-base font-bold text-indigo-700 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50 sm:w-auto"
              >
                <UserPlus className="h-5 w-5" />
                Create Account / Register
              </Link>
            </div>

            <div className="mt-5">
              <Link
                to="/admin-login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-indigo-600"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Portal Login →
              </Link>
            </div>
          </div>

          {/* Stylish Feature Highlights (no store items shown before login) */}
          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-slate-100 pt-8 sm:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-indigo-50/80 to-white p-4 text-center ring-1 ring-indigo-100">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Tag className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">
                Flat 10% OFF
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Instant 10% discount applied on your Cart Subtotal at checkout.
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-violet-50/80 to-white p-4 text-center ring-1 ring-violet-100">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
                <Truck className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">
                Fast Delivery
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Priority 1–2 day express delivery at ₹199 or free standard shipping.
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-fuchsia-50/80 to-white p-4 text-center ring-1 ring-fuchsia-100">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">
                Cash on Delivery
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Cash on Delivery available on all items &amp; Debit Card payment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
