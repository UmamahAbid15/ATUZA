
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getWishlist,
    removeFromWishlist,
    addToCart,
} from "../../services/api";

function Wishlist() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [processingId, setProcessingId] = useState(null);

    const fetchWishlist = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getWishlist();
            setItems(data.wishlist?.items || []);
        } catch (err) {
            setError(err.message || "Unable to load wishlist.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    const handleRemove = async (itemId) => {
        try {
            setProcessingId(itemId);
            setError("");
            setMessage("");

            await removeFromWishlist(itemId);

            setItems((previousItems) =>
                previousItems.filter((item) => item.id !== itemId)
            );

            setMessage("Product removed from wishlist.");
        } catch (err) {
            setError(err.message || "Unable to remove product.");
        } finally {
            setProcessingId(null);
        }
    };

    const handleAddToCart = async (product) => {
        try {
            setProcessingId(product.id);
            setError("");
            setMessage("");

            const availableVariant = product.variants?.find(
                (variant) => variant.stock > 0
            );

            if (!availableVariant) {
                setError("This product is currently out of stock.");
                return;
            }

            await addToCart(availableVariant.id, 1);

            setMessage(`${product.name} added to your cart.`);
        } catch (err) {
            setError(err.message || "Unable to add product to cart.");
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return (
            <div className="wishlist-message">
                Loading your wishlist...
            </div>
        );
    }

    return (
        <main className="wishlist-page">
            <div className="wishlist-heading">
                <p>YOUR PERSONAL COLLECTION</p>
                <h1>My Wishlist</h1>
                <span>
                    {items.length} {items.length === 1 ? "item" : "items"} saved
                </span>
            </div>

            {error && (
                <div className="wishlist-alert wishlist-error">
                    {error}
                </div>
            )}

            {message && (
                <div className="wishlist-alert wishlist-success">
                    {message}
                </div>
            )}

            {items.length === 0 ? (
                <div className="wishlist-empty">
                    <div className="wishlist-heart">♡</div>
                    <h2>Your wishlist is empty</h2>
                    <p>
                        Save your favourite pieces here and come back
                        whenever you're ready.
                    </p>

                    <Link to="/shop" className="wishlist-shop-button">
                        EXPLORE COLLECTION
                    </Link>
                </div>
            ) : (
                <div className="wishlist-grid">
                    {items.map((item) => {
                        const product = item.product;

                        return (
                            <article
                                className="wishlist-card"
                                key={item.id}
                            >
                                <Link
                                    to={`/product/${product.id}`}
                                    className="wishlist-image"
                                >
                                    {product.imageUrl ? (
                                        <img
                                            src={product.imageUrl}
                                            alt={product.name}
                                        />
                                    ) : (
                                        <div className="store-product-placeholder">
                                            ATUZA
                                        </div>
                                    )}
                                </Link>

                                <div className="wishlist-product-info">
                                    <div>
                                        <Link
                                            to={`/product/${product.id}`}
                                            className="wishlist-product-name"
                                        >
                                            {product.name}
                                        </Link>

                                        <p>
                                            Rs. {Number(product.price).toLocaleString("en-PK")}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="wishlist-remove"
                                        disabled={processingId === item.id}
                                        onClick={() => handleRemove(item.id)}
                                    >
                                        {processingId === item.id
                                            ? "REMOVING..."
                                            : "REMOVE"}
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    className="wishlist-cart-button"
                                    disabled={processingId === product.id}
                                    onClick={() => handleAddToCart(product)}
                                >
                                    {processingId === product.id
                                        ? "ADDING..."
                                        : "ADD TO CART"}
                                </button>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}

export default Wishlist;
