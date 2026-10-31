import bcrypt from "bcryptjs";
import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

const main = async () => {
    const passwordHash = await bcrypt.hash("Admin123!Dev", 12);

    await prisma.user.upsert({
        where: {
            email: "admin@gmail.com",
        },
        update: {
        },
        create: {
            name: "Administrator",
            username: "Admin123",
            email: "admin@gmail.com",
            passwordHash,
            role: UserRole.ADMIN,
        },
    });

    console.log("Admin seed created successfully");
};

main().catch((error) => {
    console.error(error);
    process.exit(1);
}).finally(async () => {
    await prisma.$disconnect();
});
