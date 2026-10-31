import { prisma } from "../lib/prisma";

export const connectDatabase = async (): Promise<void> => {
    try {
        await prisma.$connect();
        console.log("PostgreSQL connected successfully");
    } catch (error) {
        console.error("Failed to connect to PostgreSQL:", error);
        throw error;
    }
};

export const disconnectDatabase = async (): Promise<void> => {
    await prisma.$disconnect();
    console.log("PostgreSQL disconnected");
};

export { prisma };
