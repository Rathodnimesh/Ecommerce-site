import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/format";
import Photo360Viewer from "./Photo360Viewer";

export default function ProductCard({ product }) {
  const { items, addToCart } = useCart();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const cartItem = items.find((item) => item.product_id === product.id);
  const inCartQty = cartItem?.quantity || 0;

  const openDetails = () => {
    navigate(`/product/${product.id}`, { state: { product } });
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
      {/* Single Unique 360° Product Photo */}
      <div className="relative">
        <Photo360Viewer
          src={product.image_url}
          alt={product.name}
          category={product.category}
          onClickImage={openDetails}
          onExpand={openDetails}
        />

        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur">
          {product.category}
        </span>

        {inCartQty > 0 && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            {inCartQty} in cart
          </span>
        )}
      </div>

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
