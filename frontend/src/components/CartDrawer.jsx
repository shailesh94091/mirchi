import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { formatINR } from "../lib/api";

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, removeItem, updateQty, subtotal } = useCart();
  const navigate = useNavigate();
  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]" data-testid="cart-drawer">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
      <aside className="absolute right-0 top-0 bottom-0 w-full md:w-[440px] glass-deep border-l border-white/10 flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-display text-xl uppercase font-bold text-white">Your Bag</h2>
          <button onClick={() => setDrawerOpen(false)} className="text-on-surface-variant hover:text-mirchi-red p-1" data-testid="cart-drawer-close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            <span className="material-symbols-outlined text-6xl text-on-surface-variant mb-6">shopping_bag</span>
            <p className="text-white font-display uppercase text-lg mb-2">Your bag is empty</p>
            <p className="text-on-surface-variant text-sm mb-8">Time to fix that.</p>
            <button onClick={() => { setDrawerOpen(false); navigate("/shop"); }} className="bg-mirchi-red text-white px-8 py-3.5 font-bold uppercase tracking-widest text-xs mirchi-glow" data-testid="cart-empty-shop-btn">
              Shop Now
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.map((it, idx) => (
                <div key={idx} className="flex gap-4 py-5 border-b border-white/5" data-testid={`cart-item-${idx}`}>
                  <Link to={`/product/${it.slug}`} onClick={() => setDrawerOpen(false)} className="w-24 h-32 bg-surface-container-low overflow-hidden flex-shrink-0">
                    <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 flex flex-col">
                    <Link to={`/product/${it.slug}`} onClick={() => setDrawerOpen(false)} className="font-display text-sm uppercase font-bold text-white leading-tight mb-1 line-clamp-2">{it.name}</Link>
                    <p className="text-on-surface-variant text-[11px] uppercase tracking-wider">Size: {it.size} · {it.color}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-white/10">
                        <button className="w-8 h-8 text-on-surface-variant hover:text-white" onClick={() => updateQty(idx, it.quantity - 1)}>−</button>
                        <span className="w-8 text-center text-white text-sm font-bold">{it.quantity}</span>
                        <button className="w-8 h-8 text-on-surface-variant hover:text-white" onClick={() => updateQty(idx, it.quantity + 1)}>+</button>
                      </div>
                      <span className="text-mirchi-red font-bold">{formatINR(it.price * it.quantity)}</span>
                    </div>
                    <button onClick={() => removeItem(idx)} className="text-on-surface-variant hover:text-mirchi-red text-[11px] uppercase tracking-widest mt-2 self-start">Remove</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 p-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant uppercase tracking-widest text-[11px] font-bold">Subtotal</span>
                <span className="text-white font-bold">{formatINR(subtotal)}</span>
              </div>
              <p className="text-on-surface-variant text-[11px]">Shipping, taxes & discounts at checkout. Free shipping above ₹1499.</p>
              <button
                onClick={() => { setDrawerOpen(false); navigate("/checkout"); }}
                className="w-full bg-mirchi-red text-white py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow"
                data-testid="cart-checkout-btn"
              >
                Checkout — {formatINR(subtotal)}
              </button>
              <button
                onClick={() => { setDrawerOpen(false); navigate("/cart"); }}
                className="w-full border border-white/15 text-white py-3.5 font-bold uppercase tracking-[0.2em] text-xs hover:border-mirchi-red"
              >
                View Cart
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
