
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
    getProductById,
    addToCart,
    getWishlist,
    addToWishlist,
    removeFromWishlist,
} from "../../services/api";
function ProductDetails() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [selectedSize, setSelectedSize] = useState("");
    const [selectedColor, setSelectedColor] = useState("");
    const [quantity, setQuantity] = useState(1);

    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const [isWishlisted, setIsWishlisted] = useState(false);
    const [wishlistItemId, setWishlistItemId] = useState(null);
    const [wishlisting, setWishlisting] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getProductById(id);
                const fetchedProduct = data.product;

                setProduct(fetchedProduct);

                const availableVariants = fetchedProduct.variants || [];

                if (availableVariants.length > 0) {
                    setSelectedSize(availableVariants[0].size);
                    setSelectedColor(availableVariants[0].color);
                }
            } catch (err) {
                setError(err.message || "Unable to load product.");
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);
   useEffect(() => {
    const token = sessionStorage.getItem("atuzaCustomerToken");

    if (!token) {
        setIsWishlisted(false);
        setWishlistItemId(null);
        return;
    }

    const checkWishlist = async () => {
        try {
            const data = await getWishlist();

            const savedItem = data.wishlist?.items?.find(
                (item) => item.product.id === id
            );

            setIsWishlisted(Boolean(savedItem));
            setWishlistItemId(savedItem?.id || null);

        } catch (error) {
            console.error("Unable to check wishlist:", error);
        }
    };

    checkWishlist();
   }, [id]);

    if (loading) {
        return <div className="product-loading">Loading product...</div>;
    }

    if (error || !product) {
        return (
            <div className="product-error">
                {error || "Product not found."}
            </div>
        );
    }

    const variants = product.variants || [];

    const availableSizes = [
        ...new Set(variants.map((variant) => variant.size)),
    ];

    const availableColors = [
        ...new Set(variants.map((variant) => variant.color)),
    ];

    const selectedVariant = variants.find(
        (variant) =>
            variant.size === selectedSize &&
            variant.color === selectedColor
    );

    const availableStock = selectedVariant?.stock ?? 0;

    const handleSizeChange = (size) => {
        setSelectedSize(size);
        setQuantity(1);
        setMessage("");
    };

    const handleColorChange = (color) => {
        setSelectedColor(color);
        setQuantity(1);
        setMessage("");
    };

    const handleAddToCart = async () => {
        setMessage("");

        if (!sessionStorage.getItem("atuzaCustomerToken")) {
            setError("Please log in to your customer account before adding items to your cart.");
            return;
        }

        if (!selectedVariant) {
            setError("This size and colour combination is unavailable.");
            return;
        }

        if (availableStock <= 0) {
            setError("Sorry, this variant is out of stock.");
            return;
        }

        if (quantity > availableStock) {
            setError(`Only ${availableStock} items are available.`);
            return;
        }

        try {
            setAdding(true);
            setError("");

            await addToCart(selectedVariant.id, quantity);

            setMessage("Product successfully added to your cart!");
        } catch (err) {
            setError(err.message || "Unable to add product to cart.");
        } finally {
            setAdding(false);
        }
    };
  
   const handleWishlist = async () => {
    if (!sessionStorage.getItem("atuzaCustomerToken")) {
        navigate("/login");
        return;
    }

    try {
        setWishlisting(true);
        setError("");
        setMessage("");

        if (isWishlisted) {
            await removeFromWishlist(wishlistItemId);

            setIsWishlisted(false);
            setWishlistItemId(null);
            setMessage("Product removed from wishlist.");
        } else {
            const data = await addToWishlist(product.id);

            setIsWishlisted(true);
            setWishlistItemId(data.item?.id || null);
            setMessage("Product added to wishlist.");
        }
    } catch (err) {
        setError(err.message || "Unable to update wishlist.");
    } finally {
        setWishlisting(false);
    }
};
    return (
        <main className="product-details-page">
            <div className="product-details-container">

                <div className="product-details-image">
                    {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} />
                    ) : (
                        <div className="product-image-placeholder">
                            ATUZA
                        </div>
                    )}
                </div>

                <div className="product-details-info">

                    <p className="product-category">
                        {product.category?.name || "ATUZA COLLECTION"}
                    </p>

                    <div className="product-title-row">
    <h1>{product.name}</h1>

    <button
        type="button"
        className={`product-details-wishlist ${
            isWishlisted ? "wishlisted" : ""
        }`}
        onClick={handleWishlist}
        disabled={wishlisting}
        title={
            isWishlisted
                ? "Remove from Wishlist"
                : "Add to Wishlist"
        }
        aria-label={
            isWishlisted
                ? "Remove from Wishlist"
                : "Add to Wishlist"
        }
    >
        {wishlisting ? "..." : "♡"}
    </button>
</div>

                    <p className="product-price">
                        Rs. {Number(product.price).toLocaleString("en-PK")}
                    </p>

                    <div className="product-description">
                        {product.description}
                    </div>

                    <div className="product-option">
                        <h3>Size</h3>

                        <div className="product-option-list">
                            {availableSizes.map((size) => (
                                <button
                                    key={size}
                                    type="button"
                                    className={`size-button ${
                                        selectedSize === size ? "selected" : ""
                                    }`}
                                    onClick={() => handleSizeChange(size)}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="product-option">
                        <h3>Colour</h3>

                        <div className="product-option-list">
                            {availableColors.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    className={`color-button ${
                                        selectedColor === color ? "selected" : ""
                                    }`}
                                    onClick={() => handleColorChange(color)}
                                >
                                    {color}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="product-stock">
                        {!selectedVariant
                            ? "This combination is unavailable"
                            : availableStock > 0
                                ? `${availableStock} items available`
                                : "Out of stock"}
                    </div>

                    <div className="product-option">
                        <h3>Quantity</h3>

                        <div className="quantity-selector">
                            <button
                                type="button"
                                onClick={() =>
                                    setQuantity((previous) =>
                                        Math.max(1, previous - 1)
                                    )
                                }
                                disabled={quantity <= 1}
                            >
                                −
                            </button>

                            <span>{quantity}</span>

                            <button
                                type="button"
                                onClick={() =>
                                    setQuantity((previous) =>
                                        Math.min(availableStock, previous + 1)
                                    )
                                }
                                disabled={quantity >= availableStock}
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="add-to-cart-button"
                        onClick={handleAddToCart}
                        disabled={
                            adding ||
                            !selectedVariant ||
                            availableStock <= 0
                        }
                    >
                        {adding ? "ADDING..." : "ADD TO CART"}
                    </button>

                    {error && (
                        <p className="product-feedback error">{error}</p>
                    )}

                    {message && (
                        <p className="product-feedback success">{message}</p>
                    )}

                </div>
            </div>
        </main>
    );
}

export default ProductDetails;
