import React, { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "./AdminDashboard";
import { useAuth } from "@/context/AuthContext";
import { Check, Tag } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminPromotions() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState([]);
  const [salePercent, setSalePercent] = useState(20);
  const [loading, setLoading] = useState(true);
  const headers = { Authorization: `Bearer ${token}` };

  const fetchProducts = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/products?limit=100`);
      setProducts(res.data.products);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selectAll = () => {
    setSelected(selected.length === products.length ? [] : products.map(p => p.id));
  };

  const applyDiscount = async () => {
    if (!selected.length) { toast.error("Select products first"); return; }
    try {
      await axios.put(`${API}/admin/products/bulk-sale`, {
        product_ids: selected, sale_active: true, sale_percent: salePercent
      }, { headers });
      toast.success(`${salePercent}% discount applied to ${selected.length} products`);
      setSelected([]);
      fetchProducts();
    } catch { toast.error("Failed to apply discount"); }
  };

  const removeDiscount = async () => {
    if (!selected.length) { toast.error("Select products first"); return; }
    try {
      await axios.put(`${API}/admin/products/bulk-sale`, {
        product_ids: selected, sale_active: false, sale_percent: 0
      }, { headers });
      toast.success(`Discount removed from ${selected.length} products`);
      setSelected([]);
      fetchProducts();
    } catch { toast.error("Failed to remove discount"); }
  };

  return (
    <AdminLayout>
      <div data-testid="admin-promotions" className="space-y-6">
        {/* Controls */}
        <div className="bg-[#2A0510] border border-[#D4AF37]/10 rounded-[24px] p-6">
          <div className="flex items-center gap-3 mb-4">
            <Tag size={20} className="text-[#D4AF37]" />
            <h3 className="font-['Playfair_Display'] text-lg text-[#F5E6D3]">Sale Manager</h3>
          </div>
          <p className="text-[#F5E6D3]/40 text-sm mb-6">Select products below and apply or remove discounts in bulk.</p>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#F5E6D3]/50 uppercase tracking-wider">Discount %</label>
              <input data-testid="sale-percent-input" type="number" value={salePercent} onChange={e => setSalePercent(parseFloat(e.target.value) || 0)}
                min="1" max="90" className="w-20 bg-[#5D0E28] border border-[#D4AF37]/15 text-[#F5E6D3] rounded-[16px] px-3 py-2 text-sm text-center outline-none focus:border-[#D4AF37]/40" />
            </div>
            <button data-testid="apply-sale-btn" onClick={applyDiscount}
              className="bg-[#D4AF37] text-[#2A0510] rounded-full px-6 py-2.5 text-sm font-medium tracking-wider hover:bg-[#F7E7CE] transition-colors">
              Apply {salePercent}% Off ({selected.length})
            </button>
            <button data-testid="remove-sale-btn" onClick={removeDiscount}
              className="border border-red-400/30 text-red-400 rounded-full px-6 py-2.5 text-sm hover:bg-red-400/10 transition-colors">
              Remove Discount ({selected.length})
            </button>
          </div>
        </div>

        {/* Products List */}
        <div className="bg-[#2A0510] border border-[#D4AF37]/10 rounded-[24px] overflow-hidden">
          <div className="p-4 border-b border-[#D4AF37]/10 flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={selected.length === products.length && products.length > 0} onChange={selectAll} className="sr-only" />
              <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${selected.length === products.length && products.length > 0 ? "bg-[#D4AF37] border-[#D4AF37]" : "border-[#D4AF37]/30"}`}>
                {selected.length === products.length && products.length > 0 && <Check size={12} className="text-[#2A0510]" />}
              </div>
              <span className="text-xs text-[#F5E6D3]/40">Select All ({products.length})</span>
            </label>
          </div>

          <div className="divide-y divide-[#D4AF37]/5">
            {products.map(p => (
              <div key={p.id} data-testid={`promo-product-${p.id}`}
                className={`flex items-center gap-4 px-4 py-3 cursor-pointer hover:bg-[#4A0B20]/30 transition-colors ${selected.includes(p.id) ? "bg-[#4A0B20]/20" : ""}`}
                onClick={() => toggleSelect(p.id)}>
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${selected.includes(p.id) ? "bg-[#D4AF37] border-[#D4AF37]" : "border-[#D4AF37]/20"}`}>
                  {selected.includes(p.id) && <Check size={12} className="text-[#2A0510]" />}
                </div>
                <div className="w-10 h-10 rounded-[12px] overflow-hidden bg-[#5D0E28] flex-shrink-0">
                  <img src={p.images?.[0]?.url || ""} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#F5E6D3] truncate">{p.name}</p>
                  <p className="text-xs text-[#F5E6D3]/30 capitalize">{p.category}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-[#D4AF37]">${p.base_price?.toFixed(2)}</p>
                  {p.sale_active && (
                    <p className="text-[10px] text-green-400">{p.sale_percent}% OFF</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
