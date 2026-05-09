import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { formatINR } from "../lib/api";
import ProductCard from "../components/ProductCard";
import CountdownTimer from "../components/CountdownTimer";

const HERO_IMG = "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800&q=80";
const EDITORIAL_IMG = "https://images.unsplash.com/photo-1492447166138-50c3889fccb1?w=1400&q=80";

const IG_IMAGES = [
  "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80",
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
  "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80",
  "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&q=80",
  "https://images.unsplash.com/photo-1542406775-ade58c52d2e4?w=600&q=80",
  "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600&q=80",
  "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80",
  "https://images.unsplash.com/photo-1564859117-da3741fa5e1d?w=600&q=80",
];

export default function Home() {
  const [sections, setSections] = useState({ new_drops: [], bestsellers: [], limited: [], anime: [] });

  useEffect(() => {
    api.get("/products/featured/sections").then((r) => setSections(r.data)).catch(() => {});
  }, []);

  return (
    <div className="bg-surface" data-testid="page-home">
      {/* HERO */}
      <section className="relative h-[92vh] w-full flex items-center justify-center overflow-hidden grain-overlay">
        <div className="absolute inset-0 z-0">
          <img src={HERO_IMG} alt="Hero" className="w-full h-full object-cover brightness-[0.35]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface" />
        </div>
        <div className="relative z-10 text-center container-mirchi">
          <p className="text-mirchi-red font-bold uppercase text-[11px] tracking-[0.4em] mb-6 animate-fade-in">// SS25 — UNAPOLOGETIC</p>
          <h1 className="font-display text-display-xl text-white uppercase mb-6 leading-none animate-fade-up">
            MIRCHI
          </h1>
          <p className="font-body text-on-surface-variant text-lg max-w-2xl mx-auto mb-10 animate-fade-up" style={{ animationDelay: "0.1s" }}>
            THE NEW ERA OF URBAN AGGRESSION.<br />SURGICALLY PRECISE APPAREL FOR THE UNAPOLOGETIC.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-up" style={{ animationDelay: "0.2s" }}>
            <Link to="/limited-drop" className="bg-mirchi-red text-white px-10 py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow hover:scale-105 transition-transform" data-testid="hero-shop-drop">
              Shop Latest Drop
            </Link>
            <Link to="/shop" className="border border-white/20 text-white px-10 py-4 font-bold uppercase tracking-[0.2em] text-xs hover:bg-white hover:text-black transition-all">
              Explore All
            </Link>
          </div>
        </div>
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10 hidden md:flex items-center gap-3 text-on-surface-variant animate-fade-in" style={{ animationDelay: "0.5s" }}>
          <span className="w-12 h-[1px] bg-mirchi-red" />
          <span className="font-bold uppercase tracking-[0.3em] text-[10px]">SCROLL TO ENTER</span>
          <span className="w-12 h-[1px] bg-mirchi-red" />
        </div>
      </section>

      {/* DROP COUNTDOWN */}
      <section className="bg-mirchi-red py-12 md:py-16 grain-overlay relative">
        <div className="container-mirchi flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div className="text-white text-center md:text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-80 mb-2">// MIRCHI LIMITED DROP</p>
            <h2 className="font-display text-3xl md:text-4xl uppercase font-extrabold leading-none mb-2">NEXT DROP IN:</h2>
            <p className="text-sm md:text-base">Limited 500 pieces. No restocks ever.</p>
          </div>
          <CountdownTimer targetDays={2} />
          <Link to="/limited-drop" className="bg-white text-mirchi-red px-8 py-3.5 font-bold uppercase tracking-[0.2em] text-xs hover:bg-black hover:text-white transition-colors" data-testid="drop-cta">
            Get Notified
          </Link>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="container-mirchi py-12 grid grid-cols-2 md:grid-cols-4 gap-6 border-b border-white/5">
        {[
          ["local_shipping", "FREE PAN-INDIA SHIPPING", "Above ₹1499"],
          ["payments", "COD AVAILABLE", "Across India"],
          ["replay", "EASY 7-DAY RETURNS", "On all drops"],
          ["verified", "100% AUTHENTIC", "Direct from MIRCHI"],
        ].map(([icn, title, sub]) => (
          <div key={title} className="flex items-center gap-4">
            <span className="material-symbols-outlined text-mirchi-red text-[28px]">{icn}</span>
            <div>
              <p className="font-bold uppercase text-xs tracking-widest text-white">{title}</p>
              <p className="text-on-surface-variant text-[11px]">{sub}</p>
            </div>
          </div>
        ))}
      </section>

      {/* NEW DROPS GRID */}
      <section className="container-mirchi py-section-gap-sm">
        <div className="flex justify-between items-end mb-12 md:mb-16">
          <div>
            <span className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] block mb-3">// LATEST ENTRIES</span>
            <h2 className="font-display text-headline-lg text-white uppercase">New Drops</h2>
          </div>
          <Link to="/new-arrivals" className="hidden sm:inline underline-grow text-white font-bold uppercase tracking-widest text-[11px]">
            View All Drops
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-gutter">
          {sections.new_drops.slice(0, 6).map((p) => <ProductCard key={p.product_id} product={p} priority />)}
        </div>
      </section>

      {/* EDITORIAL */}
      <section className="bg-surface-container-lowest py-section-gap-sm grain-overlay relative">
        <div className="container-mirchi grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center relative z-10">
          <div className="order-2 md:order-1">
            <span className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] block mb-4">MIRCHI COLLECTIVE</span>
            <h2 className="font-display text-headline-lg text-white uppercase mb-6 leading-tight">
              WE DON'T<br />FOLLOW.<br /><span className="text-mirchi-red">WE DISRUPT.</span>
            </h2>
            <p className="text-on-surface-variant text-lg leading-relaxed mb-10 max-w-md">
              Born from the underground. Built for the unapologetic. Every stitch is a protest. Every drop is a revolution. Made-to-order in India for the global street.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/about" className="bg-mirchi-red text-white px-10 py-4 font-bold uppercase tracking-[0.2em] text-xs mirchi-glow">Our Story</Link>
              <Link to="/shop" className="border border-white/20 text-white px-10 py-4 font-bold uppercase tracking-[0.2em] text-xs hover:border-white">Shop the Movement</Link>
            </div>
          </div>
          <div className="order-1 md:order-2 relative">
            <div className="absolute -top-6 -left-6 w-full h-full border border-mirchi-red/30 -z-10 translate-x-3 translate-y-3" />
            <img src={EDITORIAL_IMG} alt="Editorial" className="w-full grayscale hover:grayscale-0 transition-all duration-1000" />
          </div>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="container-mirchi py-section-gap-sm">
        <div className="flex justify-between items-end mb-12 md:mb-16">
          <div>
            <span className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] block mb-3">// PEOPLE'S CHOICE</span>
            <h2 className="font-display text-headline-lg text-white uppercase">Bestsellers</h2>
          </div>
          <Link to="/best-sellers" className="hidden sm:inline underline-grow text-white font-bold uppercase tracking-widest text-[11px]">View All</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-gutter">
          {sections.bestsellers.slice(0, 4).map((p) => <ProductCard key={p.product_id} product={p} />)}
        </div>
      </section>

      {/* IG MARQUEE */}
      <section className="py-section-gap-sm overflow-hidden">
        <div className="container-mirchi mb-12 text-center">
          <span className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] block mb-3">// AS SEEN ON THE STREETS</span>
          <h2 className="font-display text-headline-lg text-white uppercase">@MIRCHI.IN</h2>
        </div>
        <div className="flex overflow-hidden">
          <div className="flex gap-4 ticker-track">
            {[...IG_IMAGES, ...IG_IMAGES].map((src, i) => (
              <a key={i} href="#" className="flex-none w-60 md:w-72 aspect-square overflow-hidden bg-surface-container">
                <img src={src} alt="" className="w-full h-full object-cover brightness-75 hover:brightness-110 transition-all duration-500" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="container-mirchi py-section-gap-sm">
        <div className="text-center mb-12">
          <span className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] block mb-3">// VERIFIED VOICES</span>
          <h2 className="font-display text-headline-lg text-white uppercase">The Cult Speaks</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-gutter">
          {[
            ["Marcus K.", "MK", "The quality of the Ronin tee is insane. The weight is perfect and the graphic hasn't faded after multiple washes. Worth every penny."],
            ["Aarav S.", "AS", "Finally a brand that gets the oversized silhouette right. MIRCHI is now my go-to for technical streetwear."],
            ["Priya M.", "PM", "The packaging alone felt like a luxury experience. Fast shipping and the tracking was seamless."],
          ].map(([name, init, quote]) => (
            <div key={name} className="p-8 bg-surface-container border border-white/5">
              <div className="flex gap-1 text-mirchi-red mb-4">
                {Array(5).fill(0).map((_, i) => (
                  <span key={i} className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                ))}
              </div>
              <p className="text-white text-base leading-relaxed mb-6 italic">"{quote}"</p>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-mirchi-red/20 flex items-center justify-center text-mirchi-red font-bold">{init}</div>
                <div>
                  <p className="font-bold text-white uppercase text-sm">{name}</p>
                  <p className="text-on-surface-variant text-[11px] uppercase tracking-widest">Verified Buyer</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LIMITED DROP TEASER */}
      {sections.limited.length > 0 && (
        <section className="container-mirchi py-section-gap-sm">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] block mb-3">// LIMITED EDITION</span>
              <h2 className="font-display text-headline-lg text-white uppercase">No Restocks. Ever.</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-gutter">
            {sections.limited.slice(0, 4).map((p) => <ProductCard key={p.product_id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
