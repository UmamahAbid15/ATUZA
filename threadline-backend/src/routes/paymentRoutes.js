import express from "express";

import {
    createPaymentSession,
    safepayWebhook,
} from "../controllers/paymentController.js";

import {
    authenticateUser,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
    "/create-session",
    authenticateUser,
    createPaymentSession
);

router.post("/webhook", safepayWebhook);

export default router;