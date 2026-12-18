import type { ApiResponse } from '../types/api';
import type { ClassGroup, ClassGroupQuery, CreateClassGroupRequest, UpdateClassGropRequest } from '../types/class-group';
import api from './api';

const getClassGroups = async (params: ClassGroupQuery) => {
    const response = await api.get<ApiResponse<ClassGroup[]>>('/classes', { params })

    return response.data
}

const getClassGroupById = async (id: string) => {
    const response = await api.get<ApiResponse<ClassGroup>>(`/classes/${id}`)

    return response.data
}

const getClassGroupByAcademicYearId = async (academicYearId: string) => {
    const response = await api.get<ApiResponse<ClassGroup[]>>(`/classes/${academicYearId}/academic`)

    return response.data
}

const getTeacherClassGroups = async (academicYearId?: string) => {
    const response = await api.get<ApiResponse<ClassGroup[]>>('/classes/teacher/my-class-groups', {
        params: { academicYearId }
    })

    return response.data
}

const createClassGroup = async (payload: CreateClassGroupRequest) => {
    const response = await api.post<ApiResponse<ClassGroup>>('/classes', payload)

    return response.data
}

const updateClassGroup = async (id: string, payload: UpdateClassGropRequest) => {
    const response = await api.patch<ApiResponse<ClassGroup>>(`/classes/${id}`, payload)

    return response.data
}

const deleteClassGroup = async (id: string) => {
    const response = await api.delete(`/classes/${id}`)

    return response.data
}

export default {
    getClassGroups,
    getClassGroupById,
    getTeacherClassGroups,
    getClassGroupByAcademicYearId,
    createClassGroup,
    updateClassGroup,
    deleteClassGroup
};