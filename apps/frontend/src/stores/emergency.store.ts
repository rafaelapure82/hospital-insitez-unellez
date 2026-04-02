import { defineStore } from 'pinia';
import { ref } from 'vue';
import { http } from '@/lib/http';

export const useEmergencyStore = defineStore('emergency', () => {
  const activeEmergencies = ref<unknown[]>([]);
  const occupancy = ref<Record<string, unknown> | null>(null);
  const loading = ref(false);

  async function fetchActiveEmergencies() {
    loading.value = true;
    try {
      const { data } = await http.get('/emergency/active');
      activeEmergencies.value = data;
    } finally {
      loading.value = false;
    }
  }

  async function fetchOccupancy() {
    const { data } = await http.get('/emergency/occupancy');
    occupancy.value = data;
    return data;
  }

  async function createEmergency(emergencyData: Record<string, unknown>) {
    const { data } = await http.post('/emergency', emergencyData);
    return data;
  }

  async function updateStatus(id: string, status: string, notes?: string) {
    const { data } = await http.put(`/emergency/${id}/status`, { status, treatmentNotes: notes });
    return data;
  }

  async function assignBed(emergencyId: string, bedId: string) {
    const { data } = await http.put(`/emergency/${emergencyId}/assign-bed/${bedId}`);
    return data;
  }

  return { activeEmergencies, occupancy, loading, fetchActiveEmergencies, fetchOccupancy, createEmergency, updateStatus, assignBed };
});
