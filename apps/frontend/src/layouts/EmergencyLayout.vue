<script setup lang="ts">
import { RouterView, RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useEmergencyStore } from '@/stores/emergency.store';
import { onMounted } from 'vue';

const authStore = useAuthStore();
const emergencyStore = useEmergencyStore();
const router = useRouter();

onMounted(() => {
  emergencyStore.fetchOccupancy();
});

async function handleLogout() {
  await authStore.logout();
  router.push('/login');
}
</script>

<template>
  <div class="flex h-screen bg-slate-900">
    <!-- Narrow emergency sidebar -->
    <aside class="w-56 bg-red-950/50 border-r border-red-900/30 flex flex-col">
      <div class="p-4 border-b border-red-900/30">
        <h1 class="text-lg font-bold text-red-400">🚨 Emergencia 24h</h1>
        <p class="text-xs text-red-300/60 mt-1">INSITEZ</p>
      </div>

      <nav class="flex-1 p-3 space-y-1">
        <RouterLink
          to="/emergency"
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-200 hover:bg-red-900/30 transition-colors"
          active-class="!bg-red-900/50 !text-red-100"
        >
          🏥 Panel de Emergencia
        </RouterLink>
        <RouterLink
          to="/"
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-200/60 hover:bg-red-900/30 transition-colors"
        >
          📊 Dashboard
        </RouterLink>
      </nav>

      <!-- Occupancy indicator -->
      <div class="p-4 border-t border-red-900/30 space-y-2">
        <p class="text-xs text-red-300/60 uppercase tracking-wide">Ocupación</p>
        <div v-if="emergencyStore.occupancy" class="space-y-1">
          <div class="flex justify-between text-xs">
            <span class="text-red-200/80">Camillas</span>
            <span class="text-red-300">{{ (emergencyStore.occupancy as Record<string, Record<string, number>>).emergencyBeds?.occupied }}/{{ (emergencyStore.occupancy as Record<string, Record<string, number>>).emergencyBeds?.total }}</span>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-red-200/80">Observación</span>
            <span class="text-red-300">{{ (emergencyStore.occupancy as Record<string, Record<string, number>>).observationBeds?.occupied }}/{{ (emergencyStore.occupancy as Record<string, Record<string, number>>).observationBeds?.total }}</span>
          </div>
        </div>

        <button
          class="w-full mt-3 px-3 py-2 text-xs text-red-300/60 hover:text-red-300 hover:bg-red-900/30 rounded-lg transition-colors"
          @click="handleLogout"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>

    <main class="flex-1 overflow-auto">
      <RouterView />
    </main>
  </div>
</template>
