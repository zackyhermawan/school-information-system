export interface Teacher {
    id: string;
    name: string;
    username: string;
    email: string | null;
    role: 'TEACHER';
    isActive: boolean;
    mustChangePassword: boolean;
    createdAt: string;
    updatedAt: string;
    teacher: {
        id: string;
        academicDegree: string | null;
        address: string | null;
        phone: string | null;
        birthDate: string;
    };
}

export interface TeacherForDropdown {
    id: string;
    name: string;
    username: string;
    teacher?: {
        id: string;
    }
}

export interface CreateTeacherRequest {
    name: string;
    username: string;
    birthDate?: string | null;
    academicDegree?: string;
    phone?: string;
    address?: string;
}

export type UpdateTeacherRequest = Partial<CreateTeacherRequest>;
