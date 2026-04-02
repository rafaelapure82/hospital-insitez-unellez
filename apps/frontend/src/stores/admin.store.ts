import { defineStore } from 'pinia';
import { ref } from 'vue';
import { http } from '@/lib/http';

export const useAdminStore = defineStore('admin', () => {
  const dashboardStats = ref<Record<string, unknown> | null>(null);
  const loading = ref(false);

  async function fetchDashboardStats() {
    loading.value = true;
    try {
      const { data } = await http.get('/administrative/dashboard');
      dashboardStats.value = data;
    } finally {
      loading.value = false;
    }
  }

  async function fetchAvalLetters(status?: string) {
    const { data } = await http.get('/administrative/aval-letters', { params: { status } });
    return data;
  }

  async function createAvalLetter(letterData: Record<string, unknown>) {
    const { data } = await http.post('/administrative/aval-letters', letterData);
    return data;
  }

  async function fetchReimbursements(status?: string) {
    const { data } = await http.get('/administrative/reimbursements', { params: { status } });
    return data;
  }

  async function createReimbursement(reimbData: Record<string, unknown>) {
    const { data } = await http.post('/administrative/reimbursements', reimbData);
    return data;
  }

  return { dashboardStats, loading, fetchDashboardStats, fetchAvalLetters, createAvalLetter, fetchReimbursements, createReimbursement };
});
