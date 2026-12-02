
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const [customer, setCustomer] = useState(() => {
        try {
            return JSON.parse(
                sessionStorage.getItem("atuzaCustomer")
            );
        } catch {
            return null;
        }
    });

    useEffect(() => {
        const updateCustomer = () => {
            try {
                setCustomer(
                    JSON.parse(sessionStorage.getItem("atuzaCustomer"))
                );
            } catch {
                setCustomer(null);
            }
        };

        window.addEventListener(
            "customer-auth-changed",
            updateCustomer
        );

        return () => {
            window.removeEventListener(
                "customer-auth-changed",
                updateCustomer
            );
        };
    }, []);

    const handleLogout = () => {
        sessionStorage.removeItem("atuzaCustomerToken");
        sessionStorage.removeItem("atuzaCustomer");

        setCustomer(null);

        window.dispatchEvent(
            new Event("customer-auth-changed")
        );

        navigate("/");
    };

    return (
        <>
            <div className="announcement-bar">
                DISCOVER THE NEW COLLECTION — ATUZA
            </div>

            <header className="store-navbar">

                <Link to="/" className="store-logo">
                   <img src="/ATUZA-logo.png" alt="ATUZA" />
                </Link>

                <nav className="store-nav-links">
                    <Link to="/">HOME</Link>
                    <Link to="/shop">SHOP</Link>
                    <Link to="/shop?category=Women">WOMEN</Link>
                    <Link to="/shop?category=Men">MEN</Link>
                    <Link to="/shop?category=Accessories">
                        ACCESSORIES
                    </Link>
                </nav>

                <div className="store-nav-actions">

                    <Link
                        to={customer ? "/account" : "/login"}
                        aria-label="Account"
                        title={customer ? "My Account" : "Sign In"}
                    >
                        <span className="nav-icon">♙</span>
                    </Link>

                    <Link
                        to="/wishlist"
                        aria-label="Wishlist"
                        title="Wishlist"
                    >
                        <span className="nav-icon">♡</span>
                    </Link>

                    <Link
                        to="/cart"
                        aria-label="Shopping cart"
                        title="Shopping Cart"
                    >
                        <span className="nav-icon">▢</span>
                    </Link>

                    {customer && (
    <>
        <Link
            to="/my-orders"
            className="navbar-orders-link"
            title="My Orders"
        >
            MY ORDERS
        </Link>

        <button
            type="button"
            className="navbar-logout"
            onClick={handleLogout}
        >
            LOG OUT
        </button>
    </>
)}

                </div>
            </header>
        </>
    );
}

export default Navbar;
