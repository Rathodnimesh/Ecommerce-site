import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Home,
  MapPin,
  Navigation,
  Package,
  PackageCheck,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import { formatDate, formatINR, getFallbackImage } from "../utils/format";

const TRACK_STEPS = [
  { key: "Order Placed", label: "Order Placed", icon: CheckCircle2 },
  { key: "Packed", label: "Packed", icon: PackageCheck },
  { key: "Shipped", label: "Shipped", icon: Truck },
  { key: "Out for Delivery", label: "Out for Delivery", icon: Navigation },
  { key: "Delivered", label: "Delivered", icon: Home },
];

function getStepIndex(status) {
  if (!status || status === "Confirmed") return 0;
  const idx = TRACK_STEPS.findIndex(
    (step) => step.key.toLowerCase() === status.toLowerCase()
  );
  return idx >= 0 ? idx : 0;
}

function statusBadgeClasses(status) {
  switch (status) {
    case "Delivered":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "Out for Delivery":
      return "bg-sky-100 text-sky-700 border-sky-200";
    case "Shipped":
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    case "Packed":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [expandedTrackIds, setExpandedTrackIds] = useState({});
  const [liveNotice, setLiveNotice] = useState("");
  const [updatedOrderIds, setUpdatedOrderIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const prevSnapshotsRef = useRef(null);

  const loadOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const res = await api.get("/api/orders");
      const list = res.data || [];

      const nextSnapshots = {};
      for (const o of list) {
        nextSnapshots[o.id] = `${o.status}|${o.tracking_note || ""}`;
      }

      if (prevSnapshotsRef.current) {
        const newlyUpdated = {};
        for (const o of list) {
          if (
            prevSnapshotsRef.current[o.id] &&
            prevSnapshotsRef.current[o.id] !== nextSnapshots[o.id]
          ) {
            newlyUpdated[o.id] = true;
            setLiveNotice(
              `Order #${o.id} updated to "${o.status === "Confirmed" ? "Order Placed" : o.status}"`
            );
          }
        }
        if (Object.keys(newlyUpdated).length > 0) {
          setUpdatedOrderIds((prev) => ({ ...prev, ...newlyUpdated }));
        }
      }

      prevSnapshotsRef.current = nextSnapshots;
      setOrders(list);
    } catch (err) {
      if (!silent) {
        setError(extractErrorMessage(err, "Failed to load your orders."));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(false);
    const intervalId = setInterval(() => loadOrders(true), 4000);
    const handleFocus = () => loadOrders(true);
    window.addEventListener("focus", handleFocus);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadOrders]);

  const toggleTrack = (orderId) => {
    setExpandedTrackIds((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Orders &amp; Live Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your order status from Order Placed to Delivered in real time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => loadOrders(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh Status
          </button>
          <Link
            to="/"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Shop More
          </Link>
        </div>
      </div>

      {liveNotice && (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <span className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-emerald-600" />
            Live Update: {liveNotice}
          </span>
          <button
            type="button"
            onClick={() => setLiveNotice("")}
            className="text-xs font-bold text-emerald-700 underline"
          >
            Dismiss
          </button>
        </div>
      )}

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
            Once you place an order, you can track it right here.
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
          {orders.map((order) => {
            const isTrackOpen = expandedTrackIds[order.id] ?? true;
            const currentIdx = getStepIndex(order.status);
            const isCancelled = order.status === "Cancelled";
            const progressPercent = Math.round(
              ((currentIdx + 1) / TRACK_STEPS.length) * 100
            );
            const wasJustUpdated = Boolean(updatedOrderIds[order.id]);

            return (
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
                        <p className="text-xs text-slate-500">Store (10% OFF)</p>
                        <p className="font-semibold text-emerald-600">
                          -{formatINR(order.discount_amount)}
                        </p>
                      </div>
                    )}
                    {order.new_year_discount > 0 && (
                      <div>
                        <p className="text-xs text-slate-500">2027 Start (5% OFF)</p>
                        <p className="font-semibold text-amber-600">
                          -{formatINR(order.new_year_discount)}
                        </p>
                      </div>
                    )}
                    {order.exchange_discount > 0 && (
                      <div>
                        <p className="text-xs text-slate-500">2027 Exchange</p>
                        <p className="font-semibold text-indigo-600">
                          -{formatINR(order.exchange_discount)}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${statusBadgeClasses(order.status)}`}
                    >
                      {order.status === "Confirmed" ? "Order Placed" : order.status}
                    </span>
                    {wasJustUpdated && (
                      <span className="animate-pulse rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
                        Updated Live
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleTrack(order.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
                    >
                      <Truck className="h-3.5 w-3.5" />
                      {isTrackOpen ? "Hide Tracking" : "Track Order"}
                    </button>
                    <span className="text-lg font-extrabold text-indigo-700">
                      {formatINR(order.total_amount)}
                    </span>
                  </div>
                </div>

                {/* Live Order Tracking Timeline */}
                {isTrackOpen && (
                  <div className="border-b border-slate-100 bg-indigo-50/40 px-5 py-4">
                    {isCancelled ? (
                      <div className="flex items-center gap-2 text-sm font-semibold text-red-600">
                        <XCircle className="h-5 w-5" />
                        <span>
                          Order Cancelled{" "}
                          {order.tracking_note ? `— ${order.tracking_note}` : ""}
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                          {TRACK_STEPS.map((step, index) => {
                            const StepIcon = step.icon;
                            const done = index <= currentIdx;
                            const isCurrent = index === currentIdx;
                            return (
                              <div
                                key={step.key}
                                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                                  done
                                    ? isCurrent
                                      ? "border-indigo-500 bg-indigo-600 text-white shadow-sm"
                                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                                    : "border-slate-200 bg-white text-slate-400"
                                }`}
                              >
                                <StepIcon className="h-4 w-4 shrink-0" />
                                <span className="font-bold">{step.label}</span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                          <span>
                            <strong>Latest Update:</strong>{" "}
                            {order.tracking_note ||
                              "Order confirmed and queued for dispatch."}
                          </span>
                          {order.updated_at && (
                            <span className="text-slate-400">
                              Updated: {formatDate(order.updated_at)}
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}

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
                    <p className="mt-1.5 font-semibold text-slate-900">
                      {order.delivery_full_name}
                    </p>
                    <p className="mt-0.5">{order.delivery_street_address}</p>
                    <p>
                      {order.delivery_city}, {order.delivery_state} -{" "}
                      {order.delivery_pincode}
                    </p>
                    <p className="mt-1">Mobile: {order.delivery_mobile_number}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
