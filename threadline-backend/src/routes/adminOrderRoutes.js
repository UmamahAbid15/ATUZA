
import express from "express";

import {
    getAllOrders,
    getOrderById,
    updateOrderStatus,
} from "../controllers/adminOrderController.js";
import {
    authenticateUser,
    authorizeAdmin
} from "../middleware/authMiddleware.js";
const router = express.Router();

// GET ALL ORDERS
router.get("/", getAllOrders);

// GET SINGLE ORDER
router.get("/:orderId", getOrderById);

// UPDATE ORDER STATUS
router.patch("/:orderId/status", updateOrderStatus);
router.get(
    "/",
    authenticateUser,
    authorizeAdmin,
    getAllOrders
);

router.get(
    "/:orderId",
    authenticateUser,
    authorizeAdmin,
    getOrderById
);

router.patch(
    "/:orderId/status",
    authenticateUser,
    authorizeAdmin,
    updateOrderStatus
);
export default router;
