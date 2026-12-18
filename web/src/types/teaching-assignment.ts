export interface TeachingAssignment {
    id: string;
    teacherId: string;
    subjectId: string;
    classGroupId: string;
    teacher: {
        id: string;
        academicDegree: string;
        user: {
            id: string;
            name: string;
            username: string;
        }
    },
    room: string;
    subject: {
        id: string;
        code: string;
        name: string;
    }
    classGroup: {
        id: string;
        name: string;
    }
}

export interface CreateTeachingAssignmentRequest {
    teacherId: string;
    subjectId: string;
    classGroupId: string;
}

export type UpdateTeachingAssignmentRequest = Partial<CreateTeachingAssignmentRequest>