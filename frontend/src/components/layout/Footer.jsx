import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="w-full bg-surface-container-lowest border-t border-white/5 mt-section-gap-sm relative grain-overlay" data-testid="footer">
      <div className="container-mirchi py-20 grid grid-cols-2 md:grid-cols-4 gap-10 relative z-10">
        <div className="col-span-2 md:col-span-1">
          <h2 className="font-display text-3xl text-mirchi-red font-extrabold tracking-tighter mb-4">MIRCHI</h2>
          <p className="text-on-surface-variant text-sm leading-relaxed mb-6 max-w-xs">
            Forged in the underground. Surgical precision in every garment. Made in India for the unapologetic.
          </p>
          <div className="flex gap-3">
            {["public", "alternate_email", "language", "play_circle"].map((icn) => (
              <a key={icn} href="#" className="w-9 h-9 border border-white/10 hover:border-mirchi-red flex items-center justify-center text-on-surface-variant hover:text-mirchi-red transition-all">
                <span className="material-symbols-outlined text-[18px]">{icn}</span>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-white uppercase text-[11px] tracking-[0.2em] mb-6">Shop</h3>
          <ul className="flex flex-col gap-3 text-on-surface-variant text-sm">
            <li><Link to="/shop" className="hover:text-white">All Products</Link></li>
            <li><Link to="/new-arrivals" className="hover:text-white">New Arrivals</Link></li>
            <li><Link to="/best-sellers" className="hover:text-white">Bestsellers</Link></li>
            <li><Link to="/limited-drop" className="hover:text-white">Limited Drop</Link></li>
            <li><Link to="/bundles" className="hover:text-white">Bundle Deals</Link></li>
            <li><Link to="/sale" className="hover:text-white">Sale</Link></li>
            <li><Link to="/collections/anime" className="hover:text-white">Anime Collection</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-white uppercase text-[11px] tracking-[0.2em] mb-6">Help</h3>
          <ul className="flex flex-col gap-3 text-on-surface-variant text-sm">
            <li><Link to="/wholesale" className="hover:text-white">Wholesale (B2B)</Link></li>
            <li><Link to="/influencers" className="hover:text-white">Creator Program</Link></li>
            <li><Link to="/about" className="hover:text-white">About</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link to="/track" className="hover:text-white">Track Order</Link></li>
            <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
            <li><Link to="/shipping" className="hover:text-white">Shipping Policy</Link></li>
            <li><Link to="/returns" className="hover:text-white">Returns</Link></li>
            <li><Link to="/privacy" className="hover:text-white">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-white uppercase text-[11px] tracking-[0.2em] mb-6">Join the Lab</h3>
          <p className="text-on-surface-variant text-sm mb-5">Unlock early access to drops & secret pricing.</p>
          <div className="relative">
            <input
              type="email"
              placeholder="EMAIL ADDRESS"
              className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-3 text-white text-sm uppercase tracking-widest placeholder:text-on-surface-variant transition-colors"
              data-testid="footer-newsletter-input"
            />
            <button className="absolute right-0 top-1/2 -translate-y-1/2 text-mirchi-red hover:translate-x-1 transition-transform" data-testid="footer-newsletter-submit">
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {["VISA", "MC", "AMEX", "UPI", "COD"].map((p) => (
              <span key={p} className="px-2.5 py-1 border border-white/10 text-on-surface-variant text-[10px] font-bold tracking-widest">{p}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="container-mirchi py-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-3 text-on-surface-variant text-[10px] font-bold tracking-[0.2em] uppercase relative z-10">
        <span>© 2024 MIRCHI STREETWEAR INDIA. ALL RIGHTS RESERVED.</span>
        <span className="text-mirchi-red">SYSTEM STATUS: OPTIMIZED ●</span>
      </div>
    </footer>
  );
}
