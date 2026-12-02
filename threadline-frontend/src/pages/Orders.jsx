
import { useEffect, useState } from "react";

import {
    getAllOrders,
    updateOrderStatus,
} from "../services/api";

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingOrder, setUpdatingOrder] = useState(null);

    const statuses = [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
    ];

    // FETCH ORDERS
    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllOrders();
            setOrders(data.orders || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // UPDATE ORDER STATUS
    const handleStatusChange = async (orderId, status) => {
        try {
            setUpdatingOrder(orderId);
            setError("");
            setSuccess("");

            await updateOrderStatus(orderId, status);

            setSuccess("Order status updated successfully!");

            await fetchOrders();

            // Keep details view synchronized if it is open
            if (selectedOrder?.id === orderId) {
                const refreshed = await getAllOrders();
                const updatedOrder = refreshed.orders?.find(
                    (order) => order.id === orderId
                );

                if (updatedOrder) {
                    setSelectedOrder(updatedOrder);
                }
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingOrder(null);
        }
    };

    // SEARCH AND FILTER
    const filteredOrders = orders.filter((order) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            order.id.toLowerCase().includes(search) ||
            (order.user?.name || "").toLowerCase().includes(search) ||
            (order.user?.email || "").toLowerCase().includes(search);

        const matchesStatus =
            selectedStatus === "ALL" ||
            order.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    // ORDER STATISTICS
    const totalOrders = orders.length;

    const pendingOrders = orders.filter(
        (order) => order.status === "PENDING"
    ).length;

    const processingOrders = orders.filter(
        (order) =>
            ["CONFIRMED", "PROCESSING", "SHIPPED"].includes(order.status)
    ).length;

    const deliveredOrders = orders.filter(
        (order) => order.status === "DELIVERED"
    ).length;

    const formatCurrency = (amount) =>
        `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-PK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    // GET PRODUCT DETAILS FROM ORDER ITEM
    const getProductName = (item) =>
        item.variant?.product?.name || "Product";

    if (loading) {
        return (
            <div className="main-content">
                <p className="orders-message">Loading orders...</p>
            </div>
        );
    }

    return (
        <div className="main-content orders-page">

            {/* PAGE INTRO */}
            <div className="page-heading">
                <div>
                    <p className="eyebrow">ATUZA OPERATIONS</p>
                    <h2>Orders Management</h2>
                    <p>Manage, inspect and track customer orders.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={fetchOrders}
                >
                    Refresh Orders
                </button>
            </div>

            {/* MESSAGES */}
            {error && (
                <div className="orders-message error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="orders-message success-message">
                    {success}
                </div>
            )}

            {/* ORDER STATISTICS */}
            <section className="order-stats-grid">

                <div className="order-stat-card">
                    <span>Total Orders</span>
                    <h3>{totalOrders}</h3>
                    <small>All customer orders</small>
                </div>

                <div className="order-stat-card">
                    <span>Pending</span>
                    <h3>{pendingOrders}</h3>
                    <small>Awaiting confirmation</small>
                </div>

                <div className="order-stat-card">
                    <span>In Progress</span>
                    <h3>{processingOrders}</h3>
                    <small>Confirmed to shipped</small>
                </div>

                <div className="order-stat-card">
                    <span>Delivered</span>
                    <h3>{deliveredOrders}</h3>
                    <small>Successfully delivered</small>
                </div>

            </section>

            {/* SEARCH AND FILTERS */}
            <section className="orders-filter-section">

                <input
                    type="text"
                    placeholder="Search by order ID, customer or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                >
                    <option value="ALL">All Statuses</option>

                    {statuses.map((status) => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>

                <button
                    className="refresh-button"
                    onClick={() => {
                        setSearchTerm("");
                        setSelectedStatus("ALL");
                    }}
                >
                    Clear Filters
                </button>

            </section>

            <p className="orders-result-count">
                Showing {filteredOrders.length} of {orders.length} orders
            </p>

            {/* ORDERS TABLE */}
            <section className="orders-list-card">

                {filteredOrders.length === 0 ? (
                    <p className="orders-message">
                        {orders.length === 0
                            ? "No orders have been placed yet."
                            : "No matching orders found. Try different filters."}
                    </p>
                ) : (

                    <div className="orders-table-wrapper">

                        <table className="admin-orders-table">

                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Details</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredOrders.map((order) => (

                                    <tr key={order.id}>

                                        <td>
                                            #{order.id.slice(0, 8)}
                                        </td>

                                        <td>
                                            <div className="order-customer">
                                                <strong>
                                                    {order.user?.name || "Customer"}
                                                </strong>

                                                <small>
                                                    {order.user?.email || "—"}
                                                </small>
                                            </div>
                                        </td>

                                        <td>
                                            {order.items?.length || 0} items
                                        </td>

                                        <td>
                                            {formatCurrency(order.total)}
                                        </td>

                                        <td>
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td>
                                            <select
                                                className={`order-status-select ${order.status.toLowerCase()}`}
                                                value={order.status}
                                                disabled={updatingOrder === order.id}
                                                onChange={(e) =>
                                                    handleStatusChange(
                                                        order.id,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                {statuses.map((status) => (
                                                    <option
                                                        key={status}
                                                        value={status}
                                                    >
                                                        {status}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>

                                        <td>
                                            <button
                                                className="view-order-button"
                                                onClick={() =>
                                                    setSelectedOrder(order)
                                                }
                                            >
                                                View
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>

            {/* ORDER DETAILS MODAL */}
            {selectedOrder && (

                <div
                    className="order-modal-overlay"
                    onClick={() => setSelectedOrder(null)}
                >

                    <div
                        className="order-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="order-modal-heading">
                            <div>
                                <p className="eyebrow">ORDER INFORMATION</p>

                                <h3>
                                    Order #{selectedOrder.id.slice(0, 8)}
                                </h3>
                            </div>

                            <button
                                className="modal-close-button"
                                onClick={() => setSelectedOrder(null)}
                            >
                                ×
                            </button>
                        </div>

                        {/* CUSTOMER INFORMATION */}
                        <div className="order-detail-section">
                            <h4>Customer Information</h4>

                            <p>
                                <strong>Name:</strong>{" "}
                                {selectedOrder.user?.name || "—"}
                            </p>

                            <p>
                                <strong>Email:</strong>{" "}
                                {selectedOrder.user?.email || "—"}
                            </p>

                            <p>
                                <strong>Order Date:</strong>{" "}
                                {formatDate(selectedOrder.createdAt)}
                            </p>
                        </div>

                        {/* ORDERED PRODUCTS */}
                        <div className="order-detail-section">
                            <h4>Ordered Products</h4>

                            {(selectedOrder.items || []).map((item) => (

                                <div className="order-product-item" key={item.id}>

                                    <div>
                                        <strong>
                                            {getProductName(item)}
                                        </strong>

                                        <small>
                                            Size: {item.variant?.size || "—"}
                                            {" · "}
                                            Colour: {item.variant?.color || "—"}
                                        </small>

                                        <small>
                                            Quantity: {item.quantity}
                                        </small>
                                    </div>

                                    <strong>
                                        {formatCurrency(
                                            Number(item.price) * item.quantity
                                        )}
                                    </strong>

                                </div>

                            ))}

                        </div>

                        {/* TOTAL AND STATUS */}
                        <div className="order-detail-total">
                            <span>Order Total</span>
                            <strong>
                                {formatCurrency(selectedOrder.total)}
                            </strong>
                        </div>

                        <div className="order-detail-section">
                            <h4>Update Order Status</h4>

                            <select
                                className="order-modal-status"
                                value={selectedOrder.status}
                                disabled={updatingOrder === selectedOrder.id}
                                onChange={(e) =>
                                    handleStatusChange(
                                        selectedOrder.id,
                                        e.target.value
                                    )
                                }
                            >
                                {statuses.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Orders;
