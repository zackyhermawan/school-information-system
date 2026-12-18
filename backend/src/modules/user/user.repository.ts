import { prisma } from "../../lib/prisma";
import { Prisma, UserRole } from "@prisma/client";
import { CreateTeacherInput, CreateStudentInput, CreateParentInput, UpdateTeacherProfileInput, UpdateStudentProfileInput, UpdateParentProfileInput, CreateParentStudentInput, UpdateParentStudentInput, ImportStudentRow, UpdateEmailInput, UpdateTeacherInput, UpdateStudentInput, UpdateParentInput } from "./user.validation";
import { AppError } from "../../utils/app-error";

type Transaction = Prisma.TransactionClient;

export const findByEmail = (email?: string) => {
    return prisma.user.findUnique({
        where: { email },
    });
};

export const findByUsername = (username: string) => {
    return prisma.user.findUnique({
        where: { username },
    });
};

export const createTeacher = async (data: CreateTeacherInput, password: string) => {
    return prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
            data: {
                name: data.name,
                username: data.username,
                passwordHash: password,
                role: 'TEACHER',
            },
        });

        const newTeacher = await tx.teacher.create({
            data: {
                userId: newUser.id,
                birthDate: data.birthDate ? new Date(data.birthDate) : null,
                academicDegree: data.academicDegree,
                phone: data.phone,
                address: data.address,
            },
        });

        return { user: newUser, teacher: newTeacher };
    });
};

export const createStudent = async (data: CreateStudentInput, password: string) => {
    return prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
            data: {
                name: data.name,
                username: data.username,
                passwordHash: password,
                role: 'STUDENT',
            },
        });

        const newStudent = await tx.student.create({
            data: {
                userId: newUser.id,
                birthDate: data.birthDate ? new Date(data.birthDate) : null,
                address: data.address,
            },
        });

        return { user: newUser, student: newStudent };
    });
};

export const createParent = async (data: CreateParentInput, password: string) => {
    return prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
            data: {
                name: data.name,
                username: data.username,
                passwordHash: password,
                role: 'PARENT',
            },
        });

        const newParent = await tx.parent.create({
            data: {
                userId: newUser.id,
                address: data.address,
                phone: data.phone
            },
        });

        return { user: newUser, student: newParent };
    });
};

export const findStudentByNisn = (tx: Transaction, nisn: string) => {
    return tx.user.findUnique({
        where: { username: nisn },
        include: { student: true },
    });
};

export const findParentsByName = (tx: Transaction, name: string) => {
    return tx.parent.findMany({
        where: {
            user: {
                name: {
                    equals: name,
                    mode: 'insensitive',
                },
                role: UserRole.PARENT,
            },
        },
        include: { user: true },
    });
};

export const findUsernameInTransaction = (tx: Transaction, username: string) => {
    return tx.user.findUnique({
        where: { username },
    });
};

export const upsertStudentFromImport = async (tx: Transaction,  data: ImportStudentRow,  studentPasswordHash: string) => {
    const user = await tx.user.upsert({
        where: { username: data.nisn },
        update: {
            name: data.studentName,
            updatedAt: new Date(),
        },
        create: {
            name: data.studentName,
            username: data.nisn,
            passwordHash: studentPasswordHash,
            role: UserRole.STUDENT,
            mustChangePassword: true,
            student: {
                create: {
                    birthDate: data.birthDate,
                    address: data.studentAddress ?? null,
                },
            },
        },
        include: {
            student: true,
        },
    });

    if (user.student) {
        await tx.student.update({
            where: { id: user.student.id },
            data: {
                birthDate: data.birthDate,
                address: data.studentAddress ?? null,
            },
        });
    }

    return user;
};

export const upsertParentFromImport = async (tx: Transaction, data: ImportStudentRow, parentPasswordHash: string, phone: string) => {
    const user = await tx.user.upsert({
        where: {
            username: phone,
        },
        update: {
            name: data.parentName.trim(),
            updatedAt: new Date(),
        },
        create: {
            name: data.parentName.trim(),
            username: phone,
            passwordHash: parentPasswordHash,
            role: UserRole.PARENT,
            mustChangePassword: true,
            parent: {
                create: {
                    phone,
                    address: data.parentAddress ?? null,
                },
            },
        },
        include: {
            parent: true,
        },
    });

    if (user.role !== UserRole.PARENT || !user.parent) {
        throw new AppError(409, "Nomor telepon tersebut sudah digunakan oleh akun selain orang tua");
    }

    await tx.parent.update({
        where: {
            id: user.parent.id,
        },
        data: {
            phone,
            address: data.parentAddress ?? null,
        },
    });

    return user;
};

