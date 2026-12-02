
import prisma from "../config/prisma.js";

// ADD ITEM TO CART
export const addToCart = async (req, res) => {
    try {
        const userId = req.user.userId;

        if (req.user.role !== "CUSTOMER") {
           return res.status(403).json({
             success: false,
             message: "Customer access required.",
              });
         }
        const { variantId, quantity = 1 } = req.body;

        if (!variantId || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid variantId and quantity.",
            });
        }

        // Check whether user exists
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // Check whether variant exists
        const variant = await prisma.productVariant.findUnique({
            where: { id: variantId },
        });

        if (!variant) {
            return res.status(404).json({
                success: false,
                message: "Product variant not found.",
            });
        }

        // Find or create user's cart
        const cart = await prisma.cart.upsert({
            where: { userId },
            update: {},
            create: { userId },
        });

        // Check whether this variant is already in cart
        const existingItem = await prisma.cartItem.findFirst({
            where: {
                cartId: cart.id,
                variantId,
            },
        });

        const newQuantity = (existingItem?.quantity || 0) + quantity;

        if (newQuantity > variant.stock) {
            return res.status(400).json({
                success: false,
                message: `Only ${variant.stock} items are available in stock.`,
            });
        }

        let cartItem;

        if (existingItem) {
            cartItem = await prisma.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: newQuantity },
            });
        } else {
            cartItem = await prisma.cartItem.create({
                data: {
                    cartId: cart.id,
                    variantId,
                    quantity,
                },
            });
        }

        res.status(200).json({
            success: true,
            message: "Item added to cart successfully!",
            cartItem,
        });

    } catch (error) {
        console.error("Add to cart error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add item to cart.",
        });
    }
};


// GET USER CART
export const getCart = async (req, res) => {
    try {
             const userId = req.user.userId;

            if (req.user.role !== "CUSTOMER") {
                  return res.status(403).json({
                    success: false,
                     message: "Customer access required.",
               });
            }
        const cart = await prisma.cart.findUnique({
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

        if (!cart) {
            return res.status(200).json({
                success: true,
                message: "Your cart is empty.",
                items: [],
                total: 0,
            });
        }

        const total = cart.items.reduce((sum, item) => {
            return sum +
                Number(item.variant.product.price) * item.quantity;
        }, 0);

        res.status(200).json({
            success: true,
            count: cart.items.length,
            items: cart.items,
            total: Number(total.toFixed(2)),
        });

    } catch (error) {
        console.error("Get cart error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve cart.",
        });
    }
};


// UPDATE CART ITEM QUANTITY
export const updateCartItem = async (req, res) => {
    try {
       const userId = req.user.userId;
       const { itemId } = req.params;

       if (req.user.role !== "CUSTOMER") {
          return res.status(403).json({
              success: false,
             message: "Customer access required.",
        });
       }
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive whole number.",
            });
        }

        const cart = await prisma.cart.findUnique({
            where: { userId },
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found.",
            });
        }

        const item = await prisma.cartItem.findFirst({
            where: {
                id: itemId,
                cartId: cart.id,
            },
            include: {
                variant: true,
            },
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found.",
            });
        }

        if (quantity > item.variant.stock) {
            return res.status(400).json({
                success: false,
                message: `Only ${item.variant.stock} items are available.`,
            });
        }

        const updatedItem = await prisma.cartItem.update({
            where: { id: itemId },
            data: { quantity },
        });

        res.status(200).json({
            success: true,
            message: "Cart quantity updated!",
            cartItem: updatedItem,
        });

    } catch (error) {
        console.error("Update cart error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update cart item.",
        });
    }
};


// REMOVE ITEM FROM CART
export const removeCartItem = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { itemId } = req.params;

        if (req.user.role !== "CUSTOMER") {
            return res.status(403).json({
                success: false,
                message: "Customer access required.",
            });
        }

        const cart = await prisma.cart.findUnique({
            where: { userId },
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found.",
            });
        }

        const item = await prisma.cartItem.findFirst({
            where: {
                id: itemId,
                cartId: cart.id,
            },
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found.",
            });
        }

        await prisma.cartItem.delete({
            where: { id: itemId },
        });

        res.status(200).json({
            success: true,
            message: "Item removed from cart successfully!",
        });

    } catch (error) {
        console.error("Remove cart item error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to remove cart item.",
        });
    }
};
