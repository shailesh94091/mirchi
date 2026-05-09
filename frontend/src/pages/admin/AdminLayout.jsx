import { Outlet, NavLink, useNavigate, Navigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import api, { formatINR } from "../../lib/api";

export function AdminLogin() {
  const { adminLogin, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@mirchi.in");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user?.role === "admin") return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await adminLogin(email, password);
      navigate("/admin");
    } catch (e) {
      setError(e.response?.data?.detail || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-lowest flex items-center justify-center p-6 grain-overlay" data-testid="admin-login">
      <div className="w-full max-w-md">
        <Link to="/" className="block text-center font-display text-3xl text-mirchi-red font-extrabold tracking-tighter mb-2">MIRCHI</Link>
        <p className="text-center text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// COMMAND CENTER</p>
        <h1 className="font-display text-3xl text-white uppercase text-center mb-10">Admin Access</h1>
        <form onSubmit={submit} className="bg-surface-container border border-white/10 p-8 space-y-5">
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-2.5 text-white" data-testid="admin-email" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-2.5 text-white" data-testid="admin-password" />
          </div>
          {error && <p className="text-mirchi-red text-sm">{error}</p>}
          <button type="submit" className="w-full bg-mirchi-red text-white py-3.5 font-bold uppercase tracking-widest text-xs mirchi-glow" data-testid="admin-login-btn">Sign In</button>
        </form>
        <p className="text-center text-on-surface-variant text-[11px] uppercase tracking-widest mt-6">admin@mirchi.in / Mirchi@2024</p>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) return null;
  if (!user || user.role !== "admin") return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-surface-container-lowest text-white grain-overlay" data-testid="admin-layout">
      <aside className="fixed left-0 top-0 bottom-0 w-60 bg-black/60 backdrop-blur-xl border-r border-white/10 hidden md:flex flex-col">
        <Link to="/admin" className="px-6 py-6 border-b border-white/10">
          <p className="font-display text-2xl text-mirchi-red font-extrabold tracking-tighter">MIRCHI</p>
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Command Center</p>
        </Link>
        <nav className="flex-1 py-4 space-y-1 px-3">
          {[
            ["", "dashboard", "Dashboard"],
            ["orders", "receipt_long", "Orders"],
            ["products", "inventory_2", "Products"],
            ["customers", "groups", "Customers"],
          ].map(([p, icn, l]) => (
            <NavLink
              key={p}
              to={`/admin/${p}`}
              end={p === ""}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded font-bold uppercase tracking-widest text-[11px] transition-all ${isActive ? "bg-mirchi-red text-white" : "text-on-surface-variant hover:bg-white/5 hover:text-white"}`
              }
              data-testid={`admin-nav-${p || "dashboard"}`}
            >
              <span className="material-symbols-outlined text-[20px]">{icn}</span>
              {l}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="text-white text-sm font-bold">{user.name}</p>
          <p className="text-on-surface-variant text-[11px] mb-3">{user.email}</p>
          <div className="flex gap-2">
            <Link to="/" className="flex-1 text-center border border-white/10 py-2 text-[10px] uppercase tracking-widest font-bold hover:border-white">Storefront</Link>
            <button onClick={async () => { await logout(); navigate("/admin/login"); }} className="flex-1 bg-mirchi-red text-white py-2 text-[10px] uppercase tracking-widest font-bold" data-testid="admin-logout">Logout</button>
          </div>
        </div>
      </aside>
      <main className="md:ml-60 p-6 md:p-10">
        <Outlet />
      </main>
    </div>
  );
}
