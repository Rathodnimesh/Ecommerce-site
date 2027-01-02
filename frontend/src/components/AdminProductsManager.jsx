import {
  FolderPlus,
  ImagePlus,
  Pencil,
  Plus,
  Save,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { formatDescriptionSummary, formatINR, getFallbackImage } from "../utils/format";

export default function AdminProductsManager({
  categories,
  catalogProducts,
  newCategoryName,
  setNewCategoryName,
  addingCategory,
  onAddCategory,
  productForm,
  setProductForm,
  editingProductId,
  onStartEditProduct,
  onCancelEditProduct,
  savingProduct,
  onSaveProduct,
  onUploadPhoto,
  deletingProductId,
  onDeleteProduct,
  productMsg,
  productErr,
}) {
  const isEditing = Boolean(editingProductId);
  const hasUrlInDescription = /https?:\/\//i.test(productForm.description || "");

  return (
    <div className="mt-5 space-y-6">
      {productMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-700">
          {productMsg}
        </div>
      )}
      {productErr && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-700">
          {productErr}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Add New Category + All Categories List */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <FolderPlus className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              All Categories ({categories.length})
            </h2>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Admin Only: Select any existing category or create a new one.
          </p>

          <form onSubmit={onAddCategory} className="mt-4 flex gap-2">
            <input
              type="text"
              required
              minLength={2}
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category (e.g. Shoes)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={addingCategory}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              {addingCategory ? "Adding..." : "Add"}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setProductForm((prev) => ({
                    ...prev,
                    category: cat,
                    customCategory: "",
                  }))
                }
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  productForm.category === cat
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Right: Add or Edit Product in Any Category (Admin Only) */}
        <section
          id="admin-product-form-section"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              {isEditing ? (
                <Pencil className="h-5 w-5 text-indigo-600" />
              ) : (
                <ShoppingBag className="h-5 w-5 text-emerald-600" />
              )}
              <h2 className="text-base font-bold text-slate-900">
                {isEditing
                  ? `Edit Product #${editingProductId} (Admin Only)`
                  : "Add New Product (Admin Only)"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {isEditing && (
                <button
                  type="button"
                  onClick={onCancelEditProduct}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel Edit
                </button>
              )}
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Hidden from Buyers
              </span>
            </div>
          </div>

          <form
            onSubmit={onSaveProduct}
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div>
              <label
                htmlFor="admin-prod-cat"
                className="block text-xs font-semibold text-slate-700"
              >
                Category *
              </label>
              <select
                id="admin-prod-cat"
                value={productForm.category}
                onChange={(e) =>
                  setProductForm((prev) => ({
                    ...prev,
                    category: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-indigo-500 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__new__">+ Add New Category...</option>
              </select>
            </div>

            {productForm.category === "__new__" ? (
              <div>
                <label
                  htmlFor="admin-prod-custom-cat"
                  className="block text-xs font-semibold text-slate-700"
                >
                  New Category Name *
                </label>
                <input
                  id="admin-prod-custom-cat"
                  type="text"
                  required
                  value={productForm.customCategory}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      customCategory: e.target.value,
                    }))
                  }
                  placeholder="e.g. Shoes, Speaker, Smart Watch"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label
                  htmlFor="admin-prod-price"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Price (₹ INR) *
                </label>
                <input
                  id="admin-prod-price"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      price: e.target.value,
                    }))
                  }
                  placeholder="e.g. 1999"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            {productForm.category === "__new__" && (
              <div>
                <label
                  htmlFor="admin-prod-price-2"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Price (₹ INR) *
                </label>
                <input
                  id="admin-prod-price-2"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      price: e.target.value,
                    }))
                  }
                  placeholder="e.g. 1999"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="admin-prod-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Product Name *
              </label>
              <input
                id="admin-prod-name"
                type="text"
                required
                minLength={2}
                value={productForm.name}
                onChange={(e) =>
                  setProductForm((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="e.g. Samsung Galaxy A55 5G or Nike Running Shoes"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="admin-prod-image"
                className="block text-xs font-semibold text-slate-700"
              >
                Product Photo (Upload from PC/Phone or Paste URL — Optional)
              </label>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <input
                  id="admin-prod-image"
                  type="text"
                  value={productForm.image_url}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      image_url: e.target.value,
                    }))
                  }
                  placeholder="Paste https://... image URL (or leave blank for auto category photo)"
                  className="min-w-[220px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
                  <ImagePlus className="h-4 w-4" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onUploadPhoto}
                    className="hidden"
                  />
                </label>
              </div>
              {productForm.image_url && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={productForm.image_url}
                    alt="Preview"
                    className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProductForm((prev) => ({ ...prev, image_url: "" }))
                    }
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Remove Photo
                  </button>
                </div>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="admin-prod-desc"
                className="block text-xs font-semibold text-slate-700"
              >
                Product Description *
              </label>
              <textarea
                id="admin-prod-desc"
                rows={3}
                required
                minLength={5}
                value={productForm.description}
                onChange={(e) =>
                  setProductForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Enter product features, warranty, specs, or details (avoid pasting long tracking links here)..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              {hasUrlInDescription && (
                <p className="mt-1.5 text-xs font-medium text-amber-700">
                  Note: Detected a URL in description — buyers will see a neat clickable link pill instead of overflowing raw URL text.
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
              {isEditing && (
                <button
                  type="button"
                  onClick={onCancelEditProduct}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={savingProduct}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm disabled:opacity-60 ${
                  isEditing
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {isEditing ? (
                  <Save className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {savingProduct
                  ? isEditing
                    ? "Saving Changes..."
                    : "Adding Product..."
                  : isEditing
                    ? "Save Product Changes"
                    : "Add Product to Store"}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* All Store Products List (Admin Management) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="border-b border-slate-100 pb-4 text-lg font-bold text-slate-900">
          All Store Products ({catalogProducts.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Product</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Source</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {catalogProducts.map((prod) => (
                <tr
                  key={prod.id}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/75"
                >
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.image_url}
                        alt={prod.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackImage(
                            prod.category,
                            prod.name
                          );
                        }}
                        className="h-11 w-11 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                          {prod.name}
                        </p>
                        <p className="max-w-xs truncate text-xs text-slate-500">
                          {formatDescriptionSummary(prod.description)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {prod.category}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-bold text-slate-900">
                    {formatINR(prod.price)}
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    {prod.is_custom ? (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-700">
                        Admin Edited
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
                        Default
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onStartEditProduct(prod)}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={deletingProductId === prod.id}
                        onClick={() => onDeleteProduct(prod)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {deletingProductId === prod.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
