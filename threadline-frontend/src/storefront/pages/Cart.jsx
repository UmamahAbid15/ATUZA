
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    getCart,
    updateCartItem,
    removeCartItem,
} from "../../services/api";

function Cart() {
    const navigate = useNavigate();

    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingItem, setUpdatingItem] = useState(null);

    const fetchCart = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getCart();

            setItems(data.items || []);
            setTotal(Number(data.total || 0));

        } catch (err) {
            setError(err.message || "Unable to load your cart.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!sessionStorage.getItem("atuzaCustomerToken")) {
            setLoading(false);
            return;
        }

        fetchCart();
    }, []);

    const handleQuantityChange = async (itemId, quantity, stock) => {
        if (quantity < 1 || quantity > stock) return;

        try {
            setUpdatingItem(itemId);
            setError("");

            const data = await updateCartItem(itemId, quantity);

            setItems((previousItems) =>
                previousItems.map((item) =>
                    item.id === itemId
                        ? { ...item, quantity: data.cartItem.quantity }
                        : item
                )
            );

            // Recalculate subtotal using updated quantities
            setTotal((previousItemsTotal) => {
                const updatedItems = items.map((item) =>
                    item.id === itemId
                        ? { ...item, quantity }
                        : item
                );

                return updatedItems.reduce(
                    (sum, item) =>
                        sum +
                        Number(item.variant.product.price) * item.quantity,
                    0
                );
            });

        } catch (err) {
            setError(err.message || "Unable to update quantity.");
        } finally {
            setUpdatingItem(null);
        }
    };

    const handleRemoveItem = async (itemId) => {
        try {
            setUpdatingItem(itemId);
            setError("");

            await removeCartItem(itemId);

            const updatedItems = items.filter(
                (item) => item.id !== itemId
            );

            setItems(updatedItems);

            const newTotal = updatedItems.reduce(
                (sum, item) =>
                    sum +
                    Number(item.variant.product.price) * item.quantity,
                0
            );

            setTotal(newTotal);

        } catch (err) {
            setError(err.message || "Unable to remove item.");
        } finally {
            setUpdatingItem(null);
        }
    };

    const formatPrice = (price) =>
        `Rs. ${Number(price).toLocaleString("en-PK")}`;

    if (!sessionStorage.getItem("atuzaCustomerToken")) {
        return (
            <main className="cart-page">
                <div className="cart-empty">
                    <h1>Your Shopping Bag</h1>
                    <p>Please sign in to view your shopping cart.</p>

                    <Link to="/login" className="cart-shop-button">
                        SIGN IN
                    </Link>
                </div>
            </main>
        );
    }

    if (loading) {
        return (
            <div className="cart-loading">
                Loading your shopping bag...
            </div>
        );
    }

    return (
        <main className="cart-page">

            <div className="cart-container">

                <div className="cart-heading">
                    <p>ATUZA COLLECTION</p>
                    <h1>Your Shopping Bag</h1>
                    <span>{items.length} item(s) in your bag</span>
                </div>

                {error && (
                    <p className="cart-error">{error}</p>
                )}

                {items.length === 0 ? (

                    <div className="cart-empty">
                        <h2>Your bag is currently empty.</h2>
                        <p>Discover something you love from ATUZA.</p>

                        <Link to="/shop" className="cart-shop-button">
                            CONTINUE SHOPPING
                        </Link>
                    </div>

                ) : (

                    <div className="cart-layout">

                        <section className="cart-items">

                            {items.map((item) => {
                                const product = item.variant.product;
                                const variant = item.variant;

                                return (
                                    <article
                                        className="cart-item"
                                        key={item.id}
                                    >

                                        <Link
                                            to={`/product/${product.id}`}
                                            className="cart-item-image"
                                        >
                                            {product.imageUrl ? (
                                                <img
                                                    src={product.imageUrl}
                                                    alt={product.name}
                                                />
                                            ) : (
                                                <div>ATUZA</div>
                                            )}
                                        </Link>

                                        <div className="cart-item-details">

                                            <h3>{product.name}</h3>

                                            <p>
                                                Size: {variant.size}
                                            </p>

                                            <p>
                                                Colour: {variant.color}
                                            </p>

                                            <strong>
                                                {formatPrice(product.price)}
                                            </strong>

                                            <div className="cart-quantity">

                                                <button
                                                    type="button"
                                                    disabled={
                                                        item.quantity <= 1 ||
                                                        updatingItem === item.id
                                                    }
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.id,
                                                            item.quantity - 1,
                                                            variant.stock
                                                        )
                                                    }
                                                >
                                                    −
                                                </button>

                                                <span>{item.quantity}</span>

                                                <button
                                                    type="button"
                                                    disabled={
                                                        item.quantity >= variant.stock ||
                                                        updatingItem === item.id
                                                    }
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.id,
                                                            item.quantity + 1,
                                                            variant.stock
                                                        )
                                                    }
                                                >
                                                    +
                                                </button>

                                            </div>

                                            <button
                                                type="button"
                                                className="cart-remove"
                                                disabled={updatingItem === item.id}
                                                onClick={() =>
                                                    handleRemoveItem(item.id)
                                                }
                                            >
                                                {updatingItem === item.id
                                                    ? "UPDATING..."
                                                    : "REMOVE"}
                                            </button>

                                        </div>

                                        <div className="cart-item-total">
                                            {formatPrice(
                                                Number(product.price) *
                                                item.quantity
                                            )}
                                        </div>

                                    </article>
                                );
                            })}

                        </section>

                        <aside className="cart-summary">

                            <h2>Order Summary</h2>

                            <div className="cart-summary-row">
                                <span>Subtotal</span>
                                <strong>{formatPrice(total)}</strong>
                            </div>

                            <div className="cart-summary-row">
                                <span>Shipping</span>
                                <span>Calculated at checkout</span>
                            </div>

                            <div className="cart-summary-total">
                                <span>Total</span>
                                <strong>{formatPrice(total)}</strong>
                            </div>

                            <button
                                type="button"
                                className="cart-checkout-button"
                                onClick={() => navigate("/checkout")}
                            >
                                PROCEED TO CHECKOUT
                            </button>

                            <Link
                                to="/shop"
                                className="cart-continue-link"
                            >
                                Continue Shopping
                            </Link>

                        </aside>

                    </div>
                )}

            </div>

        </main>
    );
}

export default Cart;
