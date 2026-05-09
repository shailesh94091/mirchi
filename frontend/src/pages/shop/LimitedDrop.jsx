import { useEffect, useState } from "react";
import api from "../../lib/api";
import ProductCard from "../../components/ProductCard";
import CountdownTimer from "../../components/CountdownTimer";

export default function LimitedDrop() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get("/products", { params: { collection: "limited", limit: 24 } }).then((r) => setItems(r.data.items));
  }, []);
  return (
    <div data-testid="page-limited-drop">
      <section className="relative h-[60vh] flex items-center grain-overlay overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1519415943484-9fa1873496d4?w=1800&q=80" alt="" className="w-full h-full object-cover brightness-[0.35]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface" />
        </div>
        <div className="container-mirchi relative z-10">
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-4">// CYBER SUMMER 25 — LIMITED</p>
          <h1 className="font-display text-display-lg text-white uppercase leading-none mb-6">No<br />Restocks.<br /><span className="text-mirchi-red">Ever.</span></h1>
          <p className="text-on-surface-variant max-w-xl mb-8">Hand-numbered. 500 pieces total. Once it's gone, it's gone.</p>
          <CountdownTimer targetDays={2} />
        </div>
      </section>
      <section className="container-mirchi py-section-gap-sm">
        <div className="flex justify-between items-end mb-12">
          <h2 className="font-display text-headline-md text-white uppercase">Available Now</h2>
          <span className="text-mirchi-red font-bold uppercase tracking-widest text-[11px]">● {items.length} pieces live</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-gutter">
          {items.map((p) => <ProductCard key={p.product_id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
