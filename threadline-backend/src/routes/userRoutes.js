
import express from "express";

import {
    registerUser,
    getAllCustomers,
    adminLogin,
    userLogin,
} from "../controllers/userController.js";

import {
    authenticateUser,
    authorizeAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC ROUTES
router.post("/register", registerUser);
router.post("/login", userLogin);
router.post("/admin/login", adminLogin);

// PROTECTED ROUTES
router.get(
    "/",
    authenticateUser,
    authorizeAdmin,
    getAllCustomers
);

export default router;
