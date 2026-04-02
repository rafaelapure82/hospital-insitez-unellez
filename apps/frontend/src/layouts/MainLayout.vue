<script setup lang="ts">
import { RouterView, RouterLink, useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { computed, ref } from 'vue';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const isSidebarOpen = ref(true);

const navItems = computed(() => {
  const items = [
    { name: 'Dashboard', path: '/', icon: '📊' },
    { name: 'Pacientes', path: '/patients', icon: '👥' },
    { name: 'Citas', path: '/appointments', icon: '📅' },
    { name: 'Emergencia', path: '/emergency', icon: '🚨' },
    { name: 'Farmacia', path: '/pharmacy', icon: '💊' },
    { name: 'Laboratorio', path: '/laboratory', icon: '🔬' },
    { name: 'Administración', path: '/admin', icon: '⚙️', roles: ['ADMIN', 'ADMINISTRATIVO'] },
    { name: 'Usuarios', path: '/users', icon: '🔐', roles: ['ADMIN'] },
  ];

  return items.filter(item => {
    if (!item.roles) return true;
    const userRole = (authStore.user?.role ?? '').toUpperCase();
    return item.roles.some(r => r.toUpperCase() === userRole);
  });
});

const currentRouteName = computed(() => {
  const current = navItems.value.find(item => item.path === route.path);
  return current ? current.name : 'Sistema';
});

async function handleLogout() {
  await authStore.logout();
  router.push('/login');
}
</script>

<template>
  <div class="flex h-screen bg-[#f8f9fc] font-sans overflow-hidden selection:bg-blue-200 text-slate-900 relative">
    
    <!-- DYNAMIC BACKGROUND BLOBS -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 rounded-full blur-[120px] animate-pulse"></div>
      <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-400/10 rounded-full blur-[120px] animate-pulse [animation-delay:2s]"></div>
      <div class="absolute top-[20%] right-[-5%] w-[30%] h-[30%] bg-emerald-400/10 rounded-full blur-[100px] animate-pulse [animation-delay:4s]"></div>
    </div>

    <!-- Premium Floating Left Sidebar -->
    <aside 
      class="bg-blue-600 m-5 rounded-[2.5rem] shadow-[0_20px_50px_rgba(37,_99,_235,_0.2)] flex flex-col relative z-20 overflow-hidden transition-all duration-500 ease-in-out"
      :class="[isSidebarOpen ? 'w-[280px]' : 'w-[100px]']"
    >
      <!-- Background subtle pattern -->
      <div class="absolute inset-0 bg-white/5 pointer-events-none" style="background-image: radial-gradient(circle at top right, rgba(255,255,255,0.15), transparent 50%);"></div>

      <!-- Logo Area -->
      <div class="p-8 pb-4 relative z-10 flex items-center justify-center overflow-hidden">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-xl shrink-0">
            <svg class="w-8 h-8 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
          </div>
          <h1 v-if="isSidebarOpen" class="text-3xl font-black text-white tracking-tighter animate-in fade-in slide-in-from-left-4 duration-500">Insitez</h1>
        </div>
      </div>

      <!-- Navigation Menu -->
      <nav class="flex-1 px-4 py-8 space-y-3 relative z-10 overflow-y-auto custom-scrollbar no-scrollbar">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-4 px-5 py-4 rounded-[1.5rem] text-sm font-bold transition-all duration-300 group relative"
          :class="[
            $route.path === item.path 
              ? 'bg-white text-blue-600 shadow-xl transform scale-[1.03]' 
              : 'text-blue-100 hover:bg-white/15 hover:text-white'
          ]"
        >
          <span class="text-2xl transition-transform duration-300 group-hover:rotate-12 group-hover:scale-125" 
                :class="$route.path === item.path ? 'opacity-100 scale-110' : 'opacity-80'">
            {{ item.icon }}
          </span>
          <span v-if="isSidebarOpen" class="whitespace-nowrap transition-all duration-300">{{ item.name }}</span>
          
          <!-- Active Indicator dot -->
          <div v-if="$route.path === item.path" class="absolute left-0 w-1.5 h-6 bg-blue-600 rounded-r-full -translate-x-5"></div>
        </RouterLink>

        <!-- Profile Link -->
        <RouterLink
          to="/profile"
          class="flex items-center gap-4 px-5 py-4 rounded-[1.5rem] text-sm font-bold transition-all duration-300 group mt-12 border border-white/10"
          :class="[
            $route.path === '/profile' 
              ? 'bg-white text-blue-600 shadow-xl' 
              : 'text-blue-100 hover:bg-white/15 hover:text-white'
          ]"
        >
          <span class="text-2xl opacity-80 group-hover:scale-125 transition-transform">👤</span>
          <span v-if="isSidebarOpen">Mi Perfil</span>
        </RouterLink>
      </nav>

      <!-- Bottom Action Area (Toggle & Logout) -->
      <div class="p-6 relative z-10 space-y-4">
        <button 
          @click="isSidebarOpen = !isSidebarOpen"
          class="w-full h-10 flex items-center justify-center bg-blue-700/30 hover:bg-blue-700/50 rounded-xl text-blue-200 transition-colors"
        >
          <span class="text-xl">{{ isSidebarOpen ? '◀' : '▶' }}</span>
        </button>
        <button
          @click="handleLogout"
          class="w-full flex items-center justify-center gap-3 px-5 py-4 bg-rose-500/10 hover:bg-rose-500 text-white rounded-[1.5rem] transition-all duration-300 group shadow-inner border border-rose-400/20"
        >
          <svg class="w-6 h-6 text-rose-300 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span v-if="isSidebarOpen" class="font-extrabold">Salir</span>
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <main class="flex-1 h-screen flex flex-col relative z-10">
      <!-- GLOBAL NAVBAR -->
      <header class="h-20 px-8 flex items-center justify-between border-b border-slate-200/60 bg-white/70 backdrop-blur-md sticky top-0 z-30">
        <div class="flex items-center gap-4">
          <div class="hidden lg:flex items-center gap-2 text-sm font-bold text-slate-400">
            <router-link to="/" class="hover:text-blue-600 transition-colors">Insitez</router-link>
            <span>/</span>
            <span class="text-blue-600">{{ currentRouteName }}</span>
          </div>
        </div>

        <!-- Quick Search & Actions -->
        <div class="flex items-center gap-6">
          <div class="relative hidden sm:block">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <input type="text" placeholder="Búsqueda rápida..." class="bg-slate-100 border-none rounded-2xl pl-12 pr-4 py-2.5 text-sm w-64 focus:ring-2 focus:ring-blue-500 transition-all outline-none" />
          </div>

          <div class="flex items-center gap-3 border-l border-slate-200 pl-6">
            <div class="text-right hidden sm:block">
              <p class="text-sm font-black text-slate-800 leading-none">{{ authStore.fullName }}</p>
              <p class="text-[10px] font-bold text-blue-600 uppercase tracking-tighter mt-1">{{ authStore.user?.role }}</p>
            </div>
            <div @click="router.push('/profile')" class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black shadow-lg cursor-pointer transform hover:scale-105 active:scale-95 transition-all">
              {{ authStore.user?.firstName?.[0] }}
            </div>
          </div>
        </div>
      </header>
      
      <!-- Content Container -->
      <div class="flex-1 overflow-y-auto px-4 sm:px-8 py-8 custom-scrollbar relative flex flex-col">
        <div class="flex-1 min-h-0">
          <RouterView />
        </div>

        <!-- PREMIUM FOOTER -->
        <footer class="mt-12 py-8 border-t border-slate-200/60 text-center space-y-4">
          <div class="flex items-center justify-center gap-8 text-xs font-bold text-slate-400">
            <a href="#" class="hover:text-blue-600 transition-colors">Privacidad</a>
            <a href="#" class="hover:text-blue-600 transition-colors">Soporte Técnico</a>
            <a href="#" class="hover:text-blue-600 transition-colors">Documentación</a>
          </div>
          <p class="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">© 2024 INSITEZ HOSPITAL • SISTEMA DE GESTIÓN AVANZADA</p>
        </footer>
      </div>
    </main>

  </div>
</template>

<style>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(59, 130, 246, 0.1);
  border-radius: 20px;
}
.custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background-color: rgba(59, 130, 246, 0.2);
}

@keyframes pulse {
  0%, 100% { opacity: 0.1; transform: scale(1); }
  50% { opacity: 0.2; transform: scale(1.1); }
}

.animate-pulse {
  animation: pulse 8s infinite ease-in-out;
}
</style>
