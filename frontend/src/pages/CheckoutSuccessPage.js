import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CheckoutSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState("loading");
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!sessionId) { setStatus("error"); return; }

    const pollStatus = async () => {
      try {
        const res = await axios.get(`${API}/checkout/status/${sessionId}`);
        if (res.data.payment_status === "paid") {
          setStatus("success");
        } else if (res.data.status === "expired") {
          setStatus("expired");
        } else if (attempts < 5) {
          setTimeout(() => setAttempts(a => a + 1), 2000);
        } else {
          setStatus("pending");
        }
      } catch { setStatus("error"); }
    };
    pollStatus();
  }, [sessionId, attempts]);

  return (
    <div className="min-h-screen bg-[#5D0E28]">
      <Navbar />
      <div className="pt-32 pb-24 container-luxury flex items-center justify-center min-h-[80vh]">
        <div data-testid="checkout-result" className="text-center max-w-md mx-auto p-10 bg-[#2A0510] border border-[#D4AF37]/10 rounded-[32px]">
          {status === "loading" && (
            <>
              <Loader2 size={48} className="mx-auto text-[#D4AF37] animate-spin mb-6" />
              <h1 className="font-['Playfair_Display'] text-2xl text-[#F5E6D3] mb-3">Processing Payment</h1>
              <p className="text-[#F5E6D3]/50 text-sm">Please wait while we confirm your payment...</p>
            </>
          )}
          {status === "success" && (
            <>
              <CheckCircle2 size={48} className="mx-auto text-[#D4AF37] mb-6" />
              <h1 className="font-['Playfair_Display'] text-2xl text-[#F5E6D3] mb-3">Thank You</h1>
              <p className="text-[#F5E6D3]/50 text-sm mb-8">Your order has been confirmed. A confirmation will be sent to your email.</p>
              <Link to="/shop" className="bg-[#D4AF37] text-[#2A0510] rounded-full px-8 py-3.5 text-sm font-medium tracking-wider btn-glow inline-block">
                Continue Shopping
              </Link>
            </>
          )}
          {(status === "error" || status === "expired") && (
            <>
              <XCircle size={48} className="mx-auto text-red-400 mb-6" />
              <h1 className="font-['Playfair_Display'] text-2xl text-[#F5E6D3] mb-3">Payment {status === "expired" ? "Expired" : "Error"}</h1>
              <p className="text-[#F5E6D3]/50 text-sm mb-8">Something went wrong. Please try again or contact support.</p>
              <Link to="/cart" className="bg-[#D4AF37] text-[#2A0510] rounded-full px-8 py-3.5 text-sm font-medium tracking-wider btn-glow inline-block">
                Return to Cart
              </Link>
            </>
          )}
          {status === "pending" && (
            <>
              <Loader2 size={48} className="mx-auto text-[#D4AF37] mb-6" />
              <h1 className="font-['Playfair_Display'] text-2xl text-[#F5E6D3] mb-3">Payment Processing</h1>
              <p className="text-[#F5E6D3]/50 text-sm mb-8">Your payment is being processed. Check your email for confirmation.</p>
              <Link to="/shop" className="bg-[#D4AF37] text-[#2A0510] rounded-full px-8 py-3.5 text-sm font-medium tracking-wider btn-glow inline-block">
                Continue Shopping
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
