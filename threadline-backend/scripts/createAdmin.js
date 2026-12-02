
import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../src/config/prisma.js";

async function createAdmin() {
    try {
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin environment variables are missing.");
        }

        if (ADMIN_PASSWORD.length < 8) {
            throw new Error("Admin password must have at least 8 characters.");
        }

        const email = ADMIN_EMAIL.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new Error(
                "This email already exists. Choose a new admin email."
            );
        }

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        const admin = await prisma.user.create({
            data: {
                name: ADMIN_NAME,
                email,
                password: hashedPassword,
                role: "ADMIN",
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        console.log("Admin created successfully:", admin);

    } catch (error) {
        console.error("Admin creation failed:", error);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

createAdmin();
