import type { ApiResponse } from "../types/api";
import type { CreateSemesterRequest, Semester, UpdateSemesterRequest } from "../types/semester";
import api from "./api";

const getSemesters = async (academicYearId: string) => {
    const response = await api.get<ApiResponse<Semester[]>>(`/semesters/${academicYearId}/academic`);

    return response.data;
};

const getSemesterById = async (id: string) => {
    const response = await api.get<ApiResponse<Semester>>(`/semesters/${id}`)

    return response.data
}

const createSemester = async (payload: CreateSemesterRequest) => {
    const response = await api.post<ApiResponse<Semester>>('/semesters', payload);

    return response.data;
};

const updateSemester = async (id: string, payload: UpdateSemesterRequest) => {
    const response = await api.patch<ApiResponse<Semester>>(`/semesters/${id}`, payload);

    return response.data;
};

const activateSemester = async (id: string) => {
    const response = await api.patch(`/semesters/${id}/activate`);

    return response.data;
};

export default {
    getSemesters,
    getSemesterById,
    createSemester,
    updateSemester,
    activateSemester
}