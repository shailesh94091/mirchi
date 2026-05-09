import { useState } from "react";
import api from "../lib/api";

export default function SizeRecommender({ productSlug, sizes, onPicked }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ height: "175", weight: "70", fit: "regular" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const recommend = async () => {
    setLoading(true);
    setResult(null);
    try {
      const r = await api.post("/ai/size-recommend", {
        product_slug: productSlug,
        height_cm: parseFloat(form.height),
        weight_kg: parseFloat(form.weight),
        fit_preference: form.fit,
        available_sizes: sizes,
      });
      setResult(r.data);
    } catch (e) {
      setResult({ size: sizes[Math.floor(sizes.length / 2)], confidence: 0.5, reasoning: "Connection issue — defaulting to mid-size." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-on-surface-variant hover:text-mirchi-red text-[11px] uppercase tracking-widest underline-grow font-bold" data-testid="size-recommender-btn">
        <span className="material-symbols-outlined text-[14px] text-mirchi-red">auto_awesome</span>
        AI Size Help
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-md glass-deep border border-white/10 p-6">
            <div className="flex justify-between items-start mb-5">
              <div>
                <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-1">// AI SIZE ASSISTANT</p>
                <h3 className="font-display text-xl text-white uppercase">Find Your Fit</h3>
              </div>
              <button onClick={() => setOpen(false)} className="text-on-surface-variant hover:text-mirchi-red"><span className="material-symbols-outlined">close</span></button>
            </div>

            {!result ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Height (cm)</label>
                    <input type="number" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} className="w-full bg-surface-container-low border border-white/10 focus:border-mirchi-red outline-none p-3 text-white" data-testid="size-height" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Weight (kg)</label>
                    <input type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className="w-full bg-surface-container-low border border-white/10 focus:border-mirchi-red outline-none p-3 text-white" data-testid="size-weight" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Fit Preference</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["tight", "regular", "oversized"].map((f) => (
                      <button key={f} onClick={() => setForm({ ...form, fit: f })} className={`py-2.5 border text-xs uppercase tracking-widest font-bold ${form.fit === f ? "border-mirchi-red text-white bg-mirchi-red/20" : "border-white/15 text-on-surface-variant hover:border-white"}`}>{f}</button>
                    ))}
                  </div>
                </div>
                <button onClick={recommend} disabled={loading} className="w-full bg-mirchi-red text-white py-3.5 font-bold uppercase tracking-widest text-xs mirchi-glow disabled:opacity-50" data-testid="get-size-rec-btn">
                  {loading ? "Calibrating…" : "Get Recommendation"}
                </button>
              </div>
            ) : (
              <div className="text-center py-2">
                <p className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold mb-2">RECOMMENDED SIZE</p>
                <p className="font-display text-7xl text-mirchi-red font-extrabold mb-3">{result.size}</p>
                <p className="text-on-surface-variant text-sm leading-relaxed mb-2">{result.reasoning}</p>
                {result.confidence && (
                  <div className="flex items-center justify-center gap-2 mb-6">
                    <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Confidence</span>
                    <div className="w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-mirchi-red" style={{ width: `${Math.round(result.confidence * 100)}%` }} />
                    </div>
                    <span className="text-mirchi-red text-xs font-bold">{Math.round(result.confidence * 100)}%</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <button onClick={() => { onPicked(result.size); setOpen(false); }} className="flex-1 bg-mirchi-red text-white py-3 font-bold uppercase tracking-widest text-xs mirchi-glow" data-testid="apply-size-btn">Use {result.size}</button>
                  <button onClick={() => setResult(null)} className="border border-white/15 text-white px-4 py-3 font-bold uppercase tracking-widest text-xs hover:border-white">Retry</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
