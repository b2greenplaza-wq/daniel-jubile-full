import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, Menu, X, Search, Globe } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const { itemCount } = useCart();
  const { currency, setCurrency, availableCurrencies } = useCurrency();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/shop", label: "Shop" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <nav data-testid="main-navbar" className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? "glass-burgundy py-3" : "bg-transparent py-5"}`}>
      <div className="container-luxury flex items-center justify-between">
        <Link to="/" data-testid="nav-logo" className="flex items-center gap-3">
          <span className="font-['Playfair_Display'] text-2xl md:text-3xl font-medium tracking-wider text-[#F5E6D3]">
            Daniel <span className="text-[#D4AF37]">Jubile</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} data-testid={`nav-link-${l.label.toLowerCase()}`}
              className={`text-sm tracking-[0.15em] uppercase font-light transition-colors duration-300 ${location.pathname === l.to ? "text-[#D4AF37]" : "text-[#F5E6D3]/70 hover:text-[#D4AF37]"}`}>
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <button data-testid="currency-selector-btn" onClick={() => setCurrencyOpen(!currencyOpen)}
              className="flex items-center gap-1.5 text-[#F5E6D3]/70 hover:text-[#D4AF37] transition-colors duration-300">
              <Globe size={18} />
              <span className="text-xs tracking-wider font-medium">{currency}</span>
            </button>
            {currencyOpen && (
              <div className="absolute top-full right-0 mt-3 bg-[#2A0510] border border-[#D4AF37]/20 rounded-[20px] p-3 min-w-[160px] max-h-[300px] overflow-y-auto shadow-xl z-50">
                {availableCurrencies.map(c => (
                  <button key={c} onClick={() => { setCurrency(c); setCurrencyOpen(false); }}
                    className={`w-full text-left px-3 py-2 rounded-[14px] text-sm transition-colors duration-200 ${c === currency ? "bg-[#D4AF37]/15 text-[#D4AF37]" : "text-[#F5E6D3]/60 hover:bg-[#D4AF37]/5 hover:text-[#F5E6D3]"}`}>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link to="/cart" data-testid="nav-cart-btn" className="relative text-[#F5E6D3]/70 hover:text-[#D4AF37] transition-colors duration-300">
            <ShoppingBag size={22} />
            {itemCount > 0 && (
              <span data-testid="cart-badge" className="absolute -top-2 -right-2 bg-[#D4AF37] text-[#2A0510] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          <button data-testid="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-[#F5E6D3]/70 hover:text-[#D4AF37] transition-colors">
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div data-testid="mobile-menu" className="md:hidden glass-burgundy mt-2 mx-4 rounded-[24px] p-6 animate-fade-in">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to}
              className={`block py-3 text-center text-sm tracking-[0.15em] uppercase ${location.pathname === l.to ? "text-[#D4AF37]" : "text-[#F5E6D3]/70"}`}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};
