import { useEffect, useState } from "react";
import api from "../../lib/api";
import ProductCard from "../../components/ProductCard";

export default function BestSellers() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get("/products", { params: { sort: "popular", limit: 24 } }).then((r) => setItems(r.data.items));
  }, []);
  return (
    <div data-testid="page-best-sellers">
      <section className="container-mirchi py-12">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// PEOPLE'S CHOICE</p>
        <h1 className="font-display text-headline-lg text-white uppercase mb-3">Bestsellers</h1>
        <p className="text-on-surface-variant max-w-xl">The drops the streets keep coming back to.</p>
      </section>
      <section className="container-mirchi pb-section-gap-sm">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-gutter">
          {items.map((p) => <ProductCard key={p.product_id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
