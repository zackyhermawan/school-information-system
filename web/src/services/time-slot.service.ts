import type { ApiResponse } from "../types/api"
import type { UpdateRoomRequest } from "../types/room"
import type { CreateTimeSlotRequest, TimeSlot } from "../types/time-slot"
import api from "./api"

const getTimeSlots = async () => {
    const response = await api.get<ApiResponse<TimeSlot[]>>('/time-slots')

    return response.data
}

const getTimeSlotById = async (id: string) => {
    const response = await api.get<ApiResponse<TimeSlot>>(`/time-slots/${id}`)

    return response.data
}

const createTimeSlot = async (payload: CreateTimeSlotRequest) => {
    const response = await api.post<ApiResponse<TimeSlot>>(`/time-slots`, payload)

    return response.data
}

const updateTimeSlot = async (id: string, payload: UpdateRoomRequest) => {
    const response = await api.patch<ApiResponse<TimeSlot>>(`/time-slots/${id}`, payload)

    return response.data
}

const deleteTimeSlot = async (id: string) => {
    const response = await api.delete(`/time-slots/${id}`)

    return response.data
}

export default {
    getTimeSlots,
    getTimeSlotById,
    createTimeSlot,
    updateTimeSlot,
    deleteTimeSlot
}