import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = await login(email, password);
      navigate(u.role === "admin" ? "/admin" : "/profile");
    } catch (e) {
      setError(e.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-mirchi py-16 grid grid-cols-1 md:grid-cols-2 gap-12 items-center min-h-[80vh]" data-testid="page-login">
      <div className="hidden md:block relative">
        <img src="https://images.unsplash.com/photo-1492447166138-50c3889fccb1?w=900&q=80" alt="" className="w-full h-[600px] object-cover grayscale" />
        <div className="absolute inset-0 bg-gradient-to-tr from-mirchi-red/30 to-transparent" />
        <div className="absolute bottom-8 left-8">
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// MIRCHI COLLECTIVE</p>
          <h2 className="font-display text-headline-lg text-white uppercase leading-tight">Welcome<br />Back.</h2>
        </div>
      </div>

      <div className="max-w-md mx-auto w-full">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// SIGN IN</p>
        <h1 className="font-display text-headline-lg text-white uppercase mb-2">Enter the<br />Lab.</h1>
        <p className="text-on-surface-variant mb-10">Members get drops first. Track orders, save the wishlist.</p>

        <button onClick={loginWithGoogle} className="w-full border border-white/15 text-white py-4 font-bold uppercase tracking-widest text-xs hover:border-mirchi-red mb-5 flex items-center justify-center gap-3" data-testid="login-google-btn">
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
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-3 text-white" data-testid="login-email" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-3 text-white" data-testid="login-password" />
          </div>
          {error && <p className="text-mirchi-red text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-mirchi-red text-white py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow disabled:opacity-50" data-testid="login-submit">
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="text-on-surface-variant text-sm mt-6">
          New here?{" "}
          <Link to="/signup" className="text-mirchi-red font-bold uppercase tracking-widest text-xs underline-grow">Create Account</Link>
        </p>
        <p className="text-on-surface-variant text-[11px] mt-8 uppercase tracking-widest">Demo: demo@mirchi.in / Demo@1234</p>
      </div>
    </div>
  );
}
