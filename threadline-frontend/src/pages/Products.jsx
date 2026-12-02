
import { useEffect, useState } from "react";


import {
    getAllProducts,
    getAllCategories,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductVariants,
    createBulkVariants,
    updateVariantStock,
} from "../services/api";
const emptyForm = {
    name: "",
    description: "",
    price: "",
    imageUrl: "",
    categoryId: "",
};

function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

// VARIANT MANAGEMENT STATES
const [managingProduct, setManagingProduct] = useState(null);
const [productVariants, setProductVariants] = useState([]);
const [variantRows, setVariantRows] = useState([
    { size: "", color: "", stock: "" },
]);
const [variantLoading, setVariantLoading] = useState(false);
const [variantSaving, setVariantSaving] = useState(false);
const [variantError, setVariantError] = useState("");
const [variantSuccess, setVariantSuccess] = useState("");


    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // LOAD PRODUCTS AND CATEGORIES
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [productData, categoryData] = await Promise.all([
                getAllProducts(),
                getAllCategories(),
            ]);

            setProducts(productData.products || []);
            setCategories(categoryData.categories || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // HANDLE FORM INPUTS
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // RESET FORM
    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setError("");
        setSuccess("");
    };

    // CREATE OR UPDATE PRODUCT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const productData = {
                name: form.name.trim(),
                description: form.description.trim(),
                price: Number(form.price),
                imageUrl: form.imageUrl.trim() || null,
                categoryId: form.categoryId,
            };

            if (editingId) {
                await updateProduct(editingId, productData);
                setSuccess("Product updated successfully!");
            } else {
                await createProduct(productData);
                setSuccess("Product created successfully!");
            }

            setForm(emptyForm);
            setEditingId(null);

            await fetchData();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // EDIT PRODUCT
    const handleEdit = (product) => {
        setEditingId(product.id);

        setForm({
            name: product.name,
            description: product.description,
            price: String(product.price),
            imageUrl: product.imageUrl || "",
            categoryId: product.categoryId,
        });

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // DELETE PRODUCT
    const handleDelete = async (productId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await deleteProduct(productId);

            setSuccess("Product deleted successfully!");
            await fetchData();

        } catch (err) {
            setError(err.message);
        }
    };

// OPEN VARIANT MANAGER
const handleManageVariants = async (product) => {
    setManagingProduct(product);
    setProductVariants([]);
    setVariantRows([{ size: "", color: "", stock: "" }]);
    setVariantError("");
    setVariantSuccess("");

    try {
        setVariantLoading(true);

        const data = await getProductVariants(product.id);
        setProductVariants(data.variants || []);
    } catch (err) {
        setVariantError(err.message || "Unable to load variants.");
    } finally {
        setVariantLoading(false);
    }
};

// ADD ANOTHER VARIANT ROW
const addVariantRow = () => {
    setVariantRows((previous) => [
        ...previous,
        { size: "", color: "", stock: "" },
    ]);
};

// UPDATE NEW VARIANT INPUTS
const handleVariantRowChange = (index, field, value) => {
    setVariantRows((previous) =>
        previous.map((row, i) =>
            i === index ? { ...row, [field]: value } : row
        )
    );
};

// REMOVE A NEW VARIANT ROW
const removeVariantRow = (index) => {
    setVariantRows((previous) =>
        previous.filter((_, i) => i !== index)
    );
};

// SAVE NEW VARIANTS
const handleSaveVariants = async () => {
    const validRows = variantRows.filter(
        (row) => row.size.trim() && row.color.trim() && row.stock !== ""
    );

    if (validRows.length === 0) {
        setVariantError("Please enter at least one complete variant.");
        return;
    }

    const invalidStock = validRows.some(
        (row) => !Number.isInteger(Number(row.stock)) || Number(row.stock) < 0
    );

    if (invalidStock) {
        setVariantError("Stock must be a non-negative whole number.");
        return;
    }

    try {
        setVariantSaving(true);
        setVariantError("");
        setVariantSuccess("");

        const result = await createBulkVariants(
            managingProduct.id,
            validRows.map((row) => ({
                size: row.size.trim(),
                color: row.color.trim(),
                stock: Number(row.stock),
            }))
        );

        setVariantSuccess(
            `${result.createdCount} variant(s) created. ${result.skippedCount} duplicate(s) skipped.`
        );

        const data = await getProductVariants(managingProduct.id);
        setProductVariants(data.variants || []);
        setVariantRows([{ size: "", color: "", stock: "" }]);

        await fetchData();
    } catch (err) {
        setVariantError(err.message || "Unable to save variants.");
    } finally {
        setVariantSaving(false);
    }
};

// UPDATE EXISTING VARIANT STOCK
const handleStockUpdate = async (variantId, stock) => {
    try {
        setVariantError("");
        setVariantSuccess("");

        await updateVariantStock(variantId, Number(stock));

        setVariantSuccess("Stock updated successfully!");

        const data = await getProductVariants(managingProduct.id);
        setProductVariants(data.variants || []);

        await fetchData();
    } catch (err) {
        setVariantError(err.message || "Unable to update stock.");
    }
};


