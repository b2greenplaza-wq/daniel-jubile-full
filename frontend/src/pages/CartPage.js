import React from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatWidget } from "@/components/ChatWidget";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CartPage() {
  const { cart, cartId, updateQuantity, removeItem, loading } = useCart();
  const { formatPrice } = useCurrency();

  const handleCheckout = async () => {
    try {
      const res = await axios.post(`${API}/checkout/create-session`, {
        origin_url: window.location.origin,
        cart_id: cartId,
        shipping_info: {}
      });
      if (res.data.url) window.location.href = res.data.url;
    } catch (e) {
      console.error("Checkout error", e);
    }
  };

  return (
    <div className="min-h-screen bg-[#5B1B29]">
      <Navbar />
      <div className="pt-28 pb-24 container-luxury">
        <div className="text-center mb-12">
          <p className="text-[#D4A853] text-xs tracking-[0.3em] uppercase mb-3">Your Selection</p>
          <h1 data-testid="cart-title" className="font-['Playfair_Display'] text-4xl md:text-5xl text-[#E8DCD0]">Shopping Cart</h1>
        </div>

        {!cart.items?.length ? (
          <div className="text-center py-20">
            <ShoppingBag size={48} className="mx-auto text-[#E8DCD0]/20 mb-4" />
            <p className="text-[#E8DCD0]/40 text-lg mb-6">Your cart is empty</p>
            <Link to="/shop" className="inline-flex items-center gap-2 bg-[#D4A853] text-[#2E0812] rounded-full px-8 py-3.5 text-sm font-medium tracking-wider btn-glow">
              Continue Shopping <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map(item => (
                <div key={item.item_id} data-testid={`cart-item-${item.item_id}`}
                  className="flex gap-5 p-5 bg-[#4A0F1E]/50 border border-[#D4A853]/10 rounded-[24px]">
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-[20px] overflow-hidden bg-[#2E0812] flex-shrink-0">
                    <img src={item.product_image || "https://placehold.co/200x200/5D0E28/D4AF37?text=DJ"} alt={item.product_name}
                      className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-['Playfair_Display'] text-lg text-[#E8DCD0] mb-1">{item.product_name}</h3>
                      {item.selected_variations && Object.entries(item.selected_variations).map(([k, v]) => (
                        <p key={k} className="text-[#E8DCD0]/40 text-xs">{k}: {v}</p>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-[#D4A853]/20 rounded-full">
                        <button data-testid={`cart-decrease-${item.item_id}`} onClick={() => updateQuantity(item.item_id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-[#E8DCD0]/50 hover:text-[#D4A853]"><Minus size={14} /></button>
                        <span className="w-8 text-center text-sm text-[#E8DCD0]">{item.quantity}</span>
                        <button data-testid={`cart-increase-${item.item_id}`} onClick={() => updateQuantity(item.item_id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-[#E8DCD0]/50 hover:text-[#D4A853]"><Plus size={14} /></button>
                      </div>
                      <span className="text-[#D4A853] font-medium">{formatPrice(item.unit_price * item.quantity)}</span>
                      <button data-testid={`cart-remove-${item.item_id}`} onClick={() => removeItem(item.item_id)}
                        className="text-[#E8DCD0]/30 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div data-testid="cart-summary" className="bg-[#2E0812] border border-[#D4A853]/10 rounded-[24px] p-8 sticky top-28">
                <h3 className="font-['Playfair_Display'] text-xl text-[#E8DCD0] mb-6">Order Summary</h3>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#E8DCD0]/50">Subtotal</span>
                    <span className="text-[#E8DCD0]">{formatPrice(cart.total || 0)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#E8DCD0]/50">Shipping</span>
                    <span className="text-[#D4A853] text-xs">Complimentary</span>
                  </div>
                </div>
                <div className="border-t border-[#D4A853]/10 pt-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-[#E8DCD0] font-medium">Total</span>
                    <span data-testid="cart-total" className="text-[#D4A853] text-xl font-medium">{formatPrice(cart.total || 0)}</span>
                  </div>
                  <p className="text-[#E8DCD0]/30 text-xs mt-1">Prices shown in your selected currency</p>
                </div>
                <button data-testid="checkout-btn" onClick={handleCheckout} disabled={loading}
                  className="w-full bg-[#D4A853] text-[#2E0812] rounded-full py-4 text-sm font-medium tracking-wider btn-glow flex items-center justify-center gap-2 hover:bg-[#EACF8F] transition-colors duration-300 disabled:opacity-50">
                  Proceed to Checkout <ArrowRight size={16} />
                </button>
                <Link to="/shop" className="block text-center mt-4 text-[#E8DCD0]/40 text-xs hover:text-[#D4A853] transition-colors">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
      <ChatWidget />
    </div>
  );
}
