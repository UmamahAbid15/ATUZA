
import prisma from "../config/prisma.js";

// CREATE PRODUCT VARIANT
export const createVariant = async (req, res) => {
    try {
        const { productId, size, color, stock } = req.body;

        if (!productId || !size || !color || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide productId, size, color and stock.",
            });
        }

        if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative whole number.",
            });
        }

        const variant = await prisma.productVariant.create({
            data: {
                productId,
                size,
                color,
                stock: Number(stock),
            },
        });

        res.status(201).json({
            success: true,
            message: "Product variant created successfully!",
            variant,
        });

    } catch (error) {
        console.error("Create variant error:", error);

        if (error.code === "P2003") {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "This size and colour variant already exists.",
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to create product variant.",
        });
    }
};

// GET VARIANTS OF A PRODUCT
export const getProductVariants = async (req, res) => {
    try {
        const { productId } = req.params;

        const variants = await prisma.productVariant.findMany({
            where: { productId },
        });

        res.status(200).json({
            success: true,
            count: variants.length,
            variants,
        });

    } catch (error) {
        console.error("Get variants error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve variants.",
        });
    }
};

// BULK CREATE PRODUCT VARIANTS
export const createBulkVariants = async (req, res) => {
    try {
        const { productId, variants } = req.body;

        // Validate product ID
        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required.",
            });
        }

        // Validate variants array
        if (!Array.isArray(variants) || variants.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one variant.",
            });
        }

        // Validate every variant
        for (const variant of variants) {
            const { size, color, stock } = variant;

            if (
                typeof size !== "string" || !size.trim() ||
                typeof color !== "string" || !color.trim() ||
                stock === undefined ||
                !Number.isInteger(Number(stock)) ||
                Number(stock) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Each variant needs a valid size, color and non-negative whole-number stock.",
                });
            }
        }

        // Check whether product exists
        const product = await prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        // Create all variants
        const result = await prisma.productVariant.createMany({
            data: variants.map((variant) => ({
                productId,
                size: variant.size.trim(),
                color: variant.color.trim(),
                stock: Number(variant.stock),
            })),
            skipDuplicates: true,
        });

        res.status(201).json({
            success: true,
            message: "Bulk variant creation completed!",
            createdCount: result.count,
            skippedCount: variants.length - result.count,
        });

    } catch (error) {
        console.error("Bulk variant error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create product variants.",
        });
    }
};

// UPDATE STOCK OF AN EXISTING PRODUCT VARIANT
export const updateVariantStock = async (req, res) => {
    try {
        const { variantId } = req.params;
        const { stock } = req.body;

        // Validate stock input
        if (
            stock === undefined ||
            stock === null ||
            stock === "" ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative whole number.",
            });
        }

        // Check whether variant exists
        const existingVariant = await prisma.productVariant.findUnique({
            where: { id: variantId },
        });

        if (!existingVariant) {
            return res.status(404).json({
                success: false,
                message: "Product variant not found.",
            });
        }

        // Update stock
        const updatedVariant = await prisma.productVariant.update({
            where: { id: variantId },
            data: {
                stock: Number(stock),
            },
        });

        return res.status(200).json({
            success: true,
            message: "Variant stock updated successfully!",
            variant: updatedVariant,
        });

    } catch (error) {
        console.error("Update variant stock error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update variant stock.",
        });
    }
};

