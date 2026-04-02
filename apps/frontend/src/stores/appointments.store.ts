import { defineStore } from 'pinia';
import { ref } from 'vue';
import { http } from '@/lib/http';

export const useAppointmentsStore = defineStore('appointments', () => {
  const loading = ref(false);

  async function fetchAppointments(params: Record<string, unknown> = {}) {
    loading.value = true;
    try {
      const { data } = await http.get('/appointments', { params });
      return data;
    } finally {
      loading.value = false;
    }
  }

  async function createAppointment(appointmentData: Record<string, unknown>) {
    const { data } = await http.post('/appointments', appointmentData);
    return data;
  }

  async function updateStatus(id: string, status: string, cancelReason?: string) {
    const { data } = await http.put(`/appointments/${id}/status`, { status, cancelReason });
    return data;
  }

  async function getDoctorSchedule(doctorId: string, date: string) {
    const { data } = await http.get(`/appointments/doctor/${doctorId}/schedule`, { params: { date } });
    return data;
  }

  async function getAvailableSlots(doctorId: string, date: string) {
    const { data } = await http.get(`/appointments/doctor/${doctorId}/slots`, { params: { date } });
    return data;
  }

  return { loading, fetchAppointments, createAppointment, updateStatus, getDoctorSchedule, getAvailableSlots };
});
