<template>
  <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none w-80">
    <TransitionGroup name="notification">
      <div 
        v-for="n in notifications" 
        :key="n.id"
        class="pointer-events-auto bg-slate-900/90 backdrop-blur-lg border border-slate-700/50 rounded-xl p-4 shadow-2xl flex gap-3 items-start transform transition-all duration-300"
      >
        <div :class="typeClass(n.type)" class="p-2 rounded-lg shrink-0">
          <span v-if="n.type === 'success'">✅</span>
          <span v-else-if="n.type === 'error'">❌</span>
          <span v-else-if="n.type === 'warning'">⚠️</span>
          <span v-else>ℹ️</span>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-white font-semibold text-sm truncate">{{ n.title }}</p>
          <p class="text-slate-400 text-xs mt-1 leading-relaxed">{{ n.message }}</p>
        </div>
        <button @click="removeNotification(n.id)" class="text-slate-500 hover:text-slate-300 transition-colors">
          ✕
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { useNotifications } from '../composables/useNotifications';

const { notifications, removeNotification } = useNotifications();

function typeClass(type: string) {
  switch (type) {
    case 'success': return 'bg-emerald-500/20 text-emerald-400';
    case 'error': return 'bg-red-500/20 text-red-400';
    case 'warning': return 'bg-amber-500/20 text-amber-400';
    default: return 'bg-blue-500/20 text-blue-400';
  }
}
</script>

<style scoped>
.notification-enter-from {
  opacity: 0;
  transform: translateX(100%);
}
.notification-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
