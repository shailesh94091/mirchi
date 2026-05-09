import { useEffect, useState } from "react";
import api, { formatINR } from "../../lib/api";

const CATEGORIES = ["tees", "hoodies", "jackets", "pants", "accessories", "sneakers"];
const COLLECTIONS = ["core", "limited", "anime", "summer", "oversized"];

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    const r = await api.get("/admin/products", { params: { q: search } });
    setProducts(r.data.items);
  };
  useEffect(() => { load(); }, [search]);

  const remove = async (id) => {
    if (!window.confirm("Archive this product?")) return;
    await api.delete(`/admin/products/${id}`);
    await load();
  };

  return (
    <div data-testid="admin-products">
      <div className="flex justify-between items-end mb-8 flex-wrap gap-3">
        <div>
          <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// CATALOG</p>
          <h1 className="font-display text-3xl text-white uppercase">Products</h1>
        </div>
        <button onClick={() => setCreating(true)} className="bg-mirchi-red text-white px-6 py-3 font-bold uppercase tracking-widest text-xs mirchi-glow" data-testid="add-product-btn">+ Add Product</button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products…"
        className="w-full max-w-md mb-6 bg-surface-container border border-white/10 px-4 py-2.5 text-white text-sm focus:border-mirchi-red outline-none"
      />

      <div className="bg-surface-container border border-white/5 overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-white/10">
            <tr className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">
              <th className="text-left py-4 px-4">Product</th>
              <th className="text-left py-4 px-4 hidden md:table-cell">Category</th>
              <th className="text-left py-4 px-4">Price</th>
              <th className="text-left py-4 px-4 hidden md:table-cell">Stock</th>
              <th className="text-left py-4 px-4 hidden lg:table-cell">Sold</th>
              <th className="py-4 px-4"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.product_id} className="border-b border-white/5 text-sm" data-testid={`product-row-${p.slug}`}>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-12 bg-surface-container-low overflow-hidden flex-shrink-0">
                      <img src={p.images?.[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-white font-bold truncate">{p.name}</p>
                      <p className="text-on-surface-variant text-[11px] truncate">{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 hidden md:table-cell text-on-surface-variant uppercase tracking-widest text-[11px]">{p.category}</td>
                <td className="py-3 px-4 text-white">{formatINR(p.price)}</td>
                <td className="py-3 px-4 hidden md:table-cell">
                  <span className={p.stock < 30 ? "text-mirchi-red font-bold" : "text-white"}>{p.stock}</span>
                </td>
                <td className="py-3 px-4 hidden lg:table-cell text-on-surface-variant">{p.sold_count}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => setEditing(p)} className="text-mirchi-red mr-3 text-[11px] uppercase tracking-widest font-bold" data-testid={`edit-${p.slug}`}>Edit</button>
                  <button onClick={() => remove(p.product_id)} className="text-on-surface-variant hover:text-mirchi-red text-[11px] uppercase tracking-widest font-bold">Archive</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(editing || creating) && (
        <ProductForm
          product={editing}
          isNew={creating}
          onClose={() => { setEditing(null); setCreating(false); }}
          onSaved={async () => { await load(); setEditing(null); setCreating(false); }}
        />
      )}
    </div>
  );
}

