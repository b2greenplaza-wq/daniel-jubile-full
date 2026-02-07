import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ChatWidget } from "@/components/ChatWidget";
import { Search, SlidersHorizontal, X } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ShopPage() {
  const { category: urlCategory } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(urlCategory || "all");
  const [showSaleOnly, setShowSaleOnly] = useState(false);
  const [total, setTotal] = useState(0);
  const categories = ["all", "rings", "necklaces", "earrings", "bracelets"];

  useEffect(() => {
    if (urlCategory) setActiveCategory(urlCategory);
  }, [urlCategory]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory !== "all") params.set("category", activeCategory);
    if (search) params.set("search", search);
    if (showSaleOnly) params.set("on_sale", "true");
    params.set("limit", "50");

    axios.get(`${API}/products?${params}`)
      .then(res => { setProducts(res.data.products); setTotal(res.data.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeCategory, search, showSaleOnly]);

  useEffect(() => {
    const cat = activeCategory === "all" ? "" : ` - ${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}`;
    document.title = `Shop${cat} | Daniel Jubile Luxury Jewelry`;
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-[#5B1B29]">
      <Navbar />
      
      <section className="pt-28 pb-12 md:pt-36 md:pb-16">
        <div className="container-luxury text-center">
          <p className="text-[#D4A853] text-xs tracking-[0.3em] uppercase mb-3">Our Collection</p>
          <h1 data-testid="shop-title" className="font-['Playfair_Display'] text-4xl md:text-5xl text-[#E8DCD0] mb-4">
            {activeCategory === "all" ? "All Pieces" : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}
          </h1>
          <p className="text-[#E8DCD0]/50 text-sm tracking-wide">{total} exquisite pieces</p>
        </div>
      </section>

      <section className="pb-8">
        <div className="container-luxury">
          {/* Search */}
          <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
            <div className="relative flex-1 w-full">
              <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#E8DCD0]/30" />
              <input data-testid="shop-search" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search jewelry..."
                className="w-full bg-[#2E0812] border border-[#D4A853]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-full pl-12 pr-10 py-3.5 text-sm outline-none focus:border-[#D4A853]/40 transition-colors" />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#E8DCD0]/30 hover:text-[#D4A853]">
                  <X size={16} />
                </button>
              )}
            </div>
            <button data-testid="sale-filter-btn" onClick={() => setShowSaleOnly(!showSaleOnly)}
              className={`flex items-center gap-2 rounded-full px-6 py-3.5 text-sm tracking-wider border transition-colors duration-300 ${showSaleOnly ? "bg-[#D4A853] text-[#2E0812] border-[#D4A853]" : "border-[#D4A853]/20 text-[#E8DCD0]/60 hover:border-[#D4A853]/40"}`}>
              <SlidersHorizontal size={16} /> On Sale
            </button>
          </div>

          {/* Category pills */}
          <div data-testid="category-filters" className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map(c => (
              <button key={c} data-testid={`filter-${c}`}
                onClick={() => setActiveCategory(c)}
                className={`rounded-full px-6 py-2.5 text-xs tracking-[0.12em] uppercase font-medium transition-colors duration-300 ${activeCategory === c ? "bg-[#D4A853] text-[#2E0812]" : "border border-[#D4A853]/20 text-[#E8DCD0]/60 hover:border-[#D4A853]/40 hover:text-[#E8DCD0]"}`}>
                {c === "all" ? "All" : c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-luxury">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1,2,3,4,5,6,7,8].map(i => (
                <div key={i} className="aspect-[3/4] rounded-[24px] bg-[#4A0F1E] animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-[#E8DCD0]/40 text-lg">No pieces found</p>
              <button onClick={() => { setSearch(""); setActiveCategory("all"); setShowSaleOnly(false); }}
                className="mt-4 text-[#D4A853] text-sm hover:underline">Clear all filters</button>
            </div>
          ) : (
            <div data-testid="products-grid" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((p, i) => (
                <div key={p.id} className="animate-fade-in-up opacity-0" style={{ animationDelay: `${i * 0.05}s`, animationFillMode: "forwards" }}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
      <ChatWidget />
    </div>
  );
}
