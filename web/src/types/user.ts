export interface UserById {
    id: string;
    name: string;
    username: string;
    email: string | null;
    role: 'STUDENT';
    mustChangePassword: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    student: {
        id: string;
        birthDate: string | null;
        address: string | null;
    },
    teacher: {
        id: string;
        academicDegree: string;
        address: string | null;
        phone: string | null;
        birthDate: string | null;
        createdAt: string;
        updatedAt: string;
    },
    parent: {
        id: string;
        address: string | null;
        phone: string;
        _count?: {
            students: number;
        };
    }
}

export interface UpdateUserStatusRequest {
    isActive: boolean;
}

export interface UserStatusResponse {
    id: string;
    isActive: boolean;
}

export interface ResetPasswordResponse {
    id: string;
    tempPassword: string;
}

export interface UserQuery {
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
}