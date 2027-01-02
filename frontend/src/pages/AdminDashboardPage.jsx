import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Database,
  Download,
  Eye,
  IndianRupee,
  KeyRound,
  Lock,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Upload,
  Users,
  X,
} from "lucide-react";
import api, { extractErrorMessage } from "../api/client";
import AdminProductsManager from "../components/AdminProductsManager";
import { formatDate, formatINR } from "../utils/format";

const ORDER_PROGRESS_STEPS = [
  "Order Placed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const ORDER_STATUSES = [...ORDER_PROGRESS_STEPS, "Cancelled"];

function getNextOrderStatus(currentStatus) {
  const normalized =
    !currentStatus || currentStatus === "Confirmed"
      ? "Order Placed"
      : currentStatus;
  const idx = ORDER_PROGRESS_STEPS.indexOf(normalized);
  if (idx >= 0 && idx < ORDER_PROGRESS_STEPS.length - 1) {
    return ORDER_PROGRESS_STEPS[idx + 1];
  }
  return null;
}

function OrderStatusControls({
  order,
  updatingOrderId,
  noteValue,
  onNoteChange,
  onUpdateStatus,
}) {
  const normalizedStatus =
    !order.status || order.status === "Confirmed"
      ? "Order Placed"
      : order.status;
  const nextStatus = getNextOrderStatus(normalizedStatus);
  const stepIndex = ORDER_PROGRESS_STEPS.indexOf(normalizedStatus);
  const isBusy = updatingOrderId === order.id;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700">
          {stepIndex >= 0
            ? `Step ${stepIndex + 1}/5 • ${normalizedStatus}`
            : normalizedStatus}
        </span>

        {nextStatus && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onUpdateStatus(order.id, nextStatus, noteValue)}
            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {isBusy ? "Updating..." : `Move Forward → ${nextStatus}`}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <select
          aria-label={`Order ${order.id} status`}
          value={
            ORDER_STATUSES.includes(normalizedStatus)
              ? normalizedStatus
              : "Order Placed"
          }
          disabled={isBusy}
          onChange={(e) => onUpdateStatus(order.id, e.target.value, noteValue)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 focus:border-indigo-500 focus:outline-none"
        >
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={noteValue}
          onChange={(e) => onNoteChange(order.id, e.target.value)}
          placeholder="Message to user (optional)"
          className="w-40 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700 focus:border-indigo-500 focus:outline-none"
        />

        {noteValue?.trim() && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() =>
              onUpdateStatus(order.id, normalizedStatus, noteValue)
            }
            className="rounded-lg bg-indigo-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Send Update
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [users, setUsers] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [databaseMode, setDatabaseMode] = useState("");
  const [isPersistentDb, setIsPersistentDb] = useState(true);
  const [activeTab, setActiveTab] = useState("users");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [orderNotes, setOrderNotes] = useState({});
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "",
    price: "",
    category: "Mobile",
    customCategory: "",
    description: "",
    image_url: "",
  });
  const [editingProductId, setEditingProductId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState(null);
  const [productMsg, setProductMsg] = useState("");
  const [productErr, setProductErr] = useState("");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwForm, setPwForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [pwError, setPwError] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [buyerResetPw, setBuyerResetPw] = useState("");
  const [buyerResetMsg, setBuyerResetMsg] = useState("");
  const [buyerResetErr, setBuyerResetErr] = useState("");
  const [buyerResetSaving, setBuyerResetSaving] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [backupMsg, setBackupMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleNoteChange = (orderId, value) => {
    setOrderNotes((prev) => ({ ...prev, [orderId]: value }));
  };

  const handleUpdateOrderStatus = async (orderId, newStatus, customNote = "") => {
    setUpdatingOrderId(orderId);
    setError("");
    try {
      const res = await api.patch(`/api/admin/orders/${orderId}/status`, {
        status: newStatus,
        tracking_note: (customNote || "").trim(),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? res.data : o))
      );
      setOrderNotes((prev) => ({ ...prev, [orderId]: "" }));
      setBackupMsg(
        `Order #${orderId} updated to "${newStatus}" — user tracking updated live!`
      );
      await fetchAdminData(true);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to update order status."));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleChangeAdminPassword = async (e) => {
    e.preventDefault();
    setPwError("");

    if (pwForm.new_password.length < 6) {
      setPwError("New password must be at least 6 characters long.");
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwError("New password and confirm password do not match.");
      return;
    }

    setPwSaving(true);
    try {
      const res = await api.post("/api/admin/change-password", {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      setBackupMsg(
        res.data?.message ||
          "Admin password changed! Use your new password next time you sign in."
      );
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
      setShowPasswordModal(false);
    } catch (err) {
      setPwError(
        extractErrorMessage(err, "Unable to change admin password.")
      );
    } finally {
      setPwSaving(false);
    }
  };

  const handleAdminResetBuyerPassword = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    setBuyerResetMsg("");
    setBuyerResetErr("");

    if (buyerResetPw.length < 6) {
      setBuyerResetErr("New password must be at least 6 characters.");
      return;
    }

    setBuyerResetSaving(true);
    try {
      const res = await api.post(
        `/api/admin/users/${selectedUser.id}/reset-password`,
        { new_password: buyerResetPw }
      );
      setBuyerResetMsg(res.data?.message || "Buyer password reset!");
      setBuyerResetPw("");
    } catch (err) {
      setBuyerResetErr(
        extractErrorMessage(err, "Failed to reset buyer password.")
      );
    } finally {
      setBuyerResetSaving(false);
    }
  };

  const fetchAdminData = async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      const [overviewRes, productsRes, categoriesRes] = await Promise.all([
        api.get("/api/admin/overview"),
        api.get("/api/admin/products"),
        api.get("/api/categories"),
      ]);
      setUsers(overviewRes.data.users || []);
      setLoginLogs(overviewRes.data.login_logs || []);
      setOrders(overviewRes.data.orders || []);
      setDatabaseMode(overviewRes.data.database_mode || "");
      setIsPersistentDb(Boolean(overviewRes.data.is_persistent_db));
      setCatalogProducts(productsRes.data || []);
      const catList = categoriesRes.data || [];
      setCategories(catList);
      if (catList.length > 0) {
        setProductForm((prev) =>
          prev.category && (prev.category === "__new__" || catList.includes(prev.category))
            ? prev
            : { ...prev, category: catList[0] }
        );
      }
      setLastSyncedAt(new Date());
    } catch (err) {
      if (!silent) {
        setError(extractErrorMessage(err, "Unable to load admin records."));
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleProductPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setProductErr("");

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 640;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          setProductForm((prev) => ({ ...prev, image_url: dataUrl }));
        }
      };
      img.onerror = () => {
        setProductErr("Selected file is not a valid image.");
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const clean = newCategoryName.trim();
    if (clean.length < 2) {
      setProductErr("Category name must be at least 2 characters.");
      return;
    }
    setAddingCategory(true);
    setProductErr("");
    setProductMsg("");
    try {
      const res = await api.post("/api/admin/categories", { name: clean });
      const updated = res.data || [];
      setCategories(updated);
      setNewCategoryName("");
      setProductForm((prev) => ({ ...prev, category: clean, customCategory: "" }));
      setProductMsg(`Category "${clean}" added successfully!`);
    } catch (err) {
      setProductErr(extractErrorMessage(err, "Failed to add category."));
    } finally {
      setAddingCategory(false);
    }
  };

  const handleStartEditProduct = (prod) => {
    setProductErr("");
    setProductMsg("");
    setEditingProductId(prod.id);
    setProductForm({
      name: prod.name || "",
      price: String(prod.price ?? ""),
      category: categories.includes(prod.category) ? prod.category : "__new__",
      customCategory: categories.includes(prod.category) ? "" : (prod.category || ""),
      description: prod.description || "",
      image_url: prod.image_url || "",
    });
    const el = document.getElementById("admin-product-form-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleCancelEditProduct = () => {
    setEditingProductId(null);
    setProductErr("");
    setProductForm({
      name: "",
      price: "",
      category: categories[0] || "Mobile",
      customCategory: "",
      description: "",
      image_url: "",
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setProductErr("");
    setProductMsg("");

    const finalCategory =
      productForm.category === "__new__"
        ? productForm.customCategory.trim()
        : productForm.category.trim();

    if (finalCategory.length < 2) {
      setProductErr("Please select or enter a valid category.");
      return;
    }
    const numericPrice = Number(productForm.price);
    if (!numericPrice || numericPrice <= 0) {
      setProductErr("Please enter a valid price greater than 0.");
      return;
    }
    if (productForm.description.trim().length < 5) {
      setProductErr("Please enter a short product description.");
      return;
    }

    setSavingProduct(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        price: numericPrice,
        category: finalCategory,
        description: productForm.description.trim(),
        image_url: productForm.image_url.trim(),
      };

      if (editingProductId) {
        const res = await api.put(
          `/api/admin/products/${editingProductId}`,
          payload
        );
        setProductMsg(
          `Product "${res.data.name}" updated successfully!`
        );
        setEditingProductId(null);
      } else {
        const res = await api.post("/api/admin/products", payload);
        setProductMsg(
          `Product "${res.data.name}" added to "${res.data.category}"!`
        );
      }

      setProductForm({
        name: "",
        price: "",
        category: finalCategory,
        customCategory: "",
        description: "",
        image_url: "",
      });
      await fetchAdminData(true);
    } catch (err) {
      setProductErr(
        extractErrorMessage(
          err,
          editingProductId ? "Failed to update product." : "Failed to add product."
        )
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    setDeletingProductId(product.id);
    setProductErr("");
    setProductMsg("");
    try {
      const res = await api.delete(`/api/admin/products/${product.id}`);
      setProductMsg(res.data?.message || "Product removed.");
      await fetchAdminData(true);
    } catch (err) {
      setProductErr(extractErrorMessage(err, "Failed to delete product."));
    } finally {
      setDeletingProductId(null);
    }
  };

  const handleExportBackup = async () => {
    setError("");
    setBackupMsg("");
    try {
      const res = await api.get("/api/admin/export");
      const blob = new Blob([JSON.stringify(res.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shopkart-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMsg("Backup JSON downloaded successfully.");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to export backup."));
    }
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setBackupMsg("");
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await api.post("/api/admin/import", parsed);
      setBackupMsg(
        `Restored ${res.data.imported_users} user(s) and ${res.data.imported_orders} order(s).`
      );
      await fetchAdminData(false);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to import backup JSON."));
    }
  };

  useEffect(() => {
    fetchAdminData(false);

    // Live auto-sync every 4 seconds + instant sync on tab focus
    const intervalId = setInterval(() => {
      fetchAdminData(true);
    }, 4000);

    const handleFocus = () => fetchAdminData(true);
    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const selectedUser = selectedUserId
    ? users.find((u) => u.id === selectedUserId) || null
    : null;

  const totalRevenue = orders.reduce(
    (sum, o) => sum + Number(o.total_amount || 0),
    0
  );
  const totalLogins = users.reduce(
    (sum, u) => sum + Number(u.login_count || 0),
    0
  );

  const term = searchQuery.trim().toLowerCase();
  const filteredUsers = term
    ? users.filter(
        (u) =>
          u.full_name.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term) ||
          u.phone_number.toLowerCase().includes(term)
      )
    : users;

  const filteredLogs = term
    ? loginLogs.filter(
        (l) =>
          l.full_name.toLowerCase().includes(term) ||
          l.email.toLowerCase().includes(term) ||
          l.phone_number.toLowerCase().includes(term)
      )
    : loginLogs;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
            Admin Only Dashboard
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            All User Data, Login History &amp; Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Only Admin can view complete buyer profiles, login activity, active
            carts, and all placed orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
            </span>
            Live Sync
            {lastSyncedAt && (
              <span className="text-emerald-600/80">
                •{" "}
                {lastSyncedAt.toLocaleTimeString("en-IN", {
                  timeZone: "Asia/Kolkata",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: true,
                })}
              </span>
            )}
          </span>

          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            title="Download all users & orders as JSON"
          >
            <Download className="h-4 w-4 text-indigo-600" />
            Export Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            title="Import users & orders from JSON backup"
          >
            <Upload className="h-4 w-4 text-emerald-600" />
            Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportBackup}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
            title="Add product in any category (Admin only)"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>

          <button
            type="button"
            onClick={() => {
              setPwError("");
              setShowPasswordModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-100"
            title="Change Admin login password"
          >
            <KeyRound className="h-4 w-4" />
            Change Password
          </button>

          <button
            type="button"
            onClick={() => fetchAdminData(false)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Data
          </button>
        </div>
      </div>

      {!loading && databaseMode && (
        <div
          className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs ${
            isPersistentDb
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <div className="flex items-start gap-2">
            {isPersistentDb ? (
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            )}
            <span>
              <strong>Database Mode: {databaseMode}.</strong>{" "}
              {isPersistentDb
                ? "Your user accounts and orders are stored permanently and will not be deleted on restarts."
                : "On Render Free Tier, SQLite resets whenever the server sleeps or redeploys. Set DATABASE_URL (free PostgreSQL on Neon.tech) in Render Environment to make data permanent, or use Export/Import Backup."}
            </span>
          </div>
        </div>
      )}

      {backupMsg && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
          {backupMsg}
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Registered Buyers
            </span>
            <Users className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">
            {users.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total User Logins
            </span>
            <Activity className="h-5 w-5 text-fuchsia-600" />
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">
            {totalLogins}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Orders
            </span>
            <Package className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">
            {orders.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Order Value
            </span>
            <IndianRupee className="h-5 w-5 text-violet-600" />
          </div>
          <p className="mt-2 text-3xl font-black text-indigo-700">
            {formatINR(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "users"
                ? "bg-indigo-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Users className="h-4 w-4" />
            All Users Data ({users.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("logins")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "logins"
                ? "bg-indigo-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Activity className="h-4 w-4" />
            Login History ({loginLogs.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "orders"
                ? "bg-indigo-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Package className="h-4 w-4" />
            All Orders ({orders.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "products"
                ? "bg-indigo-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            Add / Manage Products ({catalogProducts.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Tab 1: All Users Full Data */}
      {activeTab === "users" && (
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              All Buyers Complete Data ({filteredUsers.length})
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              <Database className="h-3.5 w-3.5 text-indigo-600" />
              shopkart.db • users + cart + orders + login_logs
            </span>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Loading buyer records...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No matching buyers found.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-3 pr-4">ID</th>
                    <th className="py-3 pr-4">User</th>
                    <th className="py-3 pr-4">Phone</th>
                    <th className="py-3 pr-4">Logins</th>
                    <th className="py-3 pr-4">Cart</th>
                    <th className="py-3 pr-4">Orders</th>
                    <th className="py-3 pr-4">Total Spent</th>
                    <th className="py-3 pr-4">Last Login</th>
                    <th className="py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => (
                    <tr
                      key={u.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/75"
                    >
                      <td className="py-3 pr-4 font-semibold text-indigo-700">
                        #{u.id}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-slate-900">
                          {u.full_name}
                        </p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        {u.phone_number}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                          {u.login_count}x
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {u.cart_items.reduce((s, c) => s + c.quantity, 0)} items
                      </td>
                      <td className="py-3 pr-4 font-semibold text-slate-800">
                        {u.total_orders}
                      </td>
                      <td className="py-3 pr-4 font-bold text-emerald-700">
                        {formatINR(u.total_spent)}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-500">
                        {u.last_login_at
                          ? formatDate(u.last_login_at)
                          : "Not logged in yet"}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setBuyerResetPw("");
                            setBuyerResetMsg("");
                            setBuyerResetErr("");
                            setSelectedUserId(u.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View All Data
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 2: User Login History Log */}
      {activeTab === "logins" && (
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="border-b border-slate-100 pb-4 text-lg font-bold text-slate-900">
            User Login Activity Log ({filteredLogs.length})
          </h2>

          {filteredLogs.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No login records yet. Logins will appear here as users sign in.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-3 pr-4">User</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Phone</th>
                    <th className="py-3 pr-4">IP Address</th>
                    <th className="py-3 pr-4">Device / Browser</th>
                    <th className="py-3">Login Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/75"
                    >
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {log.full_name} (#{log.user_id})
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{log.email}</td>
                      <td className="py-3 pr-4 text-slate-600">
                        {log.phone_number}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                        {log.ip_address}
                      </td>
                      <td className="max-w-[220px] truncate py-3 pr-4 text-xs text-slate-500">
                        {log.user_agent || "—"}
                      </td>
                      <td className="py-3 text-xs font-medium text-emerald-700">
                        {formatDate(log.logged_in_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 3: All Customer Orders */}
      {activeTab === "orders" && (
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="border-b border-slate-100 pb-4 text-lg font-bold text-slate-900">
            All Customer Orders ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No orders placed yet.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Customer &amp; Address</th>
                    <th className="py-3 pr-4">Items</th>
                    <th className="py-3 pr-4">Payment</th>
                    <th className="py-3 pr-4">Delivery</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3 pr-4">Status &amp; Tracking</th>
                    <th className="py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/75"
                    >
                      <td className="py-3 pr-4 font-bold text-slate-900">
                        #{order.id}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">
                          {order.delivery_full_name} ({order.delivery_mobile_number})
                        </p>
                        <p className="text-xs text-slate-500">
                          {order.delivery_street_address}, {order.delivery_city},{" "}
                          {order.delivery_state} - {order.delivery_pincode}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {order.items
                          .map((i) => `${i.product_name} (×${i.quantity})`)
                          .join(", ")}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-700">
                        {order.payment_summary}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-700">
                        {order.delivery_type} (
                        {order.delivery_charge > 0
                          ? formatINR(order.delivery_charge)
                          : "FREE"}
                        )
                      </td>
                      <td className="py-3 pr-4 font-bold text-indigo-700">
                        {formatINR(order.total_amount)}
                      </td>
                      <td className="py-3 pr-4">
                        <OrderStatusControls
                          order={order}
                          updatingOrderId={updatingOrderId}
                          noteValue={orderNotes[order.id] || ""}
                          onNoteChange={handleNoteChange}
                          onUpdateStatus={handleUpdateOrderStatus}
                        />
                      </td>
                      <td className="py-3 text-xs text-slate-500">
                        {formatDate(order.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 4: Admin-Only Add / Manage Products & All Categories */}
      {activeTab === "products" && (
        <AdminProductsManager
          categories={categories}
          catalogProducts={catalogProducts}
          newCategoryName={newCategoryName}
          setNewCategoryName={setNewCategoryName}
          addingCategory={addingCategory}
          onAddCategory={handleAddCategory}
          productForm={productForm}
          setProductForm={setProductForm}
          editingProductId={editingProductId}
          onStartEditProduct={handleStartEditProduct}
          onCancelEditProduct={handleCancelEditProduct}
          savingProduct={savingProduct}
          onSaveProduct={handleSaveProduct}
          onUploadPhoto={handleProductPhotoUpload}
          deletingProductId={deletingProductId}
          onDeleteProduct={handleDeleteProduct}
          productMsg={productMsg}
          productErr={productErr}
        />
      )}

      {/* Change Admin Password Modal */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
          onClick={() => setShowPasswordModal(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowPasswordModal(false)}
              className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              aria-label="Close password modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Change Admin Password
                </h2>
                <p className="text-xs text-slate-500">
                  Saves permanently in your database.
                </p>
              </div>
            </div>

            {pwError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {pwError}
              </div>
            )}

            <form onSubmit={handleChangeAdminPassword} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="admin-cur-pw"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Current Password
                </label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-cur-pw"
                    type="password"
                    required
                    value={pwForm.current_password}
                    onChange={(e) =>
                      setPwForm((prev) => ({
                        ...prev,
                        current_password: e.target.value,
                      }))
                    }
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-new-pw"
                  className="block text-xs font-semibold text-slate-700"
                >
                  New Password (min 6 chars)
                </label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-new-pw"
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.new_password}
                    onChange={(e) =>
                      setPwForm((prev) => ({
                        ...prev,
                        new_password: e.target.value,
                      }))
                    }
                    placeholder="Enter new strong password"
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-pw"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Confirm New Password
                </label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-confirm-pw"
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.confirm_password}
                    onChange={(e) =>
                      setPwForm((prev) => ({
                        ...prev,
                        confirm_password: e.target.value,
                      }))
                    }
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwSaving}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                >
                  {pwSaving ? "Saving..." : "Save New Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full User Data Inspector Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedUserId(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedUserId(null)}
              className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-extrabold text-slate-900">
              Complete User Data: {selectedUser.full_name} (#{selectedUser.id})
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {selectedUser.email} • {selectedUser.phone_number}
            </p>

            {/* Account Summary */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Registered</p>
                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {selectedUser.created_at
                    ? formatDate(selectedUser.created_at)
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Last Login</p>
                <p className="mt-1 text-xs font-semibold text-emerald-700">
                  {selectedUser.last_login_at
                    ? formatDate(selectedUser.last_login_at)
                    : "Never"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Total Logins</p>
                <p className="mt-1 text-sm font-bold text-indigo-700">
                  {selectedUser.login_count}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Total Spent</p>
                <p className="mt-1 text-sm font-bold text-emerald-700">
                  {formatINR(selectedUser.total_spent)}
                </p>
              </div>
            </div>

            {/* Admin Reset Buyer Password */}
            <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
                <KeyRound className="h-4 w-4" />
                Reset This User&apos;s Password (Admin Help)
              </h3>
              {buyerResetMsg && (
                <p className="mt-2 text-xs font-semibold text-emerald-700">
                  {buyerResetMsg}
                </p>
              )}
              {buyerResetErr && (
                <p className="mt-2 text-xs font-semibold text-red-700">
                  {buyerResetErr}
                </p>
              )}
              <form
                onSubmit={handleAdminResetBuyerPassword}
                className="mt-2.5 flex flex-wrap gap-2"
              >
                <input
                  type="password"
                  required
                  minLength={6}
                  value={buyerResetPw}
                  onChange={(e) => setBuyerResetPw(e.target.value)}
                  placeholder="Enter new password for buyer (min 6 chars)"
                  className="min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={buyerResetSaving}
                  className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {buyerResetSaving ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            </div>

            {/* Active Cart Items */}
            <div className="mt-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ShoppingCart className="h-4 w-4 text-indigo-600" />
                Active Cart Items ({selectedUser.cart_items.length})
              </h3>
              {selectedUser.cart_items.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">Cart is empty.</p>
              ) : (
                <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 px-3">
                  {selectedUser.cart_items.map((ci) => (
                    <li
                      key={ci.product_id}
                      className="flex justify-between py-2 text-xs"
                    >
                      <span className="font-medium text-slate-800">
                        {ci.product_name} (×{ci.quantity})
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatINR(ci.product_price * ci.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Login History */}
            <div className="mt-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Activity className="h-4 w-4 text-fuchsia-600" />
                Login History ({selectedUser.login_history.length})
              </h3>
              {selectedUser.login_history.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  No login history recorded yet.
                </p>
              ) : (
                <ul className="mt-2 max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-3 text-xs">
                  {selectedUser.login_history.map((lh) => (
                    <li
                      key={lh.id}
                      className="flex flex-wrap justify-between gap-2 text-slate-600"
                    >
                      <span className="font-medium text-slate-800">
                        {formatDate(lh.logged_in_at)}
                      </span>
                      <span className="font-mono text-slate-500">
                        IP: {lh.ip_address}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Orders Placed */}
            <div className="mt-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Package className="h-4 w-4 text-emerald-600" />
                Orders Placed ({selectedUser.orders.length})
              </h3>
              {selectedUser.orders.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No orders yet.</p>
              ) : (
                <div className="mt-2 space-y-3">
                  {selectedUser.orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-slate-200 p-3 text-xs"
                    >
                      <div className="flex flex-wrap justify-between gap-2 font-semibold text-slate-900">
                        <span>
                          Order #{ord.id} • {formatDate(ord.created_at)}
                        </span>
                        <span className="text-indigo-700">
                          {formatINR(ord.total_amount)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">
                        Items:{" "}
                        {ord.items
                          .map((i) => `${i.product_name} (×${i.quantity})`)
                          .join(", ")}
                      </p>
                      <p className="mt-1 text-slate-600">
                        Payment: {ord.payment_summary} • Delivery:{" "}
                        {ord.delivery_type}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-slate-500">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {ord.delivery_full_name}, {ord.delivery_street_address},{" "}
                        {ord.delivery_city}, {ord.delivery_state} -{" "}
                        {ord.delivery_pincode} ({ord.delivery_mobile_number})
                      </p>
                      <div className="mt-2.5 border-t border-slate-100 pt-2.5">
                        <OrderStatusControls
                          order={ord}
                          updatingOrderId={updatingOrderId}
                          noteValue={orderNotes[ord.id] || ""}
                          onNoteChange={handleNoteChange}
                          onUpdateStatus={handleUpdateOrderStatus}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
