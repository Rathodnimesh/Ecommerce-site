import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingCart,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { formatINR, getFallbackImage } from "../utils/format";

const DEFAULT_CATEGORIES = [
  "Mobile",
  "Headphone",
  "Shirt",
  "T-Shirt",
  "Bags",
  "Watch",
  "Cricket Kit",
  "Cycle",
  "TV",
  "Laptop",
  "Stationery",
  "Chair",
];

export default function HomePage() {
  const { addToCart } = useCart();
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalProduct, setModalProduct] = useState(null);
  const [modalPhotoIdx, setModalPhotoIdx] = useState(0);

  useEffect(() => {
    api
      .get("/api/categories")
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // Keep default category list if backend is still starting
      });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      setLoading(true);
      setError("");
      try {
        const params = {};
        if (selectedCategory !== "All") {
          params.category = selectedCategory;
        }
        if (debouncedSearch) {
          params.search = debouncedSearch;
        }
        const res = await api.get("/api/products", { params });
        if (active) {
          setProducts(res.data || []);
        }
      } catch (err) {
        if (active) {
          setError(
            extractErrorMessage(
              err,
              "Unable to load products. Make sure the backend server is running."
            )
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();
    return () => {
      active = false;
    };
  }, [selectedCategory, debouncedSearch]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Hero Banner & Search */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 px-6 py-10 text-white shadow-lg sm:px-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-100 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Flat 10% OFF All Items • Fast Delivery ₹199 • COD above ₹250
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Everything you need, delivered to your doorstep.
          </h1>
          <p className="mt-2 text-sm text-indigo-100 sm:text-base">
            Explore electronics, fashion, sports gear, stationery, and furniture at honest INR prices.
          </p>

          {/* Search Bar */}
          <div className="mt-6 flex items-center rounded-2xl bg-white p-1.5 shadow-md">
            <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mobiles, headphones, cricket kits, laptops..."
              className="w-full bg-transparent px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mr-1 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Category Filter Bar */}
      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Browse by Category
          </h2>
          {selectedCategory !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {["All", ...categories].map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Product Grid */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {selectedCategory === "All" ? "All Products" : selectedCategory}
          </h2>
          {!loading && !error && (
            <span className="text-sm text-slate-500">
              {products.length} {products.length === 1 ? "item" : "items"} found
            </span>
          )}
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="h-44 rounded-xl bg-slate-200" />
                <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
                <div className="mt-2 h-3 w-full rounded bg-slate-100" />
                <div className="mt-6 h-8 w-1/2 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : products.length === 0 && !error ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <p className="text-lg font-semibold text-slate-800">
              No matching products found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search term or switching to a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={(item, photoIndex = 0) => {
                  setModalProduct(item);
                  setModalPhotoIdx(photoIndex);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5-Photo Product Gallery Modal */}
      {modalProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
          onClick={() => setModalProduct(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalProduct(null)}
              className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            {(() => {
              const gallery =
                Array.isArray(modalProduct.gallery_images) &&
                modalProduct.gallery_images.length > 0
                  ? modalProduct.gallery_images
                  : [modalProduct.image_url];
              const activeSrc = gallery[modalPhotoIdx] || modalProduct.image_url;
              const discount = modalProduct.discount_percent || 10;

              return (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
                      <img
                        src={activeSrc}
                        alt={modalProduct.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackImage(
                            modalProduct.category,
                            modalProduct.name
                          );
                        }}
                        className="h-full w-full object-cover"
                      />
                      {gallery.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setModalPhotoIdx(
                                (prev) =>
                                  (prev - 1 + gallery.length) % gallery.length
                              )
                            }
                            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-slate-800 shadow"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setModalPhotoIdx(
                                (prev) => (prev + 1) % gallery.length
                              )
                            }
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-slate-800 shadow"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>

                    <div className="mt-3 grid grid-cols-5 gap-2">
                      {gallery.map((src, idx) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setModalPhotoIdx(idx)}
                          className={`aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${
                            modalPhotoIdx === idx
                              ? "border-indigo-600 ring-2 ring-indigo-500/25"
                              : "border-slate-200 opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={src}
                            alt={`View ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {modalProduct.category}
                      </span>
                      <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">
                        {discount}% OFF
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-bold text-slate-900">
                      {modalProduct.name}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {modalProduct.description}
                    </p>

                    <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                      <div className="flex items-baseline gap-2.5">
                        <span className="text-2xl font-extrabold text-slate-900">
                          {formatINR(modalProduct.price)}
                        </span>
                        <span className="text-xs font-semibold text-emerald-600">
                          {discount}% OFF applied on Cart Total
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-indigo-700">
                        <Truck className="h-3.5 w-3.5" />
                        Fast Delivery available at ₹199 (1–2 Days)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        await addToCart(modalProduct, 1);
                        setModalProduct(null);
                      }}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
