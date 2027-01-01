import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, MapPin, Package } from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import { formatDate, formatINR, getFallbackImage } from "../utils/format";

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState("");

  useEffect(() => {
    if (order || !orderId) return;
    let active = true;

    async function fetchOrder() {
      try {
        const res = await api.get(`/api/orders/${orderId}`);
        if (active) setOrder(res.data);
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Unable to load order confirmation."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchOrder();
    return () => {
      active = false;
    };
  }, [order, orderId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-red-600">{error || "Order details unavailable."}</p>
        <Link
          to="/orders"
          className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Order Placed Successfully!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Thank you for shopping with ShopKart. Your order{" "}
            <span className="font-semibold text-slate-900">#{order.id}</span> has
            been confirmed.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Placed on {formatDate(order.created_at)}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-indigo-600" />
              Delivery Address
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {order.delivery_full_name}
            </p>
            <p className="text-xs text-slate-600">
              {order.delivery_street_address}, {order.delivery_city},{" "}
              {order.delivery_state} - {order.delivery_pincode}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Mobile: {order.delivery_mobile_number}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Payment & Total
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {order.payment_method}
            </p>
            <p className="text-xs text-slate-600">{order.payment_summary}</p>
            <p className="mt-1 text-xs text-slate-600">
              Delivery: {order.delivery_type || "Fast Delivery"} (
              {order.delivery_charge > 0
                ? formatINR(order.delivery_charge)
                : "FREE"}
              )
            </p>
            {order.discount_amount > 0 && (
              <p className="mt-1 text-xs font-semibold text-emerald-600">
                10% Discount Saved: -{formatINR(order.discount_amount)}
              </p>
            )}
            {order.new_year_discount > 0 && (
              <p className="mt-0.5 text-xs font-semibold text-amber-600">
                2027 Start Offer (5% OFF): -{formatINR(order.new_year_discount)}
              </p>
            )}
            {order.exchange_discount > 0 && (
              <p className="mt-0.5 text-xs font-semibold text-indigo-600">
                {order.exchange_offer_label || "2027 Exchange Offer"}: -
                {formatINR(order.exchange_discount)}
              </p>
            )}
            <p className="mt-1 text-xs font-semibold text-slate-700">
              Tracking Status:{" "}
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700">
                {order.status}
              </span>
            </p>
            <p className="mt-2 text-lg font-extrabold text-indigo-700">
              Total: {formatINR(order.total_amount)}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-semibold text-slate-800">
            Items Ordered ({order.items.length})
          </h2>
          <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 px-4">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.product_image_url}
                    alt={item.product_name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackImage("Item", item.product_name);
                    }}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                  <div>
                    <p className="font-medium text-slate-900">
                      {item.product_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Qty: {item.quantity} × {formatINR(item.product_price)}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatINR(item.product_price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/orders"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <Package className="h-4 w-4" />
            Track Order
          </Link>
          <Link
            to="/"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
