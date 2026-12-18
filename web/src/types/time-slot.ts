export interface TimeSlot {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
    isBreak: boolean;
}

export interface CreateTimeSlotRequest {
    name: string;
    startTime: string;
    endTime: string;
    isBreak: boolean
}

export type UpdateTimeSlotRequest = Partial<CreateTimeSlotRequest>