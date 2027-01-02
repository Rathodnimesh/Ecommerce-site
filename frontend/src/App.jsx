import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import OrderUpdateNotifier from "./components/OrderUpdateNotifier";
import ProtectedRoute, { AdminRoute } from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ThemeProvider } from "./context/ThemeContext";
import { WishlistProvider } from "./context/WishlistContext";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import OrdersPage from "./pages/OrdersPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProductReviewsPage from "./pages/ProductReviewsPage";
import RegisterPage from "./pages/RegisterPage";
import UsersDataPage from "./pages/UsersDataPage";
import WelcomePage from "./pages/WelcomePage";
import WishlistPage from "./pages/WishlistPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function EntryRoute() {
  const { isAuthenticated, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return isAuthenticated ? <HomePage /> : <WelcomePage />;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
            <div className="flex min-h-screen flex-col bg-slate-50 transition-colors dark:bg-slate-950">
            <OrderUpdateNotifier />
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<EntryRoute />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/admin-login" element={<AdminLoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboardPage />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/shop"
                  element={
                    <AdminRoute>
                      <HomePage />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/product/:id"
                  element={
                    <AdminRoute>
                      <ProductDetailPage />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/product/:id"
                  element={
                    <ProtectedRoute>
                      <ProductDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/product/:id/reviews"
                  element={
                    <ProtectedRoute>
                      <ProductReviewsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reviews"
                  element={
                    <ProtectedRoute>
                      <ProductReviewsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/wishlist"
                  element={
                    <ProtectedRoute>
                      <WishlistPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <UsersDataPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/cart"
                  element={
                    <ProtectedRoute>
                      <CartPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/order-success/:orderId"
                  element={
                    <ProtectedRoute>
                      <OrderSuccessPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <OrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
              <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
                <div>
                  <p className="text-lg font-extrabold tracking-tight text-white">
                    Shop<span className="text-indigo-400">Kart</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    Your trusted everyday marketplace for electronics, fashion,
                    sports, stationery, and workspace essentials across India.
                  </p>
                </div>
                <div className="text-xs">
                  <p className="font-bold uppercase tracking-wider text-white">
                    Payment Options
                  </p>
                  <p className="mt-2 text-slate-400">
                    Cash on Delivery (All Items) • UPI (GPay, PhonePe, Paytm &amp;
                    More) • Debit Card
                  </p>
                </div>
                <div className="text-xs">
                  <p className="font-bold uppercase tracking-wider text-white">
                    Delivery &amp; Offers
                  </p>
                  <p className="mt-2 text-slate-400">
                    Flat 10% OFF on Cart Subtotal • Express 1–2 Day Delivery at
                    ₹199 • Free Standard Shipping
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-800 py-3.5 text-center text-[11px] text-slate-500">
                © {new Date().getFullYear()} ShopKart Online Shopping • All
                Rights Reserved
              </div>
            </footer>
          </div>
          </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </HashRouter>
  );
}
