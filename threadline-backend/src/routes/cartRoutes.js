
import express from "express";

import {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem,
} from "../controllers/cartController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

// All cart routes require customer authentication
router.use(authenticateUser);

// GET CUSTOMER CART
router.get("/", getCart);

// ADD ITEM TO CART
router.post("/items", addToCart);

// UPDATE CART ITEM
router.patch("/items/:itemId", updateCartItem);

// REMOVE CART ITEM
router.delete("/items/:itemId", removeCartItem);

export default router;
