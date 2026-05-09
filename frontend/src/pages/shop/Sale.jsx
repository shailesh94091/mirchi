import { useEffect, useState } from "react";
import api from "../../lib/api";
import ProductCard from "../../components/ProductCard";

export default function Sale() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get("/products", { params: { limit: 60 } }).then((r) => setItems(r.data.items.filter((p) => p.compare_at_price && p.compare_at_price > p.price)));
  }, []);
  return (
    <div data-testid="page-sale">
      <section className="container-mirchi py-12">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// SLASHED PRICES</p>
        <h1 className="font-display text-headline-lg text-white uppercase mb-3">Sale</h1>
        <p className="text-on-surface-variant max-w-xl">Up to 50% off select drops. Limited time. No code needed.</p>
      </section>
      <section className="container-mirchi pb-section-gap-sm">
        {items.length === 0 ? (
          <p className="text-on-surface-variant">No sale items right now. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-gutter">
            {items.map((p) => <ProductCard key={p.product_id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  );
}
