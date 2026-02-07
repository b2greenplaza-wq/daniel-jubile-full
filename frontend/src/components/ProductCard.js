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
      className="group relative flex flex-col items-center text-center gap-4 p-5 bg-[#571224]/50 hover:bg-[#571224] border border-[#C4A265]/10 hover:border-[#C4A265]/30 rounded-[24px] product-card-hover cursor-pointer">
      
      {hasDiscount && (
        <div data-testid={`sale-badge-${product.id}`} className="absolute top-4 right-4 z-10 sale-badge">
          {product.sale_percent}% OFF
        </div>
      )}

      <div className="w-full aspect-square rounded-[20px] overflow-hidden bg-[#3A0A18]">
        <img
          src={image?.url || "https://placehold.co/400x400/5D0E28/D4AF37?text=DJ"}
          alt={image?.alt || product.alt_text || product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
      </div>

      <div className="flex flex-col items-center gap-2 w-full px-2">
        <span className="text-[10px] tracking-[0.2em] uppercase text-[#C4A265]/60">{product.category}</span>
        <h3 className="font-['Playfair_Display'] text-lg text-[#E8DCD0] group-hover:text-[#C4A265] transition-colors duration-300 line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-3">
          {hasDiscount && (
            <span data-testid={`original-price-${product.id}`} className="text-sm text-[#E8DCD0]/40 line-through">
              {formatPrice(product.base_price)}
            </span>
          )}
          <span data-testid={`product-price-${product.id}`} className={`text-base font-medium ${hasDiscount ? "text-[#C4A265]" : "text-[#E8DCD0]/80"}`}>
            {formatPrice(salePrice)}
          </span>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
        <div className="bg-[#C4A265] text-[#3A0A18] text-center py-3 rounded-full text-sm font-medium tracking-wider">
          View Details
        </div>
      </div>
    </Link>
  );
};
