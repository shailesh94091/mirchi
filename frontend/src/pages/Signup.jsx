import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Signup() {
  const { signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(form.email, form.password, form.name);
      navigate("/profile");
    } catch (e) {
      setError(e.response?.data?.detail || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-mirchi py-16 grid grid-cols-1 md:grid-cols-2 gap-12 items-center min-h-[80vh]" data-testid="page-signup">
      <div className="hidden md:block relative">
        <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=80" alt="" className="w-full h-[600px] object-cover grayscale" />
        <div className="absolute inset-0 bg-gradient-to-tr from-mirchi-red/30 to-transparent" />
        <div className="absolute bottom-8 left-8">
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// JOIN THE LAB</p>
          <h2 className="font-display text-headline-lg text-white uppercase leading-tight">Forge<br />Your Identity.</h2>
        </div>
      </div>

      <div className="max-w-md mx-auto w-full">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// CREATE ACCOUNT</p>
        <h1 className="font-display text-headline-lg text-white uppercase mb-2">Sign Up.</h1>
        <p className="text-on-surface-variant mb-10">Early access to drops. Hidden pricing. Members-only releases.</p>

        <button onClick={loginWithGoogle} className="w-full border border-white/15 text-white py-4 font-bold uppercase tracking-widest text-xs hover:border-mirchi-red mb-5 flex items-center justify-center gap-3" data-testid="signup-google-btn">
          <span className="material-symbols-outlined">login</span>
          Continue with Google
        </button>

        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-on-surface-variant text-[10px] uppercase tracking-widest">Or with email</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Full Name</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} required className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-3 text-white" data-testid="signup-name" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Email</label>
            <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-3 text-white" data-testid="signup-email" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Password</label>
            <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} required minLength={6} className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-3 text-white" data-testid="signup-password" />
          </div>
          {error && <p className="text-mirchi-red text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-mirchi-red text-white py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow disabled:opacity-50" data-testid="signup-submit">
            {loading ? "Creating…" : "Forge Account"}
          </button>
        </form>

        <p className="text-on-surface-variant text-sm mt-6">
          Already in?{" "}
          <Link to="/login" className="text-mirchi-red font-bold uppercase tracking-widest text-xs underline-grow">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
