import type { ApiResponse } from '../types/api';
import type { ResetPasswordResponse, UpdateUserStatusRequest, UserById, UserStatusResponse } from '../types/user';
import api from './api';

const updateStatus = async (id: string, payload: UpdateUserStatusRequest) => {
    const response = await api.patch<ApiResponse<UserStatusResponse>>(`/users/${id}/status`, payload);

    return response.data.data;
};

const getUserById = async (id: string) => {
    const response = await api.get<ApiResponse<UserById>>(`/users/${id}`);

    return response.data.data;
};

const resetUserPassword = async (id: string) => {
    const response = await api.patch<ApiResponse<ResetPasswordResponse>>(`/users/${id}/reset-password`);

    return response.data;
};

export default {
    updateStatus,
    getUserById,
    resetUserPassword
};
