
import type { ApiResponse } from '../types/api';
import type { AuthUser, ChangePasswordRequest, LoginRequest, LoginResponse, RefreshResponse } from '../types/auth';
import api from './api';

export const login = async (payload: LoginRequest) => {
    const response = await api.post<ApiResponse<LoginResponse>>('/auth/login', payload);

    return response.data.data;
};

export const refresh = async () => {
    const response = await api.post<ApiResponse<RefreshResponse>>('/auth/refresh');

    return response.data.data;
};

export const currentUser = async () => {
    const response = await api.get<ApiResponse<AuthUser>>('/auth/me');

    return response.data.data;
};

export const logout = async () => {
    const response = await api.post<ApiResponse<null>>('/auth/logout');

    return response.data;
};

export const changePassword = async (payload: ChangePasswordRequest) => {
    const response = await api.post<ApiResponse<null>>('/auth/change-password', payload);

    return response.data;
};
