<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'vue-router';
import { ref, watch } from 'vue';
import { useUserProfile, useUpdateProfile } from '@/composables/useApi';

const authStore = useAuthStore();
const router = useRouter();
const activeTab = ref('personal');

// Data Hooks
const { data: profile, isLoading } = useUserProfile();
const updateProfileMutation = useUpdateProfile();

// Form State
const editForm = ref({
  firstName: '',
  lastName: '',
  identification: '',
  phone: '',
  specialty: '',
  avatarUrl: ''
});

// Sync form with profile data
watch(profile, (newProfile) => {
  if (newProfile) {
    editForm.value = {
      firstName: newProfile.firstName || '',
      lastName: newProfile.lastName || '',
      identification: newProfile.identification || '',
      phone: newProfile.phone || '',
      specialty: newProfile.specialty || '',
      avatarUrl: newProfile.avatarUrl || ''
    };
  }
}, { immediate: true });

const isSaving = ref(false);
const handleSave = async () => {
  isSaving.value = true;
  try {
    await updateProfileMutation.mutateAsync(editForm.value);
    // Optional: show a toast or success message
  } catch (error) {
    console.error('Error updating profile:', error);
  } finally {
    isSaving.value = false;
  }
};

function formatSpecialty(spec: string) {
  if (!spec) return 'General';
  return spec.replace(/_/g, ' ').toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());
}
</script>

