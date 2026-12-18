import type { ApiResponse } from "../types/api";
import type { BulkStudentEnrollmentRequest, BulkStudentEnrollmentResult, CreateStudentEnrollmentRequest, StudentEnrollment, StudentEnrollmentQuery, TransferEnrollment, UnassignedStudent, UpdateStudentEnrollmentRequest } from "../types/student-enrollment";
import api from "./api";

const getUnassignedStudent = async (academicYearId: string, params?: StudentEnrollmentQuery) => {
    const response = await api.get<ApiResponse<UnassignedStudent[]>>(`/enrollments/${academicYearId}/unassigned`, { params });

    return response.data;
};

const getStudentEnrollmentByClass = async (classGroupId: string) => {
    const response = await api.get<ApiResponse<StudentEnrollment[]>>(`/enrollments/${classGroupId}`)

    return response.data
}

const getStudentEnrollmentById = async (id: string) => {
    const response = await api.get<ApiResponse<StudentEnrollment>>(`/enrollments/${id}`)

    return response.data
}

const bulkCreateStudentEnrolments = async (payload: BulkStudentEnrollmentRequest) => {
    const response = await api.post<ApiResponse<BulkStudentEnrollmentResult>>('/enrollments/bulk', payload)

  return response.data
}

const createStudentEnrollment = async (payload: CreateStudentEnrollmentRequest) => {
    const response = await api.post<ApiResponse<StudentEnrollment>>('/enrollments', payload)

    return response.data
}

const transferStudentEnrollment = async (id: string, payload: TransferEnrollment) => {
    const response = await api.patch(`/enrollments/${id}/transfer`, payload)

    return response.data
}

const deleteStudentEnrollment = async (id: string) => {
    const response = await api.delete(`/enrollments/${id}`)

    return response.data
}

export default {
    getUnassignedStudent,
    getStudentEnrollmentByClass,
    getStudentEnrollmentById,
    bulkCreateStudentEnrolments,
    createStudentEnrollment,
    transferStudentEnrollment,
    deleteStudentEnrollment
}