export type RoomType = | "CLASSROOM" | "LABORATORY" | "WORKSHOP" | "LIBRARY" | "OTHER"

export interface Room {
    id: string;
    code: string;
    name: string;
    type: RoomType;
    capacity?: number | null;
    isActive: boolean
}

export interface RoomQuery {
    search?: string;
    type?: RoomType;
    isActive?: boolean 
}

export interface CreateRoomRequest {
    code: string;
    name: string;
    type: RoomType;
    capacity?: number | null;
}

export type UpdateRoomRequest = Partial<CreateRoomRequest> 