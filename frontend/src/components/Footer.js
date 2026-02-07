import React from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";

export const Footer = () => {
  return (
    <footer data-testid="main-footer" className="bg-[#2A0510] border-t border-[#D4AF37]/10 pt-20 pb-8">
      <div className="container-luxury">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
          <div className="text-center md:text-left">
            <h3 className="font-['Playfair_Display'] text-2xl mb-4 text-[#F5E6D3]">
              Daniel <span className="text-[#D4AF37]">Jubile</span>
            </h3>
            <p className="text-[#F5E6D3]/50 text-sm leading-relaxed tracking-wide max-w-xs">
              Crafting timeless luxury jewelry for the world's most discerning collectors. Each piece tells a story of exceptional craftsmanship.
            </p>
          </div>

          <div className="text-center">
            <h4 className="text-sm tracking-[0.2em] uppercase text-[#D4AF37] mb-6">Explore</h4>
            <div className="flex flex-col gap-3">
              {[{to: "/shop", label: "Shop All"}, {to: "/shop/rings", label: "Rings"}, {to: "/shop/necklaces", label: "Necklaces"}, {to: "/shop/earrings", label: "Earrings"}, {to: "/shop/bracelets", label: "Bracelets"}].map(l => (
                <Link key={l.to} to={l.to} data-testid={`footer-link-${l.label.toLowerCase().replace(" ", "-")}`}
                  className="text-[#F5E6D3]/50 hover:text-[#D4AF37] text-sm tracking-wide transition-colors duration-300">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="text-center md:text-right">
            <h4 className="text-sm tracking-[0.2em] uppercase text-[#D4AF37] mb-6">Contact</h4>
            <div className="flex flex-col gap-4">
              <a href="mailto:Inquiries@danieljubile.com" data-testid="footer-email"
                className="flex items-center justify-center md:justify-end gap-2 text-[#F5E6D3]/50 hover:text-[#D4AF37] text-sm transition-colors duration-300">
                <Mail size={16} /> Inquiries@danieljubile.com
              </a>
              <a href="tel:+447717003107" data-testid="footer-phone"
                className="flex items-center justify-center md:justify-end gap-2 text-[#F5E6D3]/50 hover:text-[#D4AF37] text-sm transition-colors duration-300">
                <Phone size={16} /> +44 7717 003107
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#D4AF37]/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#F5E6D3]/30 text-xs tracking-wider">
            &copy; {new Date().getFullYear()} Daniel Jubile. All rights reserved.
          </p>
          <div className="flex gap-6">
            <span className="text-[#F5E6D3]/30 text-xs tracking-wider">Worldwide Shipping</span>
            <span className="text-[#F5E6D3]/30 text-xs tracking-wider">Secure Payments</span>
            <span className="text-[#F5E6D3]/30 text-xs tracking-wider">Certified Authentic</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
