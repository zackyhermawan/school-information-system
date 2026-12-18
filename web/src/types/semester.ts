export type SemesterType = | "ODD" | "EVEN"

export interface Semester {
    id: string;
    academicYearId: string;
    type: SemesterType;
    name: string;
    startDate: string;
    endDate: string;
    isActive: boolean;
}

export interface CreateSemesterRequest {
    academicYearId: string;
    type: SemesterType;
    name: string;
    startDate: string;
    endDate: string;
}

export interface UpdateSemesterRequest {
    academicYearId?: string;
    name?: string;
    startDate?: string;
    endDate?: string;
}
