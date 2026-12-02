
import express from "express";

import {
    checkout,
    getUserOrders,
} from "../controllers/orderController.js";

import {
    authenticateUser,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CUSTOMER CHECKOUT
router.post("/checkout", authenticateUser, checkout);

// CUSTOMER ORDER HISTORY
router.get("/", authenticateUser, getUserOrders);

export default router;
