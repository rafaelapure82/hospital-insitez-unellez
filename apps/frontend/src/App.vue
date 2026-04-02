<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import { useSocket } from '@/composables/useSocket';
import { useNotifications } from '@/composables/useNotifications';
import { useAuthStore } from '@/stores/auth.store';
import { useDark } from '@vueuse/core';
import NotificationCenter from '@/components/NotificationCenter.vue';

useDark(); // Initializes the global .dark class on <html>

const { socket } = useSocket();
const { addNotification } = useNotifications();
const authStore = useAuthStore();

onMounted(() => {
  if (socket) {
    // 1. Notificación para Farmacia
    socket.on('prescriptionCreated', (dispensation: any) => {
      if (authStore.user?.role === 'FARMACIA' || authStore.user?.role === 'ADMIN') {
        addNotification({
          title: '💊 Nueva Receta Recibida',
          message: `Pendiente: ${dispensation.medication?.name} para ${dispensation.patient?.firstName} ${dispensation.patient?.lastName}`,
          type: 'info',
          duration: 10000,
        });
      }
    });

    // 2. Notificación para Médicos (Laboratorio)
    socket.on('labOrderUpdated', (order: any) => {
      const isMyOrder = authStore.user?.id === order.orderingDoctorId;
      if (isMyOrder || authStore.user?.role === 'ADMIN') {
        addNotification({
          title: '🔬 Resultado de Laboratorio',
          message: `La orden ${order.orderNumber} de ${order.patient?.firstName} ${order.patient?.lastName} está LISTA.`,
          type: 'success',
          duration: 8000,
        });
      }
    });
  }
});
</script>

<template>
  <RouterView />
  <NotificationCenter />
</template>

