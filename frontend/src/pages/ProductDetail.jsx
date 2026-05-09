import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api, { formatINR } from "../lib/api";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import ProductCard from "../components/ProductCard";
import SizeRecommender from "../components/SizeRecommender";

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("desc");
  const [reviewing, setReviewing] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  useEffect(() => {
    setData(null);
    api.get(`/products/${slug}`).then((r) => {
      setData(r.data);
      setSize(r.data.product.sizes?.[0] || "");
      setColor(r.data.product.colors?.[0] || "");
      setActiveImg(0);
    }).catch(() => {});
  }, [slug]);

  if (!data) {
    return (
      <div className="container-mirchi py-20" data-testid="product-loading">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-[4/5] bg-surface-container animate-pulse" />
          <div className="space-y-4">
            <div className="h-10 bg-surface-container animate-pulse" />
            <div className="h-4 bg-surface-container animate-pulse w-3/4" />
            <div className="h-4 bg-surface-container animate-pulse w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  const { product, related, reviews } = data;
  const onSale = product.compare_at_price && product.compare_at_price > product.price;
  const lowStock = product.stock < 30 && product.stock > 0;
  const visitorCount = 12 + Math.floor(Math.random() * 30);

  const handleAdd = (buyNow = false) => {
    addItem({
      product_id: product.product_id,
      slug: product.slug,
      name: product.name,
      image: product.images?.[0],
      price: product.price,
      size,
      color,
      quantity: qty,
    });
    if (buyNow) navigate("/checkout");
  };

  const submitReview = async () => {
    try {
      await api.post("/reviews", {
        product_id: product.product_id,
        rating,
        body: reviewText,
        title: "",
      });
      setReviewing(false);
      setReviewText("");
      const r = await api.get(`/products/${slug}`);
      setData(r.data);
    } catch (_) {}
  };

  return (
    <div data-testid="page-product-detail">
      {/* breadcrumb */}
      <div className="container-mirchi py-6">
        <p className="text-on-surface-variant text-[11px] uppercase tracking-widest font-bold">
          <Link to="/shop" className="hover:text-mirchi-red">Shop</Link> / <span className="text-white">{product.category}</span>
        </p>
      </div>

      <section className="container-mirchi grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 pb-section-gap-sm">
        {/* Gallery */}
        <div>
          <div className="aspect-[4/5] bg-surface-container overflow-hidden relative">
            <img src={product.images[activeImg]} alt={product.name} className="w-full h-full object-cover" />
            {onSale && (
              <div className="absolute top-4 left-4 bg-mirchi-red text-white px-3 py-1.5 font-bold uppercase tracking-widest text-[11px]">
                -{Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)}% OFF
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2 mt-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square overflow-hidden border ${activeImg === i ? "border-mirchi-red" : "border-white/10"}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// {product.tagline || product.collection}</p>
          <h1 className="font-display text-headline-lg text-white uppercase leading-tight mb-3" data-testid="product-name">{product.name}</h1>
          <div className="flex items-center gap-4 mb-2">
            <div className="flex items-center gap-1 text-mirchi-red">
              {Array(5).fill(0).map((_, i) => (
                <span key={i} className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: i < Math.round(product.rating) ? "'FILL' 1" : "'FILL' 0" }}>star</span>
              ))}
            </div>
            <span className="text-white text-sm font-bold">{product.rating.toFixed(1)}</span>
            <span className="text-on-surface-variant text-sm">({product.review_count} reviews)</span>
          </div>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-mirchi-red font-bold text-3xl" data-testid="product-price">{formatINR(product.price)}</span>
            {onSale && <span className="text-on-surface-variant line-through text-lg">{formatINR(product.compare_at_price)}</span>}
            <span className="text-[11px] text-on-surface-variant uppercase tracking-widest">Inclusive of all taxes</span>
          </div>

          <p className="text-on-surface-variant leading-relaxed mb-6">{product.description}</p>

          {/* Urgency banner */}
          <div className="border-l-2 border-mirchi-red bg-mirchi-red/5 px-4 py-3 mb-6 flex items-center gap-3">
            <span className="material-symbols-outlined text-mirchi-red">visibility</span>
            <p className="text-white text-sm">
              <span className="font-bold">{visitorCount} people</span> are viewing this right now.
              {lowStock && <span className="text-mirchi-red font-bold"> Only {product.stock} left!</span>}
            </p>
          </div>

          {/* Size selector */}
          {product.sizes?.length > 1 && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white">Size</h3>
                <SizeRecommender productSlug={product.slug} sizes={product.sizes} onPicked={(s) => setSize(s)} />
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`px-5 py-3 border text-sm font-bold uppercase tracking-widest ${size === s ? "border-mirchi-red text-white bg-mirchi-red/20" : "border-white/15 text-on-surface-variant hover:border-white"}`}
                    data-testid={`size-${s}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-3">Quantity</h3>
            <div className="inline-flex items-center border border-white/15">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-12 h-12 text-on-surface-variant hover:text-white">−</button>
              <span className="w-14 text-center text-white font-bold">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-12 h-12 text-on-surface-variant hover:text-white">+</button>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col gap-3 mb-8">
            <button
              onClick={() => handleAdd(false)}
              className="w-full bg-mirchi-red text-white py-5 font-bold uppercase tracking-[0.25em] text-sm mirchi-glow hover:scale-[1.01] transition-transform"
              data-testid="add-to-cart-btn"
            >
              Add to Bag — {formatINR(product.price * qty)}
            </button>
            <button
              onClick={() => handleAdd(true)}
              className="w-full border border-white/20 text-white py-4 font-bold uppercase tracking-[0.25em] text-sm hover:bg-white hover:text-black transition-colors"
              data-testid="buy-now-btn"
            >
              Buy It Now
            </button>
          </div>

          {/* Trust info */}
          <div className="grid grid-cols-3 gap-4 py-6 border-y border-white/5 text-center">
            {[
              ["local_shipping", "Free Ship", "Above ₹1499"],
              ["payments", "COD", "Pan India"],
              ["replay", "7-Day", "Returns"],
            ].map(([icn, t, s]) => (
              <div key={t}>
                <span className="material-symbols-outlined text-mirchi-red text-[24px]">{icn}</span>
                <p className="text-white text-xs font-bold uppercase tracking-widest mt-1">{t}</p>
                <p className="text-on-surface-variant text-[10px]">{s}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="mt-8 border-t border-white/5">
            <div className="flex gap-6 border-b border-white/5">
              {[["desc", "Description"], ["details", "Details"], ["reviews", "Reviews"]].map(([id, l]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`py-4 font-bold uppercase tracking-widest text-[11px] border-b-2 ${tab === id ? "border-mirchi-red text-white" : "border-transparent text-on-surface-variant hover:text-white"}`}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="py-6 text-on-surface-variant text-sm leading-relaxed">
              {tab === "desc" && <p>{product.description}</p>}
              {tab === "details" && (
                <ul className="space-y-2">
                  <li><span className="text-white font-bold">Material:</span> {product.material}</li>
                  <li><span className="text-white font-bold">Fit:</span> {product.fit}</li>
                  <li><span className="text-white font-bold">Care:</span> {product.care}</li>
                  <li><span className="text-white font-bold">Origin:</span> Made in India</li>
                </ul>
              )}
              {tab === "reviews" && (
                <div className="space-y-6">
                  {user && !reviewing && (
                    <button onClick={() => setReviewing(true)} className="bg-mirchi-red text-white px-6 py-3 font-bold uppercase text-xs tracking-widest">Write a Review</button>
                  )}
                  {reviewing && (
                    <div className="bg-surface-container border border-white/10 p-5">
                      <div className="flex gap-1 mb-3">
                        {[1,2,3,4,5].map((n) => (
                          <button key={n} onClick={() => setRating(n)} className="material-symbols-outlined text-mirchi-red text-2xl" style={{ fontVariationSettings: n <= rating ? "'FILL' 1" : "'FILL' 0" }}>star</button>
                        ))}
                      </div>
                      <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} className="w-full bg-surface-container-low border border-white/10 p-3 text-white outline-none focus:border-mirchi-red" rows={3} placeholder="Share your thoughts…" />
                      <div className="mt-3 flex gap-2">
                        <button onClick={submitReview} className="bg-mirchi-red text-white px-5 py-2 font-bold uppercase text-xs tracking-widest" data-testid="submit-review-btn">Submit</button>
                        <button onClick={() => setReviewing(false)} className="border border-white/15 text-white px-5 py-2 font-bold uppercase text-xs tracking-widest">Cancel</button>
                      </div>
                    </div>
                  )}
                  {reviews.length === 0 && <p>No reviews yet. Be the first.</p>}
                  {reviews.map((rv) => (
                    <div key={rv.review_id} className="border-b border-white/5 pb-5">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-9 h-9 rounded-full bg-mirchi-red/20 flex items-center justify-center text-mirchi-red font-bold text-sm">{rv.user_name.split(" ").map(p => p[0]).join("")}</div>
                        <div>
                          <p className="text-white font-bold uppercase text-sm">{rv.user_name}</p>
                          {rv.verified && <p className="text-mirchi-red text-[10px] uppercase tracking-widest font-bold">● Verified Buyer</p>}
                        </div>
                        <div className="ml-auto flex gap-0.5 text-mirchi-red">
                          {Array(5).fill(0).map((_, i) => (
                            <span key={i} className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: i < rv.rating ? "'FILL' 1" : "'FILL' 0" }}>star</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-white">{rv.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related?.length > 0 && (
        <section className="container-mirchi py-section-gap-sm border-t border-white/5">
          <h2 className="font-display text-headline-md text-white uppercase mb-8">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-gutter">
            {related.map((p) => <ProductCard key={p.product_id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
