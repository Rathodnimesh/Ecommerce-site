import { useEffect, useState } from "react";
import { Search, Sparkles, X } from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import useIndiaGreeting from "../hooks/useIndiaGreeting";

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
  const { user } = useAuth();
  const { text: greetingText, emoji: greetingEmoji, indiaTime } = useIndiaGreeting();
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold text-white backdrop-blur">
              {greetingEmoji} {greetingText}
              {user?.full_name ? `, ${user.full_name}` : ""}! • {indiaTime} IST
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Cash on Delivery on All Items • Fast Delivery ₹199 • 10% OFF Cart Total
            </span>
          </div>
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
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
