import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatWidget } from "@/components/ChatWidget";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { ShoppingBag, ChevronLeft, Minus, Plus, Star } from "lucide-react";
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
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ customer_name: "", rating: 5, title: "", text: "" });
  const [reviewImages, setReviewImages] = useState([]);
  const [submittingReview, setSubmittingReview] = useState(false);
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/products/${id}`),
      axios.get(`${API}/reviews?product_id=${id}`)
    ]).then(([pRes, rRes]) => {
      setProduct(pRes.data);
      setReviews(rRes.data.reviews || []);
      const defaults = {};
      (pRes.data.variations || []).forEach(v => {
        if (v.options?.length) defaults[v.name] = v.options[0].value;
      });
      setSelectedVariations(defaults);
      document.title = `${pRes.data.name} | Daniel Jubile`;
    }).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-[#5B1B29]">
      <Navbar />
      <div className="pt-32 container-luxury">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="aspect-square rounded-[24px] bg-[#4A0F1E] animate-pulse" />
          <div className="space-y-4"><div className="h-8 w-48 rounded-[20px] bg-[#4A0F1E] animate-pulse" /></div>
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
    } catch { toast.error("Failed to add to cart"); }
    setAdding(false);
  };

  const handleReviewImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setReviewImages(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.customer_name.trim() || !reviewForm.text.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await axios.post(`${API}/reviews`, { ...reviewForm, product_id: id, images: reviewImages });
      setReviews(prev => [res.data, ...prev]);
      setReviewForm({ customer_name: "", rating: 5, title: "", text: "" });
      setReviewImages([]);
      toast.success("Review submitted!");
    } catch { toast.error("Failed to submit review"); }
    setSubmittingReview(false);
  };

  const renderStars = (count) => (
    <div className="flex gap-0.5">{[1,2,3,4,5].map(i => <Star key={i} size={14} className={i <= count ? "text-[#D4A853] fill-[#D4A853]" : "text-[#D4A853]/20"} />)}</div>
  );

  return (
    <div className="min-h-screen bg-[#5B1B29]">
      <Navbar />
      <div className="pt-28 pb-12 container-luxury">
        <Link to="/shop" data-testid="back-to-shop" className="inline-flex items-center gap-2 text-[#E8DCD0]/50 hover:text-[#D4A853] text-sm tracking-wide mb-8 transition-colors">
          <ChevronLeft size={16} /> Back to Shop
        </Link>
        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          {/* Images */}
          <div data-testid="product-images" className="space-y-4">
            <div className="aspect-square rounded-[24px] overflow-hidden bg-[#2E0812]">
              <img src={product.images?.[selectedImage]?.url || "https://placehold.co/800x800/6B1530/C4A265?text=DJ"}
                alt={product.images?.[selectedImage]?.alt || product.alt_text || product.name} className="w-full h-full object-cover" />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImage(i)}
                    className={`w-20 h-20 rounded-[16px] overflow-hidden border-2 transition-colors ${i === selectedImage ? "border-[#D4A853]" : "border-transparent hover:border-[#D4A853]/30"}`}>
                    <img src={img.url} alt={img.alt || product.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          {/* Details */}
          <div data-testid="product-details" className="flex flex-col gap-5">
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#D4A853]/60 mb-2">{product.category}</p>
              <h1 data-testid="product-name" className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#E8DCD0] mb-3">{product.name}</h1>
              <p className="text-[#E8DCD0]/50 text-sm leading-relaxed tracking-wide">{product.description}</p>
            </div>
            <div data-testid="product-pricing" className="flex items-baseline gap-4">
              {pricing.hasSale && <span className="text-xl text-[#E8DCD0]/40 line-through">{formatPrice(pricing.original)}</span>}
              <span className={`text-3xl font-medium ${pricing.hasSale ? "text-[#D4A853]" : "text-[#E8DCD0]"}`}>{formatPrice(pricing.sale)}</span>
              {pricing.hasSale && <span className="sale-badge text-xs">{product.sale_percent}% OFF</span>}
            </div>
            {(product.variations || []).map(variation => (
              <div key={variation.name} data-testid={`variation-${variation.name.toLowerCase().replace(/\s/g, "-")}`}>
                <p className="text-xs tracking-[0.15em] uppercase text-[#E8DCD0]/60 mb-3">{variation.name}</p>
                <div className="flex flex-wrap gap-2">
                  {variation.options.map(opt => (
                    <button key={opt.value} onClick={() => setSelectedVariations(prev => ({ ...prev, [variation.name]: opt.value }))}
                      data-testid={`variation-option-${opt.value.replace(/\s/g, "-")}`}
                      className={`rounded-full px-5 py-2.5 text-xs tracking-wide border transition-colors duration-300 ${selectedVariations[variation.name] === opt.value ? "bg-[#D4A853] text-[#2E0812] border-[#D4A853]" : "border-[#D4A853]/20 text-[#E8DCD0]/60 hover:border-[#D4A853]/40"}`}>
                      {opt.value} {opt.price_modifier > 0 ? `(+${formatPrice(opt.price_modifier)})` : ""}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div>
              <p className="text-xs tracking-[0.15em] uppercase text-[#E8DCD0]/60 mb-3">Quantity</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-[#D4A853]/20 rounded-full">
                  <button data-testid="qty-decrease" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center text-[#E8DCD0]/50 hover:text-[#D4A853]"><Minus size={16} /></button>
                  <span data-testid="qty-display" className="w-10 text-center text-sm text-[#E8DCD0]">{quantity}</span>
                  <button data-testid="qty-increase" onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 flex items-center justify-center text-[#E8DCD0]/50 hover:text-[#D4A853]"><Plus size={16} /></button>
                </div>
                <span className="text-[#E8DCD0]/30 text-xs">{product.stock} in stock</span>
              </div>
            </div>
            <button data-testid="add-to-cart-btn" onClick={handleAddToCart} disabled={adding || product.stock === 0}
              className="w-full bg-[#D4A853] text-[#2E0812] rounded-full py-4 text-sm font-medium tracking-wider btn-glow flex items-center justify-center gap-2 hover:bg-[#EACF8F] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
              {adding ? "Adding..." : product.stock === 0 ? "Out of Stock" : <><ShoppingBag size={18} /> Add to Cart</>}
            </button>
            <div className="border-t border-[#D4A853]/10 pt-5 space-y-1.5">
              <p className="text-[#E8DCD0]/30 text-xs tracking-wide">SKU: DJ-{product.id?.slice(0, 8).toUpperCase()}</p>
              <p className="text-[#E8DCD0]/30 text-xs tracking-wide">Free worldwide insured shipping</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section data-testid="product-reviews-section" className="pb-24 container-luxury">
        <div className="border-t border-[#D4A853]/10 pt-16">
          <h2 className="font-['Playfair_Display'] text-2xl text-[#E8DCD0] mb-8">Customer Reviews</h2>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Review Form */}
            <div className="lg:col-span-1">
              <form data-testid="review-form" onSubmit={handleSubmitReview} className="bg-[#4A0F1E]/50 border border-[#D4A853]/10 rounded-[24px] p-6 space-y-4 sticky top-28">
                <h3 className="font-['Playfair_Display'] text-base text-[#E8DCD0]">Write a Review</h3>
                <input data-testid="review-name-input" value={reviewForm.customer_name} onChange={e => setReviewForm(p => ({...p, customer_name: e.target.value}))}
                  placeholder="Your Name" required className="w-full bg-[#2E0812] border border-[#D4A853]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[16px] px-4 py-3 text-sm outline-none focus:border-[#D4A853]/40" />
                <div>
                  <p className="text-xs text-[#E8DCD0]/40 mb-2">Rating</p>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => (
                      <button key={i} type="button" onClick={() => setReviewForm(p => ({...p, rating: i}))}
                        className="transition-transform hover:scale-110">
                        <Star size={20} className={i <= reviewForm.rating ? "text-[#D4A853] fill-[#D4A853]" : "text-[#D4A853]/20"} />
                      </button>
                    ))}
                  </div>
                </div>
                <input value={reviewForm.title} onChange={e => setReviewForm(p => ({...p, title: e.target.value}))}
                  placeholder="Review Title" className="w-full bg-[#2E0812] border border-[#D4A853]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[16px] px-4 py-3 text-sm outline-none focus:border-[#D4A853]/40" />
                <textarea data-testid="review-text-input" value={reviewForm.text} onChange={e => setReviewForm(p => ({...p, text: e.target.value}))}
                  placeholder="Share your experience..." rows={4} required className="w-full bg-[#2E0812] border border-[#D4A853]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[16px] px-4 py-3 text-sm outline-none focus:border-[#D4A853]/40 resize-none" />
                <div>
                  <p className="text-xs text-[#E8DCD0]/40 mb-2">Add Photos (optional)</p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {reviewImages.map((img, i) => (
                      <div key={i} className="relative w-14 h-14 rounded-[10px] overflow-hidden">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setReviewImages(prev => prev.filter((_,idx) => idx !== i))}
                          className="absolute top-0.5 right-0.5 bg-red-500/80 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px]">x</button>
                      </div>
                    ))}
                    {reviewImages.length < 4 && (
                      <label className="w-14 h-14 rounded-[10px] border border-dashed border-[#D4A853]/25 flex items-center justify-center cursor-pointer hover:border-[#D4A853]/40 transition-colors">
                        <span className="text-[#D4A853]/40 text-lg">+</span>
                        <input data-testid="review-image-upload" type="file" accept="image/*" onChange={handleReviewImageUpload} className="hidden" />
                      </label>
                    )}
                  </div>
                </div>
                <button data-testid="submit-review-btn" type="submit" disabled={submittingReview}
                  className="w-full bg-[#D4A853] text-[#2E0812] rounded-full py-3 text-sm font-medium tracking-wider hover:bg-[#EACF8F] transition-colors disabled:opacity-50">
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-[#E8DCD0]/30 text-sm py-8">No reviews yet. Be the first to share your experience!</p>
              ) : reviews.map(r => (
                <div key={r.id} data-testid={`product-review-${r.id}`} className="bg-[#4A0F1E]/30 border border-[#D4A853]/5 rounded-[20px] p-6">
                  <div className="flex items-center justify-between mb-2">
                    {renderStars(r.rating)}
                    <span className="text-[#E8DCD0]/20 text-xs">{r.created_at ? new Date(r.created_at).toLocaleDateString() : ""}</span>
                  </div>
                  {r.title && <h4 className="text-[#E8DCD0] text-sm font-medium mb-1">{r.title}</h4>}
                  <p className="text-[#E8DCD0]/50 text-sm leading-relaxed">{r.text}</p>
                  {r.images?.length > 0 && (
                    <div className="flex gap-2 mt-3">
                      {r.images.map((img, idx) => (
                        <div key={idx} className="w-16 h-16 rounded-[10px] overflow-hidden"><img src={img} alt="" className="w-full h-full object-cover" /></div>
                      ))}
                    </div>
                  )}
                  <p className="text-[#D4A853] text-xs mt-3 tracking-wider">{r.customer_name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <ChatWidget />
    </div>
  );
}
