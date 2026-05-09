import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

const TIERS = [
  { name: "STARTER", min: 25, discount: "20%", advance: "30%", credit: "₹0", color: "border-white/15" },
  { name: "GROWTH", min: 100, discount: "30%", advance: "20%", credit: "₹50K", color: "border-white/30" },
  { name: "ENTERPRISE", min: 500, discount: "40%", advance: "0%", credit: "₹2L", color: "border-mirchi-red/60" },
  { name: "FRANCHISE", min: 2000, discount: "50%", advance: "Custom", credit: "₹10L+", color: "border-mirchi-red" },
];

export default function Wholesale() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("apply");
  const [form, setForm] = useState({
    business_name: "", contact_name: "", email: "", phone: "",
    gst: "", city: "", monthly_volume: "", current_brands: "", message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post("/notifications/wholesale-application", form); } catch (_) {}
    setSubmitted(true);
  };

  return (
    <div data-testid="page-wholesale">
      {/* Hero */}
      <section className="relative py-section-gap-sm grain-overlay overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1800&q=80" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-surface" />
        </div>
        <div className="container-mirchi relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-4">// B2B / RETAILER PORTAL</p>
            <h1 className="font-display text-display-lg text-white uppercase leading-none mb-6">
              Stock<br />MIRCHI.<br /><span className="text-mirchi-red">Lock In Margins.</span>
            </h1>
            <p className="text-on-surface-variant text-lg mb-8 max-w-md leading-relaxed">
              Up to 50% off retail. Made-to-order from 25 pieces. Pan-India delivery. Custom drops for your store.
            </p>
            <div className="flex gap-4">
              <button onClick={() => setTab("apply")} className="bg-mirchi-red text-white px-8 py-3.5 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow" data-testid="wholesale-apply-tab">Apply</button>
              <button onClick={() => setTab("how")} className="border border-white/15 text-white px-8 py-3.5 font-bold uppercase tracking-[0.2em] text-xs hover:border-white" data-testid="wholesale-how-tab">How It Works</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[["Min Order", "25 pcs"], ["Lead Time", "7-14 days"], ["Margin", "Up to 50%"], ["Cities", "Pan-India"]].map(([l, v]) => (
              <div key={l} className="bg-surface-container border border-white/5 p-5">
                <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold mb-2">{l}</p>
                <p className="font-display text-2xl text-white font-bold">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tiers */}
      <section className="container-mirchi py-section-gap-sm">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// PRICING ARCHITECTURE</p>
        <h2 className="font-display text-headline-lg text-white uppercase mb-12">Volume Tiers</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold border-b border-white/10">
                <th className="text-left py-4 px-4">Tier</th>
                <th className="text-left py-4 px-4">Min Pieces / Order</th>
                <th className="text-left py-4 px-4">Wholesale Discount</th>
                <th className="text-left py-4 px-4">Advance Payment</th>
                <th className="text-left py-4 px-4">Credit Line</th>
              </tr>
            </thead>
            <tbody>
              {TIERS.map((t) => (
                <tr key={t.name} className={`border-b ${t.color} text-sm`} data-testid={`wholesale-tier-${t.name.toLowerCase()}`}>
                  <td className="py-5 px-4 font-display font-extrabold text-white text-lg uppercase">{t.name}</td>
                  <td className="py-5 px-4 text-white">{t.min}+</td>
                  <td className="py-5 px-4 text-mirchi-red font-bold text-lg">{t.discount}</td>
                  <td className="py-5 px-4 text-on-surface-variant">{t.advance}</td>
                  <td className="py-5 px-4 text-white font-bold">{t.credit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-surface-container-lowest py-section-gap-sm grain-overlay relative">
        <div className="container-mirchi relative z-10">
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// PROCESS</p>
          <h2 className="font-display text-headline-md text-white uppercase mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              ["01", "Apply", "Submit your retail business details. We respond in 48 hours."],
              ["02", "Approval", "Get your wholesale tier + dedicated account manager."],
              ["03", "Order", "Browse the wholesale catalog. Mix & match across drops."],
              ["04", "Print & Ship", "Made-to-order in 7-14 days. Direct ship to your store."],
            ].map(([n, t, d]) => (
              <div key={n} className="bg-surface-container border border-white/5 p-6">
                <p className="font-display text-3xl text-mirchi-red font-extrabold mb-3">{n}</p>
                <p className="text-white font-bold uppercase tracking-widest text-sm mb-2">{t}</p>
                <p className="text-on-surface-variant text-sm leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section className="container-mirchi py-section-gap-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          <div>
            <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// JOIN THE NETWORK</p>
            <h2 className="font-display text-headline-md text-white uppercase mb-6 leading-tight">Become a<br />MIRCHI Retailer.</h2>
            <ul className="space-y-3 text-on-surface-variant">
              {["Up to 50% wholesale margin", "Custom store-exclusive drops", "Dedicated account manager", "GST invoicing & compliance", "Fast Shiprocket / Delhivery delivery", "Marketing assets & lookbooks"].map((p) => (
                <li key={p} className="flex items-start gap-3 text-sm">
                  <span className="material-symbols-outlined text-mirchi-red text-[18px] mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-surface-container border border-white/10 p-6 md:p-8">
            {submitted ? (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-mirchi-red text-6xl mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <h4 className="font-display text-2xl text-white uppercase mb-3">Application Received</h4>
                <p className="text-on-surface-variant mb-6">Our wholesale team will reach out within 48 hours with onboarding details and your dedicated account manager.</p>
                <button onClick={() => navigate("/")} className="bg-mirchi-red text-white px-8 py-3 font-bold uppercase tracking-widest text-xs">Back to Home</button>
              </div>
            ) : (
              <>
                <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-6">Application Form</h3>
                <form onSubmit={submit} className="space-y-4" data-testid="wholesale-form">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      ["business_name", "Business Name *"],
                      ["contact_name", "Your Name *"],
                      ["email", "Email *"],
                      ["phone", "Phone *"],
                      ["gst", "GST Number"],
                      ["city", "City *"],
                      ["monthly_volume", "Expected Monthly Volume (pcs) *"],
                      ["current_brands", "Current Brands Stocked"],
                    ].map(([k, l]) => (
                      <div key={k}>
                        <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">{l}</label>
                        <input
                          required={l.includes("*")}
                          value={form[k]}
                          onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                          className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-2.5 text-white text-sm"
                          data-testid={`wholesale-${k}`}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Notes (optional)</label>
                    <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} className="w-full bg-surface-container-low border border-white/10 focus:border-mirchi-red outline-none p-3 text-white text-sm" />
                  </div>
                  <button type="submit" className="w-full bg-mirchi-red text-white py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow" data-testid="submit-wholesale">Submit Application</button>
                  <p className="text-on-surface-variant text-[10px] uppercase tracking-widest text-center">Approved in 48 hours · Pan-India support</p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
