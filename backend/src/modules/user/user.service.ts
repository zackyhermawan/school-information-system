import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { AppError } from "../../utils/app-error";
import * as userRepository from "./user.repository";
import { CreateTeacherInput, CreateStudentInput, CreateParentInput, UpdateUserInput, UpdateTeacherProfileInput, UpdateStudentProfileInput, UpdateParentProfileInput, UpdateParentStudentInput, CreateParentStudentInput, ImportStudentRow } from "./user.validation";
import crypto from "crypto"
import { sendEmail } from "../../utils/email.service";
import { prisma } from "../../lib/prisma";

export const createPrincipal = async (data: CreateTeacherInput) => {
    if(data.email) {
        const existingEmail = await userRepository.findByEmail(data.email);
    
        if (existingEmail) {
            throw new AppError(409, "Email sudah terdaftar");
        }
    }

    const existingUsername = await userRepository.findByUsername(data.username);

    if(existingUsername) {
        throw new AppError(409, "NIP sudah terdaftar");
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    return userRepository.createPrincipal(data, passwordHash);
};

export const createTeacher = async (data: CreateTeacherInput) => {
    if(data.email) {
        const existingEmail = await userRepository.findByEmail(data.email);
    
        if (existingEmail) {
            throw new AppError(409, "Email sudah terdaftar");
        }
    }

    const existingUsername = await userRepository.findByUsername(data.username);

    if(existingUsername) {
        throw new AppError(409, "NIP sudah terdaftar");
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    return userRepository.createTeacher(data, passwordHash);
};

export const createStudent = async (data: CreateStudentInput) => {
    if(data.email) {
        const existingEmail = await userRepository.findByEmail(data.email);
    
        if (existingEmail) {
            throw new AppError(409, "Email sudah terdaftar");
        }
    }

    const existingUsername = await userRepository.findByUsername(data.username);

    if(existingUsername) {
        throw new AppError(409, "NISN sudah terdaftar");
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    return userRepository.createStudent(data, passwordHash);
};

export const createParent = async (data: CreateParentInput) => {
    const existingUsername = await userRepository.findByUsername(data.username);

    if(existingUsername) {
        throw new AppError(409, "Nomor telepon sudah terdaftar");
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    return userRepository.createParent(data, passwordHash);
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

    // Periksa duplikasi NISN di dalam file Excel
    const nisns = rows.map(row => row.nisn);
    const uniqueNisns = new Set(nisns);

    if (uniqueNisns.size !== nisns.length) {
        throw new AppError(400, "Terdapat NISN duplikat di dalam file Excel");
    }

    // Persiapkan data dan hash password sebelum transaksi
    const preparedRows = await Promise.all(
        rows.map(async (row) => {
            
            const phone = normalizePhone(row.parentPhone);
            const password = formatBirthDatePassword(row.birthDate);

            const [studentPasswordHash, parentPasswordHash] =
                await Promise.all([
                    bcrypt.hash(password, 12),
                    bcrypt.hash(password, 12),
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
        // Cache dan tracking menggunakan nama orang tua (parentName) sebagai key
        const parentCache = new Map<string, string>();
        const createdParentNames = new Set<string>();
        const reusedParentNames = new Set<string>();

        let studentCount = 0;

        for (const row of preparedRows) {
            // 1. Periksa & Upsert Akun Siswa (Ini sudah benar pakai NISN)
            const student = await userRepository.upsertStudentFromImport(
                tx,
                row,
                row.studentPasswordHash,
            );

            const parentNameKey = row.parentName.trim();
            let parentId = parentCache.get(parentNameKey);

            if (!parentId) {
                // 2. Cari berdasarkan nama di tabel User (role PARENT)
                const existingParents =
                    await userRepository.findParentsByName(
                        tx,
                        parentNameKey,
                    );

                if (existingParents.length > 1) {
                    throw new AppError(
                        409,
                        `Terdapat lebih dari satu akun orang tua dengan nama ${row.parentName}`,
                    );
                }

                if (existingParents.length === 1) {
                    const existingParent = existingParents[0];

                    if (existingParent.user.role !== UserRole.PARENT) {
                        throw new AppError(
                            409,
                            "Akun dengan nama tersebut bukan akun orang tua",
                        );
                    }

                    parentId = existingParent.id;
                    reusedParentNames.add(parentNameKey);

                    // Opsional: Update data telefon/alamat ortu jika ad
                } else {
                    // 3. Jika benar-benar belum ada, buat baru via upsertParentFromImport
                    // Kita gunakan NISN anak ini sebagai penanda username unik pertama kalinya
                    const parent =
                        await userRepository.upsertParentFromImport(
                            tx,
                            row,
                            row.parentPasswordHash,
                            row.phone,
                        );

                    parentId = parent.parent!.id;
                    createdParentNames.add(parentNameKey);
                }

                parentCache.set(parentNameKey, parentId);
            }

            // 4. Hubungkan orang tua dengan siswa via pivot table (Upsert agar tidak duplikat relasi)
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
            parentCreatedCount: createdParentNames.size,
            parentReusedCount: reusedParentNames.size,
        };
    }, {
        maxWait: 5000,
        timeout: 60000,
    });
};

export const findAll = async (filters: { role?: UserRole; search?: string }) => {
    return userRepository.findAll(filters);
};

export const findById = async (id: string) => {
    const user = await userRepository.findById(id);

    if (!user) {
        throw new AppError(404, "Pengguna tidak ditemukan");
    }

    return user;
};

export const update = async (id: string, data: UpdateUserInput) => {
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

    return userRepository.update(id, data);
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

export const resetUserPassword = async (actor: string, id: string) => {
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

    if (user.role !== UserRole.PARENT || !user.parent) {
        throw new AppError(400, "Pengguna bukan orang tua");
    }

    return userRepository.updateParentProfile(userId, data);
};

export const createParentStudent = async (parentId: string, studentId: string, data: CreateParentStudentInput) => {
    const parentUser = await userRepository.findById(parentId);

    if (!parentUser || parentUser.role !== UserRole.PARENT || !parentUser.parent) {
        throw new AppError(404, "Data orang tua tidak ditemukan");
    }

    const studentUser = await userRepository.findById(studentId);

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

    return userRepository.createParentStudent(parentUser.parent.id, studentUser.student.id, data);
};

export const findChildrenByParentId = async (parentId: string) => {
    const parentUser = await userRepository.findById(parentId);

    if (!parentUser || parentUser.role !== UserRole.PARENT || !parentUser.parent) {
        throw new AppError(404, "Data orang tua tidak ditemukan");
    }

    return userRepository.findChildrenByParentId(parentUser.parent.id);
};

export const findGuardiansByStudentId = async (studentId: string) => {
    const studentUser = await userRepository.findById(studentId);

    if (!studentUser || studentUser.role !== UserRole.STUDENT || !studentUser.student) {
        throw new AppError(404, "Data siswa tidak ditemukan");
    }

    return userRepository.findGuardiansByStudentId(studentUser.student.id);
};

export const updateParentStudent = async (parentId: string, studentId: string, data: UpdateParentStudentInput) => {
    const parentUser = await userRepository.findById(parentId);

    if (!parentUser || parentUser.role !== UserRole.PARENT || !parentUser.parent) {
        throw new AppError(404, "Data orang tua tidak ditemukan");
    }

    const studentUser = await userRepository.findById(studentId);

    if (!studentUser || studentUser.role !== UserRole.STUDENT || !studentUser.student) {
        throw new AppError(404, "Data siswa tidak ditemukan");
    }

    const existing = await userRepository.findParentStudent(parentUser.parent.id, studentUser.student.id);

    if (!existing) {
        throw new AppError(404, "Hubungan orang tua dan siswa tidak ditemukan");
    }

    return userRepository.updateParentStudent(parentUser.parent.id, studentUser.student.id, data);
};

export const deleteParentStudent = async (parentId: string, studentId: string) => {
    const parentUser = await userRepository.findById(parentId);

    if (!parentUser || parentUser.role !== UserRole.PARENT || !parentUser.parent) {
        throw new AppError(404, "Data orang tua tidak ditemukan");
    }

    const studentUser = await userRepository.findById(studentId);

    if (!studentUser || studentUser.role !== UserRole.STUDENT || !studentUser.student) {
        throw new AppError(404, "Data siswa tidak ditemukan");
    }

    const existing = await userRepository.findParentStudent(parentUser.parent.id, studentUser.student.id);

    if (!existing) {
        throw new AppError(404, "Hubungan orang tua dan siswa tidak ditemukan");
    }

    return userRepository.deleteParentStudent(parentUser.parent.id, studentUser.student.id);
};