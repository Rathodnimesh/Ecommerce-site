import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isBuyerAuthenticated } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!isBuyerAuthenticated) {
      setWishlistItems([]);
      return;
    }
    setWishlistLoading(true);
    try {
      const res = await api.get("/api/wishlist");
      setWishlistItems(res.data || []);
    } catch {
      // Keep existing state if background fetch fails
    } finally {
      setWishlistLoading(false);
    }
  }, [isBuyerAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const wishlistIds = useMemo(
    () => new Set(wishlistItems.map((item) => item.product_id)),
    [wishlistItems]
  );

  const isInWishlist = useCallback(
    (productId) => wishlistIds.has(productId),
    [wishlistIds]
  );

  const toggleWishlist = async (productId) => {
    if (!isBuyerAuthenticated) return { in_wishlist: false };
    const res = await api.post(`/api/wishlist/toggle/${productId}`);
    setWishlistItems(res.data?.items || []);
    return res.data;
  };

  const removeFromWishlist = async (productId) => {
    if (!isBuyerAuthenticated) return;
    const res = await api.delete(`/api/wishlist/remove/${productId}`);
    setWishlistItems(res.data || []);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        wishlistLoading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used inside a WishlistProvider");
  }
  return ctx;
}
