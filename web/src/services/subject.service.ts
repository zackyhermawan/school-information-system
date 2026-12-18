import type { ApiResponse } from "../types/api";
import type { CreateSubjectRequest, Subject, SubjectQuery, UpdateSubjectRequest } from "../types/subject";
import api from "./api";

const getSubjects = async (params: SubjectQuery) => {
    const response = await api.get<ApiResponse<Subject[]>>('/subjects', { params })

    return response.data
}

const getSubjectById = async (id: string) => {
    const response = await api.get<ApiResponse<Subject>>(`/subjects/${id}`)

    return response.data
}

const getTeacherSubjects = async (academicYearId?: string) => {
    const response = await api.get('/subjects/teacher/my-subjects', { params: {academicYearId} })

    return response.data
} 

const createSubject = async (payload: CreateSubjectRequest) => {
    const response = await api.post<ApiResponse<Subject>>('/subjects', payload)

    return response.data
}

const updateSubject = async (id: string, payload: UpdateSubjectRequest) => {
    const response = await api.patch<ApiResponse<Subject>>(`/subjects/${id}`, payload)

    return response.data
}

const updateStatusSubject = async (id: string) => {
    const response = await api.patch<ApiResponse<Subject>>(`/subjects/${id}/status`)

    return response.data
}

export default {
    getSubjects,
    getSubjectById,
    getTeacherSubjects,
    createSubject,
    updateSubject,
    updateStatusSubject
}