import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BellRing, Truck, X } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

function normalizeStatusLabel(status) {
  return !status || status === "Confirmed" ? "Order Placed" : status;
}

/**
 * Polls buyer orders in the background and alerts the logged-in user
 * whenever Admin moves an order forward (Packed, Shipped, Out for Delivery, Delivered).
 */
export default function OrderUpdateNotifier() {
  const { user, isBuyerAuthenticated } = useAuth();
  const [notice, setNotice] = useState(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!isBuyerAuthenticated || !user?.id) {
      initializedRef.current = false;
      setNotice(null);
      return undefined;
    }

    const storageKey = `shopkart_order_seen_${user.id}`;
    let active = true;

    const readSeen = () => {
      try {
        const raw = localStorage.getItem(storageKey);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };

    const writeSeen = (map) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(map));
      } catch {
        // Ignore storage quota errors
      }
    };

    const checkOrders = async () => {
      try {
        const res = await api.get("/api/orders");
        if (!active || !Array.isArray(res.data)) return;

        const orders = res.data;
        const nextMap = {};
        for (const ord of orders) {
          nextMap[ord.id] = `${normalizeStatusLabel(ord.status)}|${ord.tracking_note || ""}`;
        }

        const prevMap = readSeen();
        if (!prevMap) {
          writeSeen(nextMap);
          initializedRef.current = true;
          return;
        }

        const changedOrder = orders.find((ord) => {
          const prevSig = prevMap[ord.id];
          return prevSig && prevSig !== nextMap[ord.id];
        });

        if (changedOrder) {
          setNotice({
            orderId: changedOrder.id,
            status: normalizeStatusLabel(changedOrder.status),
            note:
              changedOrder.tracking_note ||
              "Admin updated your order tracking status.",
          });
        }

        writeSeen(nextMap);
        initializedRef.current = true;
      } catch {
        // Silent background poll
      }
    };

    checkOrders();
    const intervalId = window.setInterval(checkOrders, 10000);
    const onFocus = () => checkOrders();
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", onFocus);
    };
  }, [isBuyerAuthenticated, user?.id]);

  if (!notice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 w-[92vw] max-w-sm rounded-2xl border border-indigo-300 bg-slate-950 p-4 text-white shadow-2xl shadow-indigo-950/40 ring-1 ring-white/15"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-amber-300">
          <BellRing className="h-5 w-5 animate-bounce" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              Order #{notice.orderId} Update
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Dismiss order update"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-sm font-extrabold text-white">
            Status: {notice.status}
          </p>
          <p className="mt-0.5 text-xs text-slate-300">{notice.note}</p>
          <Link
            to="/orders"
            onClick={() => setNotice(null)}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            <Truck className="h-3.5 w-3.5" />
            Track Order →
          </Link>
        </div>
      </div>
    </div>
  );
}
