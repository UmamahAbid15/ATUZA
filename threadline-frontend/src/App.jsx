
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Customers from "./pages/Customers";
import AdminLogin from "./pages/AdminLogin";

import ProtectedRoute from "./Routes/ProtectedRoute";

import StoreLayout from "./storefront/StoreLayout";
import Home from "./storefront/pages/Home";
import Shop from "./storefront/pages/Shop";
import ProductDetails from "./storefront/pages/ProductDetails.jsx";
import Login from "./storefront/pages/Login";
import Account from "./storefront/pages/Account.jsx";
import Cart from "./storefront/pages/Cart";
import Checkout from "./storefront/pages/Checkout";
import OrderSuccess from "./storefront/pages/OrderSuccess";
import MyOrders from "./storefront/pages/MyOrders";
import Wishlist from "./storefront/pages/Wishlist";
import PaymentSuccess from "./storefront/pages/PaymentSuccess";
import Register from "./storefront/pages/Register";
import "./App.css";

// ADMIN DASHBOARD LAYOUT
function DashboardLayout() {
    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="content-area">
                <Header />
                <Outlet />
            </main>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* CUSTOMER STOREFRONT */}
                <Route element={<StoreLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/product/:id" element={<ProductDetails />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/account" element={<Account />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/order-success" element={<OrderSuccess />} />
                    <Route path="/payment-success" element={<PaymentSuccess />} />
                    <Route path="/my-orders" element={<MyOrders />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                </Route>

                {/* ADMIN LOGIN */}
                <Route
                   path="/admin-login"
                   element={<AdminLogin />}
                />

                {/* PROTECTED ADMIN DASHBOARD */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/admin" element={<DashboardLayout />}>
                        <Route index element={<Dashboard />} />

                        <Route path="orders" element={<Orders />} />

                        <Route path="products" element={<Products />} />

                        <Route path="categories" element={<Categories />} />

                        <Route path="customers" element={<Customers />} />
                    </Route>
                </Route>

                {/* UNKNOWN URL */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
