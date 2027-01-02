import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Mail,
  Package,
  Phone,
  Shield,
  ShoppingBag,
  User,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

export default function UsersDataPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(user);
  const [ordersCount, setOrdersCount] = useState(null);
  const [pwForm, setPwForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  const handleUserPasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");

    if (pwForm.new_password.length < 6) {
      setPwErr("New password must be at least 6 characters long.");
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwErr("New password and confirm password do not match.");
      return;
    }

    setPwSaving(true);
    try {
      const res = await api.post("/api/auth/change-password", {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      setPwMsg(res.data?.message || "Password updated successfully.");
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      setPwErr(extractErrorMessage(err, "Failed to update password."));
    } finally {
      setPwSaving(false);
    }
  };

  useEffect(() => {
    let active = true;
    api
      .get("/api/auth/me")
      .then((res) => {
        if (active && res.data) setProfile(res.data);
      })
      .catch(() => {});

    api
      .get("/api/orders")
      .then((res) => {
        if (active && Array.isArray(res.data)) setOrdersCount(res.data.length);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const current = profile || user;

  const accountRows = [
    {
      label: "Account ID",
      value: `#${current?.id ?? "—"}`,
      icon: Shield,
      accent: "text-indigo-600",
    },
    {
      label: "Full Name",
      value: current?.full_name || "—",
      icon: User,
      accent: "text-slate-800",
    },
    {
      label: "Email Address",
      value: current?.email || "—",
      icon: Mail,
      accent: "text-slate-800",
    },
    {
      label: "Phone Number",
      value: current?.phone_number || "—",
      icon: Phone,
      accent: "text-slate-800",
    },
    {
      label: "Account Status",
      value: `${(current?.role || "buyer").toUpperCase()} • Permanent 2027 Account`,
      icon: CheckCircle2,
      accent: "text-emerald-600",
    },
    {
      label: "Member Since (IST)",
      value: current?.created_at ? formatDate(current.created_at) : "Active",
      icon: Calendar,
      accent: "text-slate-700",
    },
    {
      label: "Last Login (IST)",
      value: current?.last_login_at
        ? formatDate(current.last_login_at)
        : "Current Session",
      icon: Clock,
      accent: "text-slate-700",
    },
    {
      label: "Total Logins",
      value: `${current?.login_count ?? 1} time(s)`,
      icon: Activity,
      accent: "text-indigo-600",
    },
    {
      label: "Total Orders Placed",
      value: ordersCount === null ? "Loading..." : `${ordersCount} order(s)`,
      icon: Package,
      accent: "text-emerald-700",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            My Profile &amp; Account Information
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            All your ShopKart buyer details arranged neatly line by line.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <Package className="h-3.5 w-3.5" />
            Track My Orders
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Shop
          </Link>
        </div>
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Account Information
              </h2>
              <p className="text-xs text-slate-500">
                Verified ShopKart Buyer Profile
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
            Active
          </span>
        </div>

        <dl className="divide-y divide-slate-100">
          {accountRows.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.label}
                className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <dt className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
                  <Icon className="h-4 w-4 text-indigo-500" />
                  {row.label}
                </dt>
                <dd className={`text-sm font-bold ${row.accent} break-all sm:text-right`}>
                  {row.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Change Password Section */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <KeyRound className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">
            Change My Password
          </h2>
        </div>

        {pwMsg && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
            {pwMsg}
          </div>
        )}
        {pwErr && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {pwErr}
          </div>
        )}

        <form
          onSubmit={handleUserPasswordChange}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <div>
            <label
              htmlFor="user-cur-pw"
              className="block text-xs font-semibold text-slate-700"
            >
              Current Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="user-cur-pw"
                type="password"
                required
                value={pwForm.current_password}
                onChange={(e) =>
                  setPwForm((prev) => ({
                    ...prev,
                    current_password: e.target.value,
                  }))
                }
                placeholder="Current password"
                className="w-full rounded-xl border border-slate-300 py-2 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="user-new-pw"
              className="block text-xs font-semibold text-slate-700"
            >
              New Password (min 6)
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="user-new-pw"
                type="password"
                required
                minLength={6}
                value={pwForm.new_password}
                onChange={(e) =>
                  setPwForm((prev) => ({
                    ...prev,
                    new_password: e.target.value,
                  }))
                }
                placeholder="New password"
                className="w-full rounded-xl border border-slate-300 py-2 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="user-conf-pw"
              className="block text-xs font-semibold text-slate-700"
            >
              Confirm Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="user-conf-pw"
                type="password"
                required
                minLength={6}
                value={pwForm.confirm_password}
                onChange={(e) =>
                  setPwForm((prev) => ({
                    ...prev,
                    confirm_password: e.target.value,
                  }))
                }
                placeholder="Confirm password"
                className="w-full rounded-xl border border-slate-300 py-2 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end sm:col-span-3">
            <button
              type="submit"
              disabled={pwSaving}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {pwSaving ? "Saving..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
