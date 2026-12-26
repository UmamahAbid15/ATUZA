
import { useNavigate } from "react-router-dom";

function Header({ title }) {
    const navigate = useNavigate();

    // Retrieve logged-in admin information
    const adminData = sessionStorage.getItem("atuzaAdmin");

    let admin = null;

    try {
        admin = adminData ? JSON.parse(adminData) : null;
    } catch {
        admin = null;
    }

    const adminName = admin?.name || "Administrator";

    // Generate initials from admin's name
    const initials = adminName
        .split(" ")
        .filter(Boolean)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const handleLogout = () => {
        sessionStorage.removeItem("atuzaToken");
        sessionStorage.removeItem("atuzaAdmin");

        navigate("/login", { replace: true });
    };

    return (
        <header className="dashboard-header">
            <div>
                <p className="breadcrumb">ATUZA / ADMIN</p>
                {title && <h1>{title}</h1>}
            </div>

            <div className="header-right">
                <span className="admin-status">
                    <span className="status-dot"></span>
                    Store Management
                </span>

                <div className="admin-profile">
                    <div className="header-avatar">
                        {initials}
                    </div>

                    <span className="admin-name">
                        {adminName}
                    </span>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </div>
        </header>
        
    );
}

export default Header;
