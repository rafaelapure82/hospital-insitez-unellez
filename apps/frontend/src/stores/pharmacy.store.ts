import { defineStore } from 'pinia';
import { ref } from 'vue';
import { http } from '@/lib/http';

export const usePharmacyStore = defineStore('pharmacy', () => {
  const medications = ref<unknown[]>([]);
  const loading = ref(false);

  async function fetchMedications(params?: { area?: string; lowStock?: boolean }) {
    loading.value = true;
    try {
      const { data } = await http.get('/pharmacy/medications', { params });
      medications.value = data;
    } finally {
      loading.value = false;
    }
  }

  async function dispenseMedication(dispensationData: Record<string, unknown>) {
    const { data } = await http.post('/pharmacy/dispensations', dispensationData);
    return data;
  }

  async function getLowStockAlerts() {
    const { data } = await http.get('/pharmacy/alerts/low-stock');
    return data;
  }

  async function getInventoryByArea() {
    const { data } = await http.get('/pharmacy/inventory/by-area');
    return data;
  }

  return { medications, loading, fetchMedications, dispenseMedication, getLowStockAlerts, getInventoryByArea };
});
