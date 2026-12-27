import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Package } from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import { formatDate, formatINR, getFallbackImage } from "../utils/format";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/api/orders");
        if (active) setOrders(res.data || []);
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load your orders."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your past purchases, delivery addresses, and payment details.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Shop More
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-12 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Loading your orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <Package className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No orders placed yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Once you place an order, it will appear right here.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Start Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              {/* Order Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-5 py-4">
                <div className="flex flex-wrap gap-6 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Order ID</p>
                    <p className="font-bold text-slate-900">#{order.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Placed On</p>
                    <p className="font-medium text-slate-800">
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Payment</p>
                    <p className="font-medium text-slate-800">
                      {order.payment_summary}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Delivery</p>
                    <p className="font-medium text-slate-800">
                      {order.delivery_type || "Fast Delivery"} (
                      {order.delivery_charge > 0
                        ? formatINR(order.delivery_charge)
                        : "FREE"}
                      )
                    </p>
                  </div>
                  {order.discount_amount > 0 && (
                    <div>
                      <p className="text-xs text-slate-500">Discount (10% OFF)</p>
                      <p className="font-semibold text-emerald-600">
                        -{formatINR(order.discount_amount)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {order.status}
                  </span>
                  <span className="text-lg font-extrabold text-indigo-700">
                    {formatINR(order.total_amount)}
                  </span>
                </div>
              </div>

              {/* Order Body */}
              <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-3">
                <div className="space-y-3 md:col-span-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.product_image_url}
                          alt={item.product_name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getFallbackImage(
                              "Item",
                              item.product_name
                            );
                          }}
                          className="h-14 w-14 rounded-xl object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {item.product_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Qty: {item.quantity} × {formatINR(item.product_price)}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">
                        {formatINR(item.product_price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                    Shipped To
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">
                    {order.delivery_full_name}
                  </p>
                  <p className="mt-0.5 leading-relaxed">
                    {order.delivery_street_address}, {order.delivery_city},{" "}
                    {order.delivery_state} - {order.delivery_pincode}
                  </p>
                  <p className="mt-1">Phone: {order.delivery_mobile_number}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
