
import express from "express";

import {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
} from "../controllers/productController.js";

import {
    authenticateUser,
    authorizeAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC ROUTES
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// ADMIN-ONLY ROUTES
router.post("/", authenticateUser, authorizeAdmin, createProduct);
router.put("/:id", authenticateUser, authorizeAdmin, updateProduct);
router.delete("/:id", authenticateUser, authorizeAdmin, deleteProduct);

export default router;
