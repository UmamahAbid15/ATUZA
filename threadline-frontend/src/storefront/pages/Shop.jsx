
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
    getAllProducts,
    getAllCategories,
} from "../../services/api";

import ProductCard from "../components/ProductCard";

function Shop() {
    const [searchParams, setSearchParams] = useSearchParams();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("newest");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const selectedCategory = searchParams.get("category") || "All";

    
useEffect(() => {
    const fetchData = async () => {
        try {
            setLoading(true);

            const [productData, categoryData] = await Promise.all([
                getAllProducts(),
                getAllCategories(),
            ]);

            console.log("Category API response:", categoryData);
            console.log("Categories received:", categoryData.categories);

            setProducts(productData.products || []);
            setCategories(categoryData.categories || []);
        } catch (err) {
            setError(err.message || "Unable to load products.");
        } finally {
            setLoading(false);
        }
    };

    fetchData();
}, []);

    

    const handleCategoryChange = (category) => {
        if (category === "All") {
            setSearchParams({});
        } else {
            setSearchParams({ category });
        }
    };

    const filteredProducts = useMemo(() => {
        let result = [...products];

        if (selectedCategory !== "All") {
            result = result.filter(
                (product) =>
                    product.category?.name?.toLowerCase() ===
                    selectedCategory.toLowerCase()
            );
        }

        if (search.trim()) {
            result = result.filter((product) =>
                product.name?.toLowerCase().includes(search.toLowerCase())
            );
        }

        if (sort === "low-high") {
            result.sort((a, b) => Number(a.price) - Number(b.price));
        } else if (sort === "high-low") {
            result.sort((a, b) => Number(b.price) - Number(a.price));
        } else {
            result.sort(
                (a, b) =>
                    new Date(b.createdAt || 0) -
                    new Date(a.createdAt || 0)
            );
        }

        return result;
    }, [products, selectedCategory, search, sort]);

    return (
        <main className="shop-page">

            <section className="shop-heading">
                <p className="store-eyebrow">
                    THE ATUZA COLLECTION
                </p>

                <h1>Discover Your Style</h1>

                <p>
                    Thoughtfully selected pieces for effortless
                    everyday style.
                </p>
            </section>

            <section className="shop-content">

                <div className="shop-toolbar">

                    <div className="shop-categories">
                        <button
                            className={selectedCategory === "All" ? "active" : ""}
                            onClick={() => handleCategoryChange("All")}
                        >
                            All
                        </button>

                        {categories.map((category) => (
                            <button
                                key={category.id}
                                className={
                                    selectedCategory.toLowerCase() ===
                                    category.name.toLowerCase()
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    handleCategoryChange(category.name)
                                }
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>

                    <div className="shop-controls">
                        <input
                            type="search"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                        >
                            <option value="newest">Newest</option>
                            <option value="low-high">
                                Price: Low to High
                            </option>
                            <option value="high-low">
                                Price: High to Low
                            </option>
                        </select>
                    </div>

                </div>

                <div className="shop-results-heading">
                    <p>
                        {loading
                            ? "LOADING..."
                            : `${filteredProducts.length} PRODUCTS`}
                    </p>

                    <span>
                        {selectedCategory.toUpperCase()}
                    </span>
                </div>

                {loading ? (
                    <p className="shop-message">
                        Loading our collection...
                    </p>
                ) : error ? (
                    <p className="shop-message shop-error">
                        {error}
                    </p>
                ) : filteredProducts.length === 0 ? (
                    <div className="shop-empty">
                        <h2>No products found</h2>
                        <p>Try another category or search term.</p>

                        <button
                            onClick={() => {
                                setSearch("");
                                handleCategoryChange("All");
                            }}
                        >
                            VIEW ALL PRODUCTS
                        </button>
                    </div>
                ) : (
                    <div className="store-product-grid shop-product-grid">
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>
                )}

            </section>
        </main>
    );
}

export default Shop;
