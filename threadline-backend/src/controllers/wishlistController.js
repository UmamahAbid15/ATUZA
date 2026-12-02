
import prisma from "../config/prisma.js";

// GET CUSTOMER WISHLIST
export const getWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;

        if (req.user.role !== "CUSTOMER") {
            return res.status(403).json({
                success: false,
                message: "Customer access required.",
            });
        }

        const wishlist = await prisma.wishlist.findUnique({
            where: { userId },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                category: true,
                                variants: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: "desc",
                    },
                },
            },
        });

        return res.status(200).json({
            success: true,
            wishlist: wishlist || { items: [] },
        });

    } catch (error) {
        console.error("Get wishlist error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve wishlist.",
        });
    }
};


// ADD PRODUCT TO WISHLIST
export const addToWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId } = req.body;

        if (req.user.role !== "CUSTOMER") {
            return res.status(403).json({
                success: false,
                message: "Customer access required.",
            });
        }

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required.",
            });
        }

        const product = await prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        const wishlist = await prisma.wishlist.upsert({
            where: { userId },
            update: {},
            create: { userId },
        });

        const existingItem = await prisma.wishlistItem.findUnique({
            where: {
                wishlistId_productId: {
                    wishlistId: wishlist.id,
                    productId,
                },
            },
        });

        if (existingItem) {
            return res.status(200).json({
                success: true,
                message: "Product is already in your wishlist.",
            });
        }

        const item = await prisma.wishlistItem.create({
            data: {
                wishlistId: wishlist.id,
                productId,
            },
            include: {
                product: true,
            },
        });

        return res.status(201).json({
            success: true,
            message: "Product added to wishlist.",
            item,
        });

    } catch (error) {
        console.error("Add wishlist error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add product to wishlist.",
        });
    }
};


// REMOVE PRODUCT FROM WISHLIST
export const removeFromWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { itemId } = req.params;

        if (req.user.role !== "CUSTOMER") {
            return res.status(403).json({
                success: false,
                message: "Customer access required.",
            });
        }

        const item = await prisma.wishlistItem.findFirst({
            where: {
                id: itemId,
                wishlist: { userId },
            },
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Wishlist item not found.",
            });
        }

        await prisma.wishlistItem.delete({
            where: { id: itemId },
        });

        return res.status(200).json({
            success: true,
            message: "Product removed from wishlist.",
        });

    } catch (error) {
        console.error("Remove wishlist error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to remove product.",
        });
    }
};


// CLEAR CUSTOMER WISHLIST
export const clearWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;

        if (req.user.role !== "CUSTOMER") {
            return res.status(403).json({
                success: false,
                message: "Customer access required.",
            });
        }

        const wishlist = await prisma.wishlist.findUnique({
            where: { userId },
        });

        if (wishlist) {
            await prisma.wishlistItem.deleteMany({
                where: { wishlistId: wishlist.id },
            });
        }

        return res.status(200).json({
            success: true,
            message: "Wishlist cleared successfully.",
        });

    } catch (error) {
        console.error("Clear wishlist error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to clear wishlist.",
        });
    }
};
