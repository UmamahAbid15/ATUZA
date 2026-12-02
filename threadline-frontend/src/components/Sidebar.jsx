
import { NavLink } from "react-router-dom";

function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="brand">
                <h2>ATUZA<span>.</span></h2>
                <p>ADMINISTRATION</p>
            </div>

            <div className="nav-section">
                <p className="nav-label">MAIN MENU</p>

                <NavLink to="/admin" end className="nav-link">
                    <span>▦</span> Dashboard
                </NavLink>

                <NavLink to="/admin/orders" className="nav-link">
                    <span>▤</span> Orders
                </NavLink>

                <NavLink to="/admin/products" className="nav-link">
                    <span>◈</span> Products
                </NavLink>

                <NavLink to="/admin/categories" className="nav-link">
                    <span>▧</span> Categories
                </NavLink>

                <NavLink to="/admin/customers" className="nav-link">
                    <span>♙</span> Customers
                </NavLink>
            </div>

            <div className="sidebar-bottom">
                <div className="admin-profile">
                    <div className="profile-avatar">A</div>
                    <div>
                        <strong>Administrator</strong>
                        <small>Store Manager</small>
                    </div>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
