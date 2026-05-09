import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { formatINR } from "../lib/api";

export default function ProductCard({ product, priority = false }) {
  const { addItem } = useCart();
  const onSale = product.compare_at_price && product.compare_at_price > product.price;
  return (
    <div className="group relative bg-surface-container border border-white/5 hover:border-white/15 transition-all duration-500 overflow-hidden" data-testid={`product-card-${product.slug}`}>
      <Link to={`/product/${product.slug}`} className="block">
        <div className="aspect-[3/4] overflow-hidden bg-surface-container-low relative">
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {/* Tags */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
            {product.is_limited && (
              <span className="bg-mirchi-red text-white px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase">Limited</span>
            )}
            {product.is_new && !product.is_limited && (
              <span className="bg-white text-black px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase">New</span>
            )}
            {onSale && (
              <span className="bg-mirchi-red text-white px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase">
                -{Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)}%
              </span>
            )}
            {product.stock < 30 && product.stock > 0 && !product.is_limited && (
              <span className="bg-black/80 backdrop-blur-md text-white border border-white/20 px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase">Low Stock</span>
            )}
          </div>
        </div>
        <div className="p-5">
          <div className="flex justify-between items-start gap-3 mb-1.5">
            <h3 className="font-display text-[15px] md:text-[17px] uppercase text-white font-bold leading-tight line-clamp-1">{product.name}</h3>
          </div>
          <p className="text-on-surface-variant text-[11px] uppercase tracking-widest font-bold mb-3 line-clamp-1">{product.tagline || product.category}</p>
          <div className="flex items-baseline gap-2.5">
            <span className="text-mirchi-red font-bold text-base">{formatINR(product.price)}</span>
            {onSale && <span className="text-on-surface-variant line-through text-xs">{formatINR(product.compare_at_price)}</span>}
          </div>
          {product.rating && product.review_count > 0 && (
            <div className="flex items-center gap-1.5 mt-2 text-[11px]">
              <span className="material-symbols-outlined text-mirchi-red text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              <span className="text-white font-bold">{product.rating.toFixed(1)}</span>
              <span className="text-on-surface-variant">({product.review_count})</span>
            </div>
          )}
        </div>
      </Link>
      <button
        onClick={() => addItem({
          product_id: product.product_id,
          slug: product.slug,
          name: product.name,
          image: product.images?.[0],
          price: product.price,
          size: product.sizes?.[0] || "M",
          color: product.colors?.[0] || "Black",
          quantity: 1,
        })}
        className="w-full py-3.5 border-t border-white/5 text-white font-bold uppercase tracking-[0.18em] text-[11px] hover:bg-mirchi-red transition-colors"
        data-testid={`quick-add-${product.slug}`}
      >
        Quick Add
      </button>
    </div>
  );
}
