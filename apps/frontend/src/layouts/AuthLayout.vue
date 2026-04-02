<script setup lang="ts">
import { RouterView } from 'vue-router';
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-primary-900 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-white">🏥 INSITEZ</h1>
        <p class="text-slate-400 mt-2">Sistema de Gestión Hospitalaria</p>
        <p class="text-xs text-slate-500">UNELLEZ VPDR</p>
      </div>
      <RouterView />
    </div>
  </div>
</template>
