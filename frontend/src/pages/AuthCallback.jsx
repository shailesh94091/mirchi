import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
export default function AuthCallback() {
  const navigate = useNavigate();
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const hash = window.location.hash || "";
    const m = hash.match(/session_id=([^&]+)/);
    if (!m) {
      navigate("/login");
      return;
    }
    const sessionId = m[1];
    (async () => {
      try {
        const r = await api.post("/auth/google/session", { session_id: sessionId });
        // Also store as token for axios interceptor (backend cookie also set)
        if (r.data.session_token) {
          localStorage.setItem("mirchi_token", r.data.session_token);
        }
        const role = r.data.user?.role || "customer";
        // Clean URL hash before navigating
        window.history.replaceState(null, "", window.location.pathname);
        navigate(role === "admin" ? "/admin" : "/profile", { state: { user: r.data.user } });
      } catch (e) {
        navigate("/login?err=oauth");
      }
    })();
  }, [navigate]);

  return (
    <div className="container-mirchi py-32 text-center min-h-[60vh] flex flex-col items-center justify-center" data-testid="page-auth-callback">
      <div className="flex gap-1.5 mb-6">
        {[0,1,2].map((i) => <span key={i} className="w-3 h-3 bg-mirchi-red rounded-full animate-pulse" style={{ animationDelay: `${i*0.2}s` }} />)}
      </div>
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-2">// SECURING SESSION</p>
      <h1 className="font-display text-headline-md text-white uppercase">Forging Identity…</h1>
    </div>
  );
}
