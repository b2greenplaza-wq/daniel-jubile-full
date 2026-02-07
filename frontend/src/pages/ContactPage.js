import React, { useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatWidget } from "@/components/ChatWidget";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

export default function ContactPage() {
  useEffect(() => {
    document.title = "Contact | Daniel Jubile Luxury Jewelry";
  }, []);

  return (
    <div className="min-h-screen bg-[#5D0E28]">
      <Navbar />
      <section className="pt-28 pb-16 md:pt-36">
        <div className="container-luxury text-center">
          <p className="text-[#D4AF37] text-xs tracking-[0.3em] uppercase mb-3">Get in Touch</p>
          <h1 data-testid="contact-title" className="font-['Playfair_Display'] text-4xl md:text-5xl text-[#F5E6D3] mb-4">Contact Us</h1>
          <p className="text-[#F5E6D3]/50 text-base max-w-xl mx-auto tracking-wide leading-relaxed">
            We're here to assist you with any enquiries about our collections, custom orders, or anything else.
          </p>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-luxury">
          <div className="grid md:grid-cols-2 gap-10 max-w-4xl mx-auto">
            <div data-testid="contact-info" className="space-y-8">
              <div className="bg-[#4A0B20]/50 border border-[#D4AF37]/10 rounded-[24px] p-8">
                <h3 className="font-['Playfair_Display'] text-xl text-[#F5E6D3] mb-6">Reach Out</h3>
                <div className="space-y-6">
                  <a href="mailto:Inquiries@danieljubile.com" data-testid="contact-email-link"
                    className="flex items-start gap-4 text-[#F5E6D3]/60 hover:text-[#D4AF37] transition-colors group">
                    <div className="w-10 h-10 rounded-full bg-[#D4AF37]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#D4AF37]/20 transition-colors">
                      <Mail size={18} className="text-[#D4AF37]" />
                    </div>
                    <div>
                      <p className="text-xs tracking-[0.15em] uppercase text-[#F5E6D3]/30 mb-1">Email</p>
                      <p className="text-sm tracking-wide">Inquiries@danieljubile.com</p>
                    </div>
                  </a>
                  <a href="tel:+447717003107" data-testid="contact-phone-link"
                    className="flex items-start gap-4 text-[#F5E6D3]/60 hover:text-[#D4AF37] transition-colors group">
                    <div className="w-10 h-10 rounded-full bg-[#D4AF37]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#D4AF37]/20 transition-colors">
                      <Phone size={18} className="text-[#D4AF37]" />
                    </div>
                    <div>
                      <p className="text-xs tracking-[0.15em] uppercase text-[#F5E6D3]/30 mb-1">Phone</p>
                      <p className="text-sm tracking-wide">+44 7717 003107</p>
                    </div>
                  </a>
                  <div className="flex items-start gap-4 text-[#F5E6D3]/60">
                    <div className="w-10 h-10 rounded-full bg-[#D4AF37]/10 flex items-center justify-center flex-shrink-0">
                      <Clock size={18} className="text-[#D4AF37]" />
                    </div>
                    <div>
                      <p className="text-xs tracking-[0.15em] uppercase text-[#F5E6D3]/30 mb-1">Hours</p>
                      <p className="text-sm tracking-wide">Mon - Fri: 9am - 6pm GMT</p>
                      <p className="text-sm tracking-wide">Sat: 10am - 4pm GMT</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#4A0B20]/50 border border-[#D4AF37]/10 rounded-[24px] p-8">
              <h3 className="font-['Playfair_Display'] text-xl text-[#F5E6D3] mb-6">Send a Message</h3>
              <form data-testid="contact-form" className="space-y-4" onSubmit={e => { e.preventDefault(); }}>
                <input data-testid="contact-name" placeholder="Full Name"
                  className="w-full bg-[#2A0510] border border-[#D4AF37]/15 text-[#F5E6D3] placeholder:text-[#F5E6D3]/25 rounded-[20px] px-5 py-3.5 text-sm outline-none focus:border-[#D4AF37]/40 transition-colors" />
                <input data-testid="contact-email" placeholder="Email Address" type="email"
                  className="w-full bg-[#2A0510] border border-[#D4AF37]/15 text-[#F5E6D3] placeholder:text-[#F5E6D3]/25 rounded-[20px] px-5 py-3.5 text-sm outline-none focus:border-[#D4AF37]/40 transition-colors" />
                <textarea data-testid="contact-message" placeholder="Your message..." rows={5}
                  className="w-full bg-[#2A0510] border border-[#D4AF37]/15 text-[#F5E6D3] placeholder:text-[#F5E6D3]/25 rounded-[20px] px-5 py-3.5 text-sm outline-none focus:border-[#D4AF37]/40 transition-colors resize-none" />
                <button data-testid="contact-submit" type="submit"
                  className="w-full bg-[#D4AF37] text-[#2A0510] rounded-full py-4 text-sm font-medium tracking-wider btn-glow hover:bg-[#F7E7CE] transition-colors duration-300">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <ChatWidget />
    </div>
  );
}
