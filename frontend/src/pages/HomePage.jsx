import { useEffect, useState } from "react";
import {
  ArrowUpDown,
  Palette,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Tag,
  Truck,
  X,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import useIndiaGreeting from "../hooks/useIndiaGreeting";

const MOBILE_BRANDS = [
  "All",
  "iPhone",
  "Samsung",
  "Vivo",
  "Oppo",
  "iQOO",
  "Motorola",
  "OnePlus",
];

const COVER_COLORS = [
  { name: "All", swatch: "bg-gradient-to-r from-slate-400 to-indigo-500" },
  { name: "Black", swatch: "bg-slate-900" },
  { name: "Clear", swatch: "bg-sky-200 border border-sky-400" },
  { name: "Blue", swatch: "bg-blue-600" },
  { name: "Brown", swatch: "bg-amber-800" },
  { name: "Red", swatch: "bg-red-600" },
  { name: "Emerald", swatch: "bg-emerald-600" },
];

const COVER_BUDGET_PRESETS = [
  { id: "cover-all", label: "All Budgets", min: "", max: "" },
  { id: "cover-under-150", label: "Under ₹150", min: "", max: "150" },
  { id: "cover-150-350", label: "₹150 – ₹350", min: "150", max: "350" },
  { id: "cover-350-plus", label: "₹350+", min: "350", max: "" },
];

const BUDGET_PRESETS = [
  { id: "all", label: "All Budgets", min: "", max: "" },
  { id: "15k-90k", label: "₹15,000 – ₹90,000", min: "15000", max: "90000" },
  { id: "under-15k", label: "Under ₹15,000", min: "", max: "14999" },
  { id: "15k-30k", label: "₹15,000 – ₹30,000", min: "15000", max: "30000" },
  { id: "30k-50k", label: "₹30,000 – ₹50,000", min: "30000", max: "50000" },
  { id: "50k-90k", label: "₹50,000 – ₹90,000", min: "50000", max: "90000" },
];

const DEFAULT_CATEGORIES = [
  "Mobile",
  "Back Cover",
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
  const { text: greetingText, subtitle } = useIndiaGreeting();
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [debouncedMinPrice, setDebouncedMinPrice] = useState("");
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isMobileSelected = selectedCategory === "Mobile";
  const isCoverSelected = selectedCategory === "Back Cover";

  const hasActiveFilters =
    selectedCategory !== "All" ||
    selectedBrand !== "All" ||
    selectedColor !== "All" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sortBy !== "featured" ||
    searchQuery.trim() !== "";

  const resetSubFilters = () => {
    setSelectedBrand("All");
    setSelectedColor("All");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("featured");
  };

  const resetAllFilters = () => {
    setSelectedCategory("All");
    resetSubFilters();
    setSearchQuery("");
  };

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
      setDebouncedMinPrice(minPrice.trim());
      setDebouncedMaxPrice(maxPrice.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, minPrice, maxPrice]);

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
        if (isMobileSelected && selectedBrand !== "All") {
          params.brand = selectedBrand;
        }
        if (isCoverSelected && selectedColor !== "All") {
          params.color = selectedColor;
        }
        if (isMobileSelected || isCoverSelected) {
          if (debouncedMinPrice !== "" && !Number.isNaN(Number(debouncedMinPrice))) {
            params.min_price = Number(debouncedMinPrice);
          }
          if (debouncedMaxPrice !== "" && !Number.isNaN(Number(debouncedMaxPrice))) {
            params.max_price = Number(debouncedMaxPrice);
          }
          if (sortBy !== "featured") {
            params.sort = sortBy;
          }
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
  }, [
    selectedCategory,
    isMobileSelected,
    isCoverSelected,
    selectedBrand,
    selectedColor,
    debouncedMinPrice,
    debouncedMaxPrice,
    sortBy,
    debouncedSearch,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Flagship Hero Banner & Search */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-800 px-6 py-10 text-white shadow-xl shadow-indigo-950/20 sm:px-12 sm:py-12">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-16 h-48 w-48 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="mb-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-white/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>{greetingText} • 2027 Start Edition</span>
            </div>
            <p className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              <span className="text-white/90">Welcome, </span>
              <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-pink-300 bg-clip-text text-transparent">
                {user?.full_name || "Shopper"}
              </span>{" "}
              <span aria-hidden="true">✨</span>
            </p>
            <p className="mt-1 text-sm text-slate-300">{subtitle}</p>
          </div>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-[2.2rem] lg:leading-[1.18]">
            Everything you need,{" "}
            <span className="bg-gradient-to-r from-amber-300 via-amber-200 to-yellow-200 bg-clip-text text-transparent">
              delivered fast.
            </span>
          </h1>

          {/* Highlighted Brand Benefits Pills */}
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-amber-200 ring-1 ring-amber-300/30 backdrop-blur">
              <Tag className="h-3.5 w-3.5 text-amber-300" />
              10% OFF + Extra 5% OFF (2027 Start)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sky-200 ring-1 ring-sky-300/30 backdrop-blur">
              <RefreshCw className="h-3.5 w-3.5 text-sky-300" />
              2027 Exchange Offer Live
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-emerald-300 ring-1 ring-white/15 backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5" />
              COD on All Items
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-indigo-200 ring-1 ring-white/15 backdrop-blur">
              <Truck className="h-3.5 w-3.5" />
              Express Delivery ₹199
            </span>
          </div>

          {/* Search Bar */}
          <div className="mt-6 flex items-center rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-white/20 dark:bg-slate-900 dark:ring-slate-700">
            <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mobiles, headphones, cricket kits, laptops..."
              className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white"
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
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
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
                onClick={() => {
                  setSelectedCategory(category);
                  resetSubFilters();
                }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/15 dark:bg-indigo-600"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Brand & Budget Filter Panel — shown ONLY after clicking Mobile */}
        {isMobileSelected && (
          <div className="mt-5 rounded-2xl border border-indigo-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-indigo-800/60">
            <div className="flex flex-col gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Smartphone className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Select Mobile Brand</span>
                  </div>
                  {(selectedBrand !== "All" ||
                    minPrice !== "" ||
                    maxPrice !== "" ||
                    sortBy !== "featured") && (
                    <button
                      type="button"
                      onClick={resetSubFilters}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Clear Mobile Filters
                    </button>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {MOBILE_BRANDS.map((brand) => {
                    const active = selectedBrand === brand;
                    return (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => setSelectedBrand(brand)}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/25"
                            : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {brand === "All" ? "All Brands" : brand}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Budget Filter (₹15,000 – ₹90,000)</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {BUDGET_PRESETS.map((preset) => {
                      const active =
                        minPrice === preset.min && maxPrice === preset.max;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setMinPrice(preset.min);
                            setMaxPrice(preset.max);
                          }}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "bg-emerald-600 text-white shadow-sm"
                              : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-2.5">
                  <div>
                    <label
                      htmlFor="filter-min-price"
                      className="block text-[11px] font-semibold text-slate-500"
                    >
                      Min ₹
                    </label>
                    <input
                      id="filter-min-price"
                      type="number"
                      min="0"
                      step="500"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder="15000"
                      className="mt-1 w-24 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="filter-max-price"
                      className="block text-[11px] font-semibold text-slate-500"
                    >
                      Max ₹
                    </label>
                    <input
                      id="filter-max-price"
                      type="number"
                      min="0"
                      step="500"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder="90000"
                      className="mt-1 w-24 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="filter-sort"
                      className="flex items-center gap-1 text-[11px] font-semibold text-slate-500"
                    >
                      <ArrowUpDown className="h-3 w-3" />
                      Sort Price
                    </label>
                    <select
                      id="filter-sort"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="mt-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="featured">Featured</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Back Cover Color & Budget Filter Panel — shown ONLY after clicking Back Cover */}
        {isCoverSelected && (
          <div className="mt-5 rounded-2xl border border-indigo-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-indigo-800/60">
            <div className="flex flex-col gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Palette className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Back Cover Color</span>
                  </div>
                  {(selectedColor !== "All" ||
                    minPrice !== "" ||
                    maxPrice !== "" ||
                    sortBy !== "featured") && (
                    <button
                      type="button"
                      onClick={resetSubFilters}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Clear Cover Filters
                    </button>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {COVER_COLORS.map((c) => {
                    const active = selectedColor === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/25"
                            : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        }`}
                      >
                        <span className={`h-3 w-3 rounded-full ${c.swatch}`} />
                        {c.name === "All" ? "All Colors" : c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {COVER_BUDGET_PRESETS.map((preset) => {
                    const active =
                      minPrice === preset.min && maxPrice === preset.max;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setMinPrice(preset.min);
                          setMaxPrice(preset.max);
                        }}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <select
                    aria-label="Sort Back Covers"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="featured">Featured</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Product Grid */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {selectedCategory === "All" ? "All Products" : selectedCategory}
            {isMobileSelected && selectedBrand !== "All"
              ? ` • ${selectedBrand}`
              : ""}
            {isCoverSelected && selectedColor !== "All"
              ? ` • ${selectedColor}`
              : ""}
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
              onClick={resetAllFilters}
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
