import { Mail, Phone, Shield, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function UsersDataPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">My Account</h1>
      <p className="mt-1 text-sm text-slate-500">
        Your personal ShopKart buyer account details.
      </p>

      <section className="mt-6 rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <User className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Account Information
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Full Name</p>
            <p className="mt-1 font-semibold text-slate-900">
              {user?.full_name}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Mail className="h-3.5 w-3.5" /> Email
            </p>
            <p className="mt-1 truncate font-semibold text-slate-900">
              {user?.email}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Phone className="h-3.5 w-3.5" /> Phone Number
            </p>
            <p className="mt-1 font-semibold text-slate-900">
              {user?.phone_number}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Shield className="h-3.5 w-3.5" /> Account Type
            </p>
            <p className="mt-1 font-semibold capitalize text-indigo-700">
              {user?.role || "buyer"} (#{user?.id})
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
