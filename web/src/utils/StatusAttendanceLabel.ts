export const statusLabel = (status: string) => {
    const map: Record<string, string> = {
        PRESENT: 'Hadir',
        SICK: 'Sakit',
        PERMITTED: 'Izin',
        ABSENT: 'Alfa',
        LATE: 'Terlambat',
    };
    return map[status] ?? status;
};