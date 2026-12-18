import type { AcademicQuery, AcademicYear, CreateAcademicYearRequest, UpdateAcademicYearRequest } from '../types/academic-year';
import type { ApiResponse } from '../types/api';
import api from './api';

const getActiveAcademicYear = async () => {
    const response = await api.get<ApiResponse<AcademicYear>>('/academic-years/active');

    return response.data.data;
};

const getAcademicYears = async (params: AcademicQuery) => {
    const response = await api.get<ApiResponse<AcademicYear[]>>('/academic-years', { params })

    return response.data
}

const getAcademicYearById = async (id: string) => {
    const response = await api.get<ApiResponse<AcademicYear>>(`/academic-years/${id}`)

    return response.data
}

const createAcademicYear = async (payload: CreateAcademicYearRequest) => {
    const response = await api.post<ApiResponse<AcademicYear>>('/academic-years', payload)

    return response.data
}

const updateAcademicYear = async (id: string, payload: UpdateAcademicYearRequest) => {
    const response = await api.patch<ApiResponse<AcademicYear>>(`/academic-years/${id}`, payload)

    return response.data
}

const activateAcademicYear = async (id: string) => {
    const response = await api.patch(`/academic-years/${id}/activate`)

    return response.data
}

export default {
    getActiveAcademicYear,
    getAcademicYears,
    getAcademicYearById,
    createAcademicYear,
    updateAcademicYear,
    activateAcademicYear
};