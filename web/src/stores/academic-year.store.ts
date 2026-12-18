import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { AcademicYear } from '../types/academic-year';
import academicYearService from '../services/academic-year.service';

export const useAcademicYearStore = defineStore('academicYear', () => {
    const activeAcademicYear = ref<AcademicYear | null>(null);
    const isLoading = ref(false);

    const fetchActiveAcademicYear = async () => {
        try {
            isLoading.value = true;
            activeAcademicYear.value = await academicYearService.getActiveAcademicYear();
        } finally {
            isLoading.value = false;
        }
    };

    const activateAcademicYear = async (id: string) => {
        await academicYearService.activateAcademicYear(id);

        await fetchActiveAcademicYear();
    };

    return {
        activeAcademicYear,
        isLoading,
        fetchActiveAcademicYear,
        activateAcademicYear
    };
});