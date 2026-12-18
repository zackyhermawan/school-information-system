import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { AppError } from "../../utils/app-error";
import * as userRepository from "./user.repository";
import { CreateTeacherInput, CreateStudentInput, CreateParentInput, UpdateTeacherProfileInput, UpdateStudentProfileInput, UpdateParentProfileInput, UpdateParentStudentInput, CreateParentStudentInput, ImportStudentRow, UserQueryInput, UpdateEmailInput, UpdateTeacherInput, UpdateStudentInput, UpdateParentInput, UserDropdownQueryInput } from "./user.validation";
import crypto from "crypto"
import { sendEmail } from "../../utils/email.service";
import { prisma } from "../../lib/prisma";

export const createTeacher = async (data: CreateTeacherInput) => {
    const existingUsername = await userRepository.findByUsername(data.username);

    if (existingUsername) {
        throw new AppError(409, "NIP sudah digunakan")
    }

    let rawPassword = '';

    if (data.birthDate) {
        rawPassword = formatBirthDatePassword(data.birthDate);
    } else {
        rawPassword = 'password123';
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    return await userRepository.createTeacher(data, hashedPassword);
};

export const createStudent = async (data: CreateStudentInput) => {
    const existingUsername = await userRepository.findByUsername(data.username);

    if (existingUsername) {
        throw new AppError(409, "NISN sudah digunakan")
    }

    let rawPassword = '';

    if (data.birthDate) {
        rawPassword = formatBirthDatePassword(data.birthDate);
    } else {
        rawPassword = 'password123';
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    return await userRepository.createStudent(data, hashedPassword);
};

export const createParent = async (data: CreateParentInput) => {
    const existingPhone = await userRepository.findByUsername(data.username);

    if (existingPhone) {
        throw new AppError(409, "Nomor telepon sudah digunakan")
    }

    let rawPassword = '';

    if (data.phone) {
        rawPassword = data.phone
    } else {
        rawPassword = 'password123';
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    return await userRepository.createParent(data, hashedPassword);
};

const normalizePhone = (phone?: string): string => {
    let normalized = phone?.replace(/\D/g, "") || "";

    if (normalized.startsWith("0")) {
        normalized = `62${normalized.slice(1)}`;
    } else if (normalized.startsWith("8")) {
        normalized = `62${normalized}`;
    }

    return normalized;
};

const formatBirthDatePassword = (birthDate: Date): string => {
    const year = birthDate.getUTCFullYear();
    const month = String(birthDate.getUTCMonth() + 1).padStart(2, "0");
    const day = String(birthDate.getUTCDate()).padStart(2, "0");

    return `${year}${month}${day}`;
};

export const importStudents = async (rows: ImportStudentRow[]) => {
    if (rows.length === 0) {
        throw new AppError(400, "Data siswa tidak boleh kosong");
    }

    const nisns = rows.map(row => row.nisn);
    const uniqueNisns = new Set(nisns);

    if (uniqueNisns.size !== nisns.length) {
        throw new AppError(400, "Terdapat NISN duplikat di dalam file Excel");
    }

    const preparedRows = await Promise.all(
        rows.map(async (row) => {
            const phone = normalizePhone(row.parentPhone);
            const studentPassword = formatBirthDatePassword(row.birthDate);
            const parentPassword = "Sekolah@123";

            const [studentPasswordHash, parentPasswordHash] = await Promise.all([
                bcrypt.hash(studentPassword, 12),
                bcrypt.hash(parentPassword, 12),
            ]);

            return {
                ...row,
                phone,
                studentPasswordHash,
                parentPasswordHash,
            };
        }),
    );

    return prisma.$transaction(async (tx) => {
        const parentCache = new Map<string, string>();
        const createdParentPhones = new Set<string>();
        const reusedParentPhones = new Set<string>();

        let studentCount = 0;

        for (const row of preparedRows) {
            const student = await userRepository.upsertStudentFromImport(tx, row, row.studentPasswordHash);

            const parentPhone = row.phone;

            let parentId = parentCache.get(parentPhone);

            if (!parentId) {
                const existingParent = await tx.user.findUnique({
                    where: {
                        username: parentPhone,
                    },
                    include: {
                        parent: true,
                    },
                });

                if (existingParent) {
                    if (existingParent.role !== UserRole.PARENT || !existingParent.parent) {
                        throw new AppError(409, `Nomor telepon ${parentPhone} sudah digunakan akun lain`,);
                    }

                    parentId = existingParent.parent.id;
                    reusedParentPhones.add(parentPhone);
                } else {
                    const parent = await userRepository.upsertParentFromImport(tx, row, row.parentPasswordHash, parentPhone,);

                    parentId = parent.parent!.id;
                    createdParentPhones.add(parentPhone);
                }

                parentCache.set(parentPhone, parentId);
            }

            await tx.parentStudent.upsert({
                where: {
                    parentId_studentId: {
                        parentId,
                        studentId: student.student!.id,
                    },
                },
                update: {
                    relationship: row.relationship,
                    isPrimary: row.isPrimary,
                },
                create: {
                    parentId,
                    studentId: student.student!.id,
                    relationship: row.relationship,
                    isPrimary: row.isPrimary,
                },
            });

            studentCount++;
        }

        return {
            studentCount,
            parentCreatedCount: createdParentPhones.size,
            parentReusedCount: reusedParentPhones.size,
        };
    }, {
        maxWait: 5000,
        timeout: 60000,
    });
};

export const findTeachers = async (query: UserQueryInput) => {
    const { search, isActive, page, limit } = query;

    const skip = (page - 1) * limit;

    const where = {
        ...search && {
            OR: [
                {
                    username: {
                        contains: search,
                        mode: "insensitive" as const}
                },
                {
                    name: {
                        contains: search,
                        mode: "insensitive" as const}
                },
                {
                    email: {
                        contains: search,
                        mode: "insensitive" as const}
                }
            ]
        },
        ...isActive !== undefined && { isActive },
        role: {
            in: [UserRole.TEACHER, UserRole.PRINCIPAL]
        }
    }

    const [teachers, total] = await Promise.all([
        userRepository.findTeachers(skip, limit, where),
        userRepository.count(where)
    ])

    return {
        data: teachers,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    }
}

export const findStudents = async (query: UserQueryInput) => {
    const { search, isActive, page, limit } = query;

    const skip = (page - 1) * limit;

    const where = {
        ...search && {
            OR: [
                {
                    username: {
                        contains: search,
                        mode: "insensitive" as const}
                },
                {
                    name: {
                        contains: search,
                        mode: "insensitive" as const}
                },
                {
                    email: {
                        contains: search,
                        mode: "insensitive" as const}
                }
            ]
        },
        ...isActive !== undefined && { isActive },
        role: UserRole.STUDENT
    }

    const [students, total] = await Promise.all([
        userRepository.findStudents(skip, limit, where),
        userRepository.count(where)
    ])

    return {
        data: students,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    }
} 

export const findParents = async (query: UserQueryInput) => {
    const { search, isActive, page, limit } = query;

    const skip = (page - 1) * limit;

    const where = {
        ...search && {
            OR: [
                {
                    username: {
                        contains: search,
                        mode: "insensitive" as const}
                },
                {
                    name: {
                        contains: search,
                        mode: "insensitive" as const}
                },
                {
                    email: {
                        contains: search,
                        mode: "insensitive" as const}
                }
            ]
        },
        ...isActive !== undefined && { isActive },
        role: UserRole.PARENT
    }

    const [parents, total] = await Promise.all([
        userRepository.findParents(skip, limit, where),
        userRepository.count(where)
    ])

    return {
        data: parents,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    }
} 

export const findTeachersForDropwodn = async (query?: UserDropdownQueryInput) => {

    return await userRepository.findTeachersForDropdown(query?.search)
}

export const findStudentsForDropdown = async (query?: UserDropdownQueryInput) => {

    return userRepository.findStudentsForDropdown(query?.search)
}

export const findById = async (id: string) => {
    const user = await userRepository.findById(id);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    return user;
};

export const updateTeacher = async (id: string, data: UpdateTeacherInput) => {
    const teacher = await userRepository.findById(id);

    if(!teacher) {
        throw new AppError(404, "Guru tidak ditemukan")
    }

    if(data.username && data.username !== teacher.username) {
        const existingUsername = await userRepository.findByUsername(data.username)

        if (!existingUsername) {
            throw new AppError(409, "NIP sudah digunakan")
        }
    }

    return userRepository.updateTeacher(id, data)
}

export const updateStudent = async (id: string, data: UpdateStudentInput) => {
    const student = await userRepository.findById(id);

    if(!student) {
        throw new AppError(404, "Siswa tidak ditemukan")
    }

    if(data.username && data.username !== student.username) {
        const existingUsername = await userRepository.findByUsername(data.username)

        if (!existingUsername) {
            throw new AppError(409, "NISN sudah digunakan")
        }
    }

    return userRepository.updateStudent(id, data)
}

export const updateParent = async (id: string, data: UpdateParentInput) => {
    const parent = await userRepository.findById(id);

    if(!parent) {
        throw new AppError(404, "Orang tua tidak ditemukan")
    }

    if(data.username && data.username !== parent.username) {
        const existingPhone = await userRepository.findByUsername(data.username)

        if (!existingPhone) {
            throw new AppError(409, "Nomor telepon sudah digunakan")
        }
    }

    return userRepository.updateParent(id, data)
}

export const changeEmail = async (id: string, data: UpdateEmailInput) => {
    const user = await userRepository.findById(id);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if (data.email && data.email !== user.email) {
        const existingEmail = await userRepository.findByEmail(data.email);

        if (existingEmail) {
            throw new AppError(409, "Email sudah digunakan");
        }
    }

    return userRepository.changeEmail(id, data);
};

export const updateStatus = async (actor: string, id: string, isActive: boolean) => {
    const user = await userRepository.findById(id);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if (user.isActive === isActive) {
        throw new AppError(400, isActive ? "Akun sudah aktif" : "Akun sudah nonaktif");
    }

    return userRepository.updateStatus(id, isActive);
};

export const resetUserPassword = async (id: string) => {
    const user = await userRepository.findById(id);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if (!user.email) {
        throw new AppError(400, "Pengguna belum menambahkan email")
    }

    const rawPlainPassword = crypto.randomBytes(4).toString('hex');

    const passwordHash = await bcrypt.hash(rawPlainPassword, 12);

    await userRepository.resetPassword(id, passwordHash);

    const subject = 'Reset Password Akun Sekolah';
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2>Halo, ${user.name}</h2>
        <p>Admin telah melakukan reset password untuk akun Anda.</p>
        <p>Berikut adalah password baru Anda:</p>
        <div style="background: #f4f4f4; padding: 10px 15px; font-size: 18px; font-weight: bold; display: inline-block; letter-spacing: 2px;">
          ${rawPlainPassword}
        </div>
        <p style="margin-top: 20px;">Silakan login menggunakan password di atas dan segera ubah password Anda demi keamanan.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #777;">Pesan ini dikirim otomatis oleh Sistem Akademik Sekolah. Mohon tidak membalas email ini.</p>
      </div>
    `;

    await sendEmail(user.email, subject, htmlContent)

    return {
        id: id,
        tempPassword: rawPlainPassword
    }
};

export const updateTeacherProfile = async (userId: string, data: UpdateTeacherProfileInput) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if ((user.role !== UserRole.TEACHER && user.role !== UserRole.PRINCIPAL) || !user.teacher) {
        throw new AppError(400, "Pengguna bukan guru atau kepala sekolah");
    }

    return userRepository.updateTeacherProfile(userId, data);
};

export const updateStudentProfile = async (userId: string, data: UpdateStudentProfileInput) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if (user.role !== UserRole.STUDENT || !user.student) {
        throw new AppError(400, "Pengguna bukan siswa");
    }

    return userRepository.updateStudentProfile(userId, data);
};

export const updateParentProfile = async (userId: string, data: UpdateParentProfileInput) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    if (user.role !== UserRole.PARENT) {
        throw new AppError(400, "Pengguna bukan orang tua");
    }

    return userRepository.updateParentProfile(userId, data);
};

export const createParentStudent = async (data: CreateParentStudentInput) => {
    const parentUser = await userRepository.findParent(data.parentId);

    if (!parentUser || parentUser.role !== UserRole.PARENT || !parentUser.parent) {
        throw new AppError(404, "Data orang tua tidak ditemukan");
    }

    const studentUser = await userRepository.findStudent(data.studentId);

    if (!studentUser || studentUser.role !== UserRole.STUDENT || !studentUser.student) {
        throw new AppError(404, "Data siswa tidak ditemukan");
    }

    if (!parentUser.isActive || !studentUser.isActive) {
        throw new AppError(400, "Akun orang tua dan siswa harus aktif");
    }

    const existing = await userRepository.findParentStudent(parentUser.parent.id, studentUser.student.id);

    if (existing) {
        throw new AppError(409, "Hubungan orang tua dan siswa sudah terdaftar");
    }

    return userRepository.createParentStudent(data);
};

export const findChildrenByParentId = async (parentId: string) => {
    const parentUser = await userRepository.findById(parentId);

    if (!parentUser || !parentUser.parent) {
        throw new AppError(404, "Data orang tua tidak ditemukan");
    }

    return userRepository.findChildrenByParentId(parentUser.parent.id);
};

export const findParentStudentById = async (id: string) => {
    const parentUser = await userRepository.findParentStudentById(id)

    if (!parentUser) {
        throw new AppError(404, "Orang tua/wali siswa tidak ditemukan")
    }

    return userRepository.findParentStudentById(id)
} 

export const findGuardiansByStudentId = async (studentId: string) => {
    const studentUser = await userRepository.findById(studentId);

    if (!studentUser || studentUser.role !== UserRole.STUDENT || !studentUser.student) {
        throw new AppError(404, "Data siswa tidak ditemukan");
    }

    return userRepository.findGuardiansByStudentId(studentUser.student.id);
};

export const updateParentStudent = async (data: UpdateParentStudentInput) => {
    const parentUser = await userRepository.findParent(data.parentId ?? "");

    if (!parentUser || parentUser.role !== UserRole.PARENT || !parentUser.parent) {
        throw new AppError(404, "Data orang tua tidak ditemukan");
    }

    const studentUser = await userRepository.findStudent(data.studentId ?? "");

    if (!studentUser || studentUser.role !== UserRole.STUDENT || !studentUser.student) {
        throw new AppError(404, "Data siswa tidak ditemukan");
    }

    const existing = await userRepository.findParentStudent(parentUser.parent.id, studentUser.student.id);

    if (!existing) {
        throw new AppError(404, "Hubungan orang tua dan siswa tidak ditemukan");
    }

    return userRepository.updateParentStudent(data);
};

export const deleteParentStudent = async (id: string) => {
    const parentStudent = await userRepository.findParentStudentById(id);

    if(!parentStudent) {
        throw new AppError(404, "Orang tua siswa tidak ditemukan")
    }

    return userRepository.deleteParentStudent(id);
};