import type { ApiResponse } from "../types/api"
import type { CreateTeachingAssignmentRequest, TeachingAssignment, UpdateTeachingAssignmentRequest } from "../types/teaching-assignment"
import api from "./api"

const getTeachingAssignmentByClass = async (classGroupId: string) => {
    const response = await api.get<ApiResponse<TeachingAssignment[]>>(`/teaching-assignments/${classGroupId}/teachers`)

    return response.data
}

const getTeachingAssignmentById = async (id: string) => {
    const response = await api.get<ApiResponse<TeachingAssignment>>(`/teaching-assignments/${id}`)

    return response.data
}

const createTeachingAssignment = async (payload: CreateTeachingAssignmentRequest) => {
    const response = await api.post<ApiResponse<TeachingAssignment>>('/teaching-assignments', payload)

    return response.data
}

const updateTeachingAssignment = async (id: string, payload: UpdateTeachingAssignmentRequest) => {
    const response = await api.patch<ApiResponse<TeachingAssignment>>(`/teaching-assignments/${id}`, payload)

    return response.data
}

const deleteTeachingAssignment = async (id: string) => {
    const response = await api.delete(`/teaching-assignments/${id}`)

    return response.data
}

export default {
    getTeachingAssignmentByClass,
    getTeachingAssignmentById,
    createTeachingAssignment,
    updateTeachingAssignment,
    deleteTeachingAssignment
}