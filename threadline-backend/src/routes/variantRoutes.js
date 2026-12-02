
import express from "express";

import {
    createVariant,
    getProductVariants,
    createBulkVariants,
    updateVariantStock,
} from "../controllers/variantController.js";

import {
    authenticateUser,
    authorizeAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ADMIN: CREATE SINGLE VARIANT
router.post(
    "/",
    authenticateUser,
    authorizeAdmin,
    createVariant
);

// ADMIN: BULK CREATE VARIANTS
router.post(
    "/bulk",
    authenticateUser,
    authorizeAdmin,
    createBulkVariants
);

// ADMIN: UPDATE VARIANT STOCK
router.patch(
    "/:variantId/stock",
    authenticateUser,
    authorizeAdmin,
    updateVariantStock
);

// PUBLIC: GET VARIANTS OF A PRODUCT
router.get("/:productId", getProductVariants);

export default router;
