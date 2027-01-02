import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Heart,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Package,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sun,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import { useWishlist } from "../context/WishlistContext";

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { wishlistCount } = useWishlist();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isOnAdminRoute = location.pathname.startsWith("/admin");

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate(isOnAdminRoute ? "/admin-login" : "/", { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
      isActive
        ? "bg-slate-900 text-white shadow-sm dark:bg-indigo-600"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-xs backdrop-blur-md">
      {/* Subtle Brand Top Bar */}
      <div className="bg-slate-950 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-slate-200">
        <span>
          <span className="font-bold text-amber-300">FLAT 10% OFF</span> on Cart
          Subtotal •{" "}
          <span className="font-semibold text-emerald-300">
            Cash on Delivery
          </span>{" "}
          on All Orders • Express Delivery ₹199
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to={isOnAdminRoute && isAdmin ? "/admin" : "/"}
          className="group flex items-center gap-2.5"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-indigo-900 to-indigo-600 text-white shadow-md shadow-indigo-500/20 transition-transform group-hover:scale-105">
            <ShoppingBag className="h-5 w-5 text-amber-300" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Shop
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Kart
              </span>
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-slate-400">
              Official Store
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to White Mode" : "Switch to Dark Mode"}
            title={isDark ? "Switch to White Mode" : "Switch to Dark Mode"}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:border-amber-400/50 dark:hover:bg-slate-700"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-300" />
                <span>White</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-600" />
                <span>Dark</span>
              </>
            )}
          </button>

          {isAuthenticated ? (
            <>
              <NavLink
                to={isOnAdminRoute && isAdmin ? "/admin/shop" : "/"}
                end
                className={navLinkClass}
              >
                Shop
              </NavLink>

              {isOnAdminRoute && isAdmin ? (
                <NavLink to="/admin" end className={navLinkClass}>
                  <ShieldCheck className="h-4 w-4 text-amber-400" />
                  Admin Dashboard
                </NavLink>
              ) : (
                <>
                  <NavLink to="/wishlist" className={navLinkClass}>
                    <span className="relative flex items-center gap-1.5">
                      <Heart className="h-4 w-4 text-rose-500" />
                      Wishlist
                      {wishlistCount > 0 && (
                        <span className="ml-0.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                          {wishlistCount}
                        </span>
                      )}
                    </span>
                  </NavLink>

                  <NavLink to="/reviews" className={navLinkClass}>
                    <MessageSquare className="h-4 w-4" />
                    Reviews
                  </NavLink>

                  <NavLink to="/orders" className={navLinkClass}>
                    <Package className="h-4 w-4" />
                    My Orders
                  </NavLink>

                  <NavLink to="/cart" className={navLinkClass}>
                    <span className="relative flex items-center gap-1.5">
                      <ShoppingCart className="h-4 w-4" />
                      Cart
                      {totalItems > 0 && (
                        <span className="ml-0.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-extrabold text-slate-950">
                          {totalItems}
                        </span>
                      )}
                    </span>
                  </NavLink>
                </>
              )}

              <div className="mx-2 h-5 w-px bg-slate-200" />

              <div className="flex items-center gap-2.5">
                <Link
                  to={isOnAdminRoute && isAdmin ? "/admin" : "/profile"}
                  className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                    isOnAdminRoute && isAdmin
                      ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                >
                  {isOnAdminRoute && isAdmin ? (
                    <ShieldCheck className="h-4 w-4 text-amber-300" />
                  ) : (
                    <User className="h-4 w-4 text-indigo-600" />
                  )}
                  <span className="max-w-[140px] truncate">{user?.full_name}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className="group inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 px-4 py-2 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition hover:scale-[1.03] hover:shadow-lg dark:from-indigo-600 dark:via-indigo-600 dark:to-violet-600"
              >
                <LogIn className="h-4 w-4 text-amber-300" />
                <span>Login</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </NavLink>
              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-bold text-white shadow-sm shadow-indigo-500/20 transition hover:opacity-95"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to White Mode" : "Switch to Dark Mode"}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isAuthenticated ? (
            <>
              {!(isOnAdminRoute && isAdmin) && (
                <Link
                  to="/cart"
                  className="relative inline-flex items-center justify-center rounded-xl p-2 text-slate-700 hover:bg-slate-100"
                  aria-label="Cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {totalItems > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[11px] font-bold text-white">
                      {totalItems}
                    </span>
                  )}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="rounded-xl p-2 text-slate-700 hover:bg-slate-100"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="group inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 px-3 py-1.5 text-sm font-bold text-white shadow-sm transition hover:scale-[1.03] dark:from-indigo-600 dark:to-violet-600"
              >
                <LogIn className="h-3.5 w-3.5 text-amber-300" />
                <span>Login</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-1.5 text-sm font-bold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer (authenticated users only) */}
      {isAuthenticated && mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink
              to={isOnAdminRoute && isAdmin ? "/admin/shop" : "/"}
              end
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              Shop Products
            </NavLink>
            {isOnAdminRoute && isAdmin ? (
              <NavLink
                to="/admin"
                end
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                Admin Dashboard
              </NavLink>
            ) : (
              <>
                <NavLink
                  to="/wishlist"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <Heart className="h-4 w-4 text-rose-500" />
                  Wishlist ({wishlistCount})
                </NavLink>
                <NavLink
                  to="/reviews"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <MessageSquare className="h-4 w-4" />
                  Product Reviews
                </NavLink>
                <NavLink
                  to="/cart"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <ShoppingCart className="h-4 w-4" />
                  Cart ({totalItems})
                </NavLink>
                <NavLink
                  to="/orders"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <Package className="h-4 w-4" />
                  My Orders
                </NavLink>
                <NavLink
                  to="/profile"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <User className="h-4 w-4" />
                  My Account
                </NavLink>
              </>
            )}

            <div className="my-2 border-t border-slate-100" />

            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-sm font-medium text-slate-700">
                Signed in as {user?.full_name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
