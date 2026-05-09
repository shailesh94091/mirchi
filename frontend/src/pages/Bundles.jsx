import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { formatINR } from "../lib/api";
import ProductCard from "../components/ProductCard";

export default function Bundles() {
  const [bundles, setBundles] = useState([]);
  const [products, setProducts] = useState({ tees: [], hoodies: [], accessories: [] });

  useEffect(() => {
    api.get("/bundles").then((r) => setBundles(r.data.bundles));
    Promise.all([
      api.get("/products", { params: { category: "tees", limit: 4 } }),
      api.get("/products", { params: { category: "hoodies", limit: 4 } }),
      api.get("/products", { params: { category: "accessories", limit: 4 } }),
    ]).then(([t, h, a]) => setProducts({ tees: t.data.items, hoodies: h.data.items, accessories: a.data.items }));
  }, []);

  return (
    <div data-testid="page-bundles">
      {/* Hero */}
      <section className="relative py-section-gap-sm grain-overlay overflow-hidden">
        <div className="absolute inset-0 opacity-25">
          <img src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=1800&q=80" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-surface/60 via-surface/80 to-surface" />
        </div>
        <div className="container-mirchi relative z-10">
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-4">// STACK & SAVE</p>
          <h1 className="font-display text-display-lg text-white uppercase leading-none mb-6 max-w-4xl">
            More Pieces.<br /><span className="text-mirchi-red">Bigger Margins.</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-xl mb-8 leading-relaxed">
            Build your fit, save up to 30%. Discounts apply automatically at checkout. No code needed.
          </p>
        </div>
      </section>

      {/* Bundle Tiers */}
      <section className="container-mirchi pb-section-gap-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bundles.map((b) => (
            <div key={b.id} className="bg-surface-container border border-white/5 hover:border-mirchi-red transition-colors p-7 group" data-testid={`bundle-${b.id}`}>
              <div className="flex justify-between items-start mb-5">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold mb-2">
                    {b.category ? `${b.category.toUpperCase()} BUNDLE` : "ANY-CATEGORY BUNDLE"}
                  </p>
                  <h3 className="font-display text-2xl text-white uppercase font-extrabold">{b.title}</h3>
                </div>
                <div className="text-right">
                  <p className="font-display text-4xl text-mirchi-red font-extrabold leading-none">-{b.discount_percent}%</p>
                  <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold mt-1">OFF</p>
                </div>
              </div>
              <p className="text-white text-sm mb-2">{b.tagline}</p>
              <p className="text-on-surface-variant text-[11px] uppercase tracking-widest font-bold mb-5">Add {b.min_qty}+ {b.category || "items"} to cart</p>
              <Link to={b.category ? `/shop?category=${b.category}` : "/shop"} className="block text-center w-full border border-white/10 group-hover:border-mirchi-red text-white py-3 font-bold uppercase tracking-widest text-xs transition-colors">
                Shop {b.category || "All"}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured by Category */}
      <section className="bg-surface-container-lowest py-section-gap-sm grain-overlay relative">
        <div className="container-mirchi relative z-10 space-y-16">
          {[
            ["TEES", "Stack 2 = 15% off · Stack 3 = 25% off", products.tees, "tees"],
            ["HOODIES", "Layer up. 2 hoodies = 20% off", products.hoodies, "hoodies"],
            ["ACCESSORIES", "3 accessories = 30% off", products.accessories, "accessories"],
          ].map(([title, sub, list, cat]) => list?.length > 0 && (
            <div key={cat}>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-2">// {sub}</p>
                  <h2 className="font-display text-headline-md text-white uppercase">{title}</h2>
                </div>
                <Link to={`/shop?category=${cat}`} className="hidden sm:inline underline-grow text-white font-bold uppercase tracking-widest text-[11px]">View All</Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-gutter">
                {list.map((p) => <ProductCard key={p.product_id} product={p} />)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-mirchi py-section-gap-sm text-center">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// AUTO-APPLIED AT CHECKOUT</p>
        <h2 className="font-display text-headline-lg text-white uppercase mb-4">No Codes. Just Stack.</h2>
        <p className="text-on-surface-variant max-w-xl mx-auto mb-8">Discounts trigger automatically when your cart hits each tier. Combinable with coupons up to 60% total off.</p>
        <Link to="/shop" className="inline-block bg-mirchi-red text-white px-12 py-5 font-bold uppercase tracking-[0.2em] text-sm mirchi-glow">Start Building</Link>
      </section>
    </div>
  );
}
