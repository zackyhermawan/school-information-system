export interface Subject {
    id: string;
    code: string;
    name: string;
    description: string;
    isActive: boolean
}

export interface SubjectQuery {
    search?: string;
    isActive?: boolean
}

export interface CreateSubjectRequest {
    code: string;
    name: string;
    description?: string | null;
}

export type UpdateSubjectRequest = Partial<CreateSubjectRequest>