import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { LayoutDashboard, Package, ShoppingCart, Tag, MessageCircle, LogOut, Menu, X, Star } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminLayout = ({ children }) => {
  const { user, token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetchUnread = () => {
      axios.get(`${API}/chat/unread-count`).then(r => setUnread(r.data.unread)).catch(() => {});
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 5000);
    return () => clearInterval(interval);
  }, []);

  const links = [
    { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/admin/products", icon: Package, label: "Products" },
    { to: "/admin/orders", icon: ShoppingCart, label: "Orders" },
    { to: "/admin/promotions", icon: Tag, label: "Promotions" },
    { to: "/admin/reviews", icon: Star, label: "Reviews" },
    { to: "/admin/chat", icon: MessageCircle, label: "Chat", badge: unread },
  ];

  const handleLogout = () => { logout(); navigate("/admin/login"); };

  return (
    <div className="min-h-screen bg-[#6B1530] flex">
      {/* Sidebar */}
      <aside className={`admin-sidebar fixed lg:sticky top-0 left-0 h-screen w-64 z-50 flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-6 border-b border-[#C4A265]/10">
          <Link to="/" className="block">
            <img src="https://customer-assets.emergentagent.com/job_burgundy-brilliance/artifacts/jjic12zi_Daniel%20Jubile%20logo%20new.jpg" alt="Daniel Jubile" className="h-10 w-auto rounded-[8px]" />
          </Link>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#C4A265]/50 mt-2">Admin Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-1.5">
          {links.map(l => (
            <Link key={l.to} to={l.to} data-testid={`admin-nav-${l.label.toLowerCase()}`}
              onClick={() => setSidebarOpen(false)}
              className={`admin-sidebar-link flex items-center gap-3 text-sm ${location.pathname === l.to ? "active" : ""}`}>
              <l.icon size={18} />
              <span className="flex-1">{l.label}</span>
              {l.badge > 0 && <span className="bg-[#C4A265] text-[#3A0A18] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">{l.badge}</span>}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-[#C4A265]/10">
          <p className="text-[#E8DCD0]/40 text-xs truncate mb-3">{user?.email}</p>
          <button data-testid="admin-logout-btn" onClick={handleLogout}
            className="flex items-center gap-2 text-[#E8DCD0]/40 hover:text-red-400 text-sm transition-colors w-full">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main className="flex-1 min-h-screen">
        <header className="sticky top-0 z-30 glass-burgundy px-6 py-4 flex items-center gap-4">
          <button data-testid="admin-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden text-[#E8DCD0]/60 hover:text-[#C4A265]">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h2 className="font-['Playfair_Display'] text-lg text-[#E8DCD0]">
            {links.find(l => l.to === location.pathname)?.label || "Admin"}
          </h2>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
};

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState({});

  useEffect(() => {
    axios.get(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setStats(r.data)).catch(console.error);
  }, [token]);

  const cards = [
    { label: "Total Products", value: stats.products || 0, color: "text-[#C4A265]" },
    { label: "Orders", value: stats.orders || 0, color: "text-[#E8DCD0]" },
    { label: "Revenue", value: `$${(stats.revenue || 0).toLocaleString()}`, color: "text-[#C4A265]" },
    { label: "Active Chats", value: stats.active_chats || 0, color: "text-[#E8DCD0]" },
    { label: "Items on Sale", value: stats.on_sale || 0, color: "text-[#C4A265]" },
    { label: "Reviews", value: stats.reviews || 0, color: "text-[#E8DCD0]" },
  ];

  return (
    <AdminLayout>
      <div data-testid="admin-dashboard" className="space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {cards.map(c => (
            <div key={c.label} data-testid={`stat-${c.label.toLowerCase().replace(/\s/g, "-")}`}
              className="bg-[#571224]/50 border border-[#C4A265]/10 rounded-[20px] p-5 text-center">
              <p className="text-[#E8DCD0]/40 text-xs tracking-[0.1em] uppercase mb-2">{c.label}</p>
              <p className={`font-['Playfair_Display'] text-2xl ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Link to="/admin/products" className="bg-[#571224]/50 border border-[#C4A265]/10 rounded-[24px] p-6 hover:border-[#C4A265]/30 transition-colors">
            <Package size={24} className="text-[#C4A265] mb-3" />
            <h3 className="font-['Playfair_Display'] text-lg text-[#E8DCD0] mb-1">Manage Products</h3>
            <p className="text-[#E8DCD0]/40 text-sm">Add, edit, or remove items from your inventory</p>
          </Link>
          <Link to="/admin/promotions" className="bg-[#571224]/50 border border-[#C4A265]/10 rounded-[24px] p-6 hover:border-[#C4A265]/30 transition-colors">
            <Tag size={24} className="text-[#C4A265] mb-3" />
            <h3 className="font-['Playfair_Display'] text-lg text-[#E8DCD0] mb-1">Sale Manager</h3>
            <p className="text-[#E8DCD0]/40 text-sm">Toggle sales and set discounts on multiple items</p>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}

export { AdminLayout };
