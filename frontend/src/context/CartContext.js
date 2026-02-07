import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const CartContext = createContext(null);

const getCartId = () => {
  let id = localStorage.getItem("dj_cart_id");
  if (!id) {
    id = "cart_" + Math.random().toString(36).substr(2, 12);
    localStorage.setItem("dj_cart_id", id);
  }
  return id;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const cartId = getCartId();

  const fetchCart = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/cart/${cartId}`);
      setCart(res.data);
    } catch (e) {
      console.error("Failed to fetch cart", e);
    }
  }, [cartId]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, quantity, selectedVariations) => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/cart/add?cart_id=${cartId}`, {
        product_id: productId, quantity, selected_variations: selectedVariations
      });
      setCart(res.data);
    } finally { setLoading(false); }
  };

  const updateQuantity = async (itemId, quantity) => {
    setLoading(true);
    try {
      const res = await axios.put(`${API}/cart/update?cart_id=${cartId}`, {
        item_id: itemId, quantity
      });
      setCart(res.data);
    } finally { setLoading(false); }
  };

  const removeItem = async (itemId) => {
    setLoading(true);
    try {
      const res = await axios.delete(`${API}/cart/remove/${itemId}?cart_id=${cartId}`);
      setCart(res.data);
    } finally { setLoading(false); }
  };

  const itemCount = cart.items?.reduce((sum, i) => sum + (i.quantity || 0), 0) || 0;

  return (
    <CartContext.Provider value={{ cart, cartId, loading, addToCart, updateQuantity, removeItem, fetchCart, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
