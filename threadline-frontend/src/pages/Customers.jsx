
import { useEffect, useState } from "react";
import { getAllCustomers } from "../services/api";

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    // FETCH CUSTOMERS
    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllCustomers();
            setCustomers(data.customers || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    // SEARCH CUSTOMERS
    const filteredCustomers = customers.filter((customer) => {
        const searchTerm = search.toLowerCase().trim();

        return (
            (customer.name || "").toLowerCase().includes(searchTerm) ||
            (customer.email || "").toLowerCase().includes(searchTerm)
        );
    });

    // CUSTOMER STATISTICS
    const totalCustomers = customers.length;

    const customersWithOrders = customers.filter(
        (customer) => (customer._count?.orders || 0) > 0
    ).length;

    const customersWithoutOrders =
        totalCustomers - customersWithOrders;

    // FORMAT DATE
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="main-content">

            {/* PAGE INTRO */}
            <div className="product-intro">
                <div>
                    <p className="eyebrow">ATUZA COMMUNITY</p>
                    <h2>Our Customers</h2>
                    <p>Understand and manage your customer community.</p>
                </div>

                <div className="product-count">
                    <span>{totalCustomers}</span>
                    <small>Total Customers</small>
                </div>
            </div>

            {/* CUSTOMER STATISTICS */}
            <section className="customer-stats-grid">

                <div className="customer-stat-card">
                    <span>Total Customers</span>
                    <h3>{totalCustomers}</h3>
                    <small>Registered accounts</small>
                </div>

                <div className="customer-stat-card">
                    <span>Active Buyers</span>
                    <h3>{customersWithOrders}</h3>
                    <small>Customers with orders</small>
                </div>

                <div className="customer-stat-card">
                    <span>Not Ordered Yet</span>
                    <h3>{customersWithoutOrders}</h3>
                    <small>Customers without orders</small>
                </div>

            </section>

            {/* CUSTOMER DIRECTORY */}
            <section className="product-list-card">

                <div className="section-heading">
                    <div>
                        <p className="eyebrow">CUSTOMER DIRECTORY</p>
                        <h3>Registered Customers</h3>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchCustomers}
                        disabled={loading}
                    >
                        {loading ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {/* SEARCH */}
                <div className="customer-search">
                    <input
                        type="search"
                        placeholder="Search by customer name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <span className="customer-result-count">
                        {filteredCustomers.length} customers found
                    </span>
                </div>

                {loading ? (
                    <p className="product-loading">
                        Loading customers...
                    </p>
                ) : error ? (
                    <p className="product-message error-message">
                        {error}
                    </p>
                ) : filteredCustomers.length === 0 ? (
                    <p className="product-loading">
                        {customers.length === 0
                            ? "No customers registered yet."
                            : "No matching customers found."}
                    </p>
                ) : (

                    <div className="products-table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Email</th>
                                    <th>Orders</th>
                                    <th>Joined Date</th>
                                    <th>Account Type</th>
                                    <th>Details</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCustomers.map((customer) => (

                                    <tr key={customer.id}>

                                        <td>
                                            <div className="customer-info">

                                                <div className="customer-avatar">
                                                    {(customer.name || "U")
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>

                                                <strong>{customer.name}</strong>

                                            </div>
                                        </td>

                                        <td>{customer.email}</td>

                                        <td>
                                            {customer._count?.orders || 0}
                                        </td>

                                        <td>
                                            {formatDate(customer.createdAt)}
                                        </td>

                                        <td>
                                            <span className="customer-badge">
                                                {customer.role}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="view-order-button"
                                                onClick={() =>
                                                    setSelectedCustomer(customer)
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

            {/* CUSTOMER DETAILS MODAL */}
            {selectedCustomer && (

                <div
                    className="order-modal-overlay"
                    onClick={() => setSelectedCustomer(null)}
                >

                    <div
                        className="order-modal customer-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="order-modal-heading">
                            <div>
                                <p className="eyebrow">CUSTOMER PROFILE</p>
                                <h3>Customer Details</h3>
                            </div>

                            <button
                                className="modal-close-button"
                                onClick={() => setSelectedCustomer(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="customer-profile-heading">
                            <div className="customer-avatar large-avatar">
                                {selectedCustomer.name
                                    ?.charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div>
                                <h3>{selectedCustomer.name}</h3>
                                <p>{selectedCustomer.email}</p>
                            </div>
                        </div>

                        <div className="order-detail-section">
                            <h4>Account Information</h4>

                            <p>
                                <strong>Account type:</strong>{" "}
                                {selectedCustomer.role}
                            </p>

                            <p>
                                <strong>Registration date:</strong>{" "}
                                {formatDate(selectedCustomer.createdAt)}
                            </p>

                            <p>
                                <strong>Total orders:</strong>{" "}
                                {selectedCustomer._count?.orders || 0}
                            </p>
                        </div>

                        <div className="order-detail-section">
                            <h4>Shopping Activity</h4>

                            {(selectedCustomer._count?.orders || 0) > 0 ? (
                                <p>
                                    This customer has placed{" "}
                                    {selectedCustomer._count.orders} order(s).
                                    Detailed order history will be available
                                    after we connect the customer-orders API.
                                </p>
                            ) : (
                                <p>
                                    This customer has not placed an order yet.
                                </p>
                            )}
                        </div>

                        <button
                            className="refresh-button"
                            onClick={() => setSelectedCustomer(null)}
                        >
                            Close Details
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Customers;
