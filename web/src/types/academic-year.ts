export interface AcademicYear {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    isActive: boolean;
}

export interface AcademicQuery {
    isActive?: boolean
}

export interface CreateAcademicYearRequest {
    name: string;
    startDate: string;
    endDate: string;
}

export type UpdateAcademicYearRequest = Partial<CreateAcademicYearRequest>