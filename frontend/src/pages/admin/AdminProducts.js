import React, { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "./AdminDashboard";
import { useAuth } from "@/context/AuthContext";
import { Plus, Pencil, Trash2, Upload, X, Check, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState([]);
  const [bulkEditMode, setBulkEditMode] = useState(false);
  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkStock, setBulkStock] = useState("");
  const [bulkCategory, setBulkCategory] = useState("");
  const [form, setForm] = useState({
    name: "", description: "", category: "rings", base_price: 0, stock: 0,
    images: [], variations: [], alt_text: "", featured: false
  });
  const headers = { Authorization: `Bearer ${token}` };

  const fetchProducts = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/products?limit=100`);
      setProducts(res.data.products);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const resetForm = () => {
    setForm({ name: "", description: "", category: "rings", base_price: 0, stock: 0, images: [], variations: [], alt_text: "", featured: false });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (p) => {
    setForm({ name: p.name, description: p.description, category: p.category, base_price: p.base_price, stock: p.stock, images: p.images || [], variations: p.variations || [], alt_text: p.alt_text || "", featured: p.featured || false });
    setEditingId(p.id);
    setShowForm(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await axios.post(`${API}/admin/upload-image`, {
          image_data: reader.result, filename: file.name, alt_text: form.alt_text || form.name
        }, { headers });
        const imgUrl = `${process.env.REACT_APP_BACKEND_URL}${res.data.url}`;
        setForm(prev => ({ ...prev, images: [...prev.images, { url: imgUrl, alt: form.alt_text || form.name }] }));
        toast.success("Image uploaded");
      } catch { toast.error("Upload failed"); }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await axios.put(`${API}/admin/products/${editingId}`, form, { headers });
        toast.success("Product updated");
      } else {
        await axios.post(`${API}/admin/products`, form, { headers });
        toast.success("Product created");
      }
      resetForm();
      fetchProducts();
    } catch (e) { toast.error("Failed to save"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`${API}/admin/products/${id}`, { headers });
      toast.success("Deleted");
      fetchProducts();
    } catch { toast.error("Failed to delete"); }
  };

  const handleBulkUpdate = async (updates) => {
    if (!selected.length) { toast.error("Select products first"); return; }
    try {
      await axios.put(`${API}/admin/products/bulk-update`, { product_ids: selected, updates }, { headers });
      toast.success(`Updated ${selected.length} products`);
      setSelected([]);
      fetchProducts();
    } catch { toast.error("Bulk update failed"); }
  };

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selectAll = () => {
    setSelected(selected.length === products.length ? [] : products.map(p => p.id));
  };

  return (
    <AdminLayout>
      <div data-testid="admin-products" className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <button data-testid="add-product-btn" onClick={() => { resetForm(); setShowForm(true); }}
            className="bg-[#C4A265] text-[#3A0A18] rounded-full px-6 py-2.5 text-sm font-medium tracking-wider flex items-center gap-2 hover:bg-[#D4C5A8] transition-colors">
            <Plus size={16} /> New Product
          </button>
          {selected.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#C4A265] text-xs">{selected.length} selected</span>
              <button onClick={() => setBulkEditMode(true)}
                className="bg-[#C4A265] text-[#3A0A18] rounded-full px-4 py-2 text-xs font-medium hover:bg-[#D4C5A8] transition-colors">
                Bulk Edit
              </button>
              <button onClick={() => handleBulkUpdate({ featured: true })}
                className="border border-[#C4A265]/30 text-[#C4A265] rounded-full px-4 py-2 text-xs hover:bg-[#C4A265]/10 transition-colors">
                Set Featured
              </button>
              <button onClick={() => handleBulkUpdate({ stock: 0 })}
                className="border border-red-400/30 text-red-400 rounded-full px-4 py-2 text-xs hover:bg-red-400/10 transition-colors">
                Set Out of Stock
              </button>
            </div>
          )}
        </div>

        {/* Bulk Edit Panel */}
        {bulkEditMode && selected.length > 0 && (
          <div data-testid="bulk-edit-panel" className="bg-[#3A0A18] border border-[#C4A265]/15 rounded-[24px] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-['Playfair_Display'] text-base text-[#E8DCD0]">Bulk Edit {selected.length} Products</h3>
              <button onClick={() => setBulkEditMode(false)} className="text-[#E8DCD0]/30 hover:text-[#C4A265]"><X size={16} /></button>
            </div>
            <p className="text-[#E8DCD0]/40 text-xs mb-4">Leave fields empty to skip. Only filled fields will be updated.</p>
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#E8DCD0]/40 mb-1 block">New Price (USD)</label>
                <input data-testid="bulk-price-input" type="number" step="0.01" value={bulkPrice} onChange={e => setBulkPrice(e.target.value)}
                  placeholder="Leave empty to skip" className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/20 rounded-[16px] px-4 py-2.5 text-sm outline-none focus:border-[#C4A265]/40" />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#E8DCD0]/40 mb-1 block">New Stock</label>
                <input data-testid="bulk-stock-input" type="number" value={bulkStock} onChange={e => setBulkStock(e.target.value)}
                  placeholder="Leave empty to skip" className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/20 rounded-[16px] px-4 py-2.5 text-sm outline-none focus:border-[#C4A265]/40" />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#E8DCD0]/40 mb-1 block">Category</label>
                <select value={bulkCategory} onChange={e => setBulkCategory(e.target.value)}
                  className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] rounded-[16px] px-4 py-2.5 text-sm outline-none focus:border-[#C4A265]/40">
                  <option value="">-- Skip --</option>
                  <option value="rings">Rings</option><option value="necklaces">Necklaces</option>
                  <option value="earrings">Earrings</option><option value="bracelets">Bracelets</option>
                </select>
              </div>
            </div>
            <button data-testid="bulk-apply-btn" onClick={() => {
              const updates = {};
              if (bulkPrice) updates.base_price = parseFloat(bulkPrice);
              if (bulkStock) updates.stock = parseInt(bulkStock);
              if (bulkCategory) updates.category = bulkCategory;
              if (Object.keys(updates).length === 0) { toast.error("Fill at least one field"); return; }
              handleBulkUpdate(updates);
              setBulkEditMode(false); setBulkPrice(""); setBulkStock(""); setBulkCategory("");
            }} className="bg-[#C4A265] text-[#3A0A18] rounded-full px-6 py-2.5 text-sm font-medium tracking-wider hover:bg-[#D4C5A8] transition-colors">
              Apply to {selected.length} Products
            </button>
          </div>
        )}
        </div>

        {/* Product Form */}
        {showForm && (
          <div data-testid="product-form" className="bg-[#3A0A18] border border-[#C4A265]/10 rounded-[24px] p-6 space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-['Playfair_Display'] text-lg text-[#E8DCD0]">{editingId ? "Edit" : "New"} Product</h3>
              <button onClick={resetForm} className="text-[#E8DCD0]/30 hover:text-[#C4A265]"><X size={18} /></button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <input data-testid="product-name-input" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))}
                placeholder="Product Name" className="bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[20px] px-5 py-3 text-sm outline-none focus:border-[#C4A265]/40" />
              <select data-testid="product-category-select" value={form.category} onChange={e => setForm(p => ({...p, category: e.target.value}))}
                className="bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] rounded-[20px] px-5 py-3 text-sm outline-none focus:border-[#C4A265]/40">
                <option value="rings">Rings</option><option value="necklaces">Necklaces</option>
                <option value="earrings">Earrings</option><option value="bracelets">Bracelets</option>
              </select>
              <input data-testid="product-price-input" type="number" step="0.01" value={form.base_price} onChange={e => setForm(p => ({...p, base_price: parseFloat(e.target.value) || 0}))}
                placeholder="Base Price (USD)" className="bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[20px] px-5 py-3 text-sm outline-none focus:border-[#C4A265]/40" />
              <input data-testid="product-stock-input" type="number" value={form.stock} onChange={e => setForm(p => ({...p, stock: parseInt(e.target.value) || 0}))}
                placeholder="Stock" className="bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[20px] px-5 py-3 text-sm outline-none focus:border-[#C4A265]/40" />
            </div>
            <textarea data-testid="product-desc-input" value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))}
              placeholder="Description" rows={3} className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[20px] px-5 py-3 text-sm outline-none focus:border-[#C4A265]/40 resize-none" />
            <input data-testid="product-alt-input" value={form.alt_text} onChange={e => setForm(p => ({...p, alt_text: e.target.value}))}
              placeholder="Image Alt Text (SEO)" className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[20px] px-5 py-3 text-sm outline-none focus:border-[#C4A265]/40" />

            {/* Images */}
            <div>
              <p className="text-xs text-[#E8DCD0]/40 mb-2">Images</p>
              <div className="flex flex-wrap gap-3 mb-3">
                {form.images.map((img, i) => (
                  <div key={i} className="relative w-20 h-20 rounded-[16px] overflow-hidden border border-[#C4A265]/20">
                    <img src={img.url} alt={img.alt || ""} className="w-full h-full object-cover" />
                    <button onClick={() => setForm(p => ({...p, images: p.images.filter((_,idx) => idx !== i)}))}
                      className="absolute top-1 right-1 bg-red-500/80 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">
                      <X size={10} />
                    </button>
                  </div>
                ))}
                <label className="w-20 h-20 rounded-[16px] border border-dashed border-[#C4A265]/30 flex items-center justify-center cursor-pointer hover:border-[#C4A265]/50 transition-colors">
                  <Upload size={18} className="text-[#C4A265]/50" />
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={e => setForm(p => ({...p, featured: e.target.checked}))} className="sr-only" />
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${form.featured ? "bg-[#C4A265] border-[#C4A265]" : "border-[#C4A265]/30"}`}>
                  {form.featured && <Check size={12} className="text-[#3A0A18]" />}
                </div>
                <span className="text-sm text-[#E8DCD0]/60">Featured</span>
              </label>
            </div>

            <button data-testid="save-product-btn" onClick={handleSave}
              className="bg-[#C4A265] text-[#3A0A18] rounded-full px-8 py-3 text-sm font-medium tracking-wider hover:bg-[#D4C5A8] transition-colors">
              {editingId ? "Update" : "Create"} Product
            </button>
          </div>
        )}

        {/* Products Table */}
        <div className="bg-[#3A0A18] border border-[#C4A265]/10 rounded-[24px] overflow-hidden">
          <div className="p-4 border-b border-[#C4A265]/10 flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={selected.length === products.length && products.length > 0} onChange={selectAll} className="sr-only" />
              <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${selected.length === products.length && products.length > 0 ? "bg-[#C4A265] border-[#C4A265]" : "border-[#C4A265]/30"}`}>
                {selected.length === products.length && products.length > 0 && <Check size={12} className="text-[#3A0A18]" />}
              </div>
              <span className="text-xs text-[#E8DCD0]/40">Select All</span>
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#C4A265]/10">
                  <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider w-10"></th>
                  <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Product</th>
                  <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Category</th>
                  <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Price</th>
                  <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Stock</th>
                  <th className="px-4 py-3 text-left text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Sale</th>
                  <th className="px-4 py-3 text-right text-xs text-[#E8DCD0]/30 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} data-testid={`product-row-${p.id}`} className="border-b border-[#C4A265]/5 hover:bg-[#571224]/30 transition-colors">
                    <td className="px-4 py-3">
                      <label className="cursor-pointer">
                        <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleSelect(p.id)} className="sr-only" />
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${selected.includes(p.id) ? "bg-[#C4A265] border-[#C4A265]" : "border-[#C4A265]/20"}`}>
                          {selected.includes(p.id) && <Check size={12} className="text-[#3A0A18]" />}
                        </div>
                      </label>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-[12px] overflow-hidden bg-[#6B1530] flex-shrink-0">
                          <img src={p.images?.[0]?.url || ""} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <span className="text-sm text-[#E8DCD0] truncate max-w-[200px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#E8DCD0]/50 capitalize">{p.category}</td>
                    <td className="px-4 py-3 text-sm text-[#C4A265]">${p.base_price?.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-[#E8DCD0]/50">{p.stock}</td>
                    <td className="px-4 py-3">
                      {p.sale_active ? <span className="sale-badge text-[10px]">{p.sale_percent}% OFF</span> : <span className="text-[#E8DCD0]/20 text-xs">-</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button data-testid={`edit-product-${p.id}`} onClick={() => handleEdit(p)}
                          className="text-[#E8DCD0]/30 hover:text-[#C4A265] transition-colors"><Pencil size={14} /></button>
                        <button data-testid={`delete-product-${p.id}`} onClick={() => handleDelete(p.id)}
                          className="text-[#E8DCD0]/30 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
