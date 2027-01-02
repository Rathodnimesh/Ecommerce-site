import { Star } from "lucide-react";

export function StarRatingDisplay({
  rating = 0,
  reviewCount = 0,
  size = "sm",
  showEmpty = true,
}) {
  const numericRating = Number(rating) || 0;
  const starSize = size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5";

  if (!showEmpty && reviewCount === 0) {
    return null;
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${numericRating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = numericRating >= star - 0.35;
          return (
            <Star
              key={star}
              className={`${starSize} ${
                filled
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300 dark:text-slate-600"
              }`}
            />
          );
        })}
      </div>
      <span className="text-xs font-bold text-slate-800">
        {reviewCount > 0 ? numericRating.toFixed(1) : "New"}
      </span>
      <span className="text-xs text-slate-500">
        ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
      </span>
    </div>
  );
}

export function StarRatingPicker({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = value >= star;
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="rounded-lg p-1 transition hover:scale-110"
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          >
            <Star
              className={`h-6 w-6 ${
                active
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300 hover:text-amber-300"
              }`}
            />
          </button>
        );
      })}
      <span className="ml-2 text-xs font-bold text-slate-700">
        {value} / 5
      </span>
    </div>
  );
}
