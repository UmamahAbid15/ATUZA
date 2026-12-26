
import prisma from "../config/prisma.js";
import Safepay from "@sfpy/node-core";
import crypto from "crypto";

// Create Safepay merchant client
const getSafepayClient = () => {
    if (!process.env.SAFEPAY_SECRET_KEY) {
        throw new Error("Safepay secret key is not configured.");
    }

    return new Safepay(process.env.SAFEPAY_SECRET_KEY, {
        authType: "secret",
        host: process.env.SAFEPAY_HOST,
    });
};

// Create online payment session
export const createPaymentSession = async (req, res) => {
    try {
        if (req.user.role !== "CUSTOMER") {
            return res.status(403).json({
                success: false,
                message: "Customer access required.",
            });
        }

        const {
            shippingName,
            shippingPhone,
            shippingAddress,
            shippingCity,
        } = req.body;

        if (
            !shippingName?.trim() ||
            !shippingPhone?.trim() ||
            !shippingAddress?.trim() ||
            !shippingCity?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all delivery information.",
            });
        }

        const userId = req.user.userId;

        // Get customer and cart
        const [customer, cart] = await Promise.all([
            prisma.user.findUnique({
                where: { id: userId },
            }),

            prisma.cart.findUnique({
                where: { userId },
                include: {
                    items: {
                        include: {
                            variant: {
                                include: {
                                    product: true,
                                },
                            },
                        },
                    },
                },
            }),
        ]);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found.",
            });
        }

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty.",
            });
        }

        // Calculate total from database prices
        const total = cart.items.reduce(
            (sum, item) =>
                sum +
                Number(item.variant.product.price) * item.quantity,
            0
        );

        if (!Number.isFinite(total) || total <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid order amount.",
            });
        }

        const amountInPaisa = Math.round(total * 100);

        const merchant = getSafepayClient();

        // STEP 1: Create Safepay payment tracker
        const session = await merchant.payments.session.setup({
            merchant_api_key: process.env.SAFEPAY_PUBLIC_KEY,
            intent: "CYBERSOURCE",
            mode: "payment",
            entry_mode: "raw",
            currency: "PKR",
            amount: amountInPaisa,
            metadata: {},
            include_fees: false,
        });

        const tracker = session.data?.tracker;

        if (!tracker?.token) {
            throw new Error("Safepay tracker creation failed.");
        }

        console.log("Safepay tracker created.");

        // STEP 2: Create CLIENT PASSPORT V1 authentication token
        const authResponse = await merchant.client.passport.create();

        const authToken = authResponse?.data;

        if (!authToken || typeof authToken !== "string") {
            throw new Error(
                "Safepay client authentication token was not created."
            );
        }

        console.log("Safepay client authentication token created.");

        // STEP 3: Generate monthly order number
        const dateParts = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Karachi",
            year: "numeric",
            month: "2-digit",
        }).formatToParts(new Date());

        const year = dateParts.find(
            part => part.type === "year"
        ).value;

        const month = dateParts.find(
            part => part.type === "month"
        ).value;

        const period = `${year}${month}`;

        // STEP 4: Create pending ATUZA order
        const order = await prisma.$transaction(async (tx) => {
            const counter = await tx.$queryRaw`
                INSERT INTO "OrderCounter"
                    ("period", "lastNumber", "updatedAt")
                VALUES (${period}, 1, NOW())
                ON CONFLICT ("period")
                DO UPDATE SET
                    "lastNumber" = "OrderCounter"."lastNumber" + 1,
                    "updatedAt" = NOW()
                RETURNING "lastNumber"
            `;

            const sequenceNumber = Number(counter[0].lastNumber);

            const orderNumber =
                `${period}${String(sequenceNumber).padStart(4, "0")}`;

            return tx.order.create({
                data: {
                    userId,
                    orderNumber,
                    total,
                    status: "PENDING",
                    paymentMethod: "SAFEPAY",
                    paymentStatus: "PENDING",
                    paymentReference: tracker.token,

                    shippingName: shippingName.trim(),
                    shippingPhone: shippingPhone.trim(),
                    shippingAddress: shippingAddress.trim(),
                    shippingCity: shippingCity.trim(),

                    items: {
                        create: cart.items.map(item => ({
                            variantId: item.variantId,
                            quantity: item.quantity,
                            price: item.variant.product.price,
                        })),
                    },
                },
            });
        });

        // STEP 5: Generate hosted Safepay checkout URL
        const checkoutUrl = merchant.checkout.createCheckoutUrl({
            env: process.env.SAFEPAY_ENV || "sandbox",
            tbt: authToken,
            tracker: tracker.token,
            source: "hosted",
            order_id: order.id,
            redirect_url:
                `${process.env.FRONTEND_URL}/payment-success`,
            cancel_url:
                `${process.env.FRONTEND_URL}/checkout`,
        });

        if (!checkoutUrl) {
            throw new Error("Safepay checkout URL generation failed.");
        }

        console.log("Safepay checkout URL generated.");
        console.log("Order created:", order.orderNumber);

        return res.status(201).json({
            success: true,
            message: "Payment session created.",
            orderId: order.id,
            orderNumber: order.orderNumber,
            checkoutUrl,
            amount: amountInPaisa,
            currency: "PKR",
        });

    } catch (error) {
        console.error("========== SAFEPAY ERROR ==========");
        console.error("Message:", error.message);
        console.error("Status:", error.status);
        console.error("Code:", error.code);
        console.error("Response:", error.data);
        console.error("===================================");

        return res.status(500).json({
            success: false,
            message:
                error.message || "Unable to initialize online payment.",
        });
    }
};

