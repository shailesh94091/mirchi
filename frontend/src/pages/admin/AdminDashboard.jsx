import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { formatINR } from "../../lib/api";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#e31e24", "#ffb4ab", "#5d3f3c", "#a8a5a4", "#fff", "#ff7b6d"];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get("/admin/dashboard").then((r) => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return <div className="p-8 text-on-surface-variant">Loading…</div>;

  const statusData = Object.entries(data.orders_by_status).map(([k, v]) => ({ name: k.replace(/_/g, " "), value: v })).filter(x => x.value > 0);

  return (
    <div data-testid="admin-dashboard">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// COMMAND OVERVIEW</p>
      <h1 className="font-display text-3xl md:text-4xl text-white uppercase mb-10">Dashboard</h1>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <KPI label="Total Sales" value={formatINR(data.total_sales)} icon="payments" accent />
        <KPI label="Orders" value={data.total_orders} icon="receipt_long" />
        <KPI label="Pending" value={data.pending_orders} icon="pending" highlight={data.pending_orders > 0} />
        <KPI label="Customers" value={data.total_customers} icon="groups" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        <KPI label="Today's Orders" value={data.today_orders} icon="today" />
        <KPI label="Today's Revenue" value={formatINR(data.today_revenue)} icon="trending_up" />
        <KPI label="Products" value={data.total_products} icon="inventory_2" />
        <KPI label="Low Stock" value={data.low_stock_count} icon="warning" highlight={data.low_stock_count > 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        {/* Revenue chart */}
        <div className="bg-surface-container border border-white/5 p-6 lg:col-span-2">
          <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-5">Revenue (Last 7 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.revenue_by_day}>
                <XAxis dataKey="date" stroke="#a8a5a4" style={{ fontSize: 11 }} tickLine={false} />
                <YAxis stroke="#a8a5a4" style={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#0a0a0a", border: "1px solid #2a2a2a", borderRadius: 4, color: "#fff" }} />
                <Line type="monotone" dataKey="revenue" stroke="#e31e24" strokeWidth={3} dot={{ fill: "#e31e24", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        {/* Status pie */}
        <div className="bg-surface-container border border-white/5 p-6">
          <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-5">Order Status</h3>
          {statusData.length === 0 ? (
            <p className="text-on-surface-variant text-sm">No orders yet</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0a0a0a", border: "1px solid #2a2a2a", borderRadius: 4, color: "#fff" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-surface-container border border-white/5 p-6">
          <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white mb-5">Top Products</h3>
          <ul className="space-y-3">
            {data.top_products.map((p) => (
              <li key={p.product_id} className="flex items-center gap-3">
                <div className="w-12 h-14 bg-surface-container-low overflow-hidden flex-shrink-0">
                  <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-bold truncate">{p.name}</p>
                  <p className="text-on-surface-variant text-[11px]">{p.sold_count} sold</p>
                </div>
                <span className="text-mirchi-red font-bold">{formatINR(p.price)}</span>
              </li>
            ))}
          </ul>
        </div>
        {/* Recent Orders */}
        <div className="bg-surface-container border border-white/5 p-6">
          <div className="flex justify-between items-center mb-5">
            <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-white">Recent Orders</h3>
            <Link to="/admin/orders" className="text-mirchi-red text-[11px] uppercase tracking-widest font-bold underline-grow">View All</Link>
          </div>
          {data.recent_orders.length === 0 ? (
            <p className="text-on-surface-variant text-sm">No orders yet</p>
          ) : (
            <ul className="space-y-3">
              {data.recent_orders.map((o) => (
                <li key={o.order_id} className="flex items-center justify-between gap-3 py-2 border-b border-white/5 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-white text-sm font-bold truncate">{o.customer_name}</p>
                    <p className="text-on-surface-variant text-[11px] uppercase tracking-widest">{o.order_id} · {o.fulfillment_status}</p>
                  </div>
                  <span className="text-mirchi-red font-bold flex-shrink-0">{formatINR(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

const KPI = ({ label, value, icon, accent = false, highlight = false }) => (
  <div className={`bg-surface-container border ${accent ? "border-mirchi-red" : highlight ? "border-amber-500/40" : "border-white/5"} p-5 relative overflow-hidden`} data-testid={`kpi-${label.replace(/\s/g, "-").toLowerCase()}`}>
    <span className={`material-symbols-outlined absolute top-4 right-4 text-[20px] ${accent ? "text-mirchi-red" : "text-on-surface-variant"}`}>{icon}</span>
    <p className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">{label}</p>
    <p className={`font-display text-2xl md:text-3xl font-extrabold ${accent ? "text-mirchi-red" : "text-white"}`}>{value}</p>
  </div>
);
