import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatWidget } from "@/components/ChatWidget";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { ShoppingBag, ChevronLeft, Minus, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariations, setSelectedVariations] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    axios.get(`${API}/products/${id}`)
      .then(res => {
        setProduct(res.data);
        // Set default variations
        const defaults = {};
        (res.data.variations || []).forEach(v => {
          if (v.options?.length) defaults[v.name] = v.options[0].value;
        });
        setSelectedVariations(defaults);
        document.title = `${res.data.name} | Daniel Jubile`;
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-[#6B1530]">
      <Navbar />
      <div className="pt-32 container-luxury">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="aspect-square rounded-[24px] bg-[#571224] animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-48 rounded-[20px] bg-[#571224] animate-pulse" />
            <div className="h-12 w-72 rounded-[20px] bg-[#571224] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const calculatePrice = () => {
    let price = product.base_price;
    (product.variations || []).forEach(v => {
      const selected = selectedVariations[v.name];
      if (selected) {
        const opt = v.options.find(o => o.value === selected);
        if (opt) price += opt.price_modifier;
      }
    });
    if (product.sale_active && product.sale_percent > 0) {
      return { original: price, sale: Math.round(price * (1 - product.sale_percent / 100) * 100) / 100, hasSale: true };
    }
    return { original: price, sale: price, hasSale: false };
  };

  const pricing = calculatePrice();

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addToCart(product.id, quantity, selectedVariations);
      toast.success("Added to cart", { description: `${product.name} x${quantity}` });
    } catch (e) {
      toast.error("Failed to add to cart");
    }
    setAdding(false);
  };

  return (
    <div className="min-h-screen bg-[#6B1530]">
      <Navbar />
      
      <div className="pt-28 pb-24 container-luxury">
        <Link to="/shop" data-testid="back-to-shop" className="inline-flex items-center gap-2 text-[#E8DCD0]/50 hover:text-[#C4A265] text-sm tracking-wide mb-8 transition-colors">
          <ChevronLeft size={16} /> Back to Shop
        </Link>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          {/* Images */}
          <div data-testid="product-images" className="space-y-4">
            <div className="aspect-square rounded-[24px] overflow-hidden bg-[#3A0A18]">
              <img
                src={product.images?.[selectedImage]?.url || "https://placehold.co/800x800/5D0E28/D4AF37?text=DJ"}
                alt={product.images?.[selectedImage]?.alt || product.alt_text || product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImage(i)}
                    className={`w-20 h-20 rounded-[16px] overflow-hidden border-2 transition-colors ${i === selectedImage ? "border-[#C4A265]" : "border-transparent hover:border-[#C4A265]/30"}`}>
                    <img src={img.url} alt={img.alt || product.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div data-testid="product-details" className="flex flex-col gap-6">
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#C4A265]/60 mb-2">{product.category}</p>
              <h1 data-testid="product-name" className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#E8DCD0] mb-3">{product.name}</h1>
              <p className="text-[#E8DCD0]/50 text-sm leading-relaxed tracking-wide">{product.description}</p>
            </div>

            {/* Price */}
            <div data-testid="product-pricing" className="flex items-baseline gap-4">
              {pricing.hasSale && (
                <span className="text-xl text-[#E8DCD0]/40 line-through">{formatPrice(pricing.original)}</span>
              )}
              <span className={`text-3xl font-medium ${pricing.hasSale ? "text-[#C4A265]" : "text-[#E8DCD0]"}`}>
                {formatPrice(pricing.sale)}
              </span>
              {pricing.hasSale && (
                <span className="sale-badge text-xs">{product.sale_percent}% OFF</span>
              )}
            </div>

            {/* Variations */}
            {(product.variations || []).map(variation => (
              <div key={variation.name} data-testid={`variation-${variation.name.toLowerCase().replace(/\s/g, "-")}`}>
                <p className="text-xs tracking-[0.15em] uppercase text-[#E8DCD0]/60 mb-3">{variation.name}</p>
                <div className="flex flex-wrap gap-2">
                  {variation.options.map(opt => (
                    <button key={opt.value}
                      onClick={() => setSelectedVariations(prev => ({ ...prev, [variation.name]: opt.value }))}
                      data-testid={`variation-option-${opt.value.replace(/\s/g, "-")}`}
                      className={`rounded-full px-5 py-2.5 text-xs tracking-wide border transition-colors duration-300 ${selectedVariations[variation.name] === opt.value
                        ? "bg-[#C4A265] text-[#3A0A18] border-[#C4A265]"
                        : "border-[#C4A265]/20 text-[#E8DCD0]/60 hover:border-[#C4A265]/40"}`}>
                      {opt.value} {opt.price_modifier > 0 ? `(+${formatPrice(opt.price_modifier)})` : ""}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity */}
            <div>
              <p className="text-xs tracking-[0.15em] uppercase text-[#E8DCD0]/60 mb-3">Quantity</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-[#C4A265]/20 rounded-full">
                  <button data-testid="qty-decrease" onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center text-[#E8DCD0]/50 hover:text-[#C4A265] transition-colors">
                    <Minus size={16} />
                  </button>
                  <span data-testid="qty-display" className="w-10 text-center text-sm text-[#E8DCD0]">{quantity}</span>
                  <button data-testid="qty-increase" onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 flex items-center justify-center text-[#E8DCD0]/50 hover:text-[#C4A265] transition-colors">
                    <Plus size={16} />
                  </button>
                </div>
                <span className="text-[#E8DCD0]/30 text-xs">{product.stock} in stock</span>
              </div>
            </div>

            {/* Add to Cart */}
            <button data-testid="add-to-cart-btn" onClick={handleAddToCart} disabled={adding || product.stock === 0}
              className="w-full bg-[#C4A265] text-[#3A0A18] rounded-full py-4 text-sm font-medium tracking-wider btn-glow flex items-center justify-center gap-2 hover:bg-[#D4C5A8] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
              {adding ? "Adding..." : product.stock === 0 ? "Out of Stock" : <><ShoppingBag size={18} /> Add to Cart</>}
            </button>

            {/* Meta info */}
            <div className="border-t border-[#C4A265]/10 pt-6 space-y-2">
              <p className="text-[#E8DCD0]/30 text-xs tracking-wide">SKU: DJ-{product.id?.slice(0, 8).toUpperCase()}</p>
              <p className="text-[#E8DCD0]/30 text-xs tracking-wide">Category: {product.category}</p>
              <p className="text-[#E8DCD0]/30 text-xs tracking-wide">Free worldwide insured shipping</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
      <ChatWidget />
    </div>
  );
}
