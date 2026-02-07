import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.user?.role === "admin") {
        toast.success("Welcome back");
        navigate("/admin");
      } else {
        toast.error("Admin access required");
      }
    } catch {
      toast.error("Invalid credentials");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#5D0E28] flex items-center justify-center p-6">
      <div data-testid="admin-login-form" className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="font-['Playfair_Display'] text-3xl text-[#F5E6D3] mb-2">
            Daniel <span className="text-[#D4AF37]">Jubile</span>
          </h1>
          <p className="text-[#F5E6D3]/40 text-xs tracking-[0.2em] uppercase">Admin Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#2A0510] border border-[#D4AF37]/10 rounded-[24px] p-8 space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#D4AF37]/10 flex items-center justify-center mx-auto mb-4">
            <Lock size={20} className="text-[#D4AF37]" />
          </div>

          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-[#F5E6D3]/50 mb-2 block">Email</label>
            <input data-testid="admin-email-input" type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full bg-[#5D0E28] border border-[#D4AF37]/15 text-[#F5E6D3] placeholder:text-[#F5E6D3]/25 rounded-[20px] px-5 py-3.5 text-sm outline-none focus:border-[#D4AF37]/40 transition-colors"
              placeholder="admin@email.com" required />
          </div>

          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-[#F5E6D3]/50 mb-2 block">Password</label>
            <div className="relative">
              <input data-testid="admin-password-input" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#5D0E28] border border-[#D4AF37]/15 text-[#F5E6D3] placeholder:text-[#F5E6D3]/25 rounded-[20px] px-5 py-3.5 pr-12 text-sm outline-none focus:border-[#D4AF37]/40 transition-colors"
                placeholder="Enter password" required />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#F5E6D3]/30 hover:text-[#D4AF37]">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button data-testid="admin-login-btn" type="submit" disabled={loading}
            className="w-full bg-[#D4AF37] text-[#2A0510] rounded-full py-4 text-sm font-medium tracking-wider btn-glow hover:bg-[#F7E7CE] transition-colors duration-300 disabled:opacity-50">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
