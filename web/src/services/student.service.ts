import type { ApiResponse, PaginatedResponse } from '../types/api';
import type { ParentStudent } from '../types/parent';
import type { CreateStudentRequest, Student, UpdateStudentRequest } from '../types/student';
import type { UserQuery } from '../types/user';
import api from './api';

const getStudents = async (params?: UserQuery) => {
    const response = await api.get<PaginatedResponse<Student>>('/users/students', { params });

    return response.data;
};

const getStudentForDropdown = async (query?: UserQuery) => {
    const response = await api.get('/users/students/dropdown', { params: query });

    return response.data
}

const createStudent = async (payload: CreateStudentRequest) => {
    const response = await api.post<ApiResponse<Student>>('/users/students', payload);

    return response.data;
};

const updateStudent = async (id: string, payload: UpdateStudentRequest) => {
    const response = await api.patch<ApiResponse<Student>>(`/users/${id}/update-student`, payload);

    return response.data;
};

const importStudents = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<ApiResponse<unknown>>('/users/import-students', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
};

const getParentsByStudent = async (studentId: string) => {
    const response = await api.get<ApiResponse<ParentStudent[]>>(`/users/students/${studentId}/guardians`)

    return response.data;
}

export default {
    getStudents,
    getStudentForDropdown,
    createStudent,
    updateStudent,
    importStudents,
    getParentsByStudent
};