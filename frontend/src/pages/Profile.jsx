import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api, { formatINR } from "../lib/api";

export default function Profile() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  if (!user) return null;

  return (
    <div className="container-mirchi py-12" data-testid="page-profile">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// MIRCHI COLLECTIVE — MEMBER #{user.user_id?.slice(-6).toUpperCase()}</p>
      <h1 className="font-display text-headline-lg text-white uppercase mb-2">{user.name}</h1>
      <p className="text-on-surface-variant mb-10">{user.email}</p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-10">
        <Stat label="Loyalty Points" value={user.loyalty_points || 0} accent suffix="pts · 1 pt = ₹1" />
        <Stat label="Wishlist" value={user.wishlist?.length || 0} />
        <Stat label="Tier" value={(user.loyalty_points || 0) >= 1000 ? "GOLD" : (user.loyalty_points || 0) >= 250 ? "SILVER" : "STREET"} />
        <Stat label="Member Since" value={new Date(user.created_at).getFullYear()} />
      </div>

      <div className="flex flex-wrap gap-2 md:gap-4 border-b border-white/10 mb-8">
        {[
          ["", "Overview"],
          ["orders", "My Orders"],
          ["wishlist", "Wishlist"],
          ["loyalty", "Loyalty"],
          ["addresses", "Addresses"],
        ].map(([p, l]) => (
          <NavLink
            key={p}
            to={`/profile/${p}`}
            end={p === ""}
            className={({ isActive }) =>
              `pb-3 px-1 font-bold uppercase tracking-[0.2em] text-[11px] border-b-2 ${isActive ? "border-mirchi-red text-white" : "border-transparent text-on-surface-variant hover:text-white"}`
            }
            data-testid={`tab-profile-${p || "overview"}`}
          >
            {l}
          </NavLink>
        ))}
        <button onClick={async () => { await logout(); navigate("/"); }} className="ml-auto text-on-surface-variant hover:text-mirchi-red text-[11px] uppercase tracking-widest font-bold" data-testid="profile-logout">
          Logout
        </button>
      </div>

      <Outlet />
    </div>
  );
}

const Stat = ({ label, value, accent = false, suffix = null }) => (
  <div className={`bg-surface-container border ${accent ? "border-mirchi-red/40" : "border-white/5"} p-5`}>
    <p className="text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">{label}</p>
    <p className={`font-display text-2xl font-bold ${accent ? "text-mirchi-red" : "text-white"}`}>{value}</p>
    {suffix && <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{suffix}</p>}
  </div>
);

export function ProfileOverview() {
  const { user } = useAuth();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-surface-container border border-white/5 p-6">
        <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-4">Account</h3>
        <Row k="Name" v={user.name} />
        <Row k="Email" v={user.email} />
        <Row k="Phone" v={user.phone || "—"} />
        <Row k="Auth" v={user.auth_provider} />
      </div>
      <div className="bg-surface-container border border-white/5 p-6">
        <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-4">Quick Links</h3>
        <ul className="space-y-3">
          <Link to="/profile/orders" className="flex justify-between items-center text-on-surface-variant hover:text-mirchi-red"><span>My Orders</span><span className="material-symbols-outlined">arrow_forward</span></Link>
          <Link to="/profile/wishlist" className="flex justify-between items-center text-on-surface-variant hover:text-mirchi-red"><span>Wishlist</span><span className="material-symbols-outlined">arrow_forward</span></Link>
          <Link to="/track" className="flex justify-between items-center text-on-surface-variant hover:text-mirchi-red"><span>Track Order</span><span className="material-symbols-outlined">arrow_forward</span></Link>
          <Link to="/contact" className="flex justify-between items-center text-on-surface-variant hover:text-mirchi-red"><span>Help</span><span className="material-symbols-outlined">arrow_forward</span></Link>
        </ul>
      </div>
    </div>
  );
}
const Row = ({ k, v }) => (
  <div className="flex justify-between py-2 border-b border-white/5 last:border-b-0">
    <span className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">{k}</span>
    <span className="text-white text-sm">{v}</span>
  </div>
);

