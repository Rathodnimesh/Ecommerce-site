import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Images,
  ShoppingCart,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatINR, getFallbackImage } from "../utils/format";
import Photo360Viewer from "./Photo360Viewer";

export default function ProductCard({ product }) {
  const { items, addToCart } = useCart();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);

  const gallery =
    Array.isArray(product.gallery_images) && product.gallery_images.length > 0
      ? product.gallery_images
      : [product.image_url];

  const currentPhoto = gallery[activePhoto] || product.image_url;

  const cartItem = items.find((item) => item.product_id === product.id);
  const inCartQty = cartItem?.quantity || 0;

  const openDetails = () => {
    navigate(`/product/${product.id}`, { state: { product } });
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setActivePhoto((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActivePhoto((prev) => (prev + 1) % gallery.length);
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

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      {/* Main Product Image with 10-Photo Switcher + 360° */}
      <div className="relative">
        <Photo360Viewer
          src={currentPhoto}
          alt={product.name}
          category={product.category}
          onClickImage={openDetails}
          onExpand={openDetails}
        />

        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur">
          {product.category}
        </span>

        <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur">
          <Images className="h-3 w-3" />
          {activePhoto + 1}/{gallery.length}
        </span>

        {inCartQty > 0 && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            {inCartQty} in cart
          </span>
        )}

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-slate-700 opacity-0 shadow-md transition hover:bg-white group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-slate-700 opacity-0 shadow-md transition hover:bg-white group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* 10-Photo Thumbnail Grid (5 x 2) */}
      {gallery.length > 1 && (
        <div className="grid grid-cols-5 gap-1 border-b border-slate-100 bg-slate-50/70 px-2.5 py-2">
          {gallery.map((photoUrl, idx) => (
            <button
              key={photoUrl}
              type="button"
              onClick={() => setActivePhoto(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`aspect-[4/3] overflow-hidden rounded-md border-2 transition ${
                activePhoto === idx
                  ? "border-indigo-600 ring-1 ring-indigo-600/30"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={photoUrl}
                alt={`${product.name} ${idx + 1}`}
                loading="lazy"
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
      )}

      {/* Clickable Product Info Body */}
      <div
        onClick={openDetails}
        className="flex flex-1 cursor-pointer flex-col p-4"
      >
        <h3 className="line-clamp-2 text-base font-semibold text-slate-900 transition group-hover:text-indigo-700">
          {product.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div>
            <p className="text-lg font-bold text-slate-900">
              {formatINR(product.price)}
            </p>
            <p className="text-[11px] font-medium text-emerald-600">
              Cash on Delivery Available
            </p>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={adding}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold shadow-sm transition ${
              justAdded
                ? "bg-emerald-600 text-white"
                : "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98]"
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
        </div>
      </div>
    </div>
  );
}
