export interface Student {
    id: string;
    name: string;
    username: string;
    email: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    student: {
        id: string;
        birthDate: string | null;
        address: string | null;
    };
}

export interface StudentGuardian {
    id: string;
    relationship: GuardianRelationship;
    isPrimary: boolean;
    createdAt: string;
    parent: {
        id: string;
        phone: string;
        address: string | null;
        createdAt: string;
        updatedAt: string;
        user: {
            id: string;
            name: string;
        };
    };
}

export type GuardianRelationship = | 'FATHER' | 'MOTHER' | 'GRANDFATHER' | 'GRANDMOTHER' | 'OTHER';

export interface StudentQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
}

export interface CreateStudentRequest {
    name: string;
    username: string;
    birthDate?: string;
    address?: string;
}

export type UpdateStudentRequest = Partial<CreateStudentRequest>

export interface StudentForDropdown {
    id: string;
    name: string;
    username: string;
    student?: {
        id: string;
    }
}