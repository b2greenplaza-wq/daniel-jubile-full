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
    <div className="min-h-screen bg-[#6B1530] flex items-center justify-center p-6">
      <div data-testid="admin-login-form" className="w-full max-w-md">
        <div className="text-center mb-10">
          <img src="https://customer-assets.emergentagent.com/job_burgundy-brilliance/artifacts/jjic12zi_Daniel%20Jubile%20logo%20new.jpg"
            alt="House of Daniel Jubile" className="h-20 w-auto mx-auto rounded-[14px] mb-4" />
          <p className="text-[#E8DCD0]/40 text-xs tracking-[0.2em] uppercase">Admin Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#3A0A18] border border-[#C4A265]/10 rounded-[24px] p-8 space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#C4A265]/10 flex items-center justify-center mx-auto mb-4">
            <Lock size={20} className="text-[#C4A265]" />
          </div>

          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-[#E8DCD0]/50 mb-2 block">Email</label>
            <input data-testid="admin-email-input" type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[20px] px-5 py-3.5 text-sm outline-none focus:border-[#C4A265]/40 transition-colors"
              placeholder="admin@email.com" required />
          </div>

          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-[#E8DCD0]/50 mb-2 block">Password</label>
            <div className="relative">
              <input data-testid="admin-password-input" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#6B1530] border border-[#C4A265]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[20px] px-5 py-3.5 pr-12 text-sm outline-none focus:border-[#C4A265]/40 transition-colors"
                placeholder="Enter password" required />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#E8DCD0]/30 hover:text-[#C4A265]">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button data-testid="admin-login-btn" type="submit" disabled={loading}
            className="w-full bg-[#C4A265] text-[#3A0A18] rounded-full py-4 text-sm font-medium tracking-wider btn-glow hover:bg-[#D4C5A8] transition-colors duration-300 disabled:opacity-50">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
