export interface ClassGroup {
    id: string;
    academicYearId: string;
    homeroomTeacherId: string;
    name: string;
    gradeLevel: number;
    capacity: number;
    academicYear: {
        id: string;
        name: string;
    }
    homeroomTeacher: {
        academicDegree:true,
        user: {
            id: string;
            name: string;
            username: string;
        }
    },
    _count: {
        enrollments: number
        teachingAssignments: number
    }
}

export interface ClassGroupQuery {
    search?: string;
    academicYearId?: string;
    gradeLevel?: number
}

export interface CreateClassGroupRequest {
    academicYearId: string;
    name: string;
    gradeLevel: number;
    capacity?: number | null;
    homeroomTeacherId: string;
}

export type UpdateClassGropRequest = Partial<CreateClassGroupRequest>