function ProductForm({ product, isNew, onClose, onSaved }) {
  const [form, setForm] = useState({
    slug: product?.slug || "",
    name: product?.name || "",
    tagline: product?.tagline || "",
    description: product?.description || "",
    price: product?.price || 0,
    compare_at_price: product?.compare_at_price || "",
    category: product?.category || "tees",
    collection: product?.collection || "core",
    stock: product?.stock || 100,
    sizes: product?.sizes?.join(",") || "S,M,L,XL,XXL",
    colors: product?.colors?.join(",") || "Black",
    images: product?.images?.join("\n") || "",
    is_limited: product?.is_limited || false,
    is_new: product?.is_new || false,
    is_bestseller: product?.is_bestseller || false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        compare_at_price: form.compare_at_price ? parseFloat(form.compare_at_price) : null,
        stock: parseInt(form.stock),
        sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
        colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
        images: form.images.split("\n").map((s) => s.trim()).filter(Boolean),
      };
      if (isNew) {
        await api.post("/admin/products", payload);
      } else {
        await api.put(`/admin/products/${product.product_id}`, payload);
      }
      onSaved();
    } catch (e) {
      setError(e.response?.data?.detail || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" data-testid="product-form-modal">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-container border border-white/10">
        <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center sticky top-0 bg-surface-container/95 backdrop-blur-xl">
          <h2 className="font-display text-xl text-white uppercase">{isNew ? "Create Product" : "Edit Product"}</h2>
          <button onClick={onClose}><span className="material-symbols-outlined text-on-surface-variant">close</span></button>
        </div>
        <div className="p-6 space-y-4">
          <Input label="Slug" v={form.slug} on={(v) => set("slug", v)} disabled={!isNew} />
          <Input label="Name" v={form.name} on={(v) => set("name", v)} testId="form-name" />
          <Input label="Tagline" v={form.tagline} on={(v) => set("tagline", v)} />
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Description</label>
            <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} className="w-full bg-surface-container-low border border-white/10 text-white p-3 outline-none focus:border-mirchi-red" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Price (INR)" type="number" v={form.price} on={(v) => set("price", v)} testId="form-price" />
            <Input label="Compare-at Price" type="number" v={form.compare_at_price} on={(v) => set("compare_at_price", v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Category</label>
              <select value={form.category} onChange={(e) => set("category", e.target.value)} className="w-full bg-surface-container-low border border-white/10 text-white p-3 outline-none">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Collection</label>
              <select value={form.collection} onChange={(e) => set("collection", e.target.value)} className="w-full bg-surface-container-low border border-white/10 text-white p-3 outline-none">
                {COLLECTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <Input label="Stock" type="number" v={form.stock} on={(v) => set("stock", v)} />
          <Input label="Sizes (comma-separated)" v={form.sizes} on={(v) => set("sizes", v)} />
          <Input label="Colors (comma-separated)" v={form.colors} on={(v) => set("colors", v)} />
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">Image URLs (one per line)</label>
            <textarea value={form.images} onChange={(e) => set("images", e.target.value)} rows={3} className="w-full bg-surface-container-low border border-white/10 text-white p-3 outline-none focus:border-mirchi-red" />
          </div>
          <div className="flex flex-wrap gap-4 pt-2">
            <Checkbox label="Limited" v={form.is_limited} on={(v) => set("is_limited", v)} />
            <Checkbox label="New" v={form.is_new} on={(v) => set("is_new", v)} />
            <Checkbox label="Bestseller" v={form.is_bestseller} on={(v) => set("is_bestseller", v)} />
          </div>
          {error && <p className="text-mirchi-red text-sm">{error}</p>}
          <button onClick={save} disabled={saving} className="w-full bg-mirchi-red text-white py-3.5 font-bold uppercase tracking-widest text-xs mirchi-glow disabled:opacity-50" data-testid="save-product-btn">
            {saving ? "Saving…" : isNew ? "Create Product" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

const Input = ({ label, v, on, type = "text", disabled = false, testId }) => (
  <div>
    <label className="block text-[11px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">{label}</label>
    <input type={type} value={v} onChange={(e) => on(e.target.value)} disabled={disabled} className="w-full bg-surface-container-low border border-white/10 text-white p-3 outline-none focus:border-mirchi-red disabled:opacity-50" data-testid={testId} />
  </div>
);
const Checkbox = ({ label, v, on }) => (
  <label className="flex items-center gap-2 text-white text-sm cursor-pointer">
    <input type="checkbox" checked={v} onChange={(e) => on(e.target.checked)} className="accent-mirchi-red w-4 h-4" />
    <span className="uppercase tracking-widest text-[11px] font-bold">{label}</span>
  </label>
);
