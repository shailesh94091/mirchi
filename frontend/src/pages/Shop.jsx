import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import api from "../lib/api";
import ProductCard from "../components/ProductCard";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "tees", label: "Tees" },
  { id: "hoodies", label: "Hoodies" },
  { id: "jackets", label: "Jackets" },
  { id: "pants", label: "Pants" },
  { id: "accessories", label: "Accessories" },
  { id: "sneakers", label: "Sneakers" },
];

const SIZES = ["S", "M", "L", "XL", "XXL"];
const COLORS = ["Black", "White", "Red", "Grey"];
const SORTS = [
  { v: "newest", l: "Newest" },
  { v: "price_asc", l: "Price: Low → High" },
  { v: "price_desc", l: "Price: High → Low" },
  { v: "popular", l: "Most Popular" },
  { v: "rating", l: "Top Rated" },
];

export default function Shop({ collectionFilter = null, presetTitle = null, presetSubtitle = null }) {
  const [params, setParams] = useSearchParams();
  const routeParams = useParams();
  const collectionParam = collectionFilter || routeParams.collection;

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = params.get("q") || "";
  const category = params.get("category") || "all";
  const sort = params.get("sort") || "newest";
  const size = params.get("size") || "";
  const color = params.get("color") || "";
  const max = params.get("max") || "";

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    setLoading(true);
    const args = { sort, limit: 60 };
    if (q) args.q = q;
    if (category && category !== "all") args.category = category;
    if (size) args.size = size;
    if (color) args.color = color;
    if (max) args.max_price = max;
    if (collectionParam) args.collection = collectionParam;
    api.get("/products", { params: args })
      .then((r) => { setProducts(r.data.items); setTotal(r.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [q, category, sort, size, color, max, collectionParam]);

  const title = useMemo(() => {
    if (presetTitle) return presetTitle;
    if (collectionParam === "anime") return "Anime Collection";
    if (collectionParam === "limited") return "Limited Drops";
    if (collectionParam === "summer") return "Summer Collection";
    if (q) return `Results for "${q}"`;
    return "Shop All";
  }, [collectionParam, q, presetTitle]);

  return (
    <div data-testid="page-shop">
      {/* Hero / Header */}
      <section className="container-mirchi pt-8 pb-10">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-4">// {presetSubtitle || "BROWSE THE ARSENAL"}</p>
        <h1 className="font-display text-headline-lg text-white uppercase mb-2">{title}</h1>
        <p className="text-on-surface-variant text-sm">{total} pieces in stock</p>
      </section>

      {/* Search & Sort bar */}
      <section className="container-mirchi mb-8">
        <div className="flex flex-col md:flex-row gap-3 md:gap-4 items-stretch md:items-center">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
            <input
              value={q}
              onChange={(e) => setParam("q", e.target.value)}
              placeholder="Search drops, hoodies, tees…"
              className="w-full bg-surface-container border border-white/10 px-12 py-3.5 text-white text-sm placeholder:text-on-surface-variant focus:border-mirchi-red outline-none"
              data-testid="shop-search"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setParam("sort", e.target.value)}
            className="bg-surface-container border border-white/10 px-4 py-3.5 text-white text-sm uppercase tracking-widest font-bold outline-none focus:border-mirchi-red"
            data-testid="shop-sort"
          >
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select>
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="md:hidden bg-mirchi-red text-white px-6 py-3.5 font-bold uppercase text-xs tracking-widest"
          >
            Filters
          </button>
        </div>
      </section>

      <section className="container-mirchi flex gap-8 pb-section-gap-sm">
        {/* Filters */}
        <aside className={`${filtersOpen ? "fixed inset-0 z-[60] bg-surface p-6 overflow-y-auto" : "hidden"} md:block md:static md:w-64 flex-shrink-0`}>
          {filtersOpen && (
            <button onClick={() => setFiltersOpen(false)} className="md:hidden mb-6 text-white">
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
          <div className="space-y-8">
            <div>
              <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-4">Category</h3>
              <ul className="space-y-2">
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => setParam("category", c.id === "all" ? "" : c.id)}
                      className={`text-sm ${category === c.id ? "text-mirchi-red font-bold" : "text-on-surface-variant hover:text-white"}`}
                      data-testid={`filter-cat-${c.id}`}
                    >
                      {c.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-4">Size</h3>
              <div className="flex flex-wrap gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setParam("size", size === s ? "" : s)}
                    className={`px-3 py-2 border text-xs font-bold ${size === s ? "border-mirchi-red text-mirchi-red bg-mirchi-red/10" : "border-white/10 text-on-surface-variant hover:border-white"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-4">Color</h3>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setParam("color", color === c ? "" : c)}
                    className={`px-3 py-2 border text-xs ${color === c ? "border-mirchi-red text-mirchi-red bg-mirchi-red/10" : "border-white/10 text-on-surface-variant hover:border-white"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-4">Max Price</h3>
              <input type="range" min="500" max="10000" step="100" value={max || 10000} onChange={(e) => setParam("max", e.target.value)} className="w-full accent-mirchi-red" />
              <div className="flex justify-between text-xs text-on-surface-variant mt-2">
                <span>₹500</span><span className="text-white font-bold">≤ ₹{max || 10000}</span>
              </div>
            </div>
            <button
              onClick={() => setParams({})}
              className="w-full border border-white/15 text-white py-3 font-bold uppercase text-xs tracking-widest hover:border-mirchi-red"
            >
              Clear Filters
            </button>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-gutter">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="bg-surface-container aspect-[3/4] animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <span className="material-symbols-outlined text-6xl text-on-surface-variant mb-4">search_off</span>
              <p className="text-white font-display uppercase text-xl mb-2">No matches found</p>
              <p className="text-on-surface-variant">Try a different filter or search term.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-gutter" data-testid="shop-grid">
              {products.map((p) => <ProductCard key={p.product_id} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
