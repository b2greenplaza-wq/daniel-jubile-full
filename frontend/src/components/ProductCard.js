import React from "react";
import { Link } from "react-router-dom";
import { useCurrency } from "@/context/CurrencyContext";

export const ProductCard = ({ product }) => {
  const { formatPrice } = useCurrency();
  const image = product.images?.[0];
  const hasDiscount = product.sale_active && product.sale_percent > 0;
  const salePrice = hasDiscount ? product.base_price * (1 - product.sale_percent / 100) : product.base_price;

  return (
    <Link to={`/product/${product.id}`} data-testid={`product-card-${product.id}`}
      className="group relative flex flex-col items-center text-center gap-4 p-5 bg-[#4A0B20]/50 hover:bg-[#4A0B20] border border-[#D4AF37]/10 hover:border-[#D4AF37]/30 rounded-[24px] product-card-hover cursor-pointer">
      
      {hasDiscount && (
        <div data-testid={`sale-badge-${product.id}`} className="absolute top-4 right-4 z-10 sale-badge">
          {product.sale_percent}% OFF
        </div>
      )}

      <div className="w-full aspect-square rounded-[20px] overflow-hidden bg-[#2A0510]">
        <img
          src={image?.url || "https://placehold.co/400x400/5D0E28/D4AF37?text=DJ"}
          alt={image?.alt || product.alt_text || product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
      </div>

      <div className="flex flex-col items-center gap-2 w-full px-2">
        <span className="text-[10px] tracking-[0.2em] uppercase text-[#D4AF37]/60">{product.category}</span>
        <h3 className="font-['Playfair_Display'] text-lg text-[#F5E6D3] group-hover:text-[#D4AF37] transition-colors duration-300 line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-3">
          {hasDiscount && (
            <span data-testid={`original-price-${product.id}`} className="text-sm text-[#F5E6D3]/40 line-through">
              {formatPrice(product.base_price)}
            </span>
          )}
          <span data-testid={`product-price-${product.id}`} className={`text-base font-medium ${hasDiscount ? "text-[#D4AF37]" : "text-[#F5E6D3]/80"}`}>
            {formatPrice(salePrice)}
          </span>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
        <div className="bg-[#D4AF37] text-[#2A0510] text-center py-3 rounded-full text-sm font-medium tracking-wider">
          View Details
        </div>
      </div>
    </Link>
  );
};
