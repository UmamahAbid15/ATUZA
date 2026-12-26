
import { useState } from "react";

import { Link, useNavigate, useLocation } from "react-router-dom";
const API_URL = "http://localhost:5000/api";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const successMessage = location.state?.successMessage;
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
     {successMessage && (
        <p className="auth-success">{successMessage}</p>
     )}
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/users/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed.");
            }

            // Save customer authentication separately from admin
             sessionStorage.setItem("atuzaCustomerToken", data.token);

              sessionStorage.setItem(
                  "atuzaCustomer",
                  JSON.stringify(data.user)
            );

              window.dispatchEvent(
                   new Event("customer-auth-changed")
              );

             navigate("/");
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
         <>
             {successMessage && (
              <p className="auth-success">{successMessage}
        </p>
                )}
        <main className="customer-auth-page">
            <div className="customer-auth-container">

                <div className="customer-auth-heading">
                    <p>WELCOME BACK</p>
                    <h1>Sign In</h1>
                    <span>Access your ATUZA account.</span>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="auth-form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="auth-form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="auth-submit-button"
                        disabled={loading}
                    >
                        {loading ? "SIGNING IN..." : "SIGN IN"}
                    </button>

                </form>

                <p className="auth-switch">
                    Don't have an account?
                    <Link to="/register"> Create Account</Link>
                </p>

            </div>
        </main>
        </>
    );
}

export default Login;
