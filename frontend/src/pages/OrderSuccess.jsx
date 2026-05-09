import { useEffect, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import api, { formatINR } from "../lib/api";

export default function OrderSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = params.get("session_id");
  const orderId = params.get("order_id");
  const isCod = params.get("cod") === "1";

  const [polling, setPolling] = useState(!isCod && !!sessionId);
  const [order, setOrder] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(isCod ? "cod" : "pending");
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (orderId) {
      api.get(`/orders/track/${orderId}`).then((r) => setOrder(r.data)).catch(() => {});
    }
  }, [orderId, paymentStatus]);

  useEffect(() => {
    if (!polling) return;
    if (attempts >= 8) {
      setPolling(false);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const r = await api.get(`/checkout/status/${sessionId}`);
        if (r.data.payment_status === "paid") {
          setPaymentStatus("paid");
          setPolling(false);
        } else if (r.data.status === "expired") {
          setPaymentStatus("expired");
          setPolling(false);
        } else {
          setAttempts((a) => a + 1);
        }
      } catch {
        setAttempts((a) => a + 1);
      }
    }, 2000);
    return () => clearTimeout(t);
  }, [polling, attempts, sessionId]);

  return (
    <div className="container-mirchi py-16 text-center min-h-[60vh] flex flex-col items-center justify-center" data-testid="page-order-success">
      {polling ? (
        <>
          <div className="mb-6 flex gap-1.5">
            {[0,1,2].map((i) => <span key={i} className="w-3 h-3 bg-mirchi-red rounded-full animate-pulse" style={{ animationDelay: `${i*0.2}s` }} />)}
          </div>
          <h1 className="font-display text-headline-md text-white uppercase mb-3">Confirming Payment…</h1>
          <p className="text-on-surface-variant">Hang tight. This usually takes a few seconds.</p>
        </>
      ) : paymentStatus === "expired" ? (
        <>
          <span className="material-symbols-outlined text-7xl text-mirchi-red mb-4">error</span>
          <h1 className="font-display text-headline-md text-white uppercase mb-3">Payment Expired</h1>
          <p className="text-on-surface-variant mb-6">No charge was made. Try checkout again.</p>
          <button onClick={() => navigate("/cart")} className="bg-mirchi-red text-white px-8 py-3.5 font-bold uppercase tracking-widest text-xs">Back to Cart</button>
        </>
      ) : (
        <>
          <div className="w-20 h-20 rounded-full bg-mirchi-red/15 flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-mirchi-red text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          </div>
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// ORDER PLACED</p>
          <h1 className="font-display text-headline-lg text-white uppercase mb-3">You're In.</h1>
          <p className="text-on-surface-variant max-w-md mb-2">{isCod ? "Your COD order has been placed. We'll confirm shortly via WhatsApp." : "Payment confirmed. Forwarding to our print partner now."}</p>
          {orderId && <p className="text-white font-bold uppercase tracking-[0.2em] text-sm mb-8">Order ID: <span className="text-mirchi-red">{orderId}</span></p>}
          {order && (
            <div className="bg-surface-container border border-white/5 px-6 py-5 max-w-md w-full text-left">
              <p className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold mb-3">Order Total</p>
              <p className="font-display text-2xl text-mirchi-red font-bold mb-3">{formatINR(order.total)}</p>
              <p className="text-on-surface-variant text-sm">Shipping to: {order.shipping_address?.city}, {order.shipping_address?.state} — {order.shipping_address?.pincode}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-3 justify-center mt-8">
            <Link to={`/track?id=${orderId}`} className="bg-mirchi-red text-white px-8 py-3.5 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow">Track Order</Link>
            <Link to="/shop" className="border border-white/15 text-white px-8 py-3.5 font-bold uppercase tracking-[0.2em] text-xs hover:border-white">Continue Shopping</Link>
          </div>
        </>
      )}
    </div>
  );
}
