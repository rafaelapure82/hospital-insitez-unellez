<template>
  <div class="min-h-screen bg-slate-900 flex items-center justify-center">
    <div class="text-center">
      <h1 class="text-6xl font-bold text-slate-600 mb-4">404</h1>
      <p class="text-xl text-slate-400 mb-8">Página no encontrada</p>
      <RouterLink to="/" class="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors">
        Volver al Dashboard
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>
