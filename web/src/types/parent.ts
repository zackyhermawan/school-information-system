import type { GuardianRelationship } from "./student";

export interface ParentStudent {
    id: string;
    parentId: string;
    studentId: string;
    relationship: GuardianRelationship;
    isPrimary: boolean;
    createdAt: string;
    student: {
        user: {
            id: string;
            name: string;
            username: string;
            email: string;
        }
    };
    parent: {
        user: {
            id: string;
            name: string;
            username: string;
            email: string;
        }
    }
}

export interface Parent {
    id: string;
    name: string;
    username: string;
    email: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    parent: {
        id: string;
        address: string | null;
        phone: string;
        _count?: {
            students: number;
        };
    };
}

export interface CreateParentRequest {
    name: string;
    username: string;
    phone?: string;
    address?: string;
}

export type UpdateParentRequest = Partial<CreateParentRequest>

export interface CreateParentStudentRequest {
    parentId: string;
    studentId: string;
    relationship: GuardianRelationship;
    isPrimary?: boolean;
}

export type UpdateParentStudentRequest = Partial<CreateParentStudentRequest>
