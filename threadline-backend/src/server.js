
import express from "express";
import cors from "cors";
import "dotenv/config";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import variantRoutes from "./routes/variantRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminOrderRoutes from "./routes/adminOrderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());

// Preserve raw body for Safepay webhook
app.use(
    "/api/payments/webhook",
    express.raw({ type: "application/json" })
);

// Parse JSON for all other API requests
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to ATUZA API!");
});

// Health check route
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Threadline backend is connected!"
    });
});

// Product routes
app.use("/api/products", productRoutes);
// Category routes
app.use("/api/categories", categoryRoutes);
// Variant routes
app.use("/api/variants", variantRoutes);
// Cart routes
app.use("/api/cart", cartRoutes);
// User routes  
app.use("/api/users", userRoutes);
// Order routes
app.use("/api/orders", orderRoutes);
// Payment routes
app.use("/api/payments", paymentRoutes);
// Admin order routes
app.use("/api/admin/orders", adminOrderRoutes);
// Wishlist routes
app.use("/api/wishlist", wishlistRoutes);
// Start server
app.listen(PORT, () => {
    console.log(`Threadline server running on port ${PORT}`);
});
