import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ChatWidget } from "@/components/ChatWidget";
import { ArrowRight, ChevronLeft, ChevronRight, Diamond, Shield, Truck, Star } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const LOGO_URL = "https://customer-assets.emergentagent.com/job_burgundy-brilliance/artifacts/jjic12zi_Daniel%20Jubile%20logo%20new.jpg";
const WORKSHOP_1 = "https://customer-assets.emergentagent.com/job_burgundy-brilliance/artifacts/5hhd5ulc_Change_this_photo_4k_202601101115.jpeg";
const WORKSHOP_2 = "https://customer-assets.emergentagent.com/job_burgundy-brilliance/artifacts/pnkyyuxc_Change_this_photo_4k_202601101118.jpeg";

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);
  const { formatPrice } = useCurrency();

  useEffect(() => {
    document.title = "House of Daniel Jubile | Luxury Handcrafted Jewelry Since 1998";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Discover exquisite handcrafted luxury jewelry by Daniel Jubile. Est. 1998. Diamond rings, necklaces, earrings & bracelets. Worldwide shipping.");
    Promise.all([
      axios.get(`${API}/products?featured=true&limit=8`),
      axios.get(`${API}/products?limit=50`),
      axios.get(`${API}/reviews?limit=10`)
    ]).then(([feat, all, rev]) => {
      setFeatured(feat.data.products);
      setAllProducts(all.data.products);
      setReviews(rev.data.reviews || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const scrollProducts = (dir) => {
    if (scrollRef.current) {
      const amount = dir === "left" ? -350 : 350;
      scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
    }
  };

  const categories = [
    { name: "Rings", slug: "rings", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format" },
    { name: "Necklaces", slug: "necklaces", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format" },
    { name: "Earrings", slug: "earrings", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format" },
    { name: "Bracelets", slug: "bracelets", image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format" },
  ];

  const renderStars = (count) => (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={14} className={i <= count ? "text-[#D4A853] fill-[#D4A853]" : "text-[#D4A853]/20"} />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#5B1B29]">
      <Navbar />

      {/* Hero */}
      <section data-testid="hero-section" className="relative h-[100vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1626122509259-ea8e0a136ada?w=1920&auto=format"
            alt="Daniel Jubile luxury jewelry collection" className="w-full h-full object-cover animate-slow-zoom" />
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
          <div className="mb-8 animate-fade-in-up opacity-0" style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}>
            <p className="text-[#E8DCD0]/50 text-[10px] tracking-[0.4em] uppercase mb-3">House of</p>
            <h1 className="font-['Playfair_Display'] text-5xl md:text-7xl lg:text-8xl gold-shine leading-[1.05] mb-2">
              Daniel Jubile
            </h1>
            <p className="text-[#E8DCD0]/40 text-[10px] tracking-[0.5em] uppercase">Paris</p>
          </div>
          <p className="text-[#D4A853] text-xs tracking-[0.3em] uppercase mb-4 animate-fade-in-up opacity-0" style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}>
            Handcrafted Luxury Since 1998
          </p>
          <p className="text-[#E8DCD0]/55 text-base md:text-lg tracking-wide leading-relaxed mb-10 max-w-xl mx-auto animate-fade-in-up opacity-0" style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}>
            Where timeless artistry meets modern luxury. Every piece handcrafted with passion for extraordinary moments.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up opacity-0" style={{ animationDelay: "0.8s", animationFillMode: "forwards" }}>
            <Link to="/shop" data-testid="hero-shop-btn"
              className="btn-gold-shine rounded-full px-10 py-4 text-sm font-medium tracking-wider btn-glow inline-flex items-center gap-2">
              Explore Collection <ArrowRight size={16} />
            </Link>
            <Link to="/contact" data-testid="hero-contact-btn"
              className="border border-[#D4A853]/50 text-[#D4A853] rounded-full px-10 py-4 text-sm font-medium tracking-wider hover:bg-[#D4A853]/10 transition-colors duration-300">
              Book Consultation
            </Link>
          </div>
        </div>
      </section>

      {/* Scrollable Products Showcase */}
      <section data-testid="products-showcase" className="py-20 md:py-28">
        <div className="container-luxury">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-[#D4A853] text-xs tracking-[0.3em] uppercase mb-2">The Collection</p>
              <h2 className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#E8DCD0]">Our Pieces</h2>
            </div>
            <div className="flex gap-2">
              <button data-testid="scroll-left-btn" onClick={() => scrollProducts("left")}
                className="w-10 h-10 rounded-full border border-[#D4A853]/30 flex items-center justify-center text-[#D4A853] hover:bg-[#D4A853]/10 transition-colors">
                <ChevronLeft size={18} />
              </button>
              <button data-testid="scroll-right-btn" onClick={() => scrollProducts("right")}
                className="w-10 h-10 rounded-full border border-[#D4A853]/30 flex items-center justify-center text-[#D4A853] hover:bg-[#D4A853]/10 transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
        <div ref={scrollRef} className="flex gap-5 overflow-x-auto pb-6 px-6 md:px-12 scroll-smooth" style={{ scrollbarWidth: "none", msOverflowStyle: "none", WebkitOverflowScrolling: "touch" }}>
          <style>{`[data-testid="products-showcase"] div::-webkit-scrollbar { display: none; }`}</style>
          {allProducts.map((p) => (
            <div key={p.id} className="flex-shrink-0 w-[280px] md:w-[300px]">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
        <div className="container-luxury text-center mt-8">
          <Link to="/shop" data-testid="view-all-btn"
            className="inline-flex items-center gap-2 border border-[#D4A853]/40 text-[#D4A853] rounded-full px-8 py-3.5 text-sm tracking-wider hover:bg-[#D4A853]/10 transition-colors duration-300">
            View All Pieces <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section data-testid="categories-section" className="py-20 bg-[#4A0F1E]/40">
        <div className="container-luxury">
          <div className="text-center mb-14">
            <p className="text-[#D4A853] text-xs tracking-[0.3em] uppercase mb-3">Collections</p>
            <h2 className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#E8DCD0]">Shop by Category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat, i) => (
              <Link to={`/shop/${cat.slug}`} key={cat.slug} data-testid={`category-card-${cat.slug}`}
                className="group relative aspect-[3/4] rounded-[24px] overflow-hidden animate-fade-in-up opacity-0" style={{ animationDelay: `${i * 0.15}s`, animationFillMode: "forwards" }}>
                <img src={cat.image} alt={`${cat.name} - Daniel Jubile luxury ${cat.name.toLowerCase()} collection`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2E0812]/90 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
                  <h3 className="font-['Playfair_Display'] text-xl text-[#E8DCD0] group-hover:text-[#D4A853] transition-colors duration-300">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section data-testid="story-section" className="py-24 md:py-32">
        <div className="container-luxury">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <p className="text-[#D4A853] text-xs tracking-[0.3em] uppercase mb-4">Our Story</p>
              <h2 className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#E8DCD0] mb-6 leading-tight">
                Born from Passion,<br />Crafted by Hand
              </h2>
              <div className="space-y-4 text-[#E8DCD0]/55 text-sm leading-relaxed tracking-wide">
                <p>
                  Growing up in my uncle's jewelry shop, I didn't just see gold and silver. I watched couples find the piece that would symbolize their forever. Those moments sparked a fire in me.
                </p>
                <p>
                  I spent years mastering every aspect of the craft -- from the chemistry of alloys to the physics of casting. Today, my hands touch every step: the designing, the wax carving, the metal casting, and the final high-gloss polishing.
                </p>
                <p className="text-[#D4A853]/80 italic font-['Playfair_Display'] text-base">
                  "When I carve a ring, I know it might end up on the finger of a bride, or mark a special anniversary. It becomes a beautiful part of your life."
                </p>
              </div>
              <Link to="/contact" className="inline-flex items-center gap-2 text-[#D4A853] text-sm tracking-wider mt-6 hover:gap-3 transition-all duration-300">
                Learn More <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-[24px] overflow-hidden aspect-[3/4]">
                  <img src={WORKSHOP_1} alt="Daniel Jubile master craftsman at work - jewelry making process" className="w-full h-full object-cover" loading="lazy" />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="rounded-[24px] overflow-hidden aspect-[3/4]">
                  <img src={WORKSHOP_2} alt="Daniel Jubile precision diamond setting and inspection" className="w-full h-full object-cover" loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Features */}
      <section className="py-16 bg-[#2E0812]">
        <div className="container-luxury">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Diamond, title: "Handcrafted", desc: "Every piece made by hand since 1998" },
              { icon: Shield, title: "Certified", desc: "Independent gemstone certification" },
              { icon: Truck, title: "Worldwide", desc: "Insured shipping to 180+ countries" },
              { icon: Star, title: "5-Star Rated", desc: "Trusted by collectors worldwide" },
            ].map((f, i) => (
              <div key={f.title} className="flex flex-col items-center text-center p-5 rounded-[24px] border border-[#D4A853]/5 hover:border-[#D4A853]/15 transition-colors duration-500">
                <div className="w-12 h-12 rounded-full bg-[#D4A853]/10 flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-[#D4A853]" />
                </div>
                <h3 className="font-['Playfair_Display'] text-base mb-1.5 text-[#E8DCD0]">{f.title}</h3>
                <p className="text-[#E8DCD0]/35 text-xs leading-relaxed tracking-wide">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section data-testid="reviews-section" className="py-24 md:py-32">
        <div className="container-luxury">
          <div className="text-center mb-14">
            <p className="text-[#D4A853] text-xs tracking-[0.3em] uppercase mb-3">Testimonials</p>
            <h2 className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#E8DCD0]">What Our Clients Say</h2>
          </div>
          {reviews.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map((r, i) => (
                <div key={r.id} data-testid={`review-card-${r.id}`}
                  className="bg-[#4A0F1E]/50 border border-[#D4A853]/10 rounded-[24px] p-7 animate-fade-in-up opacity-0" style={{ animationDelay: `${i * 0.1}s`, animationFillMode: "forwards" }}>
                  {renderStars(r.rating)}
                  {r.title && <h4 className="font-['Playfair_Display'] text-base text-[#E8DCD0] mt-3 mb-2">{r.title}</h4>}
                  <p className="text-[#E8DCD0]/50 text-sm leading-relaxed mb-4">{r.text}</p>
                  {r.images?.length > 0 && (
                    <div className="flex gap-2 mb-4">
                      {r.images.map((img, idx) => (
                        <div key={idx} className="w-16 h-16 rounded-[12px] overflow-hidden">
                          <img src={img} alt="Customer review photo" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-[#D4A853] text-xs tracking-wider font-medium">{r.customer_name}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#E8DCD0]/30">No reviews yet</p>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-[#2E0812]">
        <div className="container-luxury text-center">
          <h2 className="font-['Playfair_Display'] text-3xl md:text-5xl text-[#E8DCD0] mb-6">Begin Your Story</h2>
          <p className="text-[#E8DCD0]/50 text-base max-w-xl mx-auto mb-10 tracking-wide leading-relaxed">
            Every masterpiece begins with a vision. Let us craft something extraordinary for you.
          </p>
          <Link to="/contact" className="bg-[#D4A853] text-[#2E0812] rounded-full px-10 py-4 text-sm font-medium tracking-wider btn-glow inline-flex items-center gap-2 hover:bg-[#EACF8F] transition-colors duration-300">
            Contact Us <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
      <ChatWidget />
    </div>
  );
}
