import { useEffect, useState } from "react";
import api, { formatINR } from "../../lib/api";

export default function AdminCustomers() {
  const [list, setList] = useState([]);
  useEffect(() => {
    api.get("/admin/customers").then((r) => setList(r.data.items)).catch(() => {});
  }, []);
  return (
    <div data-testid="admin-customers">
      <p className="text-mirchi-red font-bold uppercase tracking-[0.3em] text-[11px] mb-3">// CRM</p>
      <h1 className="font-display text-3xl text-white uppercase mb-8">Customers ({list.length})</h1>
      <div className="bg-surface-container border border-white/5 overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-white/10">
            <tr className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">
              <th className="text-left py-4 px-4">Name</th>
              <th className="text-left py-4 px-4">Email</th>
              <th className="text-left py-4 px-4 hidden md:table-cell">Auth</th>
              <th className="text-left py-4 px-4">Orders</th>
              <th className="text-left py-4 px-4">LTV</th>
              <th className="text-left py-4 px-4 hidden lg:table-cell">Joined</th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.user_id} className="border-b border-white/5 text-sm">
                <td className="py-3 px-4 text-white font-bold">{u.name}</td>
                <td className="py-3 px-4 text-on-surface-variant">{u.email}</td>
                <td className="py-3 px-4 hidden md:table-cell">
                  <span className="px-2 py-0.5 bg-white/5 text-white text-[10px] uppercase tracking-widest font-bold">{u.auth_provider}</span>
                </td>
                <td className="py-3 px-4 text-white">{u.order_count}</td>
                <td className="py-3 px-4 text-mirchi-red font-bold">{formatINR(u.lifetime_value)}</td>
                <td className="py-3 px-4 hidden lg:table-cell text-on-surface-variant text-[11px]">{new Date(u.created_at).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={6} className="py-12 text-center text-on-surface-variant">No customers yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
