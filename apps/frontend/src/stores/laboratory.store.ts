import { defineStore } from 'pinia';
import { ref } from 'vue';
import { http } from '@/lib/http';

export const useLaboratoryStore = defineStore('laboratory', () => {
  const pendingOrders = ref<unknown[]>([]);
  const loading = ref(false);

  async function fetchPendingOrders() {
    loading.value = true;
    try {
      const { data } = await http.get('/laboratory/orders/pending');
      pendingOrders.value = data;
    } finally {
      loading.value = false;
    }
  }

  async function createOrder(orderData: Record<string, unknown>) {
    const { data } = await http.post('/laboratory/orders', orderData);
    return data;
  }

  async function recordSampleCollection(orderId: string) {
    const { data } = await http.put(`/laboratory/orders/${orderId}/sample-collected`);
    return data;
  }

  async function addResults(orderId: string, results: unknown[]) {
    const { data } = await http.post(`/laboratory/orders/${orderId}/results`, { results });
    return data;
  }

  async function getPatientOrders(patientId: string) {
    const { data } = await http.get(`/laboratory/orders/patient/${patientId}`);
    return data;
  }

  return { pendingOrders, loading, fetchPendingOrders, createOrder, recordSampleCollection, addResults, getPatientOrders };
});
