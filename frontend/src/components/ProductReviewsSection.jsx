import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Send, Star, User } from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";
import { StarRatingDisplay, StarRatingPicker } from "./StarRating";

export default function ProductReviewsSection({
  productId,
  showFullPageLink = true,
  onSummaryChange,
}) {
  const { isBuyerAuthenticated } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadReviews = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const res = await api.get(`/api/products/${productId}/reviews`);
      setSummary(res.data);
      onSummaryChange?.(res.data);
    } catch {
      // Keep quiet on initial fail
    } finally {
      setLoading(false);
    }
  }, [productId, onSummaryChange]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (comment.trim().length < 3) {
      setError("Please write a short review (at least 3 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/api/products/${productId}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      setSummary(res.data);
      onSummaryChange?.(res.data);
      setComment("");
      setFeedback("Thank you! Your review & rating have been saved.");
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to submit review."));
    } finally {
      setSubmitting(false);
    }
  };

  const avg = summary?.average_rating ?? 0;
  const count = summary?.review_count ?? 0;
  const counts = summary?.rating_counts ?? { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const reviews = summary?.reviews ?? [];

  return (
    <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-indigo-600" />
          <h2 className="text-xl font-extrabold text-slate-900">
            Ratings &amp; Customer Reviews
          </h2>
        </div>

        {showFullPageLink && (
          <Link
            to={`/product/${productId}/reviews`}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
          >
            Open Full Reviews Page →
          </Link>
        )}
      </div>

      {/* Summary + Breakdown + Write Review Form */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Rating Summary Card */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-900">
              {count > 0 ? avg.toFixed(1) : "0.0"}
            </span>
            <span className="text-sm font-semibold text-slate-500">/ 5</span>
          </div>
          <div className="mt-2">
            <StarRatingDisplay rating={avg} reviewCount={count} size="lg" />
          </div>

          <div className="mt-5 space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const starCount = counts[star] || counts[String(star)] || 0;
              const pct = count > 0 ? Math.round((starCount / count) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-xs">
                  <span className="flex w-8 items-center gap-0.5 font-bold text-slate-700">
                    {star}
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-semibold text-slate-500">
                    {starCount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Review Form */}
        <div className="lg:col-span-2">
          {isBuyerAuthenticated ? (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-indigo-100 bg-slate-50/70 p-5"
            >
              <h3 className="text-sm font-bold text-slate-900">
                Write a Product Review
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Select stars and share your experience with other ShopKart buyers.
              </p>

              <div className="mt-3">
                <StarRatingPicker value={rating} onChange={setRating} />
              </div>

              {feedback && (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                  {feedback}
                </div>
              )}
              {error && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <textarea
                rows={3}
                required
                minLength={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the product quality, battery, fabric, or delivery?"
                className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />

              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Sign in as a Buyer to post your rating &amp; review.
              </p>
              <Link
                to="/login"
                className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Login to Review
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Reviews List */}
      <div className="mt-8 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Customer Feedback ({reviews.length})
        </h3>

        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                      <User className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {rev.reviewer_name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatDate(rev.created_at)}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800">
                    {rev.rating} ★
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {rev.comment}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
