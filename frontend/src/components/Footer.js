import React from "react";
import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_burgundy-brilliance/artifacts/jjic12zi_Daniel%20Jubile%20logo%20new.jpg";

export const Footer = () => {
  return (
    <footer data-testid="main-footer" className="bg-[#2E0812] border-t border-[#D4A853]/10 pt-20 pb-8">
      <div className="container-luxury">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
          <div className="text-center md:text-left">
            <img src={LOGO_URL} alt="House of Daniel Jubile Paris" className="h-16 w-auto object-contain rounded-[12px] mb-4 mx-auto md:mx-0" />
            <p className="text-[#E8DCD0]/50 text-sm leading-relaxed tracking-wide max-w-xs mx-auto md:mx-0">
              Handcrafted luxury jewelry since 1998. Every piece tells a story of exceptional craftsmanship and enduring passion.
            </p>
          </div>

          <div className="text-center">
            <h4 className="text-sm tracking-[0.2em] uppercase text-[#D4A853] mb-6">Explore</h4>
            <div className="flex flex-col gap-3">
              {[{to: "/shop", label: "Shop All"}, {to: "/shop/rings", label: "Rings"}, {to: "/shop/necklaces", label: "Necklaces"}, {to: "/shop/earrings", label: "Earrings"}, {to: "/shop/bracelets", label: "Bracelets"}].map(l => (
                <Link key={l.to} to={l.to} data-testid={`footer-link-${l.label.toLowerCase().replace(" ", "-")}`}
                  className="text-[#E8DCD0]/50 hover:text-[#D4A853] text-sm tracking-wide transition-colors duration-300">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="text-center md:text-right">
            <h4 className="text-sm tracking-[0.2em] uppercase text-[#D4A853] mb-6">Contact</h4>
            <div className="flex flex-col gap-4">
              <a href="mailto:Inquiries@danieljubile.com" data-testid="footer-email"
                className="flex items-center justify-center md:justify-end gap-2 text-[#E8DCD0]/50 hover:text-[#D4A853] text-sm transition-colors duration-300">
                <Mail size={16} /> Inquiries@danieljubile.com
              </a>
              <a href="tel:+447717003107" data-testid="footer-phone"
                className="flex items-center justify-center md:justify-end gap-2 text-[#E8DCD0]/50 hover:text-[#D4A853] text-sm transition-colors duration-300">
                <Phone size={16} /> +44 7717 003107
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#D4A853]/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#E8DCD0]/30 text-xs tracking-wider">
            &copy; {new Date().getFullYear()} House of Daniel Jubile. Est. 1998. All rights reserved.
          </p>
          <div className="flex gap-6">
            <span className="text-[#E8DCD0]/30 text-xs tracking-wider">Worldwide Shipping</span>
            <span className="text-[#E8DCD0]/30 text-xs tracking-wider">Secure Payments</span>
            <span className="text-[#E8DCD0]/30 text-xs tracking-wider">Handcrafted</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
