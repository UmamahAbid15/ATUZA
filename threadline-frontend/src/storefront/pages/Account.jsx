
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Account() {
    const navigate = useNavigate();

    const [customer] = useState(() => {
        try {
            return JSON.parse(
                sessionStorage.getItem("atuzaCustomer")
            );
        } catch {
            return null;
        }
    });

    const handleLogout = () => {
        sessionStorage.removeItem("atuzaCustomerToken");
        sessionStorage.removeItem("atuzaCustomer");

        window.dispatchEvent(
            new Event("customer-auth-changed")
        );

        navigate("/");
    };

    if (!customer) {
        return (
            <main className="account-page">
                <div className="account-container">
                    <h1>My Account</h1>
                    <p>Please sign in to view your account.</p>

                    <button
                        className="account-button"
                        onClick={() => navigate("/login")}
                    >
                        SIGN IN
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="account-page">
            <div className="account-container">

                <div className="account-heading">
                    <p>ATUZA CUSTOMER ACCOUNT</p>
                    <h1>My Account</h1>
                    <span>Welcome back, {customer.name}.</span>
                </div>

                <section className="account-card">

                    <div className="account-card-header">
                        <h2>Personal Information</h2>
                        <span className="account-status">
                            ACTIVE CUSTOMER
                        </span>
                    </div>

                    <div className="account-info-row">
                        <span>Full Name</span>
                        <strong>{customer.name}</strong>
                    </div>

                    <div className="account-info-row">
                        <span>Email Address</span>
                        <strong>{customer.email}</strong>
                    </div>

                    <div className="account-info-row">
                        <span>Account Type</span>
                        <strong>{customer.role}</strong>
                    </div>

                </section>

                <button
                    className="account-button"
                    onClick={handleLogout}
                >
                    LOG OUT
                </button>

            </div>
        </main>
    );
}

export default Account;
