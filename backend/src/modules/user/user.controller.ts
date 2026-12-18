import { RequestHandler } from "express";
import * as userService from "./user.service";
import { createTeacherSchema, createStudentSchema, createParentSchema, updateUserStatusSchema, idParamSchema, updateTeacherProfileSchema, updateStudentProfileSchema, updateParentProfileSchema, createParentStudentSchema, parentIdSchema, studentIdSchema, updateParentStudentSchema, importStudentsSchema, userQuerySchema, updateTeacherSchema, updateEmailSchema, updateStudentSchema, parentStudentId, userDropdownQuerySchema } from "./user.validation";
import { AppError } from "../../utils/app-error";
import { parseStudentExcel } from "../../utils/student-import";

export const createTeacher: RequestHandler = async (req, res, next) => {
    try {
        const validation = createTeacherSchema.parse(req.body);
        const result = await userService.createTeacher(validation);

        return res.status(201).json({
            success: true,
            message: "Akun guru berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const createStudent: RequestHandler = async (req, res, next) => {
    try {
        const validation = createStudentSchema.parse(req.body);
        const result = await userService.createStudent(validation);

        return res.status(201).json({
            success: true,
            message: "Akun siswa berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const createParent: RequestHandler = async (req, res, next) => {
    try {
        const validation = createParentSchema.parse(req.body);
        const result = await userService.createParent(validation);

        return res.status(201).json({
            success: true,
            message: "Akun orang tua berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const importStudents: RequestHandler = async (req, res, next) => {
    try {
        if (!req.file) {
            throw new AppError(400, "File Excel wajib diunggah");
        }

        const rawRows = await parseStudentExcel(req.file.buffer);

        const validation = importStudentsSchema.parse(rawRows);

        const result = await userService.importStudents(validation);

        return res.status(201).json({
            success: true,
            message: "Data siswa berhasil diimport",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findTeachers: RequestHandler = async (req, res, next) => {
    try {
        const validation = userQuerySchema.parse(req.query);
        const result = await userService.findTeachers(validation);

        return res.status(200).json({
            success: true,
            message: "Data Guru berhasil diambil",
            ...result,
        });
    } catch (error) {
        next(error);
    }
}

export const findStudents: RequestHandler = async (req, res, next) => {
    try {
        const validation = userQuerySchema.parse(req.query);
        const result = await userService.findStudents(validation);

        return res.status(200).json({
            success: true,
            message: "Data siswa berhasil diambil",
            ...result,
        });
    } catch (error) {
        next(error);
    }
}

export const findParents: RequestHandler = async (req, res, next) => {
    try {
        const validation = userQuerySchema.parse(req.query);
        const result = await userService.findParents(validation);

        return res.status(200).json({
            success: true,
            message: "Data orang tua berhasil diambil",
            ...result,
        });
    } catch (error) {
        next(error);
    }
}

export const findTeachersForDropdown: RequestHandler = async (req, res, next) => {
    try {
        const query = userDropdownQuerySchema.parse(req.query)
        const result = await userService.findTeachersForDropwodn(query);

        return res.status(200).json({
            success: true,
            message: "Data guru berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findStudentsForDropdown: RequestHandler = async (req, res, next) => {
    try {
        const query = userDropdownQuerySchema.parse(req.query)
        const result = await userService.findStudentsForDropdown(query);

        return res.status(200).json({
            success: true,
            message: "Data siswa berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findById: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const result = await userService.findById(params.id);

        return res.status(200).json({
            success: true,
            message: "Detail pengguna berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateTeacher: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const validation = updateTeacherSchema.parse(req.body);
        const result = await userService.updateTeacher(params.id, validation);

        return res.status(200).json({
            success: true,
            message: "Data guru berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateStudent: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const validation = updateStudentSchema.parse(req.body);
        const result = await userService.updateStudent(params.id, validation);

        return res.status(200).json({
            success: true,
            message: "Data siswa berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateParent: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const validation = updateStudentSchema.parse(req.body);
        const result = await userService.updateParent(params.id, validation);

        return res.status(200).json({
            success: true,
            message: "Data orang tua berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const changeEmail: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user!.userId;
        const validation = updateEmailSchema.parse(req.body);

        const result = await userService.changeEmail(userId, validation);

        return res.status(200).json({
            success: true,
            message: "Email berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateStatus: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params);
        const validation = updateUserStatusSchema.parse(req.body);

        const result = await userService.updateStatus(req.user!.userId, params.id, validation.isActive);

        return res.status(200).json({
            success: true,
            message: validation.isActive ? "Akun berhasil diaktifkan" : "Akun berhasil dinonaktifkan",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const resetUserPassword: RequestHandler = async (req, res, next) => {
    try {
        const params = idParamSchema.parse(req.params)
        const result = await userService.resetUserPassword(params.id);

        return res.status(200).json({
            success: true,
            message: "Password pengguna berhasil direset dan telah dikirim via email",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateTeacherProfile: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user!.userId;
        const validation = updateTeacherProfileSchema.parse(req.body);

        const result = await userService.updateTeacherProfile(userId, validation);

        return res.status(200).json({
            success: true,
            message: "Profil guru berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateStudentProfile: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user!.userId;
        const validation = updateStudentProfileSchema.parse(req.body);

        const result = await userService.updateStudentProfile(userId, validation);

        return res.status(200).json({
            success: true,
            message: "Profil siswa berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateParentProfile: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user!.userId;
        const validation = updateParentProfileSchema.parse(req.body);

        const result = await userService.updateParentProfile(userId, validation);

        return res.status(200).json({
            success: true,
            message: "Profil orang tua berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const createParentStudent: RequestHandler = async (req, res, next) => {
    try {
        const validation = createParentStudentSchema.parse(req.body);

        const result = await userService.createParentStudent(validation);

        return res.status(201).json({
            success: true,
            message: "Hubungan orang tua dan siswa berhasil dibuat",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findChildrenByParentId: RequestHandler = async (req, res, next) => {
    try {
        const params = parentIdSchema.parse(req.params)
        const result = await userService.findChildrenByParentId(params.parentId);

        return res.status(200).json({
            success: true,
            message: "Data anak berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findParentStudentById: RequestHandler = async (req, res, next) => {
    try {
        const params = parentStudentId.parse(req.params)
        const result = await userService.findParentStudentById(params.parentStudentId);

        return res.status(200).json({
            success: true,
            message: "Data orang tua berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const findGuardiansByStudentId: RequestHandler = async (req, res, next) => {
    try {
        const params = studentIdSchema.parse(req.params)
        const result = await userService.findGuardiansByStudentId(params.studentId);

        return res.status(200).json({
            success: true,
            message: "Data orang tua/wali berhasil diambil",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateParentStudent: RequestHandler = async (req, res, next) => {
    try {
        const validation = updateParentStudentSchema.parse(req.body);
        const result = await userService.updateParentStudent(validation);

        return res.status(200).json({
            success: true,
            message: "Hubungan orang tua dan siswa berhasil diperbarui",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteParentStudent: RequestHandler = async (req, res, next) => {
    try {
        const params = parentStudentId.parse(req.params)
        await userService.deleteParentStudent(params.parentStudentId);

        return res.status(200).json({
            success: true,
            message: "Hubungan orang tua dan siswa berhasil dihapus",
        });
    } catch (error) {
        next(error);
    }
};