export interface StudentEnrollment {
    id: string;
    studentId: string;
    classGroupId: string;
    student: {
        id: string;
        user: {
            id: string;
            name: string;
            username: string;
            isActive: true
        }
    }
}

export interface UnassignedStudent {
    id: string;
    user: {
        id: string;
        name: string;
        username: string;
    }
}

export interface TransferEnrollment {
    newClassGroupId: string;
}

export interface StudentEnrollmentQuery {
    search?: string;
}

export interface BulkStudentEnrollmentRequest {
  classGroupId: string
  studentIds: string[]
}

export interface BulkStudentEnrollmentResult {
  count: number
}

export interface CreateStudentEnrollmentRequest {
    studentId: string;
    classGroupId: string;
}

export type UpdateStudentEnrollmentRequest = Partial<CreateStudentEnrollmentRequest>