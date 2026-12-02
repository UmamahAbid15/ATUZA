
import express from "express";
import {
    authenticateUser,
    authorizeAdmin
} from "../middleware/authMiddleware.js";
import {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory,
} from "../controllers/categoryController.js";

const router = express.Router();

router.post("/", createCategory);
router.get("/", getCategories);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);
// Public route
router.get("/", getCategories);

// Admin-only routes
router.post("/", authenticateUser, authorizeAdmin, createCategory);
router.put("/:id", authenticateUser, authorizeAdmin, updateCategory);
router.delete("/:id", authenticateUser, authorizeAdmin, deleteCategory);
export default router;
