import { useEffect, useState } from "react";
import api, { formatINR } from "../../lib/api";

const STATUS_OPTIONS = [
  ["all", "All"],
  ["placed", "Placed"],
  ["confirmed", "Confirmed"],
  ["printing", "In Production"],
  ["shipped", "Shipped"],
  ["out_for_delivery", "Out for Delivery"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
];

const COURIERS = ["Shiprocket", "Delhivery", "BlueDart", "XpressBees"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    const r = await api.get("/admin/orders", { params: { status: filter, q: search } });
    setOrders(r.data.items);
  };
  useEffect(() => { load(); }, [filter, search]);

  const updateStatus = async (orderId, payload) => {
    setUpdating(true);
    try {
      const r = await api.put(`/admin/orders/${orderId}/status`, payload);
      setSelected(r.data);
      await load();
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div data-testid="admin-orders">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// FULFILLMENT</p>
      <h1 className="font-display text-3xl text-white uppercase mb-8">Orders</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ID, name, email…"
          className="flex-1 min-w-[240px] bg-surface-container border border-white/10 px-4 py-2.5 text-white text-sm focus:border-mirchi-red outline-none"
          data-testid="orders-search"
        />
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map(([v, l]) => (
            <button key={v} onClick={() => setFilter(v)} className={`px-3 py-2 text-[11px] uppercase tracking-widest font-bold ${filter === v ? "bg-mirchi-red text-white" : "border border-white/10 text-on-surface-variant hover:text-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      <div className="bg-surface-container border border-white/5">
        <table className="w-full">
          <thead className="border-b border-white/10">
            <tr className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">
              <th className="text-left py-4 px-4">Order</th>
              <th className="text-left py-4 px-4">Customer</th>
              <th className="text-left py-4 px-4 hidden md:table-cell">Date</th>
              <th className="text-left py-4 px-4">Status</th>
              <th className="text-left py-4 px-4">Total</th>
              <th className="py-4 px-4"></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.order_id} className="border-b border-white/5 hover:bg-white/2 text-sm" data-testid={`order-row-${o.order_id}`}>
                <td className="py-4 px-4 font-bold text-mirchi-red">{o.order_id}</td>
                <td className="py-4 px-4">
                  <p className="text-white">{o.customer_name}</p>
                  <p className="text-on-surface-variant text-[11px]">{o.customer_email}</p>
                </td>
                <td className="py-4 px-4 hidden md:table-cell text-on-surface-variant text-[11px]">{new Date(o.created_at).toLocaleDateString("en-IN")}</td>
                <td className="py-4 px-4">
                  <span className={`px-2 py-1 text-[10px] uppercase tracking-widest font-bold ${
                    o.fulfillment_status === "delivered" ? "bg-green-500/20 text-green-400" :
                    o.fulfillment_status === "cancelled" ? "bg-red-500/20 text-red-400" :
                    "bg-mirchi-red/20 text-mirchi-red"
                  }`}>{o.fulfillment_status.replace(/_/g, " ")}</span>
                </td>
                <td className="py-4 px-4 text-white font-bold">{formatINR(o.total)}</td>
                <td className="py-4 px-4">
                  <button onClick={() => setSelected(o)} className="text-mirchi-red text-[11px] uppercase tracking-widest font-bold underline-grow" data-testid={`view-order-${o.order_id}`}>Manage</button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={6} className="py-12 text-center text-on-surface-variant">No orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" data-testid="order-detail-modal">
          <div className="absolute inset-0 bg-black/70" onClick={() => setSelected(null)} />
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-surface-container border border-white/10">
            <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center sticky top-0 bg-surface-container/95 backdrop-blur-xl">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Order</p>
                <p className="font-display text-xl text-mirchi-red font-bold">{selected.order_id}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-on-surface-variant hover:text-mirchi-red"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="p-6 space-y-6">
              {/* Customer */}
              <div>
                <h4 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-3">Customer</h4>
                <p className="text-white">{selected.customer_name}</p>
                <p className="text-on-surface-variant text-sm">{selected.customer_email} · {selected.customer_phone}</p>
              </div>
              <div>
                <h4 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-3">Shipping Address</h4>
                <p className="text-on-surface-variant text-sm">{selected.shipping_address.line1}, {selected.shipping_address.city}, {selected.shipping_address.state} — {selected.shipping_address.pincode}</p>
              </div>
              <div>
                <h4 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-3">Items ({selected.items.length})</h4>
                <div className="space-y-2">
                  {selected.items.map((it, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-12 h-14 bg-surface-container-low overflow-hidden flex-shrink-0">
                        <img src={it.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-bold truncate">{it.name}</p>
                        <p className="text-on-surface-variant text-[11px]">{it.size} × {it.quantity}</p>
                      </div>
                      <span className="text-white font-bold">{formatINR(it.price * it.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-white/5 pt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between"><span className="text-on-surface-variant">Subtotal</span><span className="text-white">{formatINR(selected.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">Shipping</span><span className="text-white">{formatINR(selected.shipping_fee)}</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">Tax</span><span className="text-white">{formatINR(selected.tax)}</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">Discount</span><span className="text-green-400">-{formatINR(selected.discount)}</span></div>
                <div className="col-span-2 flex justify-between border-t border-white/10 pt-2"><span className="font-bold text-white uppercase tracking-widest">Total</span><span className="font-bold text-mirchi-red">{formatINR(selected.total)}</span></div>
              </div>

              {/* Update */}
              <div className="border-t border-white/5 pt-6">
                <h4 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-3">Update Status</h4>
                <UpdateStatusForm order={selected} onUpdate={updateStatus} updating={updating} />
              </div>

              {/* Courier Sync + Notifications */}
              <div className="border-t border-white/5 pt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  onClick={async () => {
                    setUpdating(true);
                    try {
                      const r = await api.post(`/admin/orders/${selected.order_id}/sync-courier`, { courier: selected.courier || "Shiprocket" });
                      setSelected(r.data.order);
                      await load();
                      alert(`Synced! AWB: ${r.data.awb} (Mocked — replace with live ${r.data.courier} API)`);
                    } catch (_) { alert("Sync failed"); } finally { setUpdating(false); }
                  }}
                  disabled={updating}
                  className="flex items-center justify-center gap-2 bg-surface-container-low border border-white/10 hover:border-mirchi-red text-white py-3 font-bold uppercase tracking-widest text-[11px] disabled:opacity-50"
                  data-testid="sync-courier-btn"
                >
                  <span className="material-symbols-outlined text-mirchi-red text-[18px]">sync</span>
                  Auto-Sync Courier (Shiprocket)
                </button>
                <button
                  onClick={async () => {
                    try {
                      await api.post(`/notifications/order/${selected.order_id}`, { channel: "whatsapp", message: `Your MIRCHI order ${selected.order_id} status: ${selected.fulfillment_status}` });
                      alert("Notification logged (mock — wire SendGrid/Twilio for live).");
                    } catch (_) { alert("Failed"); }
                  }}
                  className="flex items-center justify-center gap-2 bg-surface-container-low border border-white/10 hover:border-mirchi-red text-white py-3 font-bold uppercase tracking-widest text-[11px]"
                  data-testid="notify-customer-btn"
                >
                  <span className="material-symbols-outlined text-mirchi-red text-[18px]">forum</span>
                  WhatsApp / Email Customer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UpdateStatusForm({ order, onUpdate, updating }) {
  const [status, setStatus] = useState(order.fulfillment_status);
  const [tracking, setTracking] = useState(order.tracking_number || "");
  const [courier, setCourier] = useState(order.courier || "Shiprocket");
  const [note, setNote] = useState("");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-surface-container-low border border-white/10 text-white p-3 text-sm">
        {STATUS_OPTIONS.filter(([v]) => v !== "all").map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <select value={courier} onChange={(e) => setCourier(e.target.value)} className="bg-surface-container-low border border-white/10 text-white p-3 text-sm">
        {COURIERS.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Tracking #" className="bg-surface-container-low border border-white/10 text-white p-3 text-sm md:col-span-2" />
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" className="bg-surface-container-low border border-white/10 text-white p-3 text-sm md:col-span-2" />
      <button
        onClick={() => onUpdate(order.order_id, { fulfillment_status: status, tracking_number: tracking, courier, note })}
        disabled={updating}
        className="bg-mirchi-red text-white py-3 font-bold uppercase tracking-widest text-xs md:col-span-2 disabled:opacity-50"
        data-testid="update-status-btn"
      >
        {updating ? "Updating…" : "Update Status"}
      </button>
    </div>
  );
}
