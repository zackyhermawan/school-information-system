import express from "express";
import cors from "cors";
import helmet from "helmet";
import { errorMiddleware } from "./middlewares/error.middleware";

import authRoutes from "./modules/auth/auth.route";
import userRoutes from "./modules/user/user.route";
import academicYearRoutes from "./modules/academic-year/academic-year.route";
import semesterRoutes from "./modules/semester/semester.route";
import classGroupRoutes from "./modules/class-group/class-group.route";
import roomRoutes from "./modules/room/room.route";
import enrollmentRoutes from "./modules/enrollment/enrollment.route";
import subjectRoutes from "./modules/subject/subject.route";
import teachingAssignmentRoutes from "./modules/teaching-assignment/teaching-assignment.route";
import timeSlotRoutes from "./modules/time-slot/time-slot.route";
import scheduleRoutes from "./modules/schedule/schedule.route";
import attedanceRoutes from "./modules/attedance/attedance.route"
import assignmentRoutes from "./modules/assignment/assignment.route"
import submissionRoutes from "./modules/submission/submission.route"
import cookieParser from "cookie-parser";

export const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,              
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// app.use(cors())

app.use(express.json());
app.use(cookieParser());

app.get("/api/v1/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "School information system API is running!",
        data: {
            service: "school-information-system-api",
            version: "1.0.0"
        }
    });
});

app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes);
app.use("/api/academic-years", academicYearRoutes)
app.use("/api/semesters", semesterRoutes)
app.use("/api/classes", classGroupRoutes);
app.use("/api/rooms", roomRoutes)
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/teaching-assignments", teachingAssignmentRoutes);
app.use("/api/time-slots", timeSlotRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/attendances", attedanceRoutes)
app.use("/api/assignments", assignmentRoutes)
app.use("/api/submissions", submissionRoutes)

app.use(errorMiddleware)