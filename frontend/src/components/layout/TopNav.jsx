import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { cls } from "../../lib/api";

export default function TopNav() {
  const { user, logout } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cls(
        "fixed top-0 w-full z-50 transition-all duration-300",
        scrolled
          ? "bg-surface-container/85 backdrop-blur-xl border-b border-white/10"
          : "bg-surface-container/40 backdrop-blur-md border-b border-white/5"
      )}
      data-testid="top-nav"
    >
      {/* Promo strip */}
      <div className="w-full bg-mirchi-red text-white text-center py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] overflow-hidden">
        <div className="ticker-track whitespace-nowrap">
          <span>FREE SHIPPING ON ORDERS ABOVE ₹1499 ⚡</span>
          <span>COD AVAILABLE PAN INDIA ⚡</span>
          <span>NEW DROP — RONIN OVERSIZED TEE 🔥</span>
          <span>LIMITED 500 PIECES NO RESTOCKS ⚡</span>
          <span>FREE SHIPPING ON ORDERS ABOVE ₹1499 ⚡</span>
          <span>COD AVAILABLE PAN INDIA ⚡</span>
          <span>NEW DROP — RONIN OVERSIZED TEE 🔥</span>
        </div>
      </div>

      <nav className="container-mirchi flex items-center justify-between h-16 md:h-20" data-testid="top-nav-inner">
        {/* Left: Logo + Desktop nav */}
        <div className="flex items-center gap-10 md:gap-14">
          <Link to="/" className="font-display text-2xl md:text-[28px] font-extrabold tracking-tighter text-mirchi-red" data-testid="logo-link">
            MIRCHI
          </Link>
          <div className="hidden lg:flex items-center gap-8">
            {[
              ["Shop", "/shop"],
              ["New", "/new-arrivals"],
              ["Drops", "/limited-drop"],
              ["Bundles", "/bundles"],
              ["Anime", "/collections/anime"],
              ["Sale", "/sale"],
              ["Track", "/track"],
            ].map(([label, to]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cls(
                    "font-bold uppercase text-[12px] tracking-[0.18em] transition-colors duration-200",
                    isActive ? "text-mirchi-red border-b-2 border-mirchi-red pb-1" : "text-on-surface-variant hover:text-white"
                  )
                }
                data-testid={`nav-${label.toLowerCase()}`}
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Right: Search, Cart, Profile */}
        <div className="flex items-center gap-3 md:gap-5">
          <button
            onClick={() => navigate("/shop")}
            className="text-on-surface-variant hover:text-mirchi-red transition-colors p-2"
            data-testid="search-btn"
            aria-label="Search"
          >
            <span className="material-symbols-outlined">search</span>
          </button>

          <button
            onClick={() => setDrawerOpen(true)}
            className="relative text-on-surface-variant hover:text-mirchi-red transition-colors p-2"
            data-testid="cart-btn"
            aria-label="Cart"
          >
            <span className="material-symbols-outlined">shopping_bag</span>
            {itemCount > 0 && (
              <span className="absolute -top-0 -right-0 bg-mirchi-red text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {itemCount}
              </span>
            )}
          </button>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen((v) => !v)}
              className="text-on-surface-variant hover:text-mirchi-red transition-colors p-2"
              data-testid="profile-btn"
              aria-label="Profile"
            >
              <span className="material-symbols-outlined">person</span>
            </button>
            {profileOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-56 glass-deep border border-white/10 py-2 z-50"
                onMouseLeave={() => setProfileOpen(false)}
                data-testid="profile-menu"
              >
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-white/5">
                      <p className="text-white font-bold text-sm uppercase">{user.name}</p>
                      <p className="text-on-surface-variant text-xs truncate">{user.email}</p>
                    </div>
                    <Link to="/profile" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-white/5 text-white" data-testid="menu-profile">My Profile</Link>
                    <Link to="/profile/orders" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-white/5 text-white" data-testid="menu-orders">My Orders</Link>
                    <Link to="/profile/wishlist" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-white/5 text-white" data-testid="menu-wishlist">Wishlist</Link>
                    {user.role === "admin" && (
                      <Link to="/admin" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-white/5 text-mirchi-red font-bold" data-testid="menu-admin">Admin Panel</Link>
                    )}
                    <button
                      onClick={async () => { await logout(); setProfileOpen(false); navigate("/"); }}
                      className="block w-full text-left px-4 py-2 text-sm hover:bg-white/5 text-white"
                      data-testid="menu-logout"
                    >Logout</button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-white/5 text-white" data-testid="menu-login">Login</Link>
                    <Link to="/signup" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-white/5 text-white" data-testid="menu-signup">Create Account</Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile menu */}
          <button
            className="lg:hidden text-on-surface-variant hover:text-mirchi-red p-2"
            onClick={() => setMenuOpen(true)}
            aria-label="Menu"
            data-testid="mobile-menu-btn"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
        </div>
      </nav>

      {/* Mobile menu drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" data-testid="mobile-menu">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-[80%] max-w-sm glass-deep p-8 overflow-y-auto">
            <div className="flex justify-between items-center mb-10">
              <span className="font-display text-2xl text-mirchi-red font-extrabold">MIRCHI</span>
              <button onClick={() => setMenuOpen(false)} className="text-white p-2" data-testid="mobile-menu-close">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <nav className="flex flex-col gap-6">
              {[
                ["Shop", "/shop"],
                ["New Arrivals", "/new-arrivals"],
                ["Limited Drop", "/limited-drop"],
                ["Anime", "/collections/anime"],
                ["Bestsellers", "/best-sellers"],
                ["Sale", "/sale"],
                ["Track Order", "/track"],
                ["About", "/about"],
                ["Wholesale", "/wholesale"],
                ["Influencers", "/influencers"],
                ["Contact", "/contact"],
              ].map(([label, to]) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="font-display text-2xl uppercase font-bold text-white hover:text-mirchi-red transition-colors"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-12 pt-8 border-t border-white/10">
              {user ? (
                <>
                  <p className="text-white font-bold uppercase text-sm">{user.name}</p>
                  <p className="text-on-surface-variant text-xs mb-4">{user.email}</p>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="block py-2 text-on-surface-variant">Profile</Link>
                  <Link to="/profile/orders" onClick={() => setMenuOpen(false)} className="block py-2 text-on-surface-variant">My Orders</Link>
                  {user.role === "admin" && (
                    <Link to="/admin" onClick={() => setMenuOpen(false)} className="block py-2 text-mirchi-red font-bold">Admin Panel</Link>
                  )}
                  <button onClick={async () => { await logout(); setMenuOpen(false); }} className="block py-2 text-on-surface-variant">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-2 text-white font-bold uppercase">Login</Link>
                  <Link to="/signup" onClick={() => setMenuOpen(false)} className="block py-2 text-mirchi-red font-bold uppercase">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
