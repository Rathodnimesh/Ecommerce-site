import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  Check,
  ExternalLink,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import Photo360Viewer from "../components/Photo360Viewer";
import ProductReviewsSection from "../components/ProductReviewsSection";
import { StarRatingDisplay } from "../components/StarRating";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatINR, parseDescriptionTokens } from "../utils/format";

export default function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isAdminView = location.pathname.startsWith("/admin");

  const [product, setProduct] = useState(location.state?.product || null);
  const [loading, setLoading] = useState(!location.state?.product);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  const wishlisted = product ? isInWishlist(product.id) : false;

  const handleToggleWishlist = async () => {
    if (!product || wishlistBusy) return;
    setWishlistBusy(true);
    try {
      await toggleWishlist(product.id);
    } finally {
      setWishlistBusy(false);
    }
  };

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
      navigate("/checkout");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={isAdminView ? "/admin/shop" : "/"}
        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" />
        {isAdminView ? "Back to Admin Shop" : "Back to All Products"}
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-8">
        {/* Left: Single Unique 360° Interactive Photo (click or drag to rotate) */}
        <div className="min-w-0">
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <Photo360Viewer
              src={product.image_url}
              alt={product.name}
              category={product.category}
              spinOnImageClick={true}
            />
          </div>
          <p className="mt-2.5 text-center text-xs font-medium text-slate-500">
            Click photo or 360° button to rotate, or drag left/right manually
          </p>
        </div>

        {/* Right: Complete Product Information */}
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Banknote className="h-3.5 w-3.5" />
              Cash on Delivery Available
            </span>
          </div>

          <h1 className="mt-3 break-words text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <StarRatingDisplay
              rating={product.average_rating}
              reviewCount={product.review_count}
              size="lg"
            />
            {!isAdminView && (
              <Link
                to={`/product/${product.id}/reviews`}
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                Read / Write Reviews →
              </Link>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-black text-slate-900">
              {formatINR(product.price)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <Tag className="h-3 w-3" />
              10% OFF applied in Cart Subtotal
            </span>
          </div>

          <div className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Product Description &amp; Details
            </h2>
            <div className="mt-2 break-words text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere]">
              {parseDescriptionTokens(product.description).map((token, idx) =>
                token.type === "url" ? (
                  <a
                    key={idx}
                    href={token.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="my-1 inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    <span>Open Product Reference ({token.label})</span>
                  </a>
                ) : (
                  <span key={idx}>{token.value}</span>
                )
              )}
            </div>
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
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 sm:col-span-2">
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
          {isAdminView ? (
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
              <Link
                to="/admin"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
              >
                <ShieldCheck className="h-4 w-4" />
                Manage / Edit in Admin Dashboard
              </Link>
              <Link
                to="/admin/shop"
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Back to Shop
              </Link>
            </div>
          ) : (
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

              <button
                type="button"
                disabled={wishlistBusy}
                onClick={handleToggleWishlist}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  wishlisted
                    ? "border-rose-300 bg-rose-50 text-rose-600"
                    : "border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
                {wishlisted ? "Wishlisted" : "Wishlist"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Product Reviews & Ratings Section */}
      <ProductReviewsSection
        productId={product.id}
        showFullPageLink={!isAdminView}
        onSummaryChange={(sum) =>
          setProduct((prev) =>
            prev
              ? {
                  ...prev,
                  average_rating: sum.average_rating,
                  review_count: sum.review_count,
                }
              : prev
          )
        }
      />
    </div>
  );
}
