import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MessageSquare, Star, User } from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import ProductReviewsSection from "../components/ProductReviewsSection";
import { StarRatingDisplay } from "../components/StarRating";
import { formatDate, formatINR, getFallbackImage } from "../utils/format";

export default function ProductReviewsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [allReviews, setAllReviews] = useState([]);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    if (id) {
      api
        .get(`/api/products/${id}`)
        .then((res) => {
          if (active) setProduct(res.data);
        })
        .catch((err) => {
          if (active) {
            setError(extractErrorMessage(err, "Unable to load product reviews."));
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      api
        .get("/api/reviews")
        .then((res) => {
          if (active) setAllReviews(res.data || []);
        })
        .catch((err) => {
          if (active) {
            setError(extractErrorMessage(err, "Unable to load reviews."));
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [id]);

  if (id) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to={`/product/${id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Product Details
        </Link>

        {loading && (
          <div className="mt-10 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {product && (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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
                className="h-20 w-20 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {product.category}
                </span>
                <h1 className="mt-1 text-xl font-extrabold text-slate-900">
                  {product.name}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-4">
                  <span className="text-base font-black text-indigo-700">
                    {formatINR(product.price)}
                  </span>
                  <StarRatingDisplay
                    rating={product.average_rating}
                    reviewCount={product.review_count}
                  />
                </div>
              </div>
            </div>

            <ProductReviewsSection
              productId={id}
              showFullPageLink={false}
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
          </>
        )}
      </div>
    );
  }

  const filteredReviews = ratingFilter
    ? allReviews.filter((r) => r.rating === ratingFilter)
    : allReviews;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <MessageSquare className="h-6 w-6 text-indigo-600" />
            Product Reviews &amp; Ratings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Verified customer ratings and reviews across all ShopKart products.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[0, 5, 4, 3, 2, 1].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRatingFilter(star)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                ratingFilter === star
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
              }`}
            >
              {star === 0 ? (
                "All Stars"
              ) : (
                <>
                  {star}
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-12 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No reviews match this star filter yet.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredReviews.map((rev) => (
            <article
              key={rev.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <Link
                  to={`/product/${rev.product_id}/reviews`}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 transition hover:bg-indigo-50/60"
                >
                  <img
                    src={rev.product_image_url}
                    alt={rev.product_name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackImage(
                        rev.product_category,
                        rev.product_name
                      );
                    }}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {rev.product_name}
                    </p>
                    <p className="text-xs font-semibold text-indigo-600">
                      {rev.product_category} • {formatINR(rev.product_price)}
                    </p>
                  </div>
                </Link>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                      <User className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {rev.reviewer_name}
                    </span>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800">
                    {rev.rating} ★
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {rev.comment}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-400">
                  {formatDate(rev.created_at)}
                </span>
                <Link
                  to={`/product/${rev.product_id}/reviews`}
                  className="font-bold text-indigo-600 hover:underline"
                >
                  Write / View All Reviews →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
