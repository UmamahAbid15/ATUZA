
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUserOrders } from "../../services/api";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getUserOrders();
                setOrders(data.orders || []);
            } catch (err) {
                setError(err.message || "Unable to load your orders.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PK", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const formatStatus = (status) => {
        if (!status) return "Unknown";

        return status.charAt(0) + status.slice(1).toLowerCase();
    };

    if (loading) {
        return <div className="orders-message">Loading your orders...</div>;
    }

    if (error) {
        return <div className="orders-message orders-error">{error}</div>;
    }

    return (
        <main className="my-orders-page">
            <div className="orders-heading">
                <p className="orders-eyebrow">YOUR ACCOUNT</p>
                <h1>My Orders</h1>
                <p>View and manage your ATUZA purchases.</p>
            </div>

            {orders.length === 0 ? (
                <div className="orders-empty">
                    <h2>No orders yet</h2>
                    <p>You haven't placed any orders with us yet.</p>

                    <Link to="/shop" className="orders-shop-button">
                        EXPLORE COLLECTION
                    </Link>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <article className="order-card" key={order.id}>
                            <div className="order-card-header">
                                <div>
                                    <span>ORDER NUMBER</span>
                                    <h3>{order.orderNumber || order.id}</h3>
                                </div>

                                <span
                                    className={`order-status status-${order.status?.toLowerCase()}`}
                                >
                                    {formatStatus(order.status)}
                                </span>
                            </div>

                            <div className="order-card-info">
                                <div>
                                    <span>ORDER DATE</span>
                                    <p>{formatDate(order.createdAt)}</p>
                                </div>

                                <div>
                                    <span>ITEMS</span>
                                    <p>
                                        {order.items.reduce(
                                            (sum, item) => sum + item.quantity,
                                            0
                                        )}
                                    </p>
                                </div>

                                <div>
                                    <span>TOTAL</span>
                                    <p>
                                        Rs. {Number(order.total).toLocaleString("en-PK")}
                                    </p>
                                </div>

                                <div>
                                    <span>PAYMENT METHOD</span>
                                    <p>{order.paymentMethod}</p>
                                </div>
                            </div>

                            <div className="order-card-payment">
                                <div>
                                    <span>PAYMENT STATUS</span>
                                    <span
                                        className={`payment-status payment-${order.paymentStatus?.toLowerCase()}`}
                                    >
                                        {formatStatus(order.paymentStatus)}
                                    </span>
                                </div>

                                {order.paidAt && (
                                    <p>
                                        Paid on: {formatDate(order.paidAt)}
                                    </p>
                                )}
                            </div>

                            <div className="order-card-products">
                                {order.items.map((item) => (
                                    <div key={item.id} className="order-product">
                                        <span>
                                            {item.variant.product.name}
                                        </span>
                                        <span>Qty: {item.quantity}</span>
                                    </div>
                                ))}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}

export default MyOrders;
