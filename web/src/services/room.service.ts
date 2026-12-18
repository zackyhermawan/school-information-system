import type { ApiResponse } from "../types/api";
import type { CreateRoomRequest, Room, RoomQuery, UpdateRoomRequest } from "../types/room";
import api from "./api";

const getRooms = async (params?: RoomQuery) => {
    const response = await api.get<ApiResponse<Room[]>>('/rooms', { params })

    return response.data
}

const getRoomById = async (id: string) => {
    const response = await api.get<ApiResponse<Room>>(`/rooms/${id}`)

    return response.data
}

const createRoom = async (payload: CreateRoomRequest) => {
    const response = await api.post<ApiResponse<Room>>(`/rooms`, payload)

    return response.data
}

const updateRoom = async (id: string, payload: UpdateRoomRequest) => {
    const response = await api.patch<ApiResponse<Room>>(`/rooms/${id}`, payload)

    return response.data
}

const updateStatusRoom = async (id: string) => {
    const response = await api.patch<ApiResponse<Room>>(`/rooms/${id}/status`)

    return response.data
}

export default {
    getRooms,
    getRoomById,
    createRoom,
    updateRoom,
    updateStatusRoom
}