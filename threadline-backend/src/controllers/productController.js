
import prisma from "../config/prisma.js";

// CREATE PRODUCT
export const createProduct = async (req, res) => {
    try {
        const { name, description, price, imageUrl, categoryId } = req.body;

        // Validate required fields
        if (!name || !description || price === undefined || !categoryId) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required product details.",
            });
        }

        const numericPrice = Number(price);

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            return res.status(400).json({
                success: false,
                message: "Price must be a positive number.",
            });
        }

        const product = await prisma.product.create({
            data: {
                name,
                description,
                price: numericPrice,
                imageUrl: imageUrl || null,
                categoryId,
            },
        });

        res.status(201).json({
            success: true,
            message: "Product created successfully!",
            product,
        });

    } catch (error) {
        console.error("Create product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create product.",
        });
    }
};

// GET ALL PRODUCTS
export const getAllProducts = async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            include: {
                category: true,
                variants: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        res.status(200).json({
            success: true,
            count: products.length,
            products,
        });

    } catch (error) {
        console.error("Get products error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve products.",
        });
    }
};

// GET PRODUCT BY ID
export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await prisma.product.findUnique({
            where: { id },
            include: {
                category: true,
                variants: true,
            },
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        res.status(200).json({
            success: true,
            product,
        });

    } catch (error) {
        console.error("Get product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve product.",
        });
    }
};


// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, imageUrl, categoryId } = req.body;

        const existingProduct = await prisma.product.findUnique({
            where: { id },
        });

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        if (price !== undefined) {
            const numericPrice = Number(price);

            if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Price must be a positive number.",
                });
            }
        }

        const updatedProduct = await prisma.product.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(description !== undefined && { description }),
                ...(price !== undefined && { price: Number(price) }),
                ...(imageUrl !== undefined && { imageUrl }),
                ...(categoryId !== undefined && { categoryId }),
            },
        });

        res.status(200).json({
            success: true,
            message: "Product updated successfully!",
            product: updatedProduct,
        });

    } catch (error) {
        console.error("Update product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update product.",
        });
    }
};


// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const existingProduct = await prisma.product.findUnique({
            where: { id },
        });

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        await prisma.product.delete({
            where: { id },
        });

        res.status(200).json({
            success: true,
            message: "Product deleted successfully!",
        });

    } catch (error) {
        console.error("Delete product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete product.",
        });
    }
};

