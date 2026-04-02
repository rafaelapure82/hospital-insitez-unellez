import { defineStore } from 'pinia';
import { ref } from 'vue';
import { http } from '@/lib/http';
import type { PaginatedResponse } from '@hospital-insitez/shared-types';

export const usePatientsStore = defineStore('patients', () => {
  const loading = ref(false);
  const patients = ref<PaginatedResponse<unknown> | null>(null);

  async function fetchPatients(params: { page?: number; limit?: number } = {}) {
    loading.value = true;
    try {
      const { data } = await http.get('/patients', { params });
      patients.value = data;
    } finally {
      loading.value = false;
    }
  }

  async function createPatient(patientData: Record<string, unknown>) {
    const { data } = await http.post('/patients', patientData);
    return data;
  }

  async function updatePatient(id: string, patientData: Record<string, unknown>) {
    const { data } = await http.put(`/patients/${id}`, patientData);
    return data;
  }

  async function deletePatient(id: string) {
    await http.delete(`/patients/${id}`);
  }

  return { loading, patients, fetchPatients, createPatient, updatePatient, deletePatient };
});
