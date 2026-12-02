
import prisma from "../config/prisma.js";

// CREATE CATEGORY
export const createCategory = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const category = await prisma.category.create({
            data: {
                name: name.trim()
            }
        });

        res.status(201).json({
            success: true,
            message: "Category created successfully!",
            category
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "This category already exists."
            });
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to create category."
        });
    }
};

// GET ALL CATEGORIES

export const getCategories = async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            include: {
                _count: {
                    select: {
                        products: true,
                    },
                },
            },
            orderBy: {
                name: "asc",
            },
        });

        res.status(200).json({
            success: true,
            count: categories.length,
            categories,
        });

    } catch (error) {
        console.error("Get categories error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve categories.",
        });
    }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required.",
            });
        }

        const existingCategory = await prisma.category.findUnique({
            where: { id },
        });

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        const updatedCategory = await prisma.category.update({
            where: { id },
            data: {
                name: name.trim(),
            },
        });

        res.status(200).json({
            success: true,
            message: "Category updated successfully!",
            category: updatedCategory,
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "This category name already exists.",
            });
        }

        console.error("Update category error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update category.",
        });
    }
};


// DELETE CATEGORY
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const existingCategory = await prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        products: true,
                    },
                },
            },
        });

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        if (existingCategory._count.products > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete this category because it contains products.",
                productCount: existingCategory._count.products,
            });
        }

        await prisma.category.delete({
            where: { id },
        });

        res.status(200).json({
            success: true,
            message: "Category deleted successfully!",
        });

    } catch (error) {
        console.error("Delete category error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete category.",
        });
    }
};

