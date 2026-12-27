import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/format";

export default function CheckoutPage() {
  const { user } = useAuth();
  const {
    items,
    itemsSubtotal,
    discountAmount,
    totalAmount,
    cartLoading,
    clearCartState,
  } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [deliveryType, setDeliveryType] = useState(
    location.state?.deliveryType || "Fast Delivery"
  );
  const deliveryCharge = deliveryType === "Fast Delivery" ? 199 : 0;
  const finalTotal = totalAmount + deliveryCharge;
  const isCodAllowed = totalAmount > 250;

  const [address, setAddress] = useState({
    full_name: user?.full_name || "",
    mobile_number: user?.phone_number || "",
    street_address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState(
    isCodAllowed ? "COD" : "Debit Card"
  );

  const [card, setCard] = useState({
    cardholder_name: user?.full_name || "",
    card_number: "",
    expiry_date: "",
    cvv: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Enforce strict COD rule whenever totalAmount changes
  useEffect(() => {
    if (!isCodAllowed && paymentMethod === "COD") {
      setPaymentMethod("Debit Card");
    }
  }, [isCodAllowed, paymentMethod]);

  const handleAddressChange = (e) => {
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCardNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCard((prev) => ({ ...prev, card_number: formatted }));
  };

  const handleExpiryChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
    let formatted = digits;
    if (digits.length >= 3) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    setCard((prev) => ({ ...prev, expiry_date: formatted }));
  };

  const handleCvvChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
    setCard((prev) => ({ ...prev, cvv: digits }));
  };

  const validateForm = () => {
    if (address.full_name.trim().length < 2) {
      return "Please enter the recipient's full name.";
    }
    const mobileDigits = address.mobile_number.replace(/\D/g, "");
    if (mobileDigits.length !== 10) {
      return "Delivery mobile number must be exactly 10 digits.";
    }
    if (address.street_address.trim().length < 5) {
      return "Please enter a complete street address.";
    }
    if (address.city.trim().length < 2) {
      return "Please enter your city.";
    }
    if (address.state.trim().length < 2) {
      return "Please enter your state.";
    }
    const pincodeDigits = address.pincode.replace(/\D/g, "");
    if (pincodeDigits.length !== 6) {
      return "Pincode must be exactly 6 digits.";
    }

    if (paymentMethod === "COD" && !isCodAllowed) {
      return "Cash on Delivery is only available for orders above ₹250.";
    }

    if (paymentMethod === "Debit Card") {
      if (card.cardholder_name.trim().length < 2) {
        return "Please enter the cardholder name.";
      }
      const cardDigits = card.card_number.replace(/\D/g, "");
      if (cardDigits.length !== 16) {
        return "Card number must be exactly 16 digits.";
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry_date.trim())) {
        return "Please enter a valid expiry date in MM/YY format.";
      }
      if (card.cvv.length < 3 || card.cvv.length > 4) {
        return "Please enter a valid 3 or 4 digit CVV.";
      }
    }

    return null;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        delivery_address: {
          full_name: address.full_name.trim(),
          mobile_number: address.mobile_number.replace(/\D/g, ""),
          street_address: address.street_address.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          pincode: address.pincode.replace(/\D/g, ""),
        },
        delivery_type: deliveryType,
        payment_method: paymentMethod,
        card_details:
          paymentMethod === "Debit Card"
            ? {
                cardholder_name: card.cardholder_name.trim(),
                card_number: card.card_number.replace(/\D/g, ""),
                expiry_date: card.expiry_date.trim(),
                cvv: card.cvv,
              }
            : null,
      };

      const res = await api.post("/api/orders", payload);
      clearCartState();
      navigate(`/order-success/${res.data.id}`, {
        state: { order: res.data },
        replace: true,
      });
    } catch (err) {
      setError(
        extractErrorMessage(err, "Failed to place your order. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Go to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter your delivery address and choose a payment method to complete your order.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 gap-8 lg:grid-cols-3"
      >
        {/* Left Column: Address + Payment */}
        <div className="space-y-6 lg:col-span-2">
          {/* Delivery Address Section */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <MapPin className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Delivery Address
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="addr-name"
                  className="block text-sm font-medium text-slate-700"
                >
                  Full Name *
                </label>
                <input
                  id="addr-name"
                  name="full_name"
                  type="text"
                  required
                  value={address.full_name}
                  onChange={handleAddressChange}
                  placeholder="Recipient full name"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="addr-mobile"
                  className="block text-sm font-medium text-slate-700"
                >
                  Mobile Number *
                </label>
                <input
                  id="addr-mobile"
                  name="mobile_number"
                  type="tel"
                  required
                  value={address.mobile_number}
                  onChange={handleAddressChange}
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="addr-street"
                  className="block text-sm font-medium text-slate-700"
                >
                  Street Address *
                </label>
                <input
                  id="addr-street"
                  name="street_address"
                  type="text"
                  required
                  value={address.street_address}
                  onChange={handleAddressChange}
                  placeholder="House/Flat No., Building, Street, Area"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="addr-city"
                  className="block text-sm font-medium text-slate-700"
                >
                  City *
                </label>
                <input
                  id="addr-city"
                  name="city"
                  type="text"
                  required
                  value={address.city}
                  onChange={handleAddressChange}
                  placeholder="e.g. Bengaluru"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="addr-state"
                  className="block text-sm font-medium text-slate-700"
                >
                  State *
                </label>
                <input
                  id="addr-state"
                  name="state"
                  type="text"
                  required
                  value={address.state}
                  onChange={handleAddressChange}
                  placeholder="e.g. Karnataka"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="addr-pincode"
                  className="block text-sm font-medium text-slate-700"
                >
                  Pincode *
                </label>
                <input
                  id="addr-pincode"
                  name="pincode"
                  type="text"
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={handleAddressChange}
                  placeholder="6-digit pincode"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          </section>

          {/* Delivery Speed Selection */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <Truck className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Delivery Speed
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start justify-between rounded-2xl border p-4 transition ${
                  deliveryType === "Fast Delivery"
                    ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/15"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="delivery_type"
                    checked={deliveryType === "Fast Delivery"}
                    onChange={() => setDeliveryType("Fast Delivery")}
                    className="mt-1 h-4 w-4 text-indigo-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Fast Delivery
                    </p>
                    <p className="text-xs text-slate-500">
                      Express 1–2 days priority shipping
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                  ₹199
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start justify-between rounded-2xl border p-4 transition ${
                  deliveryType === "Standard Delivery"
                    ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/15"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="delivery_type"
                    checked={deliveryType === "Standard Delivery"}
                    onChange={() => setDeliveryType("Standard Delivery")}
                    className="mt-1 h-4 w-4 text-indigo-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Standard Delivery
                    </p>
                    <p className="text-xs text-slate-500">
                      Regular 4–6 days shipping
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  FREE
                </span>
              </label>
            </div>
          </section>

          {/* Payment Method Selection */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <ShieldCheck className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Payment Method
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              {/* Option 1: Cash on Delivery (COD) */}
              <label
                className={`block rounded-2xl border p-4 transition ${
                  !isCodAllowed
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-75"
                    : paymentMethod === "COD"
                      ? "cursor-pointer border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/15"
                      : "cursor-pointer border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment_method"
                    value="COD"
                    disabled={!isCodAllowed}
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-1 h-4 w-4 text-indigo-600 focus:ring-indigo-500 disabled:cursor-not-allowed"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
                        <Banknote className="h-4 w-4 text-emerald-600" />
                        Cash on Delivery (COD)
                      </span>
                      {isCodAllowed ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Available
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Unavailable
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Pay in cash or UPI when your order arrives at your doorstep.
                    </p>
                    {!isCodAllowed && (
                      <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                        Cash on Delivery is only available for orders above ₹250.
                      </p>
                    )}
                  </div>
                </div>
              </label>

              {/* Option 2: Debit Card (Dummy Payment) */}
              <div
                className={`rounded-2xl border p-4 transition ${
                  paymentMethod === "Debit Card"
                    ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/15"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="payment_method"
                    value="Debit Card"
                    checked={paymentMethod === "Debit Card"}
                    onChange={() => setPaymentMethod("Debit Card")}
                    className="mt-1 h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
                        <CreditCard className="h-4 w-4 text-indigo-600" />
                        Debit Card (Dummy Payment)
                      </span>
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        Always Available
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Simulated secure debit card checkout — no real money will be charged.
                    </p>
                  </div>
                </label>

                {paymentMethod === "Debit Card" && (
                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-indigo-100 pt-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="card-holder"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Cardholder Name *
                      </label>
                      <input
                        id="card-holder"
                        type="text"
                        required
                        value={card.cardholder_name}
                        onChange={(e) =>
                          setCard((prev) => ({
                            ...prev,
                            cardholder_name: e.target.value,
                          }))
                        }
                        placeholder="Name printed on card"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="card-number"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        16-Digit Card Number *
                      </label>
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        required
                        value={card.card_number}
                        onChange={handleCardNumberChange}
                        placeholder="4532 1100 2200 3300"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm tracking-wider focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="card-expiry"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Expiry Date (MM/YY) *
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        inputMode="numeric"
                        required
                        maxLength={5}
                        value={card.expiry_date}
                        onChange={handleExpiryChange}
                        placeholder="08/29"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="card-cvv"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        CVV *
                      </label>
                      <div className="relative mt-1">
                        <input
                          id="card-cvv"
                          type="password"
                          inputMode="numeric"
                          required
                          maxLength={4}
                          value={card.cvv}
                          onChange={handleCvvChange}
                          placeholder="123"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 pr-9 font-mono text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                        <Lock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <ul className="mt-4 max-h-64 divide-y divide-slate-100 overflow-y-auto pr-1">
            {items.map((item) => (
              <li
                key={item.product_id}
                className="flex items-start justify-between gap-3 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity} × {formatINR(item.product.price)}
                  </p>
                </div>
                <span className="shrink-0 font-semibold text-slate-900">
                  {formatINR(item.product.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal</span>
              <span>{formatINR(itemsSubtotal)}</span>
            </div>
            <div className="flex justify-between font-medium text-emerald-600">
              <span>Discount (10% OFF)</span>
              <span>- {formatINR(discountAmount)}</span>
            </div>
            <div className="flex justify-between font-medium text-slate-700">
              <span>Subtotal after 10% OFF</span>
              <span>{formatINR(totalAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{deliveryType}</span>
              <span
                className={
                  deliveryCharge > 0
                    ? "font-semibold text-slate-900"
                    : "font-medium text-emerald-600"
                }
              >
                {deliveryCharge > 0 ? formatINR(deliveryCharge) : "FREE"}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-base font-bold text-slate-900">
              Total Payable
            </span>
            <span className="text-xl font-extrabold text-indigo-700">
              {formatINR(finalTotal)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? "Placing Order..." : "Place Order"}
          </button>
        </aside>
      </form>
    </div>
  );
}