// Safepay webhook signature verification


export const safepayWebhook = async (req, res) => {
    try {
        // 1. Verify Safepay signature
        const signature = req.headers["x-sfpy-signature"];
        const rawBody = req.body;

        if (!signature || !Buffer.isBuffer(rawBody)) {
            return res.status(400).send("Invalid webhook request.");
        }

        const secret = process.env.SAFEPAY_WEBHOOK_SECRET;

        if (!secret) {
            console.error("Safepay webhook secret is missing.");
            return res.status(500).send("Webhook configuration error.");
        }

        const expectedSignature = crypto
            .createHmac("sha512", secret)
            .update(rawBody)
            .digest("hex");

        const received = Buffer.from(signature, "hex");
        const expected = Buffer.from(expectedSignature, "hex");

        if (
            received.length !== expected.length ||
            !crypto.timingSafeEqual(received, expected)
        ) {
            console.error("Invalid Safepay signature.");
            return res.status(401).send("Invalid signature.");
        }

        // 2. Read verified event
        const event = JSON.parse(rawBody.toString("utf8"));
        const data = event.data;

        console.log("Verified Safepay event:", event.type);

        // Ignore events that are not successful payments.
        if (event.type !== "payment.succeeded") {
            console.log("Non-success event received:", event.type);
            return res.status(200).send("Event received.");
        }

        if (!data?.tracker || !data?.amount || !data?.currency) {
            return res.status(400).send("Incomplete payment data.");
        }

        if (data.currency !== "PKR") {
            return res.status(400).send("Unsupported currency.");
        }

        // 3. Find the matching ATUZA order
        const order = await prisma.order.findUnique({
            where: {
                paymentReference: data.tracker,
            },
            include: {
                items: true,
            },
        });

        if (!order) {
            console.error("No ATUZA order found for tracker:", data.tracker);
            return res.status(200).send("Order not found.");
        }

        // 4. Verify actual payment amount
        const expectedAmount = Math.round(Number(order.total) * 100);

        if (Number(data.amount) !== expectedAmount) {
            console.error("Payment amount mismatch:", {
                orderNumber: order.orderNumber,
                expectedAmount,
                receivedAmount: data.amount,
            });

            return res.status(400).send("Payment amount mismatch.");
        }

        // 5. Prevent duplicate processing and update atomically
        await prisma.$transaction(async (tx) => {
            const currentOrder = await tx.order.findUnique({
                where: { id: order.id },
            });

            if (!currentOrder) {
                throw new Error("Order not found.");
            }

            // Already processed: Safepay may send the same event again.
            if (currentOrder.paymentStatus === "PAID") {
                console.log("Payment already processed:", order.orderNumber);
                return;
            }

            if (currentOrder.paymentStatus !== "PENDING") {
                throw new Error("Order is not awaiting payment.");
            }

            // Deduct stock only after verified payment.
            for (const item of order.items) {
                const stockUpdate = await tx.productVariant.updateMany({
                    where: {
                        id: item.variantId,
                        stock: { gte: item.quantity },
                    },
                    data: {
                        stock: { decrement: item.quantity },
                    },
                });

                if (stockUpdate.count !== 1) {
                    throw new Error(
                        `Insufficient stock for variant ${item.variantId}. Payment needs manual review.`
                    );
                }
            }

            // Mark order paid exactly once.
            const paymentUpdate = await tx.order.updateMany({
                where: {
                    id: order.id,
                    paymentStatus: "PENDING",
                },
                data: {
                    paymentStatus: "PAID",
                    paidAt: new Date(),
                },
            });

            if (paymentUpdate.count !== 1) {
                throw new Error("Payment was already processed.");
            }

            // Remove purchased variants from this customer's cart.
            await tx.cartItem.deleteMany({
                where: {
                    cart: {
                        userId: order.userId,
                    },
                    variantId: {
                        in: order.items.map(item => item.variantId),
                    },
                },
            });
        });

        console.log("Payment successfully confirmed:", order.orderNumber);

        return res.status(200).send("Payment confirmed.");

    } catch (error) {
        console.error("Safepay webhook processing error:", error.message);

        return res.status(500).send("Webhook processing failed.");
    }
};
