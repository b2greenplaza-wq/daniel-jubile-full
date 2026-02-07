import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_burgundy-brilliance/artifacts/jjic12zi_Daniel%20Jubile%20logo%20new.jpg";

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount } = useCart();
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
    <nav data-testid="main-navbar" className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? "glass-burgundy py-2" : "bg-transparent py-3"}`}>
      <div className="container-luxury flex items-center justify-between">
        <Link to="/" data-testid="nav-logo" className="flex items-center">
          <img src={LOGO_URL} alt="House of Daniel Jubile Paris - Luxury Jewelry since 1998" className="h-12 md:h-14 w-auto object-contain rounded-[12px]" />
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} data-testid={`nav-link-${l.label.toLowerCase()}`}
              className={`text-sm tracking-[0.15em] uppercase font-light transition-colors duration-300 ${location.pathname === l.to ? "text-[#C4A265]" : "text-[#E8DCD0]/70 hover:text-[#C4A265]"}`}>
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Link to="/cart" data-testid="nav-cart-btn" className="relative text-[#E8DCD0]/70 hover:text-[#C4A265] transition-colors duration-300">
            <ShoppingBag size={22} />
            {itemCount > 0 && (
              <span data-testid="cart-badge" className="absolute -top-2 -right-2 bg-[#C4A265] text-[#3A0A18] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          <button data-testid="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-[#E8DCD0]/70 hover:text-[#C4A265] transition-colors">
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div data-testid="mobile-menu" className="md:hidden glass-burgundy mt-2 mx-4 rounded-[24px] p-6 animate-fade-in">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to}
              className={`block py-3 text-center text-sm tracking-[0.15em] uppercase ${location.pathname === l.to ? "text-[#C4A265]" : "text-[#E8DCD0]/70"}`}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};
