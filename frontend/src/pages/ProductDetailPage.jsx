import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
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
import { formatINR, getFallbackImage } from "../utils/format";

export default function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(location.state?.product || null);
  const [loading, setLoading] = useState(!location.state?.product);
  const [error, setError] = useState("");
  const [activePhoto, setActivePhoto] = useState(0);
  const [quantity, setQuantity] = useState(1);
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

  const gallery =
    Array.isArray(product.gallery_images) && product.gallery_images.length > 0
      ? product.gallery_images
      : [product.image_url];
  const currentPhoto = gallery[activePhoto] || product.image_url;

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
      navigate("/checkout");
    } finally {
      setAdding(false);
    }
  };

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
        {/* Left: 10-Photo Gallery + 360° Interactive Viewer */}
        <div>
          <div className="relative overflow-hidden rounded-2xl border border-slate-200">
            <Photo360Viewer
              src={currentPhoto}
              alt={`${product.name} - photo ${activePhoto + 1}`}
              category={product.category}
            />

            <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              Photo {activePhoto + 1} of {gallery.length}
            </span>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhoto(
                      (prev) => (prev - 1 + gallery.length) % gallery.length
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow-md hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhoto((prev) => (prev + 1) % gallery.length)
                  }
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow-md hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          <p className="mt-2 text-center text-xs text-slate-500">
            Drag left/right on the photo for 360° view, or click any of the{" "}
            {gallery.length} photos below
          </p>

          {/* 10 Thumbnail Buttons (5 x 2) */}
          <div className="mt-3 grid grid-cols-5 gap-2">
            {gallery.map((photoUrl, idx) => (
              <button
                key={photoUrl}
                type="button"
                onClick={() => setActivePhoto(idx)}
                className={`aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${
                  activePhoto === idx
                    ? "border-indigo-600 ring-2 ring-indigo-500/25"
                    : "border-slate-200 opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={photoUrl}
                  alt={`${product.name} view ${idx + 1}`}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getFallbackImage(
                      product.category,
                      product.name
                    );
                  }}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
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
              10% OFF applied in Cart Subtotal
            </span>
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
