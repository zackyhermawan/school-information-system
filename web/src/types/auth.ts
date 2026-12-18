export type UserRole = | 'ADMIN' | 'TEACHER' | 'PRINCIPAL' | 'STUDENT' | 'PARENT';

export interface AuthUser {
    id: string;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    mustChangePassword: boolean;
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    user: AuthUser;
}

export interface RefreshResponse {
    accessToken: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}