export const createParentStudentFromImport = (tx: Transaction, parentId: string, studentId: string, data: ImportStudentRow) => {
    return tx.parentStudent.create({
        data: {
            parentId,
            studentId,
            relationship: data.relationship,
            isPrimary: data.isPrimary,
        },
    });
};

export const findTeachers = (skip: number, take: number, where: Prisma.UserWhereInput) => {
    return prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: {
            username: "asc"
        },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
            mustChangePassword: true,
            createdAt: true,
            updatedAt: true,
            teacher: {
                select: {
                    id: true,
                    academicDegree: true,
                    birthDate: true,
                    address: true,
                    phone: true,
                    createdAt: true,
                    updatedAt: true
                }
            }
        }
    })
}

export const findStudents = (skip: number, take: number, where: Prisma.UserWhereInput) => {
    return prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: {
            username: "asc",
        },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            isActive: true,
            student: {
                select: {
                    id: true,
                    birthDate: true,
                    address: true,
                }
            },
        },
    })
}

export const findParents = (skip: number, take: number, where: Prisma.UserWhereInput) => {
    return prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: {
            username: "asc"
        },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
            parent: {
                select: {
                    id: true,
                    address: true,
                    phone: true,
                    _count: {
                        select: {
                            students: true
                        }
                    },
                }
            }
        }
    })
}

export const count = (where: Prisma.UserWhereInput) => {
    return prisma.user.count({
        where,
    });
}

export const findTeachersForDropdown = (search?: string) => {
    return prisma.user.findMany({
        where: {
            isActive: true,
            role: {
                in: [UserRole.TEACHER, UserRole.PRINCIPAL]
            },
            ...search && {
                OR: [
                    { name: { contains: search, mode: "insensitive" } },
                    { username: { contains: search, mode: "insensitive" } }
                ]
            }
        },
        select: {
            id: true,
            name: true,
            username: true,
            teacher: {
                select: {
                    id: true
                }
            }
        }
    })
}

export const findStudentsForDropdown = (search?: string) => {
    return prisma.user.findMany({
        where: {
            isActive: true,
            role: {
                in: [UserRole.STUDENT]
            },
            ...search && {
                OR: [
                    { name: { contains: search, mode: "insensitive" } },
                    { username: { contains: search, mode: "insensitive" } }
                ]
            }
        },
        select: {
            id: true,
            name: true,
            username: true,
            student: {
                select: {
                    id: true,
                },
            },
        },
    })
}

export const findById = (id: string) => {
    return prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true,
            mustChangePassword: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
            teacher: {
                select: {
                    id: true,
                    academicDegree: true,
                    address: true,
                    phone: true,
                    birthDate: true,
                }
            },
            parent: {
                select: {
                    id: true,
                    address: true,
                    phone: true,
                    _count: {
                        select: {
                            students: true
                        }
                    },
                }
            },
            student: {
                select: {
                    id: true,
                    birthDate: true,
                    address: true,
                }
            },
        },
    });
};

export const findParent = (parentId: string) => {
    return prisma.user.findFirst({
        where: {
            parent: {
                is: { id: parentId }
            }
        },
        select: {
            id: true,
            role: true,
            isActive: true,
            parent: {
                select: { id: true } 
            }
        }
    });
}

export const findStudent = (studentId: string) => {
    return prisma.user.findFirst({
        where: {
            student: {
                is: { id: studentId }
            }
        },
        select: {
            id: true,
            role: true,
            isActive: true,
            student: {
                select: { id: true } 
            }
        }
    });
}

export const changeEmail = (id: string, data: UpdateEmailInput) => {
    return prisma.user.update({
        where: { id },
        data,
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            updatedAt: true,
        },
    });
};

export const updateTeacher = (id: string, data: UpdateTeacherInput) => {
    return prisma.$transaction(async (tx) => {
        await tx.user.update({
            where: { id },
            data: {
                name: data.name,
                username: data.username
            },
        });

        await tx.teacher.update({
            where: {
                userId: id
            },
            data: {
                academicDegree: data.academicDegree,
                birthDate: data.birthDate,
                phone: data.phone,
                address: data.address
            }
        })
    });
};

