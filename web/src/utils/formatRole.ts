
export const formatRole = (role: string) => {
    const roles: Record<string, string> = {
        ADMIN: 'Administrator',
        TEACHER: 'Guru',
        PRINCIPAL: 'Kepala Sekolah',
        STUDENT: 'Siswa',
        PARENT: 'Orang Tua',
    };

    return roles[role] || role;
};