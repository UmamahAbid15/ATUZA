
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllOrders } from "../services/api";

function Dashboard() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH DASHBOARD DATA
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const data = await getAllOrders();
                setOrders(data.orders || []);
                setError("");
            } catch (err) {
                setError("Unable to load dashboard statistics.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // ORDER STATISTICS
    const totalOrders = orders.length;

    const countByStatus = (status) =>
        orders.filter((order) => order.status === status).length;

    const pendingOrders = countByStatus("PENDING");
    const confirmedOrders = countByStatus("CONFIRMED");
    const processingOrders = countByStatus("PROCESSING");
    const shippedOrders = countByStatus("SHIPPED");
    const deliveredOrders = countByStatus("DELIVERED");
    const cancelledOrders = countByStatus("CANCELLED");

    const activeOrders =
        confirmedOrders + processingOrders + shippedOrders;

    // ORDER VALUES
    const totalOrderValue = orders
        .filter((order) => order.status !== "CANCELLED")
        .reduce((sum, order) => sum + Number(order.total || 0), 0);

    const deliveredOrderValue = orders
        .filter((order) => order.status === "DELIVERED")
        .reduce((sum, order) => sum + Number(order.total || 0), 0);

    const formatCurrency = (amount) =>
        `Rs. ${Number(amount).toLocaleString("en-PK")}`;

    // MAIN STATISTICS
    const stats = [
        {
            title: "Total Orders",
            value: totalOrders,
            description: "All customer orders",
        },
        {
            title: "Pending Orders",
            value: pendingOrders,
            description: "Awaiting confirmation",
        },
        {
            title: "Delivered Orders",
            value: deliveredOrders,
            description: "Successfully delivered",
        },
        {
            title: "Total Order Value",
            value: formatCurrency(totalOrderValue),
            description: "Excluding cancelled orders",
        },
    ];

    // ORDER STATUS ANALYTICS
    const statusData = [
        { label: "Pending", value: pendingOrders, className: "pending" },
        { label: "Confirmed", value: confirmedOrders, className: "confirmed" },
        { label: "Processing", value: processingOrders, className: "processing" },
        { label: "Shipped", value: shippedOrders, className: "shipped" },
        { label: "Delivered", value: deliveredOrders, className: "delivered" },
        { label: "Cancelled", value: cancelledOrders, className: "cancelled" },
    ];

    // RECENT ORDERS
    const recentOrders = [...orders]
        .sort(
            (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5);

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-PK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // TOP-SELLING PRODUCTS
    // Cancelled orders are excluded from product sales totals.
    const productSales = new Map();

    orders
        .filter((order) => order.status !== "CANCELLED")
        .forEach((order) => {
            (order.items || []).forEach((item) => {
                const productName =
                    item.variant?.product?.name ||
                    item.product?.name ||
                    "Unknown Product";

                const quantity = Number(item.quantity || 0);

                const currentQuantity =
                    productSales.get(productName) || 0;

                productSales.set(
                    productName,
                    currentQuantity + quantity
                );
            });
        });

    const topProducts = [...productSales.entries()]
        .map(([name, quantity]) => ({ name, quantity }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

    const highestProductQuantity = Math.max(
        ...topProducts.map((product) => product.quantity),
        1
    );

    return (
        <div className="main-content">

            {/* WELCOME SECTION */}
            <section className="welcome-section">
                <p className="eyebrow">STORE OVERVIEW</p>

                <h2>Welcome back, Administrator.</h2>

                <p>
                    Here's what's happening with your store today.
                </p>
            </section>

            {loading && (
                <p className="dashboard-message">
                    Loading dashboard statistics...
                </p>
            )}

            {error && (
                <p className="dashboard-error">
                    {error}
                </p>
            )}

            {!loading && !error && (
                <>
                    {/* MAIN STATISTICS */}
                    <section className="stats-grid">
                        {stats.map((stat) => (
                            <div className="stat-card" key={stat.title}>
                                <p>{stat.title}</p>
                                <h2>{stat.value}</h2>
                                <small>{stat.description}</small>
                            </div>
                        ))}
                    </section>

                    {/* ORDER VALUE OVERVIEW */}
                    <section className="dashboard-value-grid">

                        <div className="dashboard-value-card">
                            <p className="eyebrow">DELIVERED ORDERS</p>
                            <h3>{formatCurrency(deliveredOrderValue)}</h3>
                            <small>
                                Value of successfully delivered orders
                            </small>
                        </div>

                        <div className="dashboard-value-card">
                            <p className="eyebrow">ACTIVE ORDERS</p>
                            <h3>{activeOrders}</h3>
                            <small>
                                Confirmed, processing and shipped
                            </small>
                        </div>

                    </section>

                    {/* ORDER STATUS ANALYTICS */}
                    <section className="dashboard-panel">

                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">ORDER ANALYTICS</p>
                                <h3>Order Status Overview</h3>
                            </div>
                        </div>

                        <div className="status-analytics">

                            {statusData.map((status) => {
                                const percentage = totalOrders > 0
                                    ? (status.value / totalOrders) * 100
                                    : 0;

                                return (
                                    <div
                                        className="status-analytics-item"
                                        key={status.label}
                                    >
                                        <div className="status-analytics-heading">
                                            <span>{status.label}</span>
                                            <strong>{status.value}</strong>
                                        </div>

                                        <div className="status-bar-track">
                                            <div
                                                className={`status-bar-fill ${status.className}`}
                                                style={{
                                                    width: `${percentage}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}

                        </div>
                    </section>

                    {/* TOP-SELLING PRODUCTS */}
                    <section className="dashboard-panel">

                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">PRODUCT PERFORMANCE</p>
                                <h3>Top-Selling Products</h3>
                            </div>

                            <Link to="/products" className="dashboard-link">
                                Manage Products
                            </Link>
                        </div>

                        {topProducts.length === 0 ? (
                            <p className="dashboard-message">
                                No product sales data available yet.
                            </p>
                        ) : (
                            <div className="top-products-list">

                                {topProducts.map((product, index) => (
                                    <div
                                        className="top-product-item"
                                        key={product.name}
                                    >
                                        <div className="top-product-number">
                                            {index + 1}
                                        </div>

                                        <div className="top-product-details">
                                            <div className="top-product-heading">
                                                <strong>{product.name}</strong>
                                                <span>
                                                    {product.quantity} sold
                                                </span>
                                            </div>

                                            <div className="status-bar-track">
                                                <div
                                                    className="top-product-bar"
                                                    style={{
                                                        width: `${(product.quantity / highestProductQuantity) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}

                            </div>
                        )}
                    </section>

                    {/* RECENT ORDERS */}
                    <section className="recent-orders">

                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">LATEST ACTIVITY</p>
                                <h3>Recent Orders</h3>
                            </div>

                            <Link to="/orders" className="dashboard-link">
                                View All Orders
                            </Link>
                        </div>

                        {recentOrders.length === 0 ? (
                            <p className="dashboard-message">
                                No orders have been placed yet.
                            </p>
                        ) : (
                            <div className="orders-table-wrapper">

                                <table className="dashboard-orders-table">
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Customer</th>
                                            <th>Date</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {recentOrders.map((order) => (
                                            <tr key={order.id}>
                                                <td>
                                                    #{order.id.slice(0, 8)}
                                                </td>

                                                <td>
                                                    {order.user?.name || "Customer"}
                                                </td>

                                                <td>
                                                    {formatDate(order.createdAt)}
                                                </td>

                                                <td>
                                                    {formatCurrency(order.total)}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`order-status ${order.status.toLowerCase()}`}
                                                    >
                                                        {order.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                            </div>
                        )}

                    </section>

                    {/* QUICK ACTIONS */}
                    <section className="dashboard-panel">

                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">QUICK ACCESS</p>
                                <h3>Manage Your Store</h3>
                            </div>
                        </div>

                        <div className="dashboard-quick-actions">

                            <Link to="/products" className="quick-action-card">
                                <strong>Products</strong>
                                <span>Add, edit and manage products</span>
                            </Link>

                            <Link to="/orders" className="quick-action-card">
                                <strong>Orders</strong>
                                <span>Review and update customer orders</span>
                            </Link>

                            <Link to="/categories" className="quick-action-card">
                                <strong>Categories</strong>
                                <span>Organize your store collections</span>
                            </Link>

                            <Link to="/customers" className="quick-action-card">
                                <strong>Customers</strong>
                                <span>View your registered customers</span>
                            </Link>

                        </div>
                    </section>
                </>
            )}

        </div>
    );
}

export default Dashboard;