export const updateStudent = (id: string, data: UpdateStudentInput) => {
    return prisma.$transaction(async (tx) => {
        await tx.user.update({
            where: { id },
            data: {
                name: data.name,
                username: data.username
            },
        });

        await tx.student.update({
            where: {
                userId: id
            },
            data: {
                birthDate: data.birthDate,
                address: data.address
            }
        })
    });
};

export const updateParent = (id: string, data: UpdateParentInput) => {
    return prisma.$transaction(async (tx) => {
        await tx.user.update({
            where: { id },
            data: {
                name: data.name,
                username: data.username
            },
        });

        await tx.parent.update({
            where: {
                userId: id
            },
            data: {
                address: data.address,
                phone: data.phone
            }
        })
    });
};

export const updateStatus = (id: string, isActive: boolean) => {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
            where: { id },
            data: { isActive },
            select: {
                id: true,
                name: true,
                username: true,
                email: true,
                role: true,
                isActive: true,
                updatedAt: true,
            },
        });

        if (!isActive) {
            await tx.refreshToken.updateMany({
                where: {
                    userId: id,
                    revokedAt: null,
                },
                data: {
                    revokedAt: new Date(),
                },
            });
        }

        return user;
    });
};

export const resetPassword = (id: string, passwordHash: string) => {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
            where: { id },
            data: {
                passwordHash,
                mustChangePassword: true,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                mustChangePassword: true,
                updatedAt: true,
            },
        });

        await tx.refreshToken.updateMany({
            where: {
                userId: id,
                revokedAt: null,
            },
            data: {
                revokedAt: new Date(),
            },
        });

        return user;
    });
};

export const updateTeacherProfile = (userId: string, data: UpdateTeacherProfileInput) => {
    return prisma.teacher.update({
        where: { userId },
        data,
    });
};

export const updateStudentProfile = (userId: string, data: UpdateStudentProfileInput) => {
    return prisma.student.update({
        where: { userId },
        data,
    });
};

export const updateParentProfile = (userId: string, data: UpdateParentProfileInput) => {
    return prisma.parent.update({
        where: { userId },
        data,
    });
};

export const findParentStudent = (parentId: string, studentId: string) => {
    return prisma.parentStudent.findUnique({
        where: {
            parentId_studentId: {
                parentId,
                studentId,
            },
        },
    });
};

export const findParentStudentById = (id: string) => {
    return prisma.parentStudent.findUnique({
        where: { id },
        include: {
            student: {
                select: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            email: true,
                            isActive: true,
                        },
                    },
                },
            },
        },
    });
};

export const createParentStudent = (data: CreateParentStudentInput) => {
    return prisma.$transaction(async (tx) => {
        if (data.isPrimary === true) {
            await tx.parentStudent.updateMany({
                where: {
                    studentId: data.studentId,
                    isPrimary: true,
                },
                data: {
                    isPrimary: false,
                },
            });
        }

        return tx.parentStudent.create({
            data: {
                parentId: data.parentId,
                studentId: data.studentId,
                relationship: data.relationship,
                isPrimary: data.isPrimary,
            },
            include: {
                parent: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                student: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });
    });
};

export const updateParentStudent = (data: UpdateParentStudentInput) => {
    return prisma.$transaction(async (tx) => {
        if (data.isPrimary === true) {
            await tx.parentStudent.updateMany({
                where: {
                    studentId: data.studentId,
                    isPrimary: true,
                },
                data: {
                    isPrimary: false,
                },
            });
        }

        return tx.parentStudent.update({
            where: {
                parentId_studentId: {
                    parentId: data.parentId ?? "",
                    studentId: data.studentId ?? "",
                },
            },
            data,
            include: {
                parent: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                student: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });
    });
};

export const deleteParentStudent = (id: string) => {
    return prisma.parentStudent.delete({
        where: { id }
    });
};

export const findChildrenByParentId = (parentId: string) => {
    return prisma.parentStudent.findMany({
        where: { parentId },
        include: {
            student: {
                select: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            email: true,
                            isActive: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const findGuardiansByStudentId = (studentId: string) => {
    return prisma.parentStudent.findMany({
        where: { studentId },
        include: {
            parent: {
                select: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            email: true,
                            isActive: true,
                        },
                    },
                },
            },
        },
        orderBy: [
            { isPrimary: "desc" },
            { createdAt: "asc" },
        ],
    });
};