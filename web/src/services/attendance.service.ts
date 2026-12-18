import type { ApiResponse } from "../types/api";
import type { AttendanceRecap, AttendanceRecapQuery, AttendanceSession, AttendanceSessionDetail, AttendanceSessionQuery, CreateAttendanceInput, UpdateAttendanceInput } from "../types/attendance";
import api from "./api";

const createAttendance = async (data: CreateAttendanceInput) => {
  const response = await api.post<ApiResponse<AttendanceSession>>('/attendances', data)

  return response.data
}

const updateAttendance = async (id: string, data: UpdateAttendanceInput) => {
  const response = await api.put<ApiResponse<AttendanceSession>>(`/attendances/${id}`, data)

  return response.data
}

const getHistory = async (params?: AttendanceSessionQuery) => {
    const response = await api.get<ApiResponse<AttendanceSession[]>>("/attendances/history", { params });

    return response.data
}

const getAttendanceSessionById = async (id: string) => {
    const response = await api.get<ApiResponse<AttendanceSessionDetail>>(`/attendances/${id}`);

    return response.data;
};

const getAttendanceSummary = async (params?: AttendanceRecapQuery) => {
    const response = await api.get<ApiResponse<AttendanceRecap>>("/attendances/summary", { params });
    return response.data;
};

export default {
    createAttendance,
    updateAttendance,
    getHistory,
    getAttendanceSessionById,
    getAttendanceSummary
}