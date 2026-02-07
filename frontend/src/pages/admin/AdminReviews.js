import React, { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "./AdminDashboard";
import { useAuth } from "@/context/AuthContext";
import { Star, Pencil, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminReviews() {
  const { token } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const headers = { Authorization: `Bearer ${token}` };

  const fetchReviews = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/admin/reviews`, { headers });
      setReviews(res.data.reviews || []);
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const startEdit = (r) => {
    setEditingId(r.id);
    setEditForm({ customer_name: r.customer_name, title: r.title || "", text: r.text, rating: r.rating, approved: r.approved });
  };

  const saveEdit = async () => {
    try {
      await axios.put(`${API}/admin/reviews/${editingId}`, editForm, { headers });
      toast.success("Review updated");
      setEditingId(null);
      fetchReviews();
    } catch { toast.error("Failed to update"); }
  };

  const deleteReview = async (id) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await axios.delete(`${API}/admin/reviews/${id}`, { headers });
      toast.success("Deleted");
      fetchReviews();
    } catch { toast.error("Failed to delete"); }
  };

  const renderStars = (count) => (
    <div className="flex gap-0.5">{[1,2,3,4,5].map(i => <Star key={i} size={12} className={i <= count ? "text-[#C4A265] fill-[#C4A265]" : "text-[#C4A265]/20"} />)}</div>
  );

  return (
    <AdminLayout>
      <div data-testid="admin-reviews" className="space-y-6">
        <p className="text-[#E8DCD0]/40 text-sm">Manage customer reviews. Edit text, toggle visibility, or remove reviews.</p>

        <div className="bg-[#3A0A18] border border-[#C4A265]/10 rounded-[24px] overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-[#E8DCD0]/30">Loading reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="p-8 text-center text-[#E8DCD0]/30">No reviews yet</div>
          ) : (
            <div className="divide-y divide-[#C4A265]/5">
              {reviews.map(r => (
                <div key={r.id} data-testid={`admin-review-${r.id}`} className="p-5">
                  {editingId === r.id ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <input value={editForm.customer_name} onChange={e => setEditForm(p => ({...p, customer_name: e.target.value}))}
                          className="bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] rounded-[14px] px-3 py-2 text-sm outline-none flex-1" />
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map(i => (
                            <button key={i} onClick={() => setEditForm(p => ({...p, rating: i}))}>
                              <Star size={16} className={i <= editForm.rating ? "text-[#C4A265] fill-[#C4A265]" : "text-[#C4A265]/20"} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <input value={editForm.title} onChange={e => setEditForm(p => ({...p, title: e.target.value}))} placeholder="Title"
                        className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] rounded-[14px] px-3 py-2 text-sm outline-none" />
                      <textarea value={editForm.text} onChange={e => setEditForm(p => ({...p, text: e.target.value}))} rows={3}
                        className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] rounded-[14px] px-3 py-2 text-sm outline-none resize-none" />
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={editForm.approved} onChange={e => setEditForm(p => ({...p, approved: e.target.checked}))} className="sr-only" />
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${editForm.approved ? "bg-[#C4A265] border-[#C4A265]" : "border-[#C4A265]/30"}`}>
                            {editForm.approved && <Check size={10} className="text-[#3A0A18]" />}
                          </div>
                          <span className="text-xs text-[#E8DCD0]/50">Approved</span>
                        </label>
                        <button onClick={saveEdit} className="bg-[#C4A265] text-[#3A0A18] rounded-full px-4 py-1.5 text-xs font-medium">Save</button>
                        <button onClick={() => setEditingId(null)} className="text-[#E8DCD0]/30 text-xs">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-sm text-[#C4A265] font-medium">{r.customer_name}</span>
                          {renderStars(r.rating)}
                          {!r.approved && <span className="text-[10px] bg-red-400/10 text-red-400 px-2 py-0.5 rounded-full">Hidden</span>}
                        </div>
                        {r.title && <p className="text-sm text-[#E8DCD0]/70 font-medium">{r.title}</p>}
                        <p className="text-sm text-[#E8DCD0]/40 mt-1">{r.text}</p>
                        {r.images?.length > 0 && (
                          <div className="flex gap-2 mt-2">
                            {r.images.map((img, i) => (
                              <div key={i} className="w-12 h-12 rounded-[8px] overflow-hidden"><img src={img} alt="" className="w-full h-full object-cover" /></div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button data-testid={`edit-review-${r.id}`} onClick={() => startEdit(r)} className="text-[#E8DCD0]/30 hover:text-[#C4A265]"><Pencil size={14} /></button>
                        <button data-testid={`delete-review-${r.id}`} onClick={() => deleteReview(r.id)} className="text-[#E8DCD0]/30 hover:text-red-400"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