<template>
  <div class="p-4 sm:p-8 max-w-7xl mx-auto h-full flex flex-col font-sans bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-500">
    
    <!-- Volver Switch -->
    <div class="mb-6">
      <button 
        @click="router.push('/')" 
        class="inline-flex items-center gap-3 text-slate-400 hover:text-blue-500 font-extrabold transition-colors group"
      >
        <div class="p-2.5 bg-white/5 backdrop-blur-md rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm border border-white/10 group-active:scale-95">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </div>
        <span>Volver al Dashboard</span>
      </button>
    </div>

    <!-- Header Banner -->
    <div class="relative bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2.5rem] p-10 overflow-hidden shadow-xl shadow-blue-500/20 shrink-0 mb-8 border border-blue-500/50">
      <div class="absolute right-0 top-0 w-80 h-80 bg-white/10 rounded-full blur-[80px] translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
      
      <div class="relative z-10 flex flex-col sm:flex-row items-center gap-8">
         <div class="w-32 h-32 shrink-0 rounded-[2rem] border-[6px] border-white/20 shadow-2xl flex items-center justify-center text-6xl font-extrabold text-white bg-white/10 backdrop-blur-xl overflow-hidden">
           <img v-if="profile?.avatarUrl" :src="profile.avatarUrl" class="w-full h-full object-cover" />
           <span v-else>{{ profile?.firstName?.[0] || 'U' }}</span>
         </div>
         <div class="text-center sm:text-left">
           <h1 class="text-[2.5rem] font-extrabold text-white tracking-tight leading-tight mb-3">
             {{ profile?.firstName }} {{ profile?.lastName }}
           </h1>
           <div class="flex flex-wrap items-center justify-center sm:justify-start gap-4">
             <span class="bg-blue-900/40 backdrop-blur-md text-blue-100 px-5 py-2 rounded-xl text-sm font-bold tracking-[0.2em] uppercase border border-white/10 shadow-inner">
               {{ profile?.role }}
             </span>
             <span v-if="profile?.specialty" class="bg-white/10 backdrop-blur-md text-white px-5 py-2 rounded-xl text-xs font-bold uppercase border border-white/10 shadow-inner">
               {{ formatSpecialty(profile.specialty) }}
             </span>
             <span class="text-blue-100/80 font-semibold flex items-center gap-2 bg-white/5 py-2 px-4 rounded-xl backdrop-blur-sm border border-white/5">
               <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg> 
               {{ profile?.email }}
             </span>
           </div>
         </div>
      </div>
    </div>

    <!-- Main Content Tabs -->
    <div class="flex flex-col lg:flex-row gap-8 flex-1 min-h-0">
      
      <!-- Tabs Sidebar -->
      <div class="w-full lg:w-[300px] shrink-0 space-y-3">
        <button 
          @click="activeTab = 'personal'" 
          :class="[activeTab === 'personal' ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30' : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 border border-slate-100 dark:border-slate-800']" 
          class="w-full flex items-center gap-4 px-6 py-5 rounded-[1.5rem] font-bold transition-all duration-300 transform hover:-translate-y-1"
        >
           <span class="text-xl">🧑‍⚕️</span> Perfil Institucional
        </button>
        <button 
          @click="activeTab = 'security'" 
          :class="[activeTab === 'security' ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30' : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 border border-slate-100 dark:border-slate-800']" 
          class="w-full flex items-center gap-4 px-6 py-5 rounded-[1.5rem] font-bold transition-all duration-300 transform hover:-translate-y-1"
        >
           <span class="text-xl">🔒</span> Seguridad
        </button>
      </div>

      <!-- Tab Content Area -->
      <div class="flex-1 bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 sm:p-12 shadow-[0_4px_30px_-5px_rgba(0,0,0,0.03)] border border-slate-50 dark:border-slate-800 overflow-y-auto custom-scrollbar relative transition-colors duration-500">
         
         <div v-if="isLoading" class="flex flex-col items-center justify-center h-64 text-slate-400 gap-4">
           <div class="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
           <p class="font-bold">Cargando perfil...</p>
         </div>

         <!-- Personal Tab -->
         <div v-else-if="activeTab === 'personal'" class="space-y-10 animate-fade-in-up">
           <div class="flex justify-between items-center">
             <h3 class="text-[1.75rem] font-extrabold text-slate-800 dark:text-white tracking-tight transition-colors">Datos de Identificación</h3>
             <span class="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1 rounded-full font-black uppercase tracking-widest">ID: {{ profile?.id }}</span>
           </div>
           
           <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div>
               <label class="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Nombres</label>
               <input v-model="editForm.firstName" type="text" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-semibold text-lg hover:bg-slate-100/50" />
             </div>
             <div>
               <label class="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Apellidos</label>
               <input v-model="editForm.lastName" type="text" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-semibold text-lg hover:bg-slate-100/50" />
             </div>
             <div>
               <label class="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Cédula de Identidad</label>
               <input v-model="editForm.identification" type="text" placeholder="V-00.000.000" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-semibold text-lg hover:bg-slate-100/50" />
             </div>
             <div>
               <label class="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Teléfono Institucional</label>
               <input v-model="editForm.phone" type="tel" placeholder="0412-0000000" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-semibold text-lg hover:bg-slate-100/50" />
             </div>

             <div v-if="profile?.role === 'MEDICO' || profile?.role === 'ENFERMERIA'" class="md:col-span-2">
               <label class="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Especialidad Asignada</label>
               <div class="relative">
                 <select v-model="editForm.specialty" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-semibold text-lg appearance-none cursor-pointer hover:bg-slate-100/50">
                    <option value="">Medicina General</option>
                    <option value="MEDICINA_INTERNA">Medicina Interna</option>
                    <option value="PEDIATRIA">Pediatría</option>
                    <option value="GINECOLOGIA">Ginecología</option>
                    <option value="CIRUGIA">Cirugía</option>
                 </select>
                 <div class="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
               </div>
             </div>

             <div class="md:col-span-2">
               <label class="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Correo Institucional (Solo Lectura)</label>
               <div class="relative">
                 <input type="email" :value="profile?.email" disabled class="w-full px-6 py-4 bg-slate-100 border border-slate-200 rounded-2xl text-slate-400 cursor-not-allowed font-semibold text-lg" />
                 <svg class="w-5 h-5 text-slate-400 absolute right-6 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
               </div>
               <p class="text-xs font-bold text-slate-400 mt-4 italic opacity-70 italic tracking-tight">
                 * Tus credenciales están vinculadas a la Active Directory de la institución para garantizar la integridad de los datos clínicos.
               </p>
             </div>
           </div>
           
           <div class="flex justify-end pt-8 border-t border-slate-100">
             <button @click="handleSave" :disabled="isSaving" class="px-10 py-5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-black text-lg rounded-[2rem] shadow-2xl shadow-blue-500/20 transition-all flex items-center gap-4 disabled:opacity-50">
               <span v-if="isSaving">Sincronizando...</span>
               <span v-else>Guardar Perfil Maestro</span>
               <span v-if="!isSaving">🚀</span>
             </button>
           </div>
         </div>

         <!-- Security Tab -->
         <div v-else-if="activeTab === 'security'" class="space-y-10 animate-fade-in-up">
           <h3 class="text-[1.75rem] font-extrabold text-slate-800 tracking-tight">Seguridad Institucional</h3>
           
           <div class="p-10 bg-gradient-to-br from-slate-900 to-indigo-950 rounded-[3rem] border border-white/10 flex items-center justify-between gap-8 shadow-2xl relative overflow-hidden group">
              <div class="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div class="relative z-10">
                <h4 class="font-black text-white text-xl mb-3">Doble Factor de Autenticación (2FA)</h4>
                <p class="text-sm font-bold text-blue-200/60 max-w-md leading-relaxed">Blindamos tu cuenta con protocolos de seguridad de grado militar para la protección de expedientes sensibles.</p>
              </div>
              <button class="relative z-10 shrink-0 px-10 py-4 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white font-black rounded-2xl border border-white/20 transition-all transform hover:-translate-y-1">
                CONFIGURAR
              </button>
           </div>

           <div class="space-y-8">
             <div class="flex items-center gap-4 mb-6">
                <div class="h-px bg-slate-100 flex-1"></div>
                <span class="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Cambiar Contraseña</span>
                <div class="h-px bg-slate-100 flex-1"></div>
             </div>
             
             <div class="grid gap-8 max-w-2xl">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div class="space-y-3">
                    <label class="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Nueva Contraseña</label>
                    <input type="password" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-semibold" />
                  </div>
                  <div class="space-y-3">
                    <label class="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Confirmar Contraseña</label>
                    <input type="password" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-semibold" />
                  </div>
                </div>
                <button class="py-5 bg-slate-900 hover:bg-black text-white font-black rounded-2xl shadow-xl transition-all active:scale-95 tracking-widest">
                  ACTUALIZAR CREDENCIALES
                </button>
             </div>
           </div>
         </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #f1f5f9;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #e2e8f0;
}

.animate-fade-in-up {
  animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
