import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import api, { formatINR } from "../lib/api";

const STATUS_STEPS = [
  { id: "placed", label: "Placed", icon: "shopping_bag" },
  { id: "confirmed", label: "Confirmed", icon: "verified" },
  { id: "printing", label: "In Production", icon: "print" },
  { id: "shipped", label: "Shipped", icon: "local_shipping" },
  { id: "out_for_delivery", label: "Out for Delivery", icon: "directions_run" },
  { id: "delivered", label: "Delivered", icon: "task_alt" },
];

export default function OrderTracking() {
  const [params] = useSearchParams();
  const initialId = params.get("id") || "";
  const [orderId, setOrderId] = useState(initialId);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (id) => {
    setError("");
    setLoading(true);
    try {
      const r = await api.get(`/orders/track/${id}`);
      setOrder(r.data);
    } catch (e) {
      setError("Order not found.");
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) fetchOrder(initialId);
  }, [initialId]);

  const currentIdx = order ? STATUS_STEPS.findIndex((s) => s.id === order.fulfillment_status) : -1;

  return (
    <div className="container-mirchi py-12" data-testid="page-track">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// MIRCHI JOURNEY</p>
      <h1 className="font-display text-headline-lg text-white uppercase mb-10">Track Your Order</h1>

      <div className="bg-surface-container border border-white/5 p-6 md:p-8 mb-8 max-w-2xl">
        <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Order ID</label>
        <div className="flex gap-3">
          <input
            value={orderId}
            onChange={(e) => setOrderId(e.target.value.toUpperCase())}
            placeholder="MRC12345"
            className="flex-1 bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-3 text-white uppercase tracking-widest"
            data-testid="track-input"
          />
          <button onClick={() => fetchOrder(orderId)} className="bg-mirchi-red text-white px-8 font-bold uppercase tracking-widest text-xs mirchi-glow" data-testid="track-btn">
            Track
          </button>
        </div>
        {error && <p className="text-mirchi-red text-sm mt-3">{error}</p>}
        {loading && <p className="text-on-surface-variant text-sm mt-3">Locating order…</p>}
      </div>

      {order && (
        <div className="space-y-8">
          {/* Status timeline */}
          <div className="bg-surface-container border border-white/5 p-6 md:p-8">
            <p className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold mb-1">Order Status</p>
            <p className="font-display text-2xl text-mirchi-red font-bold uppercase mb-8">
              {STATUS_STEPS.find((s) => s.id === order.fulfillment_status)?.label || order.fulfillment_status}
            </p>
            <div className="relative">
              <div className="absolute left-0 right-0 top-6 h-[2px] bg-white/10" />
              <div
                className="absolute left-0 top-6 h-[2px] bg-mirchi-red transition-all duration-1000"
                style={{ width: `${(currentIdx / (STATUS_STEPS.length - 1)) * 100}%` }}
              />
              <div className="relative grid grid-cols-3 md:grid-cols-6 gap-4">
                {STATUS_STEPS.map((s, i) => (
                  <div key={s.id} className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 z-10 ${i <= currentIdx ? "bg-mirchi-red border-mirchi-red" : "bg-surface-container border-white/15"}`}>
                      <span className={`material-symbols-outlined ${i <= currentIdx ? "text-white" : "text-on-surface-variant"}`} style={{ fontSize: 22 }}>{s.icon}</span>
                    </div>
                    <p className={`mt-2 text-[10px] md:text-xs font-bold uppercase tracking-widest text-center ${i <= currentIdx ? "text-white" : "text-on-surface-variant"}`}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
            {order.tracking_number && (
              <div className="mt-8 pt-6 border-t border-white/5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-on-surface-variant">Courier</p>
                  <p className="text-white font-bold">{order.courier || "—"}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-on-surface-variant">Tracking #</p>
                  <p className="text-mirchi-red font-bold">{order.tracking_number}</p>
                </div>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="bg-surface-container border border-white/5 p-6 md:p-8">
            <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-6">Activity</h3>
            <div className="space-y-5">
              {[...order.timeline].reverse().map((t, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-2 h-2 mt-2 rounded-full bg-mirchi-red flex-shrink-0" />
                  <div>
                    <p className="text-white font-bold uppercase tracking-widest text-xs">{t.label}</p>
                    {t.note && <p className="text-on-surface-variant text-sm">{t.note}</p>}
                    <p className="text-on-surface-variant text-[11px] mt-1">{new Date(t.timestamp).toLocaleString("en-IN")}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Items */}
          <div className="bg-surface-container border border-white/5 p-6 md:p-8">
            <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-6">Items ({order.items.length})</h3>
            <div className="space-y-4">
              {order.items.map((it, i) => (
                <div key={i} className="flex gap-4 items-center">
                  <div className="w-16 h-20 bg-surface-container-low overflow-hidden flex-shrink-0">
                    <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-bold uppercase text-sm">{it.name}</p>
                    <p className="text-on-surface-variant text-[11px] uppercase tracking-widest">{it.size} × {it.quantity}</p>
                  </div>
                  <span className="text-mirchi-red font-bold">{formatINR(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 mt-6 pt-4 flex justify-between">
              <span className="font-display uppercase font-bold text-white">Total</span>
              <span className="font-display uppercase font-bold text-mirchi-red">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
