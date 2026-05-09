import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import api, { formatINR } from "../lib/api";

const STATES = ["Maharashtra", "Karnataka", "Delhi", "Tamil Nadu", "Gujarat", "Punjab", "Telangana", "Uttar Pradesh", "West Bengal", "Rajasthan", "Kerala", "Haryana"];

export default function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();

  const [form, setForm] = useState({
    full_name: user?.name || "",
    phone: user?.phone || "",
    line1: "",
    line2: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    country: "India",
  });
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const orderPlacedRef = useRef(false);

  useEffect(() => {
    if (items.length === 0 && !submitting && !orderPlacedRef.current) navigate("/cart");
  }, [items.length, navigate, submitting]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const applyCoupon = async () => {
    setCouponError("");
    try {
      const r = await api.post("/coupons/validate", { code: coupon, subtotal });
      setDiscount(r.data.discount);
    } catch (e) {
      setCouponError(e.response?.data?.detail || "Invalid code");
      setDiscount(0);
    }
  };

  const shipping = subtotal >= 1499 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal - discount + shipping + tax;

  const placeOrder = async () => {
    setError("");
    if (!form.full_name || !form.phone || !form.line1 || !form.city || !form.pincode) {
      setError("Please fill all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      const r = await api.post("/orders", {
        items,
        shipping_address: form,
        payment_method: paymentMethod,
        coupon_code: discount > 0 ? coupon.toUpperCase() : null,
        notes: "",
        origin_url: window.location.origin,
      });
      if (paymentMethod === "stripe" && r.data.checkout_url) {
        clear();
        window.location.href = r.data.checkout_url;
        return;
      }
      // COD success
      orderPlacedRef.current = true;
      clear();
      navigate(`/order-success?order_id=${r.data.order.order_id}&cod=1`);
    } catch (e) {
      setError(e.response?.data?.detail || "Could not place order. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-mirchi py-10" data-testid="page-checkout">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// EXPRESS PAY</p>
      <h1 className="font-display text-headline-lg text-white uppercase mb-10">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Address */}
          <div className="bg-surface-container border border-white/5 p-6 md:p-8">
            <h2 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-5">01 — Shipping Address</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field testId="checkout-name" label="Full Name *" value={form.full_name} onChange={(v) => set("full_name", v)} />
              <Field testId="checkout-phone" label="Phone *" value={form.phone} onChange={(v) => set("phone", v)} />
              <Field testId="checkout-line1" label="Address Line 1 *" value={form.line1} onChange={(v) => set("line1", v)} className="md:col-span-2" />
              <Field testId="checkout-line2" label="Address Line 2" value={form.line2} onChange={(v) => set("line2", v)} className="md:col-span-2" />
              <Field testId="checkout-city" label="City *" value={form.city} onChange={(v) => set("city", v)} />
              <div>
                <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">State *</label>
                <select value={form.state} onChange={(e) => set("state", e.target.value)} className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-2.5 text-white">
                  {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <Field testId="checkout-pincode" label="Pincode *" value={form.pincode} onChange={(v) => set("pincode", v)} />
              <Field testId="checkout-country" label="Country" value={form.country} onChange={(v) => set("country", v)} />
            </div>
          </div>

          {/* Payment */}
          <div className="bg-surface-container border border-white/5 p-6 md:p-8">
            <h2 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-5">02 — Payment Method</h2>
            <div className="space-y-3">
              <PayOption
                id="stripe"
                active={paymentMethod === "stripe"}
                onClick={() => setPaymentMethod("stripe")}
                icon="credit_card"
                title="Card / UPI / Net Banking"
                subtitle="Secured by Stripe — instant confirmation"
                badges={["VISA", "MC", "UPI"]}
              />
              <PayOption
                id="cod"
                active={paymentMethod === "cod"}
                onClick={() => setPaymentMethod("cod")}
                icon="payments"
                title="Cash on Delivery"
                subtitle="Pay when your drop arrives. Pan-India."
                badges={["COD", "₹0 EXTRA"]}
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="bg-surface-container border border-white/5 p-6 h-fit space-y-5 sticky top-32">
          <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white">Order ({items.length})</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {items.map((it, i) => (
              <div key={i} className="flex gap-3 items-center">
                <div className="w-14 h-16 bg-surface-container-low overflow-hidden flex-shrink-0">
                  <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-bold uppercase line-clamp-1">{it.name}</p>
                  <p className="text-on-surface-variant text-[10px] uppercase tracking-widest">{it.size} × {it.quantity}</p>
                </div>
                <span className="text-white font-bold text-sm">{formatINR(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-4">
            <div className="flex gap-2 mb-2">
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                placeholder="COUPON CODE"
                className="flex-1 bg-surface-container-low border border-white/10 px-3 py-2.5 text-white text-xs uppercase tracking-widest focus:border-mirchi-red outline-none"
                data-testid="checkout-coupon"
              />
              <button onClick={applyCoupon} className="bg-mirchi-red text-white px-4 font-bold uppercase text-[11px] tracking-widest" data-testid="checkout-apply-coupon">Apply</button>
            </div>
            {couponError && <p className="text-mirchi-red text-[11px]">{couponError}</p>}
            {discount > 0 && <p className="text-green-400 text-[11px] font-bold uppercase tracking-widest">✓ {coupon} applied — {formatINR(discount)} off</p>}
            <p className="text-on-surface-variant text-[10px] mt-2 uppercase tracking-widest">Try MIRCHI100 or FIRSTDROP</p>
          </div>
          <div className="space-y-2 text-sm">
            <Row label="Subtotal" v={formatINR(subtotal)} />
            {discount > 0 && <Row label="Discount" v={`- ${formatINR(discount)}`} cls="text-green-400" />}
            <Row label="Shipping" v={shipping === 0 ? "FREE" : formatINR(shipping)} />
            <Row label="GST (5%)" v={formatINR(tax)} />
          </div>
          <div className="border-t border-white/10 pt-4 flex justify-between">
            <span className="font-display uppercase font-bold text-white">Total</span>
            <span className="font-display uppercase font-bold text-mirchi-red text-xl">{formatINR(total)}</span>
          </div>
          {error && <p className="text-mirchi-red text-sm">{error}</p>}
          <button
            onClick={placeOrder}
            disabled={submitting}
            className="w-full bg-mirchi-red text-white py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow disabled:opacity-50"
            data-testid="place-order-btn"
          >
            {submitting ? "Processing…" : `Place Order — ${formatINR(total)}`}
          </button>
          <p className="text-on-surface-variant text-[10px] text-center uppercase tracking-widest">By placing this order, you agree to our Terms & Privacy.</p>
        </aside>
      </div>
    </div>
  );
}

const Field = ({ label, value, onChange, className = "", testId }) => (
  <div className={className}>
    <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">{label}</label>
    <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent border-b border-white/15 focus:border-mirchi-red outline-none py-2.5 text-white placeholder-on-surface-variant" data-testid={testId} />
  </div>
);

const Row = ({ label, v, cls = "text-white" }) => (
  <div className="flex justify-between"><span className="text-on-surface-variant">{label}</span><span className={cls}>{v}</span></div>
);

const PayOption = ({ id, active, onClick, icon, title, subtitle, badges }) => (
  <button
    onClick={onClick}
    className={`w-full text-left flex items-center gap-4 p-4 border ${active ? "border-mirchi-red bg-mirchi-red/5" : "border-white/10 hover:border-white/30"}`}
    data-testid={`pay-${id}`}
  >
    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${active ? "border-mirchi-red" : "border-white/30"}`}>
      {active && <span className="w-2.5 h-2.5 bg-mirchi-red rounded-full" />}
    </div>
    <span className="material-symbols-outlined text-on-surface-variant">{icon}</span>
    <div className="flex-1">
      <p className="text-white font-bold uppercase tracking-widest text-xs">{title}</p>
      <p className="text-on-surface-variant text-[11px]">{subtitle}</p>
    </div>
    <div className="flex gap-1">
      {badges.map((b) => <span key={b} className="hidden md:inline px-2 py-0.5 border border-white/15 text-on-surface-variant text-[9px] font-bold tracking-widest">{b}</span>)}
    </div>
  </button>
);
