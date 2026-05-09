import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { formatINR } from "../lib/api";

const TIERS = [
  { name: "BRONZE", min: 0, commission: "10%", perks: ["Affiliate dashboard access", "Custom discount code", "Monthly payout"], accent: "border-white/15" },
  { name: "SILVER", min: 50, commission: "12.5%", perks: ["Priority support", "Early drop access", "Quarterly bonuses", "Featured on @mirchi.in"], accent: "border-white/30" },
  { name: "GOLD", min: 250, commission: "15%", perks: ["Custom collab drops", "Profit share on bundles", "VIP event invites", "Free unlimited samples"], accent: "border-mirchi-red/60" },
  { name: "ELITE", min: 1000, commission: "20%+", perks: ["Co-branded drop", "Royalty on signature pieces", "Dedicated account manager", "Equity discussion"], accent: "border-mirchi-red" },
];

const STATS = [
  { label: "Active Creators", value: "240+" },
  { label: "Avg Monthly Payout", value: "₹38K" },
  { label: "Lifetime Payouts", value: "₹4.2Cr" },
  { label: "Commission Tier", value: "Up to 20%" },
];

export default function Influencers() {
  const [drops, setDrops] = useState([]);
  const [appOpen, setAppOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", instagram: "", followers: "", pitch: "" });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.get("/products", { params: { collection: "limited", limit: 4 } }).then((r) => setDrops(r.data.items));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/notifications/influencer-application", form);
    } catch (_) {}
    setSubmitted(true);
  };

  return (
    <div data-testid="page-influencers">
      {/* Hero */}
      <section className="relative h-[80vh] flex items-center grain-overlay overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1492447166138-50c3889fccb1?w=1800&q=80" alt="" className="w-full h-full object-cover brightness-[0.3]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface" />
        </div>
        <div className="container-mirchi relative z-10">
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-4">// MIRCHI LAB — CREATOR PROGRAM</p>
          <h1 className="font-display text-display-lg text-white uppercase leading-none mb-6 max-w-3xl">
            Disrupt the<br />Algorithm.<br /><span className="text-mirchi-red">Get Paid.</span>
          </h1>
          <p className="text-on-surface-variant max-w-xl text-lg mb-10 leading-relaxed">
            Join India's most aggressive streetwear creator program. Up to 20% commission, custom drops, and royalties on signature pieces.
          </p>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => setAppOpen(true)} className="bg-mirchi-red text-white px-10 py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow" data-testid="apply-now-btn">Apply Now</button>
            <a href="#tiers" className="border border-white/20 text-white px-10 py-4 font-bold uppercase tracking-[0.2em] text-xs hover:border-white">View Tiers</a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container-mirchi grid grid-cols-2 md:grid-cols-4 gap-4 py-section-gap-sm border-b border-white/5">
        {STATS.map((s) => (
          <div key={s.label} className="bg-surface-container border border-white/5 p-6 text-center">
            <p className="font-display text-3xl md:text-4xl text-mirchi-red font-extrabold">{s.value}</p>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold mt-2">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Tiers */}
      <section id="tiers" className="container-mirchi py-section-gap-sm">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// COMMISSION ARCHITECTURE</p>
        <h2 className="font-display text-headline-lg text-white uppercase mb-12">Tier Structure</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TIERS.map((t) => (
            <div key={t.name} className={`bg-surface-container border ${t.accent} p-7 flex flex-col`} data-testid={`tier-${t.name.toLowerCase()}`}>
              <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold mb-3">{t.min}K+ Followers</p>
              <h3 className="font-display text-3xl text-white uppercase font-extrabold mb-2">{t.name}</h3>
              <p className="font-display text-2xl text-mirchi-red font-bold mb-6">{t.commission}</p>
              <ul className="space-y-2 mb-6 flex-1">
                {t.perks.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-on-surface-variant text-sm">
                    <span className="material-symbols-outlined text-mirchi-red text-[16px] mt-0.5">check_circle</span>
                    {p}
                  </li>
                ))}
              </ul>
              <button onClick={() => setAppOpen(true)} className="w-full border border-white/15 hover:border-mirchi-red text-white py-3 font-bold uppercase tracking-widest text-xs">Apply</button>
            </div>
          ))}
        </div>
      </section>

      {/* Active drops */}
      {drops.length > 0 && (
        <section className="bg-surface-container-lowest py-section-gap-sm grain-overlay relative">
          <div className="container-mirchi relative z-10">
            <div className="flex justify-between items-end mb-12">
              <div>
                <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// HIGH-VELOCITY DROPS</p>
                <h2 className="font-display text-headline-md text-white uppercase">Drops You Can Promote</h2>
              </div>
              <Link to="/limited-drop" className="hidden sm:inline underline-grow text-white font-bold uppercase tracking-widest text-[11px]">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-gutter">
              {drops.slice(0, 4).map((p) => (
                <Link key={p.product_id} to={`/product/${p.slug}`} className="bg-surface-container border border-white/5 group">
                  <div className="aspect-[3/4] overflow-hidden">
                    <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <div className="p-4">
                    <p className="font-display text-sm uppercase font-bold text-white line-clamp-1">{p.name}</p>
                    <p className="text-mirchi-red font-bold mt-1">{formatINR(p.price)} · 15% commission</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container-mirchi py-section-gap-sm text-center">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// FORGE THE FUTURE</p>
        <h2 className="font-display text-headline-lg text-white uppercase mb-6">Ready to Disrupt?</h2>
        <p className="text-on-surface-variant max-w-2xl mx-auto mb-8">Apply in 60 seconds. We'll review and respond within 48 hours.</p>
        <button onClick={() => setAppOpen(true)} className="bg-mirchi-red text-white px-12 py-5 font-bold uppercase tracking-[0.2em] text-sm mirchi-glow" data-testid="cta-apply-btn">Submit Application</button>
      </section>

      {/* Application modal */}
      {appOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setAppOpen(false)} />
          <div className="relative w-full max-w-lg glass-deep border border-white/10 p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-2">// JOIN THE LAB</p>
                <h3 className="font-display text-2xl text-white uppercase">Creator Application</h3>
              </div>
              <button onClick={() => setAppOpen(false)} className="text-on-surface-variant hover:text-mirchi-red"><span className="material-symbols-outlined">close</span></button>
            </div>
            {submitted ? (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-mirchi-red text-6xl mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <h4 className="font-display text-xl text-white uppercase mb-2">Submitted.</h4>
                <p className="text-on-surface-variant">We'll respond within 48 hours via email.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                {[
                  ["name", "Full Name", "text"],
                  ["email", "Email", "email"],
                  ["instagram", "Instagram Handle", "text"],
                  ["followers", "Total Followers (k)", "number"],
                ].map(([k, l, t]) => (
                  <div key={k}>
                    <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">{l}</label>
                    <input type={t} required value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-2.5 text-white" data-testid={`influencer-${k}`} />
                  </div>
                ))}
                <div>
                  <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Why MIRCHI?</label>
                  <textarea required value={form.pitch} onChange={(e) => setForm({ ...form, pitch: e.target.value })} rows={3} className="w-full bg-surface-container border border-white/10 focus:border-mirchi-red outline-none p-3 text-white text-sm" />
                </div>
                <button type="submit" className="w-full bg-mirchi-red text-white py-3.5 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow" data-testid="submit-influencer-app">Submit Application</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
