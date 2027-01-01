import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  Check,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import Photo360Viewer from "../components/Photo360Viewer";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/format";

export default function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(location.state?.product || null);
  const [loading, setLoading] = useState(!location.state?.product);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [exchangeTier, setExchangeTier] = useState("none");
  const [adding, setAdding] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchProduct() {
      try {
        const res = await api.get(`/api/products/${id}`);
        if (active) {
          setProduct(res.data);
          setError("");
        }
      } catch (err) {
        if (active && !product) {
          setError(extractErrorMessage(err, "Unable to load product details."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">
          Loading product information...
        </p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-600">{error || "Product not found."}</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addToCart(product, quantity);
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1500);
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    setAdding(true);
    try {
      await addToCart(product, quantity);
      navigate("/checkout", { state: { exchangeTier } });
    } finally {
      setAdding(false);
    }
  };

  const baseTotal = product.price * quantity;
  const storeOff = Math.round(baseTotal * 0.1 * 100) / 100;
  const newYearOff = Math.round(baseTotal * 0.05 * 100) / 100;
  const exchangeOff =
    exchangeTier === "standard"
      ? Math.round(Math.min(3000, baseTotal * 0.05) * 100) / 100
      : exchangeTier === "super"
        ? Math.round(Math.min(6000, baseTotal * 0.1) * 100) / 100
        : 0;
  const effectiveEstimate = Math.max(
    1,
    Math.round((baseTotal - storeOff - newYearOff - exchangeOff) * 100) / 100
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Products
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-8">
        {/* Left: Single Unique 360° Interactive Photo */}
        <div>
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <Photo360Viewer
              src={product.image_url}
              alt={product.name}
              category={product.category}
            />
          </div>
          <p className="mt-2.5 text-center text-xs font-medium text-slate-500">
            Drag left or right on the image for 360° view, or click 360° to
            rotate
          </p>
        </div>

        {/* Right: Complete Product Information */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Banknote className="h-3.5 w-3.5" />
              Cash on Delivery Available
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-black text-slate-900">
              {formatINR(product.price)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <Tag className="h-3 w-3" />
              10% OFF + 5% OFF (2027 Start Offer)
            </span>
          </div>

          {/* 2027 Start Offer + Exchange Offer Card */}
          <div className="mt-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-amber-50/70 p-4 dark:border-indigo-800 dark:from-slate-800 dark:via-slate-900 dark:to-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                <RefreshCw className="h-3.5 w-3.5" />
                Exchange Offer in 2027 — Start Now
              </p>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                5% OFF 2027 Active
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                { id: "none", title: "Without Exchange", sub: "15% Total OFF" },
                { id: "standard", title: "Standard Exchange", sub: "+5% off (up to ₹3,000)" },
                { id: "super", title: "Super Mint Exchange", sub: "+10% off (up to ₹6,000)" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExchangeTier(opt.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    exchangeTier === opt.id
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  <p className="font-bold">{opt.title}</p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      exchangeTier === opt.id ? "text-indigo-100" : "text-slate-500"
                    }`}
                  >
                    {opt.sub}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between border-t border-indigo-100 pt-2.5 text-xs">
              <span className="font-medium text-slate-600">
                Estimated 2027 Offer Price (Qty {quantity}):
              </span>
              <span className="text-base font-black text-emerald-700">
                {formatINR(effectiveEstimate)}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Product Description &amp; Details
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>
          </div>

          {/* Delivery & Assurance Info */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div className="text-xs">
                <p className="font-semibold text-slate-900">
                  Fast Delivery (₹199)
                </p>
                <p className="text-slate-500">
                  1–2 day express or FREE standard shipping
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3">
              <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div className="text-xs">
                <p className="font-semibold text-slate-900">
                  Cash on Delivery
                </p>
                <p className="text-slate-500">Available on all ShopKart items</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3">
              <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div className="text-xs">
                <p className="font-semibold text-slate-900">
                  7-Day Replacement
                </p>
                <p className="text-slate-500">Easy return &amp; exchange</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div className="text-xs">
                <p className="font-semibold text-slate-900">
                  ShopKart Assured
                </p>
                <p className="text-slate-500">Quality checked before dispatch</p>
              </div>
            </div>
          </div>

          {/* Quantity & Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-600 hover:text-indigo-600"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[36px] text-center text-sm font-bold text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                className="p-3 text-slate-600 hover:text-indigo-600"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={adding}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition ${
                addedFeedback
                  ? "bg-emerald-600"
                  : "bg-indigo-600 hover:bg-indigo-700"
              } disabled:opacity-60`}
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={adding}
              className="flex-1 rounded-xl border-2 border-indigo-600 bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
