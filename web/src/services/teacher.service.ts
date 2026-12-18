import type { ApiResponse, PaginatedResponse } from '../types/api';
import type { CreateTeacherRequest, Teacher, UpdateTeacherRequest } from '../types/teacher';
import type { UserQuery } from '../types/user';
import api from './api';

const getTeachersForDropdown = async (query?: UserQuery) => {
    const response = await api.get('/users/teachers/dropdown', { params: query });

    return response.data
}

const createTeacher = async (payload: CreateTeacherRequest) => {
    const response = await api.post<ApiResponse<Teacher>>('/users/teachers', payload);

    return response.data.data;
};

const getTeachers = async (params?: UserQuery) => {
    const response = await api.get<PaginatedResponse<Teacher>>('/users/teachers', { params });

    return response.data;
};

const updateTeacher = async (id: string, payload: UpdateTeacherRequest) => {
    const response = await api.patch<ApiResponse<Teacher>>(`/users/${id}/update-teacher`, payload);

    return response.data.data;
};

export default {
    getTeachersForDropdown,
    createTeacher,
    getTeachers,
    updateTeacher,
};
