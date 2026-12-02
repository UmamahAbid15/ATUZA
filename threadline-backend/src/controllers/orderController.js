
import prisma from "../config/prisma.js";

// CHECKOUT: CREATE ORDER FROM CART
export const checkout = async (req, res) => {
    try {
        const userId = req.user.userId;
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
        const order = await prisma.$transaction(async (tx) => {

            // Get customer's cart and its items
            const cart = await tx.cart.findUnique({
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
            });

            if (!cart || cart.items.length === 0) {
                throw new Error("CART_EMPTY");
            }

            // Calculate total price
            const total = cart.items.reduce((sum, item) => {
                return sum +
                    Number(item.variant.product.price) * item.quantity;
            }, 0);

            // Check and reduce stock for each variant
            for (const item of cart.items) {
                const result = await tx.productVariant.updateMany({
                    where: {
                        id: item.variantId,
                        stock: { gte: item.quantity },
                    },
                    data: {
                        stock: { decrement: item.quantity },
                    },
                });

                if (result.count !== 1) {
                    throw new Error("INSUFFICIENT_STOCK");
                }
            }
           // Generate a monthly order number using Pakistan local time
const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
}).formatToParts(new Date());

const year = dateParts.find(p => p.type === "year").value;
const month = dateParts.find(p => p.type === "month").value;

const period = `${year}${month}`;

// Atomically increment the monthly counter
const counter = await tx.$queryRaw`
    INSERT INTO "OrderCounter" ("period", "lastNumber", "updatedAt")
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
            // Create order and its items
            const newOrder = await tx.order.create({
                data: {
    userId,
    orderNumber, // Newly generated numerical order number
    total,
    status: "PENDING",

    shippingName,
    shippingPhone,
    shippingAddress,
    shippingCity,
    paymentMethod: "COD",

    items: {
        create: cart.items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
            price: item.variant.product.price,
        })),
    },
},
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
            });

            // Empty customer's cart
            await tx.cartItem.deleteMany({
                where: { cartId: cart.id },
            });

          return newOrder;

          }, {
           maxWait: 10000,
           timeout: 20000,
     });
  
        res.status(201).json({
            success: true,
            message: "Order placed successfully! Payment method: Cash on Delivery.",
            order,
        });

    } catch (error) {
        console.error("Checkout error:", error);

        if (error.message === "CART_EMPTY") {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty.",
            });
        }

        if (error.message === "INSUFFICIENT_STOCK") {
            return res.status(400).json({
                success: false,
                message: "Insufficient stock for one or more items.",
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to place order.",
        });
    }
};


// GET CUSTOMER ORDER HISTORY
export const getUserOrders = async (req, res) => {
    try {
        const userId = req.user.userId;
         if (req.user.role !== "CUSTOMER") {
            return res.status(403).json({
              success: false,
              message: "Customer access required.",
        });
       }
        const orders = await prisma.order.findMany({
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
            orderBy: {
                createdAt: "desc",
            },
        });

        res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });

    } catch (error) {
        console.error("Order history error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve orders.",
        });
    }
};
