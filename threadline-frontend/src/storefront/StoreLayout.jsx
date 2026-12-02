
import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import "./styles/storefront.css";

function StoreLayout() {
    return (
        <div className="storefront">
            <Navbar />
            <Outlet />
        </div>
    );
}

export default StoreLayout;
