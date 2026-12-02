
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
} from "../../services/api";

function ProductCard({ product }) {
    const navigate = useNavigate();

    const [adding, setAdding] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [wishlistItemId, setWishlistItemId] = useState(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const token = sessionStorage.getItem("atuzaCustomerToken");

        if (!token) return;

        const checkWishlist = async () => {
            try {
                const data = await getWishlist();

                const savedItem = data.wishlist?.items?.find(
                    (item) => item.product.id === product.id
                );

                if (savedItem) {
                    setIsWishlisted(true);
                    setWishlistItemId(savedItem.id);
                }
            } catch (error) {
                console.error("Unable to check wishlist:", error);
            }
        };

        checkWishlist();
    }, [product.id]);

    const handleWishlist = async () => {
        const token = sessionStorage.getItem("atuzaCustomerToken");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setAdding(true);
            setMessage("");

            if (isWishlisted) {
                await removeFromWishlist(wishlistItemId);

                setIsWishlisted(false);
                setWishlistItemId(null);
                setMessage("Removed from wishlist.");
            } else {
                const data = await addToWishlist(product.id);

                setIsWishlisted(true);
                setWishlistItemId(data.item?.id || null);
                setMessage("Added to wishlist.");
            }
        } catch (error) {
            setMessage(error.message || "Unable to update wishlist.");
        } finally {
            setAdding(false);
        }
    };

    return (
        <article className="store-product-card">
            <div className="product-card-image-wrapper">
                <Link
                    to={`/product/${product.id}`}
                    className="store-product-image"
                >
                    {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} />
                    ) : (
                        <div className="store-product-placeholder">
                            ATUZA
                        </div>
                    )}

                    <span className="product-label">ATUZA EDITION</span>
                </Link>

                <button
                    type="button"
                    className={`product-wishlist-button ${
                        isWishlisted ? "wishlisted" : ""
                    }`}
                    onClick={handleWishlist}
                    disabled={adding}
                    aria-label={
                        isWishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                    }
                    title={
                        isWishlisted
                            ? "Remove from Wishlist"
                            : "Add to Wishlist"
                    }
                >
                   {adding ? "..." : "♡"}
                </button>
            </div>

            <div className="store-product-info">
                <div>
                    <h3>{product.name}</h3>
                    <p>{product.category?.name || "Collection"}</p>
                </div>

                <strong>
                    Rs. {Number(product.price).toLocaleString("en-PK")}
                </strong>
            </div>

            {message && (
                <p className="product-wishlist-message">
                    {message}
                </p>
            )}
        </article>
    );
}

export default ProductCard;
