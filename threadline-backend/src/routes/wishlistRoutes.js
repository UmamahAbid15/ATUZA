import express from "express";

import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
} from "../controllers/wishlistController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticateUser);

router.get("/", getWishlist);
router.post("/items", addToWishlist);
router.delete("/items/:itemId", removeFromWishlist);
router.delete("/clear", clearWishlist);

export default router;