import { Link, NavLink } from "react-router-dom";
import { useCart } from "../../contexts/CartContext";
import { cls } from "../../lib/api";

export default function BottomNav() {
  const { itemCount, setDrawerOpen } = useCart();
  const tabs = [
    { to: "/", icon: "home", label: "Home" },
    { to: "/shop", icon: "search", label: "Shop" },
    { to: "/limited-drop", icon: "local_fire_department", label: "Drops" },
    { to: "/profile", icon: "person", label: "Profile" },
  ];

  return (
    <div
      className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 glass-deep w-[92%] max-w-md rounded-full border border-white/10 px-3 py-2 flex justify-around items-center shadow-2xl"
      data-testid="bottom-nav"
    >
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.to === "/"}
          className={({ isActive }) =>
            cls(
              "flex flex-col items-center px-3 py-1.5 rounded-full transition-all",
              isActive ? "bg-mirchi-red text-white scale-105" : "text-on-surface-variant"
            )
          }
        >
          <span className="material-symbols-outlined text-[22px]">{t.icon}</span>
          <span className="font-bold text-[8px] tracking-widest uppercase mt-0.5">{t.label}</span>
        </NavLink>
      ))}
      <button
        onClick={() => setDrawerOpen(true)}
        className="relative flex flex-col items-center px-3 py-1.5 text-on-surface-variant"
        data-testid="bottom-cart-btn"
      >
        <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
        <span className="font-bold text-[8px] tracking-widest uppercase mt-0.5">Cart</span>
        {itemCount > 0 && (
          <span className="absolute top-0 right-0 bg-mirchi-red text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
            {itemCount}
          </span>
        )}
      </button>
    </div>
  );
}
