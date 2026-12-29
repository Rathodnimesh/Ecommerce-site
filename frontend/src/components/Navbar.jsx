import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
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
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to={isOnAdminRoute && isAdmin ? "/admin" : "/"} className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm transition-transform group-hover:scale-105">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">
            Shop<span className="text-indigo-600">Kart</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <>
              <NavLink to="/" end className={navLinkClass}>
                Shop
              </NavLink>

              {isOnAdminRoute && isAdmin ? (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck className="h-4 w-4 text-indigo-600" />
                  Admin Dashboard
                </NavLink>
              ) : (
                <>
                  <NavLink to="/orders" className={navLinkClass}>
                    <Package className="h-4 w-4" />
                    My Orders
                  </NavLink>

                  <NavLink to="/cart" className={navLinkClass}>
                    <span className="relative flex items-center gap-1.5">
                      <ShoppingCart className="h-4 w-4" />
                      Cart
                      {totalItems > 0 && (
                        <span className="ml-0.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                          {totalItems}
                        </span>
                      )}
                    </span>
                  </NavLink>
                </>
              )}

              <div className="mx-2 h-5 w-px bg-slate-200" />

              <div className="flex items-center gap-3">
                <Link
                  to={isOnAdminRoute && isAdmin ? "/admin" : "/profile"}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                    isOnAdminRoute && isAdmin
                      ? "bg-slate-900 text-white hover:bg-slate-800"
                      : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                >
                  {isOnAdminRoute && isAdmin ? (
                    <ShieldCheck className="h-4 w-4 text-indigo-400" />
                  ) : (
                    <User className="h-4 w-4 text-indigo-600" />
                  )}
                  <span className="max-w-[140px] truncate">{user?.full_name}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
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
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                Login
              </NavLink>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated ? (
            <>
              {!(isOnAdminRoute && isAdmin) && (
                <Link
                  to="/cart"
                  className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100"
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
                className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white"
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
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              Shop Products
            </NavLink>
            {isOnAdminRoute && isAdmin ? (
              <NavLink
                to="/admin"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                Admin Dashboard
              </NavLink>
            ) : (
              <>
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
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700"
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
