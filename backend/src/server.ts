import "dotenv/config";
import { app } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";

const PORT = process.env.PORT || 3000;

const startServer = async(): Promise<void> => {
    try {
        await connectDatabase();

        const server = app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

        const shutdown = async (signal: string): Promise<void> => {
            console.log(`${signal} received. Shutting down...`);

            server.close(async () => {
                try {
                    await disconnectDatabase();
                    process.exit(0);
                } catch (error) {
                    console.error("Error during shutdown:", error);
                    process.exit(1);
                }
            });
        };

        process.on("SIGINT", () => void shutdown("SIGINT"));
        process.on("SIGTERM", () => void shutdown("SIGTERM"));
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

void startServer()