// FILTER PRODUCTS
const filteredProducts = products.filter((product) => {
    const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
        selectedCategory === "ALL" ||
        product.categoryId === selectedCategory;

    return matchesSearch && matchesCategory;
});

// CALCULATE TOTAL STOCK
const getTotalStock = (product) => {
    return (product.variants || []).reduce(
        (total, variant) => total + variant.stock,
        0
    );
};

// DISPLAY PRODUCT VARIANTS
const getVariantDetails = (product) => {
    if (!product.variants?.length) {
        return "No variants";
    }

    return product.variants.map((variant) =>
        `${variant.size} / ${variant.color} (${variant.stock})`
    ).join(", ");
};
    return (
        <div className="main-content">
         

            <div className="product-intro">
                <div>
                    <p className="eyebrow">ATUZA COLLECTION</p>
                    <h2>Manage Your Products</h2>
                    <p>
                        Add, edit and organize your fashion catalogue.
                    </p>
                </div>

                <div className="product-count">
                    <span>{products.length}</span>
                    <small>Total Products</small>
                </div>
            </div>

            {error && (
                <div className="product-message error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="product-message success-message">
                    {success}
                </div>
            )}

            {/* PRODUCT FORM */}
            <section className="product-form-card">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">
                            {editingId ? "EDIT COLLECTION" : "NEW COLLECTION"}
                        </p>

                        <h3>
                            {editingId ? "Update Product" : "Add New Product"}
                        </h3>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="product-form-grid">

                        <div className="form-field">
                            <label>Product Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="e.g. Classic White Shirt"
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Price (PKR) *</label>
                            <input
                                type="number"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                placeholder="e.g. 2499"
                                min="0.01"
                                step="0.01"
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Category *</label>
                            <select
                                name="categoryId"
                                value={form.categoryId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select category</option>

                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Product Image URL</label>
                            <input
                                type="url"
                                name="imageUrl"
                                value={form.imageUrl}
                                onChange={handleChange}
                                placeholder="https://example.com/image.jpg"
                            />
                        </div>

                        <div className="form-field full-width">
                            <label>Description *</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe your product..."
                                rows="4"
                                required
                            />
                        </div>

                    </div>

                    <div className="form-actions">
                        {editingId && (
                            <button
                                type="button"
                                className="cancel-button"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}

                        <button
                            type="submit"
                            disabled={saving || categories.length === 0}
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Product"
                                    : "Add Product"}
                        </button>
                    </div>

                    {categories.length === 0 && (
                        <p className="form-hint">
                            Create a category before adding products.
                        </p>
                    )}
                </form>
            </section>

            {/* PRODUCT VARIANT MANAGER */}
            {managingProduct && (
                <section className="product-form-card variant-manager">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">INVENTORY MANAGEMENT</p>
                            <h3>Manage Variants</h3>
                            <p>{managingProduct.name}</p>
                        </div>

                        <button
                            type="button"
                            className="cancel-button"
                            onClick={() => {
                                setManagingProduct(null);
                                setProductVariants([]);
                                setVariantRows([{ size: "", color: "", stock: "" }]);
                                setVariantError("");
                                setVariantSuccess("");
                            }}
                        >
                            Close
                        </button>
                    </div>

                    {variantError && (
                        <div className="product-message error-message">
                            {variantError}
                        </div>
                    )}

                    {variantSuccess && (
                        <div className="product-message success-message">
                            {variantSuccess}
                        </div>
                    )}

                    <div className="variant-existing-section">
                        <h4>Existing Variants</h4>

                        {variantLoading ? (
                            <p className="product-loading">Loading variants...</p>
                        ) : productVariants.length === 0 ? (
                            <p className="product-loading">No variants added yet.</p>
                        ) : (
                            <div className="products-table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Size</th>
                                            <th>Colour</th>
                                            <th>Current Stock</th>
                                            <th>Update Stock</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productVariants.map((variant) => (
                                            <tr key={variant.id}>
                                                <td>{variant.size}</td>
                                                <td>{variant.color}</td>
                                                <td>{variant.stock} units</td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        defaultValue={variant.stock}
                                                        key={`${variant.id}-${variant.stock}`}
                                                        aria-label={`Stock for ${variant.size} ${variant.color}`}
                                                        onBlur={(event) => {
                                                            const value = event.target.value;
                                                            if (
                                                                value !== "" &&
                                                                Number.isInteger(Number(value)) &&
                                                                Number(value) >= 0 &&
                                                                Number(value) !== variant.stock
                                                            ) {
                                                                handleStockUpdate(variant.id, value);
                                                            }
                                                        }}
                                                    />
                                                    <small>Change the number, then click outside.</small>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="variant-add-section">
                        <h4>Add New Variants</h4>
                        <p>Add a size, colour and stock quantity for each variant.</p>

                        {variantRows.map((row, index) => (
                            <div className="product-form-grid variant-input-row" key={index}>
                                <div className="form-field">
                                    <label htmlFor={`variant-size-${index}`}>Size</label>
                                    <input
                                        id={`variant-size-${index}`}
                                        type="text"
                                        placeholder="e.g. S, M, L, XL"
                                        value={row.size}
                                        onChange={(event) => handleVariantRowChange(index, "size", event.target.value)}
                                    />
                                </div>

                                <div className="form-field">
                                    <label htmlFor={`variant-color-${index}`}>Colour</label>
                                    <input
                                        id={`variant-color-${index}`}
                                        type="text"
                                        placeholder="e.g. Black"
                                        value={row.color}
                                        onChange={(event) => handleVariantRowChange(index, "color", event.target.value)}
                                    />
                                </div>

                                <div className="form-field">
                                    <label htmlFor={`variant-stock-${index}`}>Stock Quantity</label>
                                    <input
                                        id={`variant-stock-${index}`}
                                        type="number"
                                        min="0"
                                        step="1"
                                        placeholder="e.g. 10"
                                        value={row.stock}
                                        onChange={(event) => handleVariantRowChange(index, "stock", event.target.value)}
                                    />
                                </div>

                                <button
                                    type="button"
                                    className="delete-button"
                                    disabled={variantRows.length === 1}
                                    onClick={() => removeVariantRow(index)}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}

                        <div className="form-actions">
                            <button
                                type="button"
                                className="refresh-button"
                                onClick={addVariantRow}
                            >
                                + Add Another Variant
                            </button>

                            <button
                                type="button"
                                disabled={variantSaving || variantLoading}
                                onClick={handleSaveVariants}
                            >
                                {variantSaving ? "Saving..." : "Save Variants"}
                            </button>
                        </div>
                    </div>
                </section>
            )}
            
            {/* PRODUCT TABLE */}
            <section className="product-list-card">

<div className="product-filters">
    <input
        type="text"
        placeholder="Search products by name or description..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
    />

    <select
        value={selectedCategory}
        onChange={(e) => setSelectedCategory(e.target.value)}
    >
        <option value="ALL">All Categories</option>

        {categories.map((category) => (
            <option key={category.id} value={category.id}>
                {category.name}
            </option>
        ))}
    </select>

    <button
        type="button"
        className="refresh-button"
        onClick={() => {
            setSearchTerm("");
            setSelectedCategory("ALL");
        }}
    >
        Clear Filters
    </button>
</div>

<p className="filter-result-count">
    Showing {filteredProducts.length} of {products.length} products
</p>

                <div className="section-heading">
                    <div>
                        <p className="eyebrow">YOUR INVENTORY</p>
                        <h3>All Products</h3>
                    </div>

                    <button
                        type="button"
                        className="refresh-button"
                        onClick={fetchData}
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p className="product-loading">Loading products...</p>
                ) : filteredProducts.length === 0 ? (
                     <p className="product-loading">
                        No matching products found. Try changing your search or category filter.
                     </p>
                ) : (
                    <div className="products-table-wrapper">
                        <table>
                            <thead>
                              <tr>
                                 <th>Product</th>
                                 <th>Category</th>
                                 <th>Price</th>
                                 <th>Variants</th>
                                 <th>Available Stock</th>
                                 <th>Actions</th>
                              </tr>
                            </thead>

                            <tbody>
                                    {filteredProducts.map((product) => (                                 
                                    <tr key={product.id}>
                                        <td>
                                            <div className="product-info">
                                                {product.imageUrl ? (
                                                    <img
                                                        src={product.imageUrl}
                                                        alt={product.name}
                                                    />
                                                ) : (
                                                    <div className="product-placeholder">
                                                        A
                                                    </div>
                                                )}

                                                <div>
                                                    <strong>{product.name}</strong>
                                                    <small>
                                                        {product.description}
                                                    </small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{product.category?.name || "—"}</td>

                                        <td>
                                            Rs. {Number(product.price).toLocaleString("en-PK")}
                                        </td>

                                        <td>
                                            <span className="variant-count">
                                                {product.variants?.length || 0} variants
                                            </span>
                                            <small className="variant-details">
                                                {getVariantDetails(product)}
                                            </small>
                                        </td>

                                        <td>
                                            <span className={
                                                getTotalStock(product) > 0
                                                    ? "stock-available"
                                                    : "stock-empty"
                                            }>
                                                {getTotalStock(product)} units
                                            </span>
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    type="button"
                                                    className="refresh-button"
                                                    onClick={() => handleManageVariants(product)}
                                                >
                                                    Manage Variants
                                                </button>

                                                <button
                                                    type="button"
                                                    className="edit-button"
                                                    onClick={() => handleEdit(product)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete-button"
                                                    onClick={() => handleDelete(product.id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Products;