export function ProfileOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get("/orders").then((r) => setOrders(r.data.orders)).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <p className="text-on-surface-variant">Loading…</p>;
  if (orders.length === 0) return (
    <div className="text-center py-16">
      <p className="text-white font-display uppercase text-xl mb-3">No orders yet</p>
      <Link to="/shop" className="bg-mirchi-red text-white px-8 py-3.5 font-bold uppercase tracking-widest text-xs">Start Shopping</Link>
    </div>
  );
  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <div key={o.order_id} className="bg-surface-container border border-white/5 p-5">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-on-surface-variant">Order ID</p>
              <p className="font-display text-mirchi-red font-bold">{o.order_id}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-on-surface-variant">Status</p>
              <p className="text-white font-bold uppercase text-sm">{o.fulfillment_status.replace(/_/g, " ")}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-on-surface-variant">Total</p>
              <p className="text-white font-bold">{formatINR(o.total)}</p>
            </div>
            <Link to={`/track?id=${o.order_id}`} className="bg-mirchi-red text-white px-5 py-2.5 font-bold uppercase tracking-widest text-[11px]" data-testid={`track-order-${o.order_id}`}>Track</Link>
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {o.items.slice(0, 4).map((it, i) => (
              <div key={i} className="w-14 h-16 bg-surface-container-low overflow-hidden flex-shrink-0">
                <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProfileWishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get("/wishlist").then((r) => setItems(r.data.items)).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <p className="text-on-surface-variant">Loading…</p>;
  if (items.length === 0) return (
    <div className="text-center py-16">
      <p className="text-white font-display uppercase text-xl mb-3">Wishlist is empty</p>
      <Link to="/shop" className="bg-mirchi-red text-white px-8 py-3.5 font-bold uppercase tracking-widest text-xs">Browse Drops</Link>
    </div>
  );
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-gutter">
      {items.map((p) => (
        <Link key={p.product_id} to={`/product/${p.slug}`} className="bg-surface-container border border-white/5 group">
          <div className="aspect-[3/4] overflow-hidden">
            <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          </div>
          <div className="p-4">
            <p className="text-white font-bold uppercase text-sm leading-tight">{p.name}</p>
            <p className="text-mirchi-red font-bold mt-1">{formatINR(p.price)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function ProfileAddresses() {
  const { user } = useAuth();
  const [list, setList] = useState(user?.addresses || []);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", line1: "", city: "", state: "Maharashtra", pincode: "", country: "India", is_default: false });

  const add = async () => {
    try {
      const r = await api.post("/account/addresses", form);
      setList(r.data.addresses);
      setAdding(false);
      setForm({ full_name: "", phone: "", line1: "", city: "", state: "Maharashtra", pincode: "", country: "India", is_default: false });
    } catch (_) {}
  };

  return (
    <div>
      <button onClick={() => setAdding((v) => !v)} className="bg-mirchi-red text-white px-6 py-3 font-bold uppercase tracking-widest text-xs mb-6" data-testid="add-address-btn">{adding ? "Cancel" : "+ Add Address"}</button>
      {adding && (
        <div className="bg-surface-container border border-white/5 p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {["full_name", "phone", "line1", "city", "pincode"].map((k) => (
            <input key={k} placeholder={k.replace("_", " ").toUpperCase()} value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} className="bg-transparent border-b border-white/15 py-2 text-white outline-none focus:border-mirchi-red" />
          ))}
          <button onClick={add} className="bg-mirchi-red text-white py-3 font-bold uppercase tracking-widest text-xs md:col-span-2" data-testid="save-address-btn">Save Address</button>
        </div>
      )}
      {list.length === 0 ? <p className="text-on-surface-variant">No addresses saved.</p> : (
        <div className="space-y-3">
          {list.map((a) => (
            <div key={a.address_id} className="bg-surface-container border border-white/5 p-5">
              <p className="text-white font-bold uppercase tracking-widest text-sm">{a.full_name}</p>
              <p className="text-on-surface-variant text-sm">{a.line1}, {a.city}, {a.state} — {a.pincode}</p>
              <p className="text-on-surface-variant text-[11px] uppercase tracking-widest mt-1">📞 {a.phone}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfileLoyalty() {
  const [data, setData] = useState({ points: 0, history: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get("/account/loyalty").then((r) => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <p className="text-on-surface-variant">Loading…</p>;
  return (
    <div className="space-y-6" data-testid="profile-loyalty">
      <div className="bg-surface-container border border-mirchi-red/40 p-8 text-center">
        <p className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold mb-2">Available Balance</p>
        <p className="font-display text-6xl text-mirchi-red font-extrabold">{data.points}</p>
        <p className="text-[11px] uppercase tracking-widest text-white font-bold mt-1">{data.points} pts · {`₹${data.points}`} REDEEMABLE</p>
        <p className="text-on-surface-variant text-sm mt-4 max-w-md mx-auto">Earn 1% back on every order. Redeem at checkout up to 50% of subtotal. 1 pt = ₹1.</p>
        <Link to="/shop" className="mt-6 inline-block bg-mirchi-red text-white px-8 py-3 font-bold uppercase tracking-widest text-xs mirchi-glow">Shop & Earn</Link>
      </div>
      <div className="bg-surface-container border border-white/5 p-6">
        <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-4">History</h3>
        {data.history.length === 0 ? <p className="text-on-surface-variant text-sm">No activity yet. Place an order to start earning.</p> : (
          <ul className="divide-y divide-white/5">
            {data.history.map((h, i) => (
              <li key={i} className="py-3 flex justify-between items-center">
                <div>
                  <p className="text-white text-sm font-bold uppercase tracking-widest">{h.type === "earn" ? "EARNED" : "REDEEMED"}</p>
                  <p className="text-on-surface-variant text-[11px]">{h.description}</p>
                </div>
                <span className={`font-display font-bold text-lg ${h.amount > 0 ? "text-green-400" : "text-mirchi-red"}`}>
                  {h.amount > 0 ? "+" : ""}{h.amount} pts
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

