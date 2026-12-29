import { useEffect, useState } from "react";
import {
  Database,
  IndianRupee,
  Package,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import { formatDate, formatINR } from "../utils/format";

export default function AdminDashboardPage() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, ordersRes] = await Promise.all([
        api.get("/api/admin/users"),
        api.get("/api/admin/orders"),
      ]);
      setUsers(usersRes.data || []);
      setOrders(ordersRes.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load admin records."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const totalRevenue = orders.reduce(
    (sum, o) => sum + Number(o.total_amount || 0),
    0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
            Admin Only Dashboard
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Users &amp; Orders Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Only Admin can view all registered/logged-in buyer data and customer
            orders.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdminData}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Registered Buyers
            </span>
            <Users className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">
            {users.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Orders
            </span>
            <Package className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">
            {orders.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Order Value
            </span>
            <IndianRupee className="h-5 w-5 text-violet-600" />
          </div>
          <p className="mt-2 text-3xl font-black text-indigo-700">
            {formatINR(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Buyers Login Data Table */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Buyer Login &amp; Account Data ({users.length})
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            <Database className="h-3.5 w-3.5 text-indigo-600" />
            shopkart.db • users
          </span>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading buyer records...
          </div>
        ) : users.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No buyers have registered yet.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">ID</th>
                  <th className="py-3 pr-4">Full Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Phone Number</th>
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
                    <td className="py-3 text-xs font-medium text-emerald-700">
                      {u.last_login_at
                        ? formatDate(u.last_login_at)
                        : "Not logged in yet"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* All Customer Orders Table */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Package className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">
            All Customer Orders ({orders.length})
          </h2>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No orders placed yet.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Items</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Delivery</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-bold text-slate-900">
                      #{order.id}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-900">
                        {order.delivery_full_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.delivery_mobile_number} • {order.delivery_city}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {order.items
                        .map((i) => `${i.product_name} (×${i.quantity})`)
                        .join(", ")}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-700">
                      {order.payment_summary}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-700">
                      {order.delivery_type} (
                      {order.delivery_charge > 0
                        ? formatINR(order.delivery_charge)
                        : "FREE"}
                      )
                    </td>
                    <td className="py-3 pr-4 font-bold text-indigo-700">
                      {formatINR(order.total_amount)}
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {formatDate(order.created_at)}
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
