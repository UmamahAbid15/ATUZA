
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    getCart,
    checkout,
    createPaymentSession,
} from "../../services/api";
function Checkout() {
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [error, setError] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [deliveryDetails, setDeliveryDetails] = useState({
        shippingName: "",
        shippingPhone: "",
        shippingAddress: "",
        shippingCity: "",
    });

    useEffect(() => {
        const fetchCheckoutData = async () => {
            try {
                if (!sessionStorage.getItem("atuzaCustomerToken")) {
                    navigate("/login");
                    return;
                }

                const customer = JSON.parse(
                    sessionStorage.getItem("atuzaCustomer") || "null"
                );

                if (customer?.name) {
                    setDeliveryDetails((previous) => ({
                        ...previous,
                        shippingName: customer.name,
                    }));
                }

                const data = await getCart();

                setCartItems(data.items || []);
                setTotal(Number(data.total || 0));

                if (!data.items || data.items.length === 0) {
                    setError("Your shopping cart is empty.");
                }

            } catch (err) {
                setError(err.message || "Unable to load checkout.");
            } finally {
                setLoading(false);
            }
        };

        fetchCheckoutData();
    }, [navigate]);

    const handleChange = (e) => {
        setDeliveryDetails({
            ...deliveryDetails,
            [e.target.name]: e.target.value,
        });
    };

    const formatPrice = (price) =>
        `Rs. ${Number(price).toLocaleString("en-PK")}`;

    
    
const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (cartItems.length === 0) {
        setError("Your cart is empty.");
        return;
    }

    try {
        setPlacingOrder(true);

        if (paymentMethod === "COD") {
            // Existing Cash on Delivery checkout
            const data = await checkout(deliveryDetails);

            if (!data.success) {
                throw new Error(
                    data.message || "Unable to place order."
                );
            }

            navigate("/order-success", {
                state: {
                    order: data.order,
                },
            });

        } else {
            // Safepay online checkout
            const data = await createPaymentSession(deliveryDetails);

            if (!data.success || !data.checkoutUrl) {
                throw new Error(
                    data.message || "Unable to initialize payment."
                );
            }

            // Redirect customer to Safepay
            window.location.assign(data.checkoutUrl);
        }

    } catch (err) {
        setError(err.message || "Unable to place your order.");
        setPlacingOrder(false);
    }
};

    if (loading) {
        return (
            <div className="checkout-loading">
                Loading checkout...
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <main className="checkout-page">
                <div className="checkout-empty">
                    <h1>Your cart is empty</h1>
                    <p>Add some products before proceeding to checkout.</p>

                    <Link to="/shop" className="checkout-button">
                        CONTINUE SHOPPING
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="checkout-page">

            <div className="checkout-container">

                <div className="checkout-heading">
                    <p>ATUZA COLLECTION</p>
                    <h1>Checkout</h1>
                    <span>Complete your delivery information.</span>
                </div>

                <form
                    className="checkout-layout"
                    onSubmit={handlePlaceOrder}
                >

                    <section className="checkout-form-section">

                        <h2>Delivery Information</h2>

                        <div className="checkout-field">
                            <label htmlFor="shippingName">
                                Full Name
                            </label>

                            <input
                                id="shippingName"
                                type="text"
                                name="shippingName"
                                value={deliveryDetails.shippingName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="checkout-field">
                            <label htmlFor="shippingPhone">
                                Phone Number
                            </label>

                            <input
                                id="shippingPhone"
                                type="tel"
                                name="shippingPhone"
                                placeholder="03XXXXXXXXX"
                                value={deliveryDetails.shippingPhone}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="checkout-field">
                            <label htmlFor="shippingCity">
                                City
                            </label>

                            <input
                                id="shippingCity"
                                type="text"
                                name="shippingCity"
                                placeholder="Enter your city"
                                value={deliveryDetails.shippingCity}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="checkout-field">
                            <label htmlFor="shippingAddress">
                                Complete Delivery Address
                            </label>

                            <textarea
                                id="shippingAddress"
                                name="shippingAddress"
                                rows="4"
                                placeholder="House number, street, area..."
                                value={deliveryDetails.shippingAddress}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        
<div className="checkout-payment">
    <h3>Payment Method</h3>

    <div className="payment-option">
        <input
            type="radio"
            name="paymentMethod"
            value="COD"
            checked={paymentMethod === "COD"}
            onChange={(e) => setPaymentMethod(e.target.value)}
        />

        <div>
            <strong>Cash on Delivery</strong>
            <p>Pay when your order arrives.</p>
        </div>
    </div>

    <div className="payment-option">
        <input
            type="radio"
            name="paymentMethod"
            value="SAFEPAY"
            checked={paymentMethod === "SAFEPAY"}
            onChange={(e) => setPaymentMethod(e.target.value)}
        />

        <div>
            <strong>Pay Online with Safepay</strong>
            <p>Secure online payment through Safepay.</p>
        </div>
    </div>
</div>


                    </section>

                    <aside className="checkout-summary">

                        <h2>Order Summary</h2>

                        <div className="checkout-products">

                            {cartItems.map((item) => {
                                const product = item.variant.product;

                                return (
                                    <div
                                        className="checkout-product"
                                        key={item.id}
                                    >
                                        {product.imageUrl ? (
                                            <img
                                                src={product.imageUrl}
                                                alt={product.name}
                                            />
                                        ) : (
                                            <div className="checkout-image-placeholder">
                                                ATUZA
                                            </div>
                                        )}

                                        <div className="checkout-product-info">
                                            <strong>{product.name}</strong>

                                            <p>
                                                Size: {item.variant.size}
                                            </p>

                                            <p>
                                                Colour: {item.variant.color}
                                            </p>

                                            <p>Quantity: {item.quantity}</p>
                                        </div>

                                        <strong>
                                            {formatPrice(
                                                Number(product.price) * item.quantity
                                            )}
                                        </strong>
                                    </div>
                                );
                            })}

                        </div>

                        <div className="checkout-total">
                            <span>Subtotal</span>
                            <strong>{formatPrice(total)}</strong>
                        </div>

                        <div className="checkout-total">
                            <span>Shipping</span>
                            <span>Calculated separately</span>
                        </div>

                        <div className="checkout-grand-total">
                            <span>Order Total</span>
                            <strong>{formatPrice(total)}</strong>
                        </div>

                        {error && (
                            <p className="checkout-error">{error}</p>
                        )}

                    <button
                             type="submit"
                             className="checkout-button"
                              disabled={placingOrder}
                        >
                        {placingOrder
                          ? "PLEASE WAIT..."
                         : paymentMethod === "COD"
                         ? "PLACE ORDER"
                        : "PROCEED TO PAYMENT"}
                   </button>

<p className="checkout-note">
    {paymentMethod === "COD"
        ? "Payment will be collected upon delivery."
        : "You will be redirected to Safepay to complete payment."}
</p>

                    </aside>

                </form>

            </div>

        </main>
    );
}

export default Checkout;
