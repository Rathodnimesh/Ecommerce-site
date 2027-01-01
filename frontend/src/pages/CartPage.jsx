import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatINR, getFallbackImage } from "../utils/format";

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const {
    items,
    totalItems,
    itemsSubtotal,
    discountAmount,
    newYearDiscount,
    totalAmount,
    cartLoading,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const navigate = useNavigate();
  const [deliveryType, setDeliveryType] = useState("Fast Delivery");
  const deliveryCharge = deliveryType === "Fast Delivery" ? 199 : 0;
  const payableTotal = totalAmount + deliveryCharge;

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: { pathname: "/checkout" }, deliveryType },
      });
      return;
    }
    navigate("/checkout", { state: { deliveryType } });
  };

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading your cart...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
          <p className="mt-1 text-sm text-slate-500">
            {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore our 12 categories and add items you love.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Cart Items List */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const product = item.product;
              const lineTotal = product.price * item.quantity;

              return (
                <div
                  key={item.product_id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackImage(
                        product.category,
                        product.name
                      );
                    }}
                    className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-28"
                  />

                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {product.category}
                    </span>
                    <h3 className="mt-1 truncate text-base font-semibold text-slate-900">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Unit Price: {formatINR(product.price)}
                    </p>
                  </div>

                  {/* Quantity & Remove Controls */}
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="text-base font-bold text-slate-900">
                      {formatINR(lineTotal)}
                    </p>

                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product_id, item.quantity - 1)
                          }
                          className="p-2 text-slate-600 transition hover:text-indigo-600"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center text-sm font-semibold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product_id, item.quantity + 1)
                          }
                          className="p-2 text-slate-600 transition hover:text-indigo-600"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product_id)}
                        className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove item"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary Card */}
          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal ({totalItems})</span>
                <span>{formatINR(itemsSubtotal)}</span>
              </div>
              <div className="flex justify-between font-medium text-emerald-600">
                <span>Store Discount (10% OFF)</span>
                <span>- {formatINR(discountAmount)}</span>
              </div>
              <div className="flex justify-between font-medium text-amber-600">
                <span>2027 Start Offer (5% OFF)</span>
                <span>- {formatINR(newYearDiscount)}</span>
              </div>
              <div className="flex justify-between text-slate-700 font-medium">
                <span>Subtotal after 2027 Offers</span>
                <span>{formatINR(totalAmount)}</span>
              </div>

              <div className="space-y-2 pt-1">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Truck className="h-3.5 w-3.5 text-indigo-600" />
                  Delivery Option
                </p>
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-800">
                    <input
                      type="radio"
                      name="cart_delivery"
                      checked={deliveryType === "Fast Delivery"}
                      onChange={() => setDeliveryType("Fast Delivery")}
                      className="text-indigo-600"
                    />
                    Fast Delivery (1–2 Days)
                  </span>
                  <span className="font-bold text-indigo-700">₹199</span>
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-800">
                    <input
                      type="radio"
                      name="cart_delivery"
                      checked={deliveryType === "Standard Delivery"}
                      onChange={() => setDeliveryType("Standard Delivery")}
                      className="text-indigo-600"
                    />
                    Standard Delivery
                  </span>
                  <span className="font-bold text-emerald-600">FREE</span>
                </label>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">
                Total Amount
              </span>
              <span className="text-xl font-extrabold text-indigo-700">
                {formatINR(payableTotal)}
              </span>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Cash on Delivery (COD) and Debit Card are both available on all
                items!
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              {isAuthenticated ? "Proceed to Checkout" : "Login to Checkout"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
