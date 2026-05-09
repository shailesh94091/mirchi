import { Link } from "react-router-dom";

export function About() {
  return (
    <div className="container-mirchi py-16" data-testid="page-about">
      <div className="max-w-4xl">
        <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// MIRCHI MANIFESTO</p>
        <h1 className="font-display text-display-lg text-white uppercase mb-12 leading-none">WE DON'T<br />FOLLOW.<br /><span className="text-mirchi-red">WE DISRUPT.</span></h1>
        <div className="space-y-6 text-on-surface-variant text-lg leading-relaxed">
          <p>MIRCHI was forged in the underground scenes of Bombay, Bangalore and the digital streets of late-night Discord. We're a print-on-demand streetwear collective for the unapologetic — built for the kid who's tired of fast-fashion noise and influencer-bait drops.</p>
          <p>Every piece is engineered to feel like a heritage object. Heavy fabric. Surgical fit. Aggressive precision. We make it only when you order it — zero waste, zero excess, only intent.</p>
          <p>This isn't just clothing. It's a statement, a frequency, a frame of mind. Wear it loud.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
          {[["10K+", "PIECES SHIPPED"], ["28", "DROPS"], ["220+", "CITIES"], ["4.8★", "RATING"]].map(([v, l]) => (
            <div key={l}>
              <p className="font-display text-3xl md:text-4xl text-mirchi-red font-extrabold">{v}</p>
              <p className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold mt-2">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Contact() {
  return (
    <div className="container-mirchi py-16" data-testid="page-contact">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// COMMS CHANNEL</p>
      <h1 className="font-display text-headline-lg text-white uppercase mb-10">Get in Touch.</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          ["chat", "WhatsApp", "+91 99999 99999", "https://wa.me/919999999999"],
          ["mail", "Email", "support@mirchi.in", "mailto:support@mirchi.in"],
          ["instagram", "Instagram", "@mirchi.in", "https://instagram.com"],
        ].map(([icn, t, v, h]) => (
          <a key={t} href={h} target="_blank" rel="noopener" className="bg-surface-container border border-white/5 hover:border-mirchi-red p-6 transition-colors">
            <span className="material-symbols-outlined text-mirchi-red text-[30px]">{icn}</span>
            <p className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mt-4 mb-1">{t}</p>
            <p className="text-on-surface-variant">{v}</p>
          </a>
        ))}
      </div>
    </div>
  );
}

export function FAQ() {
  const faqs = [
    ["What's the print-on-demand model?", "Every order is made-to-order. Place order → we print → ship in 5-7 working days. Zero inventory, zero compromises."],
    ["When do drops release?", "Limited drops every 3 weeks. Sign up to the Lab for first access."],
    ["Do you ship internationally?", "Yes — global shipping in select countries. Calculated at checkout."],
    ["Is COD available?", "Yes, Pan-India COD with no extra charges."],
    ["Returns & exchanges?", "7-day no-questions returns on all non-limited drops. Limited drops are final sale."],
    ["How does sizing work?", "All fits are oversized by default. Ask our AI Concierge for a recommendation."],
  ];
  return (
    <div className="container-mirchi py-16" data-testid="page-faq">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// FREQUENTLY ASKED</p>
      <h1 className="font-display text-headline-lg text-white uppercase mb-10">FAQ</h1>
      <div className="space-y-3 max-w-3xl">
        {faqs.map(([q, a], i) => (
          <details key={i} className="bg-surface-container border border-white/5 p-5 group" data-testid={`faq-${i}`}>
            <summary className="flex justify-between items-center text-white font-bold uppercase tracking-widest text-sm cursor-pointer">
              {q}
              <span className="material-symbols-outlined group-open:rotate-45 transition-transform">add</span>
            </summary>
            <p className="mt-4 text-on-surface-variant leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

const policyContent = (sections) => (
  <div className="space-y-8 text-on-surface-variant leading-relaxed max-w-3xl">
    {sections.map(([h, p]) => (
      <div key={h}>
        <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-mirchi-red mb-2">{h}</h3>
        <p>{p}</p>
      </div>
    ))}
  </div>
);

export function Shipping() {
  return (
    <div className="container-mirchi py-16" data-testid="page-shipping">
      <h1 className="font-display text-headline-lg text-white uppercase mb-10">Shipping Policy</h1>
      {policyContent([
        ["Delivery Time", "Standard: 5–7 working days post-production. Express: 3–4 days. Limited drops may take up to 14 days."],
        ["Free Shipping", "Free Pan-India shipping on orders above ₹1499. Below that, ₹99 flat shipping."],
        ["Tracking", "Tracking info will be sent via WhatsApp & email once your order ships through Shiprocket / Delhivery / BlueDart / XpressBees."],
        ["International", "Available in select regions. Customs duties payable by buyer."],
      ])}
    </div>
  );
}

export function Returns() {
  return (
    <div className="container-mirchi py-16" data-testid="page-returns">
      <h1 className="font-display text-headline-lg text-white uppercase mb-10">Return Policy</h1>
      {policyContent([
        ["7-Day Window", "All non-limited products are eligible for return within 7 days of delivery."],
        ["Conditions", "Item must be unworn, unwashed, with original tags. Hygiene products are non-returnable."],
        ["Process", "Raise a return request from your account → we'll arrange pickup → refund within 5 working days."],
        ["Limited Drops", "Limited Edition drops are final sale and non-returnable."],
      ])}
    </div>
  );
}

export function Privacy() {
  return (
    <div className="container-mirchi py-16" data-testid="page-privacy">
      <h1 className="font-display text-headline-lg text-white uppercase mb-10">Privacy Policy</h1>
      {policyContent([
        ["Data Collection", "We collect order info, contact details, and analytics to deliver and improve service."],
        ["Sharing", "We never sell your data. Shared only with shipping partners and payment processors."],
        ["Cookies", "We use essential cookies for cart and authentication, and analytics cookies you can opt out of."],
        ["Your Rights", "You may request data deletion or export anytime via support@mirchi.in."],
      ])}
    </div>
  );
}

export function Terms() {
  return (
    <div className="container-mirchi py-16" data-testid="page-terms">
      <h1 className="font-display text-headline-lg text-white uppercase mb-10">Terms & Conditions</h1>
      {policyContent([
        ["Acceptance", "By using MIRCHI you accept these terms in full."],
        ["Pricing", "All prices in INR, inclusive of GST unless stated otherwise. Prices may change without notice."],
        ["Print-on-Demand", "Made-to-order. Once production starts (within 24h of payment), orders cannot be cancelled."],
        ["Liability", "We are not liable for delays caused by courier partners or force majeure events."],
      ])}
    </div>
  );
}

// Collection pages — all pre-curated shop views
export { default as NewArrivals } from "./shop/NewArrivals";
export { default as BestSellers } from "./shop/BestSellers";
export { default as LimitedDrop } from "./shop/LimitedDrop";
export { default as Sale } from "./shop/Sale";
