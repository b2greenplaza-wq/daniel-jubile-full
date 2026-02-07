import React, { useState, useEffect } from "react";
import { AdminLayout } from "./AdminDashboard";
import { useAuth } from "@/context/AuthContext";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/admin/orders`, { headers })
      .then(r => setOrders(r.data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API}/admin/orders/${id}/status`, { status }, { headers });
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    } catch (e) { console.error(e); }
  };

  const statusColors = {
    confirmed: "text-green-400 bg-green-400/10",
    shipped: "text-blue-400 bg-blue-400/10",
    delivered: "text-[#C4A265] bg-[#C4A265]/10",
    cancelled: "text-red-400 bg-red-400/10"
  };

  return (
    <AdminLayout>
      <div data-testid="admin-orders" className="space-y-6">
        <div className="bg-[#3A0A18] border border-[#C4A265]/10 rounded-[24px] overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-[#E8DCD0]/30">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="p-8 text-center text-[#E8DCD0]/30">No orders yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#C4A265]/10">
                    <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Order ID</th>
                    <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Items</th>
                    <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Total</th>
                    <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3 text-right text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id} data-testid={`order-row-${order.id}`} className="border-b border-[#C4A265]/5 hover:bg-[#571224]/30 transition-colors">
                      <td className="px-4 py-3 text-sm text-[#E8DCD0]/60 font-mono">#{order.id?.slice(0, 8)}</td>
                      <td className="px-4 py-3 text-sm text-[#E8DCD0]/60">{order.items?.length || 0} item(s)</td>
                      <td className="px-4 py-3 text-sm text-[#C4A265]">${order.total?.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-3 py-1 rounded-full ${statusColors[order.status] || "text-[#E8DCD0]/50 bg-[#E8DCD0]/5"}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-[#E8DCD0]/40">{order.created_at ? new Date(order.created_at).toLocaleDateString() : "-"}</td>
                      <td className="px-4 py-3 text-right">
                        <select value={order.status} onChange={e => updateStatus(order.id, e.target.value)}
                          className="bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] rounded-full px-3 py-1.5 text-xs outline-none">
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
