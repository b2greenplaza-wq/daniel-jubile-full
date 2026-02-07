import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ChatWidget } from "@/components/ChatWidget";
import { ArrowRight, Diamond, Shield, Truck, Award } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Daniel Jubile | Luxury Jewelry - Timeless Elegance";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Discover exquisite luxury jewelry by Daniel Jubile. Handcrafted diamond rings, necklaces, earrings & bracelets. Worldwide shipping. Certified authentic.");
    axios.get(`${API}/products?featured=true&limit=8`)
      .then(res => setFeatured(res.data.products))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    { name: "Rings", slug: "rings", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format" },
    { name: "Necklaces", slug: "necklaces", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format" },
    { name: "Earrings", slug: "earrings", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format" },
    { name: "Bracelets", slug: "bracelets", image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format" },
  ];

  const features = [
    { icon: Diamond, title: "Exceptional Craftsmanship", desc: "Every piece is meticulously handcrafted by master artisans" },
    { icon: Shield, title: "Certified Authentic", desc: "All gemstones come with independent certification" },
    { icon: Truck, title: "Worldwide Delivery", desc: "Insured shipping to over 180 countries" },
    { icon: Award, title: "Lifetime Guarantee", desc: "Our commitment to quality lasts a lifetime" },
  ];

  return (
    <div className="min-h-screen bg-[#6B1530]">
      <Navbar />

      {/* Hero */}
      <section data-testid="hero-section" className="relative h-[100vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1626122509259-ea8e0a136ada?w=1920&auto=format"
            alt="Daniel Jubile luxury jewelry collection showcase" className="w-full h-full object-cover animate-slow-zoom" />
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
          <p className="text-[#C4A265] text-xs tracking-[0.3em] uppercase mb-6 animate-fade-in-up opacity-0" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
            Luxury Jewelry House
          </p>
          <h1 className="font-['Playfair_Display'] text-5xl md:text-7xl lg:text-8xl text-[#E8DCD0] leading-[1.1] mb-6 animate-fade-in-up opacity-0" style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}>
            Daniel <span className="italic text-[#C4A265]">Jubile</span>
          </h1>
          <p className="text-[#E8DCD0]/60 text-base md:text-lg tracking-wide leading-relaxed mb-10 max-w-xl mx-auto animate-fade-in-up opacity-0" style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}>
            Where timeless artistry meets modern luxury. Discover extraordinary pieces crafted for extraordinary moments.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up opacity-0" style={{ animationDelay: "0.8s", animationFillMode: "forwards" }}>
            <Link to="/shop" data-testid="hero-shop-btn"
              className="bg-[#C4A265] text-[#3A0A18] rounded-full px-10 py-4 text-sm font-medium tracking-wider btn-glow inline-flex items-center gap-2 hover:bg-[#D4C5A8] transition-colors duration-300">
              Explore Collection <ArrowRight size={16} />
            </Link>
            <Link to="/contact" data-testid="hero-contact-btn"
              className="border border-[#C4A265]/50 text-[#C4A265] rounded-full px-10 py-4 text-sm font-medium tracking-wider hover:bg-[#C4A265]/10 transition-colors duration-300">
              Book Consultation
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section data-testid="categories-section" className="py-24 md:py-32">
        <div className="container-luxury">
          <div className="text-center mb-16">
            <p className="text-[#C4A265] text-xs tracking-[0.3em] uppercase mb-3">Collections</p>
            <h2 className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#E8DCD0]">Shop by Category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat, i) => (
              <Link to={`/shop/${cat.slug}`} key={cat.slug} data-testid={`category-card-${cat.slug}`}
                className="group relative aspect-[3/4] rounded-[24px] overflow-hidden animate-fade-in-up opacity-0" style={{ animationDelay: `${i * 0.15}s`, animationFillMode: "forwards" }}>
                <img src={cat.image} alt={`${cat.name} - Daniel Jubile luxury ${cat.name.toLowerCase()} collection`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3A0A18]/90 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
                  <h3 className="font-['Playfair_Display'] text-xl text-[#E8DCD0] group-hover:text-[#C4A265] transition-colors duration-300">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section data-testid="featured-section" className="py-24 bg-[#571224]/30">
        <div className="container-luxury">
          <div className="text-center mb-16">
            <p className="text-[#C4A265] text-xs tracking-[0.3em] uppercase mb-3">Curated Selection</p>
            <h2 className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#E8DCD0]">Featured Pieces</h2>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="aspect-square rounded-[24px] bg-[#571224] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featured.map((p, i) => (
                <div key={p.id} className="animate-fade-in-up opacity-0" style={{ animationDelay: `${i * 0.1}s`, animationFillMode: "forwards" }}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
          <div className="text-center mt-12">
            <Link to="/shop" data-testid="view-all-btn"
              className="inline-flex items-center gap-2 border border-[#C4A265]/40 text-[#C4A265] rounded-full px-8 py-3.5 text-sm tracking-wider hover:bg-[#C4A265]/10 transition-colors duration-300">
              View All Pieces <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section data-testid="features-section" className="py-24 md:py-32">
        <div className="container-luxury">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <div key={f.title} className="flex flex-col items-center text-center p-6 rounded-[24px] border border-[#C4A265]/5 hover:border-[#C4A265]/15 transition-colors duration-500 animate-fade-in-up opacity-0" style={{ animationDelay: `${i * 0.15}s`, animationFillMode: "forwards" }}>
                <div className="w-14 h-14 rounded-full bg-[#C4A265]/10 flex items-center justify-center mb-5">
                  <f.icon size={24} className="text-[#C4A265]" />
                </div>
                <h3 className="font-['Playfair_Display'] text-base mb-2 text-[#E8DCD0]">{f.title}</h3>
                <p className="text-[#E8DCD0]/40 text-xs leading-relaxed tracking-wide">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-[#3A0A18]">
        <div className="container-luxury text-center">
          <h2 className="font-['Playfair_Display'] text-3xl md:text-5xl text-[#E8DCD0] mb-6">Begin Your Story</h2>
          <p className="text-[#E8DCD0]/50 text-base md:text-lg max-w-xl mx-auto mb-10 tracking-wide leading-relaxed">
            Every masterpiece begins with a vision. Let us craft something extraordinary for you.
          </p>
          <Link to="/contact" className="bg-[#C4A265] text-[#3A0A18] rounded-full px-10 py-4 text-sm font-medium tracking-wider btn-glow inline-flex items-center gap-2 hover:bg-[#D4C5A8] transition-colors duration-300">
            Contact Us <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
      <ChatWidget />
    </div>
  );
}
