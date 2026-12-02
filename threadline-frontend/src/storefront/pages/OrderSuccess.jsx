
import { Link, useLocation, Navigate } from "react-router-dom";

function OrderSuccess() {
    const location = useLocation();
    const order = location.state?.order;

    if (!order) {
        return <Navigate to="/shop" replace />;
    }

    const formatPrice = (price) =>
        `Rs. ${Number(price).toLocaleString("en-PK")}`;

    return (
        <main className="order-success-page">
            <div className="order-success-container">

                <div className="success-icon">✓</div>

                <p className="success-label">ATUZA COLLECTION</p>

                <h1>Thank You for Your Order!</h1>

                <p className="success-message">
                    Your order has been placed successfully.
                    We're preparing it for delivery.
                </p>

                <div className="order-success-details">

                    <p>
                        <span>Order ID</span>
                        <strong>{order.orderNumber}</strong>                    </p>

                    <p>
                        <span>Order Status</span>
                        <strong>{order.status}</strong>
                    </p>

                    <p>
                        <span>Payment Method</span>
                        <strong>Cash on Delivery</strong>
                    </p>

                    <p>
                        <span>Total Amount</span>
                        <strong>{formatPrice(order.total)}</strong>
                    </p>

                </div>

                <div className="success-delivery">
                    <h3>Delivery Information</h3>
                    <p>{order.shippingName}</p>
                    <p>{order.shippingPhone}</p>
                    <p>{order.shippingAddress}</p>
                    <p>{order.shippingCity}</p>
                </div>

                <Link to="/shop" className="success-shop-button">
                    CONTINUE SHOPPING
                </Link>

                <p className="success-thankyou">
                    Thank you for shopping with ATUZA.
                </p>

            </div>
        </main>
    );
}

export default OrderSuccess;
