import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { formatINR } from "../lib/api";

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  return (
    <div className="container-mirchi py-12" data-testid="page-cart">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// SECURE CHECKOUT</p>
      <h1 className="font-display text-headline-lg text-white uppercase mb-8">Your Bag</h1>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <span className="material-symbols-outlined text-7xl text-on-surface-variant mb-6">shopping_bag</span>
          <p className="text-white font-display uppercase text-xl mb-3">Empty bag.</p>
          <Link to="/shop" className="inline-block mt-4 bg-mirchi-red text-white px-10 py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow">Shop Drops</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((it, idx) => (
              <div key={idx} className="flex gap-4 md:gap-6 bg-surface-container border border-white/5 p-4 md:p-6" data-testid={`cart-row-${idx}`}>
                <Link to={`/product/${it.slug}`} className="w-28 md:w-32 aspect-[3/4] bg-surface-container-low overflow-hidden flex-shrink-0">
                  <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 flex flex-col">
                  <Link to={`/product/${it.slug}`} className="font-display uppercase font-bold text-white text-base md:text-lg leading-tight mb-1">{it.name}</Link>
                  <p className="text-on-surface-variant text-[11px] uppercase tracking-widest mb-3">{it.size} · {it.color}</p>
                  <div className="mt-auto flex items-center gap-4">
                    <div className="inline-flex items-center border border-white/15">
                      <button onClick={() => updateQty(idx, it.quantity - 1)} className="w-9 h-9 text-on-surface-variant hover:text-white">−</button>
                      <span className="w-9 text-center text-white font-bold">{it.quantity}</span>
                      <button onClick={() => updateQty(idx, it.quantity + 1)} className="w-9 h-9 text-on-surface-variant hover:text-white">+</button>
                    </div>
                    <button onClick={() => removeItem(idx)} className="text-on-surface-variant hover:text-mirchi-red text-xs uppercase tracking-widest font-bold">Remove</button>
                    <span className="ml-auto text-mirchi-red font-bold">{formatINR(it.price * it.quantity)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <aside className="bg-surface-container border border-white/5 p-6 h-fit sticky top-32">
            <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-5">Order Summary</h3>
            <div className="flex justify-between text-sm mb-3"><span className="text-on-surface-variant">Subtotal</span><span className="text-white">{formatINR(subtotal)}</span></div>
            <div className="flex justify-between text-sm mb-3"><span className="text-on-surface-variant">Shipping</span><span className="text-white">{subtotal >= 1499 ? "FREE" : formatINR(99)}</span></div>
            <div className="flex justify-between text-sm mb-5"><span className="text-on-surface-variant">Tax (5% GST)</span><span className="text-white">{formatINR(subtotal * 0.05)}</span></div>
            <div className="border-t border-white/10 pt-4 mb-6 flex justify-between">
              <span className="font-display uppercase font-bold text-white">Total</span>
              <span className="font-display uppercase font-bold text-mirchi-red text-xl">{formatINR(subtotal + (subtotal >= 1499 ? 0 : 99) + subtotal * 0.05)}</span>
            </div>
            <button onClick={() => navigate("/checkout")} className="w-full bg-mirchi-red text-white py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow" data-testid="cart-page-checkout">
              Proceed to Checkout
            </button>
            <Link to="/shop" className="mt-3 block text-center text-on-surface-variant hover:text-white text-xs uppercase tracking-widest">Continue Shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
