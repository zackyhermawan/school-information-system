import type { ApiResponse, PaginatedResponse } from '../types/api';
import type { CreateParentRequest, CreateParentStudentRequest, Parent, ParentStudent, UpdateParentRequest, UpdateParentStudentRequest } from '../types/parent';
import type { UserQuery } from '../types/user';
import api from './api';

const getParents = async (params?: UserQuery) => {
    const response = await api.get<PaginatedResponse<Parent>>('/users/parents', { params });

    return response.data;
};

const createParent = async (payload: CreateParentRequest) => {
    const response = await api.post<ApiResponse<Parent>>('/users/parents', payload);

    return response.data;
};

const updateParent = async (id: string, payload: UpdateParentRequest) => {
    const response = await api.patch<ApiResponse<Parent>>(`/users/${id}/update-parent`, payload);

    return response.data;
};

const getStudentsByParent = async (parentId: string) => {
    const response = await api.get<ApiResponse<ParentStudent[]>>(`/users/parents/${parentId}/students`)

    return response.data;
}

const getParentStudentById = async (parentStudentId: string) => {
    const response = await api.get<ApiResponse<ParentStudent>>(`/users/parents/${parentStudentId}/parent/student`)

    return response.data;
}

const createParentStudent = async (payload: CreateParentStudentRequest) => {
    const response = await api.post<ApiResponse<ParentStudent>>('/users/parents/students', payload);

    return response.data;
};

const updateParentStudent = async (payload: UpdateParentStudentRequest) => {
    const response = await api.patch<ApiResponse<ParentStudent>>( `/users/parents/${payload.parentId}/students/${payload.studentId}`, payload);

    return response.data;
};

const deleteParentStudent = async (parentStudentId: string) => {
    const response = await api.delete<ApiResponse<null>>(`/users/parents/${parentStudentId}/students`);

    return response.data;
};

export default {
    getParents,
    createParent,
    updateParent,
    getStudentsByParent,
    getParentStudentById,
    createParentStudent,
    updateParentStudent,
    deleteParentStudent,
};
