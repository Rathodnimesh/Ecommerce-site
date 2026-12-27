import { useEffect, useState } from "react";
import { Database, Mail, Phone, User, Users } from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

export default function UsersDataPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchUsers() {
      try {
        const res = await api.get("/api/users");
        if (active) setUsers(res.data || []);
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Unable to fetch registered users."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchUsers();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">
        Logged-In User &amp; Account Data
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        All buyer registrations and login activity are stored in SQLite (
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">
          backend/shopkart.db → users table
        </code>
        ) and active browser session in{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">
          localStorage
        </code>
        .
      </p>

      {/* Current Logged-in User Card */}
      <section className="mt-6 rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <User className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Currently Logged-In User
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Full Name</p>
            <p className="mt-1 font-semibold text-slate-900">
              {user?.full_name}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Mail className="h-3.5 w-3.5" /> Email
            </p>
            <p className="mt-1 truncate font-semibold text-slate-900">
              {user?.email}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Phone className="h-3.5 w-3.5" /> Phone Number
            </p>
            <p className="mt-1 font-semibold text-slate-900">
              {user?.phone_number}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">User ID</p>
            <p className="mt-1 font-semibold text-indigo-700">#{user?.id}</p>
          </div>
        </div>
      </section>

      {/* All Registered Users Table from Database */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Database Users Table ({users.length})
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            <Database className="h-3.5 w-3.5 text-indigo-600" />
            shopkart.db • users
          </span>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading user records...
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">ID</th>
                  <th className="py-3 pr-4">Full Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Phone</th>
                  <th className="py-3 pr-4">Registered On</th>
                  <th className="py-3">Last Login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-semibold text-indigo-700">
                      #{u.id}
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {u.full_name}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {u.phone_number}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500">
                      {u.created_at ? formatDate(u.created_at) : "—"}
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {u.last_login_at ? formatDate(u.last_login_at) : "Not yet"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
