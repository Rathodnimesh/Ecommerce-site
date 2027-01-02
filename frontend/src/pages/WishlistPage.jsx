import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatINR, getFallbackImage } from "../utils/format";
import { StarRatingDisplay } from "../components/StarRating";

export default function WishlistPage() {
  const { wishlistItems, wishlistLoading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [movingId, setMovingId] = useState(null);

  const handleMoveToCart = async (product) => {
    setMovingId(product.id);
    try {
      await addToCart(product, 1);
      await removeFromWishlist(product.id);
    } finally {
      setMovingId(null);
    }
  };

  if (wishlistLoading && wishlistItems.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-rose-500 border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading your wishlist...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
            My Wishlist ({wishlistItems.length})
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            All your saved favorite products ready to move to Cart anytime.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Browse All Products
        </Link>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-500">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Tap the heart icon on any product to save it here for later.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Explore Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistItems.map((item) => {
            const product = item.product;
            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <Link
                  to={`/product/${product.id}`}
                  state={{ product }}
                  className="relative aspect-[4/3] overflow-hidden bg-slate-100"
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
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase text-indigo-700 shadow-sm">
                    {product.category}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <Link
                    to={`/product/${product.id}`}
                    state={{ product }}
                    className="line-clamp-2 text-base font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {product.name}
                  </Link>

                  <div className="mt-1.5">
                    <StarRatingDisplay
                      rating={product.average_rating}
                      reviewCount={product.review_count}
                    />
                  </div>

                  <p className="mt-3 text-xl font-extrabold text-slate-900">
                    {formatINR(product.price)}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      disabled={movingId === product.id}
                      onClick={() => handleMoveToCart(product)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      {movingId === product.id ? "Moving..." : "Move to Cart"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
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
