import bcrypt from "bcryptjs";
import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

interface TimeSlotSeedInput {
    name: string;
    startTime: string;
    endTime: string;
    isBreak: boolean;
}

const TIME_SLOTS: TimeSlotSeedInput[] = [
    { name: "Jam ke-1", startTime: "07:00", endTime: "07:45", isBreak: false },
    { name: "Jam ke-2", startTime: "07:45", endTime: "08:30", isBreak: false },
    { name: "Jam ke-3", startTime: "08:30", endTime: "09:15", isBreak: false },
    { name: "Istirahat 1", startTime: "09:15", endTime: "09:30", isBreak: true },
    { name: "Jam ke-4", startTime: "09:30", endTime: "10:15", isBreak: false },
    { name: "Jam ke-5", startTime: "10:15", endTime: "11:00", isBreak: false },
    { name: "Jam ke-6", startTime: "11:00", endTime: "11:45", isBreak: false },
    { name: "Istirahat 2", startTime: "11:45", endTime: "12:00", isBreak: true },
    { name: "Jam ke-7", startTime: "12:00", endTime: "12:45", isBreak: false },
    { name: "Jam ke-8", startTime: "12:45", endTime: "13:30", isBreak: false },
    { name: "Jam ke-9", startTime: "13:30", endTime: "14:15", isBreak: false },
];

const seedAdmin = async () => {
    const passwordHash = await bcrypt.hash("Admin123!Dev", 12);

    await prisma.user.upsert({
        where: {
            email: "admin@gmail.com",
        },
        update: {},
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

const seedTimeSlots = async () => {
    for (const slot of TIME_SLOTS) {
        const existing = await prisma.timeSlot.findFirst({
            where: {
                name: slot.name,
            },
        });

        if (existing) {
            await prisma.timeSlot.update({
                where: {
                    id: existing.id,
                },
                data: {
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    isBreak: slot.isBreak,
                },
            });
        } else {
            await prisma.timeSlot.create({
                data: {
                    name: slot.name,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    isBreak: slot.isBreak,
                },
            });
        }
    }

    console.log(`TimeSlot seed created successfully (${TIME_SLOTS.length} slots)`);
};

const main = async () => {
    await seedAdmin();
    await seedTimeSlots();
};

main()
    .catch((error) => {
        console.error(error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });