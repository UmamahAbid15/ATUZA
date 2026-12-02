
import { useEffect, useState } from "react";

import {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory,
} from "../services/api";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // FETCH CATEGORIES
    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllCategories();
            setCategories(data.categories || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // CATEGORY STATISTICS
    const totalCategories = categories.length;

    const categoriesWithProducts = categories.filter(
        (category) => (category._count?.products || 0) > 0
    ).length;

    const emptyCategories = totalCategories - categoriesWithProducts;

    const totalProducts = categories.reduce(
        (total, category) =>
            total + (category._count?.products || 0),
        0
    );

    // SEARCH CATEGORIES
    const filteredCategories = categories.filter((category) =>
        category.name.toLowerCase().includes(search.toLowerCase().trim())
    );

    // RESET FORM
    const resetForm = () => {
        setName("");
        setEditingId(null);
        setError("");
    };

    // SUBMIT FORM
    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) {
            setError("Please enter a category name.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId !== null) {
                await updateCategory(editingId, trimmedName);
                setSuccess("Category updated successfully!");
            } else {
                await createCategory(trimmedName);
                setSuccess("Category created successfully!");
            }

            // Clear form without clearing success message
            setName("");
            setEditingId(null);

            await fetchCategories();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // EDIT CATEGORY
    const handleEdit = (category) => {
        setEditingId(category.id);
        setName(category.name);
        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // DELETE CATEGORY
    const handleDelete = async (category) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${category.name}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(category.id);
            setError("");
            setSuccess("");

            await deleteCategory(category.id);

            setSuccess("Category deleted successfully!");

            // If the deleted category was being edited, reset the form
            if (editingId === category.id) {
                setName("");
                setEditingId(null);
            }

            await fetchCategories();

        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="main-content">

            {/* PAGE INTRO */}
            <div className="category-intro">
                <div>
                    <p className="eyebrow">ATUZA COLLECTION</p>
                    <h2>Organize Your Collections</h2>
                    <p>
                        Manage the categories of your fashion store.
                    </p>
                </div>

                <div className="product-count">
                    <span>{totalCategories}</span>
                    <small>Total Categories</small>
                </div>
            </div>

            {/* SUCCESS AND ERROR MESSAGES */}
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

            {/* CATEGORY STATISTICS */}
            <section className="category-stats-grid">

                <div className="category-stat-card">
                    <span>Total Categories</span>
                    <h3>{totalCategories}</h3>
                    <small>Available collections</small>
                </div>

                <div className="category-stat-card">
                    <span>Categories With Products</span>
                    <h3>{categoriesWithProducts}</h3>
                    <small>Collections with items</small>
                </div>

                <div className="category-stat-card">
                    <span>Empty Categories</span>
                    <h3>{emptyCategories}</h3>
                    <small>Collections without products</small>
                </div>

                <div className="category-stat-card">
                    <span>Total Products</span>
                    <h3>{totalProducts}</h3>
                    <small>Products across all categories</small>
                </div>

            </section>

            {/* CATEGORY FORM */}
            <section className="product-form-card">

                <div className="section-heading">
                    <div>
                        <p className="eyebrow">
                            {editingId !== null
                                ? "EDIT COLLECTION"
                                : "NEW COLLECTION"}
                        </p>

                        <h3>
                            {editingId !== null
                                ? "Update Category"
                                : "Add New Category"}
                        </h3>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="form-field">
                        <label>Category Name *</label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Women's Clothing"
                            maxLength={60}
                            required
                        />

                        <small className="category-input-hint">
                            Enter a clear name for your collection.
                        </small>
                    </div>

                    <div className="form-actions">

                        {editingId !== null && (
                            <button
                                type="button"
                                className="cancel-button"
                                onClick={resetForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                        )}

                        <button type="submit" disabled={saving}>
                            {saving
                                ? "Saving..."
                                : editingId !== null
                                    ? "Update Category"
                                    : "Add Category"}
                        </button>

                    </div>

                </form>
            </section>

            {/* CATEGORY LIST */}
            <section className="product-list-card">

                <div className="section-heading">
                    <div>
                        <p className="eyebrow">YOUR CATALOGUE</p>
                        <h3>All Categories</h3>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchCategories}
                        disabled={loading}
                    >
                        {loading ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {/* SEARCH */}
                <div className="category-search">
                    <input
                        type="search"
                        placeholder="Search categories by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <span>
                        {filteredCategories.length} categories found
                    </span>
                </div>

                {/* CATEGORY CONTENT */}
                {loading ? (

                    <p className="product-loading">
                        Loading categories...
                    </p>

                ) : filteredCategories.length === 0 ? (

                    <p className="product-loading">
                        {categories.length === 0
                            ? "No categories found. Add your first category."
                            : "No matching categories found."}
                    </p>

                ) : (

                    <div className="category-grid">

                        {filteredCategories.map((category) => (

                            <div className="category-card" key={category.id}>

                                <div className="category-card-top">

                                    <div className="category-icon">
                                        {category.name.charAt(0).toUpperCase()}
                                    </div>

                                    <span className="category-product-count">
                                        {category._count?.products ?? 0} products
                                    </span>

                                </div>

                                <h3>{category.name}</h3>

                                <p>
                                    Manage products in this collection.
                                </p>

                                <div className="category-actions">

                                    <button
                                        className="edit-button"
                                        onClick={() => handleEdit(category)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-button"
                                        onClick={() => handleDelete(category)}
                                        disabled={deletingId === category.id}
                                    >
                                        {deletingId === category.id
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </section>

        </div>
    );
}

export default Categories;
