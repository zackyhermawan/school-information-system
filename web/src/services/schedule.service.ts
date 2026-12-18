import type { CreateScheduleRequest, Schedule, ScheduleForTeacher, ScheduleQuery, TeacherWeeklyScheduleResponse, TeacherWeeklyScheduleTodayResponse, UpdateScheduleRequest } from '../types/schedule'
import type { ApiResponse } from '../types/api'
import api from './api'

const getSchedulesByClassGroup = async (params: ScheduleQuery) => {
  const response = await api.get<ApiResponse<Schedule[]>>('/schedules', { params })

  return response.data
}

const getScheduleById = async (id: string) => {
    const response = await api.get<ApiResponse<Schedule>>(`/schedules/${id}`)

    return response.data
}

const getSchedulesByTeacher = async () => {
    const response = await api.get<ApiResponse<TeacherWeeklyScheduleResponse>>(`/schedules/my-teaching-schedule`)

    return response.data
}

const getSchedulesTodayByTeacher = async () => {
    const response = await api.get<ApiResponse<TeacherWeeklyScheduleTodayResponse>>('/schedules/teacher/today')

    return response.data
}

const createSchedule = async (payload: CreateScheduleRequest) => {
    const response = await api.post<ApiResponse<Schedule>>(`/schedules/`, payload)

    return response.data
}

const updateSchedule = async (id: string, payload: UpdateScheduleRequest) => {
    const response = await api.patch<ApiResponse<Schedule>>(`/schedules/${id}`, payload)

    return response.data
}

const deleteSchedule = async (id: string) => {
    const response = await api.delete(`/schedules/${id}`)

    return response.data
}

export default {
    getSchedulesByClassGroup,
    getScheduleById,
    getSchedulesByTeacher,
    getSchedulesTodayByTeacher,
    createSchedule,
    updateSchedule,
    deleteSchedule
}
