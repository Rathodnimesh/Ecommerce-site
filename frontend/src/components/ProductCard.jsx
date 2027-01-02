import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check, Eye, Heart, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatDescriptionSummary, formatINR } from "../utils/format";
import Photo360Viewer from "./Photo360Viewer";
import { StarRatingDisplay } from "./StarRating";

export default function ProductCard({ product }) {
  const { items, addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminView = location.pathname.startsWith("/admin");
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  const wishlisted = isInWishlist(product.id);

  const cartItem = items.find((item) => item.product_id === product.id);
  const inCartQty = cartItem?.quantity || 0;

  const openDetails = () => {
    navigate(
      isAdminView ? `/admin/product/${product.id}` : `/product/${product.id}`,
      { state: { product } }
    );
  };

  const handleAdd = async (e) => {
    e.stopPropagation();
    setAdding(true);
    try {
      await addToCart(product, 1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    } finally {
      setAdding(false);
    }
  };

  const handleToggleWishlist = async (e) => {
    e.stopPropagation();
    if (isAdminView || wishlistBusy) return;
    setWishlistBusy(true);
    try {
      await toggleWishlist(product.id);
    } finally {
      setWishlistBusy(false);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/5">
      {/* Single Unique 360° Product Photo */}
      <div className="relative">
        <Photo360Viewer
          src={product.image_url}
          alt={product.name}
          category={product.category}
          onClickImage={openDetails}
          onExpand={openDetails}
        />

        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-indigo-700 shadow-sm ring-1 ring-slate-200/60 backdrop-blur">
          {product.category}
        </span>

        {!isAdminView && (
          <button
            type="button"
            disabled={wishlistBusy}
            onClick={handleToggleWishlist}
            aria-label={wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            title={wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur transition ${
              wishlisted
                ? "bg-rose-500 text-white"
                : "bg-white/90 text-slate-500 hover:bg-rose-50 hover:text-rose-500"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-white" : ""}`} />
          </button>
        )}

        {inCartQty > 0 && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            {inCartQty} in cart
          </span>
        )}
      </div>

      {/* Clickable Product Info Body */}
      <div
        onClick={openDetails}
        className="flex flex-1 cursor-pointer flex-col p-4"
      >
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 transition group-hover:text-indigo-700">
          {product.name}
        </h3>
        <div className="mt-1.5">
          <StarRatingDisplay
            rating={product.average_rating}
            reviewCount={product.review_count}
          />
        </div>
        <p className="mt-1.5 line-clamp-2 flex-1 break-words text-xs leading-relaxed text-slate-500 [overflow-wrap:anywhere]">
          {formatDescriptionSummary(product.description)}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div>
            <p className="text-xl font-extrabold tracking-tight text-slate-900">
              {formatINR(product.price)}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              COD Available
            </p>
          </div>

          {isAdminView ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openDetails();
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Eye className="h-4 w-4" />
              View Details
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold shadow-sm transition ${
                justAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-900 text-white hover:bg-indigo-600 active:scale-[0.98] dark:bg-indigo-600 dark:hover:bg-indigo-500"
              } disabled:opacity-60`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  {adding ? "Adding..." : "Add to Cart"}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
