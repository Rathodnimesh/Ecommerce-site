import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const GUEST_CART_KEY = "shopkart_guest_cart";

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

function computeTotals(items) {
  let totalItems = 0;
  let itemsSubtotal = 0;
  for (const item of items) {
    const price = Number(item.product?.price || 0);
    const qty = Number(item.quantity || 0);
    totalItems += qty;
    itemsSubtotal += price * qty;
  }
  const roundedSubtotal = Math.round(itemsSubtotal * 100) / 100;
  const discountAmount = Math.round(roundedSubtotal * 0.1 * 100) / 100;
  const newYearDiscount = Math.round(roundedSubtotal * 0.05 * 100) / 100;
  const totalAmount = Math.max(
    0,
    Math.round((roundedSubtotal - discountAmount - newYearDiscount) * 100) / 100
  );
  return {
    totalItems,
    itemsSubtotal: roundedSubtotal,
    discountAmount,
    newYearDiscount,
    totalAmount,
  };
}

export function CartProvider({ children }) {
  const { isBuyerAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsSubtotal, setItemsSubtotal] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [newYearDiscount, setNewYearDiscount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [cartLoading, setCartLoading] = useState(false);

  const applyServerCart = (cartData) => {
    setItems(cartData.items || []);
    setTotalItems(cartData.total_items || 0);
    setItemsSubtotal(cartData.items_subtotal || 0);
    setDiscountAmount(cartData.discount_amount || 0);
    setNewYearDiscount(cartData.new_year_discount || 0);
    setTotalAmount(cartData.total_amount || 0);
  };

  const applyGuestCart = (guestItems) => {
    writeGuestCart(guestItems);
    const {
      totalItems: count,
      itemsSubtotal: sub,
      discountAmount: disc,
      newYearDiscount: nyDisc,
      totalAmount: sum,
    } = computeTotals(guestItems);
    setItems(guestItems);
    setTotalItems(count);
    setItemsSubtotal(sub);
    setDiscountAmount(disc);
    setNewYearDiscount(nyDisc);
    setTotalAmount(sum);
  };

  const refreshCart = useCallback(async () => {
    if (!isBuyerAuthenticated) {
      const guest = readGuestCart();
      const {
        totalItems: count,
        itemsSubtotal: sub,
        discountAmount: disc,
        newYearDiscount: nyDisc,
        totalAmount: sum,
      } = computeTotals(guest);
      setItems(guest);
      setTotalItems(count);
      setItemsSubtotal(sub);
      setDiscountAmount(disc);
      setNewYearDiscount(nyDisc);
      setTotalAmount(sum);
      return;
    }

    setCartLoading(true);
    try {
      const guest = readGuestCart();
      if (guest.length > 0) {
        const syncPayload = {
          items: guest.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
          })),
        };
        const res = await api.post("/api/cart/sync", syncPayload);
        localStorage.removeItem(GUEST_CART_KEY);
        applyServerCart(res.data);
      } else {
        const res = await api.get("/api/cart");
        applyServerCart(res.data);
      }
    } catch (err) {
      console.error("Failed to load cart:", err);
    } finally {
      setCartLoading(false);
    }
  }, [isBuyerAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (product, quantity = 1) => {
    if (!isBuyerAuthenticated) {
      const current = readGuestCart();
      const existingIndex = current.findIndex(
        (item) => item.product_id === product.id
      );
      if (existingIndex >= 0) {
        current[existingIndex].quantity = Math.min(
          99,
          current[existingIndex].quantity + quantity
        );
        current[existingIndex].subtotal =
          Math.round(current[existingIndex].quantity * product.price * 100) / 100;
      } else {
        current.push({
          id: product.id,
          product_id: product.id,
          quantity,
          product,
          subtotal: Math.round(quantity * product.price * 100) / 100,
        });
      }
      applyGuestCart([...current]);
      return;
    }

    const res = await api.post("/api/cart/add", {
      product_id: product.id,
      quantity,
    });
    applyServerCart(res.data);
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (!isBuyerAuthenticated) {
      const current = readGuestCart();
      const updated =
        newQuantity <= 0
          ? current.filter((item) => item.product_id !== productId)
          : current.map((item) =>
              item.product_id === productId
                ? {
                    ...item,
                    quantity: Math.min(99, newQuantity),
                    subtotal:
                      Math.round(
                        Math.min(99, newQuantity) * item.product.price * 100
                      ) / 100,
                  }
                : item
            );
      applyGuestCart(updated);
      return;
    }

    const res = await api.put(`/api/cart/update/${productId}`, {
      quantity: Math.max(0, Math.min(99, newQuantity)),
    });
    applyServerCart(res.data);
  };

  const removeFromCart = async (productId) => {
    if (!isBuyerAuthenticated) {
      const updated = readGuestCart().filter(
        (item) => item.product_id !== productId
      );
      applyGuestCart(updated);
      return;
    }

    const res = await api.delete(`/api/cart/remove/${productId}`);
    applyServerCart(res.data);
  };

  const clearCartState = () => {
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
    setTotalItems(0);
    setItemsSubtotal(0);
    setDiscountAmount(0);
    setNewYearDiscount(0);
    setTotalAmount(0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        itemsSubtotal,
        discountAmount,
        newYearDiscount,
        totalAmount,
        cartLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        refreshCart,
        clearCartState,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return ctx;
}
