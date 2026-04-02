<script setup lang="ts">
import { useDashboardStats, useBedOccupancy, useLowStockAlerts, useActiveEmergencies, useUpdateEmergencyData, useStaff } from '@/composables/useApi';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'vue-router';
import { ref, computed } from 'vue';
import { Sun, Moon, LogOut, Bell } from 'lucide-vue-next';
import { useDark, useToggle } from '@vueuse/core';

const authStore = useAuthStore();
const router = useRouter();

const isDark = useDark();
const toggleDark = useToggle(isDark);

const { data: stats, isLoading: statsLoading } = useDashboardStats();
const { data: occupancy } = useBedOccupancy();
const { data: lowStock } = useLowStockAlerts();
const { data: activeEmergencies } = useActiveEmergencies();

// Emergency Management
const selectedEmergency = ref<any>(null);
const assignmentForm = ref({
  status: '',
  doctorId: '',
  nurseId: '',
  initialAssessment: '',
  vitalSigns: { ta: '', fc: '', fr: '', temp: '', spo2: '' }
});

const { data: doctors } = useStaff('MEDICO');
const { data: nurses } = useStaff('ENFERMERIA');
const updateDataMutation = useUpdateEmergencyData();

function openQuickManage(em: any) {
  selectedEmergency.value = em;
  assignmentForm.value = {
    status: em.status || '',
    doctorId: em.attendingDoctorId || '',
    nurseId: em.attendingNurseId || '',
    initialAssessment: em.initialAssessment || '',
    vitalSigns: em.vitalSigns || { ta: '', fc: '', fr: '', temp: '', spo2: '' }
  };
}

async function handleQuickSave() {
  if (!selectedEmergency.value) return;
  
  await updateDataMutation.mutateAsync({
    id: selectedEmergency.value.id,
    status: assignmentForm.value.status as any,
    doctorId: assignmentForm.value.doctorId || undefined,
    nurseId: assignmentForm.value.nurseId || undefined,
    initialAssessment: assignmentForm.value.initialAssessment || undefined,
    vitalSigns: assignmentForm.value.vitalSigns
  });
  
  selectedEmergency.value = null;
}

async function handleLogout() {
  await authStore.logout();
  router.push('/login');
}

const statCards = computed(() => {
  const items = [
    { key: 'totalPatients', label: 'Pacientes', icon: '👥', bgColor: 'bg-blue-100 text-blue-600', route: '/patients' },
    { key: 'totalAppointments', label: 'Consulta', icon: '🩺', bgColor: 'bg-teal-100 text-teal-600', route: '/appointments' },
    { key: 'totalMedications', label: 'Farmacia', icon: '💊', bgColor: 'bg-indigo-100 text-indigo-600', route: '/pharmacy' },
    { key: 'labOrders', label: 'Laboratorio', icon: '🔬', bgColor: 'bg-rose-100 text-rose-600', route: '/laboratory' },
    { key: 'avalLetters', label: 'Cartas', icon: '📋', bgColor: 'bg-amber-100 text-amber-600', route: '/admin' },
  ];

  const userRole = (authStore.user?.role ?? '').toUpperCase();
  if (userRole === 'ADMIN') {
    items.push({ key: 'users', label: 'Usuarios', icon: '🔐', bgColor: 'bg-purple-100 text-purple-600', route: '/users' });
  }

  return items;
});
</script>

<template>
  <div class="flex flex-col xl:flex-row gap-8 h-full">
    
    <!-- Left Main Column -->
    <div class="flex-1 flex flex-col gap-8 min-w-0">
      
      <!-- Welcome Banner -->
      <div class="relative bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2rem] p-8 sm:p-10 overflow-hidden shadow-lg shadow-blue-500/20">
        <!-- Decoration -->
        <div class="absolute right-0 bottom-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/4 translate-y-1/4 pointer-events-none"></div>
        <div class="absolute right-32 top-0 w-40 h-40 bg-indigo-400/20 rounded-full blur-2xl -translate-y-1/2 pointer-events-none"></div>
        
        <div class="relative z-10 flex items-center justify-between">
          <div class="max-w-xl">
            <h2 class="text-3xl sm:text-[2.2rem] font-extrabold text-white mb-3 tracking-tight leading-tight">
              Bienvenido, Dr. <span class="text-blue-100">{{ authStore.user?.lastName || authStore.user?.firstName || 'Médico' }}</span>
            </h2>
            <p class="text-blue-100/90 font-medium text-lg flex items-center gap-3">
              Que tengas un excelente día de trabajo clínico.
              <span class="bg-amber-400 text-amber-900 text-[10px] px-2 py-1 rounded-full font-black uppercase tracking-tighter animate-bounce shadow-lg shadow-amber-500/20">¡Nuevas funciones activas! ✨</span>
            </p>
          </div>
          <!-- Optional Banner Illustration placeholder -->
          <div class="hidden md:block w-48 h-32 bg-[url('/images/doctor_login.png')] bg-cover bg-center rounded-2xl opacity-90 mix-blend-luminosity shadow-2xl skew-y-3 transform rotate-3"></div>
        </div>
      </div>

      <!-- Report Stats -->
      <div>
        <div class="flex items-center justify-between mb-5 px-2">
          <h3 class="text-[1.35rem] font-bold text-slate-800 dark:text-white transition-colors duration-500">Reporte</h3>
          <div class="flex items-center gap-1 text-sm font-bold text-slate-400 dark:text-slate-300 bg-white dark:bg-slate-800 px-4 py-2 rounded-full shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <span>Este mes</span>
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
          <!-- Stat Card -->
          <div 
            v-for="card in statCards" 
            :key="card.key" 
            @click="card.route ? router.push(card.route) : null"
            class="bg-white dark:bg-slate-900 rounded-[1.5rem] p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] border border-slate-50 dark:border-slate-800 flex flex-col items-center justify-center text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer group"
          >
            <div :class="['w-16 h-16 rounded-[1.2rem] flex items-center justify-center mb-5 text-3xl shadow-sm transition-transform group-hover:scale-110', card.bgColor]">
              {{ card.icon }}
            </div>
            <p class="text-sm font-bold text-slate-400 dark:text-slate-300 mb-1 leading-tight">{{ card.label }}</p>
            <p class="text-2xl font-extrabold text-slate-800 dark:text-white transition-colors duration-500">
              {{ statsLoading ? '—' : ((stats as Record<string, number>)?.[card.key] ?? 0) }}
            </p>
          </div>
        </div>
      </div>

      <!-- Live Emergencies Feed -->
      <div class="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-[0_4px_30px_-5px_rgba(0,0,0,0.03)] border border-slate-50 dark:border-slate-800 flex-1 flex flex-col h-[400px] transition-all duration-500">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-[1.35rem] font-extrabold text-slate-800 dark:text-white flex items-center gap-4 transition-colors duration-500">
            Emergencias en Curso
            <span class="flex h-3.5 w-3.5 relative">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
            </span>
          </h3>
          <div class="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl text-sm font-bold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 shadow-sm transition-colors duration-500">
             Total: {{ (activeEmergencies as any[])?.length || 0 }}
          </div>
        </div>
         
         <div class="flex-1 overflow-y-auto custom-scrollbar pr-3 space-y-4">
           <div v-if="!(activeEmergencies as any[])?.length" class="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-400 font-bold border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
             <span class="text-2xl mb-2">🩺</span>
             No hay pacientes en emergencia
           </div>
           
           <div v-for="em in (activeEmergencies as any[])" :key="em.id" 
                @click="openQuickManage(em)"
                class="flex items-center gap-5 p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 hover:border-blue-200 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer shadow-sm relative overflow-hidden">
             
             <!-- Triage Badge -->
             <div :class="[
               'w-[3.5rem] h-[3.5rem] rounded-[1.2rem] flex items-center justify-center text-white shrink-0 shadow-lg font-extrabold text-xl font-mono transform group-hover:scale-110 transition-transform duration-300',
               em.triageLevel === 'NIVEL_1_RESUCITACION' ? 'bg-gradient-to-br from-red-500 to-rose-700 shadow-red-500/30' :
               em.triageLevel === 'NIVEL_2_EMERGENCIA' ? 'bg-gradient-to-br from-orange-500 to-red-500 shadow-orange-500/30' :
               em.triageLevel === 'NIVEL_3_URGENCIA' ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/30' : 'bg-gradient-to-br from-emerald-400 to-teal-600 shadow-emerald-500/30'
             ]">
               {{ typeof em.triageLevel === 'string' ? em.triageLevel.replace('NIVEL_', '').charAt(0) : 'E' }}
             </div>
             
             <div class="flex-1 min-w-0">
               <div class="flex justify-between items-center mb-1 border-b border-transparent">
                 <h4 class="font-extrabold text-slate-800 dark:text-white text-lg truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all duration-500">
                   {{ em.patient?.firstName || 'Paciente' }} {{ em.patient?.lastName || '' }} 
                   <span class="text-slate-400 text-sm font-medium ml-1">({{ em.patient?.cedula }})</span>
                 </h4>
               </div>
               <p class="text-sm font-semibold text-slate-500 dark:text-slate-400 truncate mb-1 transition-colors"><span class="text-rose-500 font-bold mr-1">Razón:</span> {{ em.chiefComplaint }}</p>
               
               <!-- Clinical Summary Tags -->
               <div v-if="em.vitalSigns" class="flex gap-2">
                  <span v-if="em.vitalSigns.ta" class="text-[0.65rem] font-bold bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md border border-blue-100 dark:border-blue-800">{{ em.vitalSigns.ta }}</span>
                  <span v-if="em.vitalSigns.temp" class="text-[0.65rem] font-bold bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-md border border-amber-100 dark:border-amber-800">{{ em.vitalSigns.temp }}°C</span>
                  <span v-if="em.vitalSigns.spo2" class="text-[0.65rem] font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-800">{{ em.vitalSigns.spo2 }}%</span>
               </div>
             </div>

             <!-- Status & Action -->
             <div class="flex flex-col items-end gap-2 shrink-0">
               <div class="flex items-center gap-3">
                 <span class="text-xs font-black tracking-wider text-slate-500 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg uppercase shadow-inner border border-slate-100 dark:border-slate-700">{{ new Date(em.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }}</span>
                 <span class="text-[0.7rem] font-extrabold px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm"
                       :class="[
                         em.status === 'EN_OBSERVACION' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800' :
                         em.status === 'INGRESADO' ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-800' : 
                         em.status === 'EN_ATENCION' ? 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                       ]">
                   {{ em.status.replace('_', ' ') }}
                 </span>
               </div>
               <div class="text-slate-300 dark:text-slate-500 group-hover:text-blue-500 transition-colors mt-1 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-1.5 rounded-lg">
                 <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
               </div>
             </div>
           </div>
         </div>
      </div>

      <!-- Quick Management Modal Overlay -->
      <Transition name="modal">
        <div v-if="selectedEmergency" class="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 dark:bg-slate-950/70 backdrop-blur-md">
          <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">
            <!-- Modal Header -->
            <div class="p-8 pb-4 border-b border-slate-50 dark:border-slate-800 flex justify-between items-start bg-slate-50/50 dark:bg-slate-800/30">
              <div>
                <div class="flex items-center gap-3 mb-2">
                  <h3 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Gestión de Paciente</h3>
                  <span class="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100 dark:border-blue-800">ID: #{{ selectedEmergency.id.slice(0,8) }}</span>
                </div>
                <p class="text-slate-500 dark:text-slate-400 font-bold text-lg">{{ selectedEmergency.patient?.firstName }} {{ selectedEmergency.patient?.lastName }} <span class="text-slate-400 font-medium">({{ selectedEmergency.patient?.cedula }})</span></p>
              </div>
              <button @click="selectedEmergency = null" class="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl text-slate-400 hover:text-rose-500 transition-all shadow-sm">
                <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <!-- Modal Body -->
            <div class="p-8 overflow-y-auto custom-scrollbar space-y-8 flex-1">
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <!-- Status & Staff -->
                <div class="space-y-6">
                  <div class="space-y-2">
                    <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Estado de Emergencia</label>
                    <select v-model="assignmentForm.status" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-5 py-4 text-slate-700 dark:text-slate-100 font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none">
                      <option value="INGRESADO">Ingresado / En Sala</option>
                      <option value="EN_TRIAGE">En Triage</option>
                      <option value="EN_ATENCION">En Atención Médica</option>
                      <option value="EN_OBSERVACION">Pasar a Observación</option>
                      <option value="REFERIDO">Referido a Especialista</option>
                      <option value="ALTA">Alta Médica</option>
                    </select>
                  </div>

                  <div class="space-y-2">
                    <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Médico Asignado</label>
                    <select v-model="assignmentForm.doctorId" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-5 py-4 text-slate-700 dark:text-slate-100 font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none">
                      <option value="">Seleccionar Médico</option>
                      <option v-for="d in doctors" :key="d.id" :value="d.id">{{ d.firstName }} {{ d.lastName }}</option>
                    </select>
                  </div>

                  <div class="space-y-2">
                    <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Enfermería</label>
                    <select v-model="assignmentForm.nurseId" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-5 py-4 text-slate-700 dark:text-slate-100 font-bold focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all appearance-none">
                      <option value="">Seleccionar Enfermero/a</option>
                      <option v-for="n in nurses" :key="n.id" :value="n.id">{{ n.firstName }} {{ n.lastName }}</option>
                    </select>
                  </div>
                </div>

                <!-- Clinical Data -->
                <div class="space-y-6">
                   <div class="space-y-3">
                     <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Signos Vitales</label>
                     <div class="grid grid-cols-2 gap-3">
                       <div class="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                         <span class="text-[10px] font-black text-slate-400 uppercase block mb-1">T.A</span>
                         <input v-model="assignmentForm.vitalSigns.ta" type="text" placeholder="120/80" class="w-full bg-transparent font-bold text-slate-700 dark:text-slate-100 outline-none" />
                       </div>
                       <div class="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                         <span class="text-[10px] font-black text-slate-400 uppercase block mb-1">F.C (LPM)</span>
                         <input v-model="assignmentForm.vitalSigns.fc" type="text" placeholder="72" class="w-full bg-transparent font-bold text-slate-700 dark:text-slate-100 outline-none" />
                       </div>
                       <div class="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                         <span class="text-[10px] font-black text-slate-400 uppercase block mb-1">T° (°C)</span>
                         <input v-model="assignmentForm.vitalSigns.temp" type="text" placeholder="36.5" class="w-full bg-transparent font-bold text-slate-700 dark:text-slate-100 outline-none" />
                       </div>
                       <div class="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                         <span class="text-[10px] font-black text-slate-400 uppercase block mb-1">SpO2 (%)</span>
                         <input v-model="assignmentForm.vitalSigns.spo2" type="text" placeholder="98" class="w-full bg-transparent font-bold text-slate-700 dark:text-slate-100 outline-none" />
                       </div>
                     </div>
                   </div>

                   <div class="space-y-2">
                      <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Evaluación Inicial</label>
                      <textarea v-model="assignmentForm.initialAssessment" rows="4" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-5 py-4 text-slate-700 dark:text-slate-100 font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all resize-none" placeholder="Registrar hallazgos..."></textarea>
                   </div>
                </div>
              </div>

              <!-- Navigation Actions -->
              <div class="pt-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between gap-4">
                 <button @click="router.push(`/patients/${selectedEmergency.patientId}`)" class="flex items-center gap-3 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-extrabold px-6 py-4 rounded-2xl transition-all group">
                   <svg class="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z" /></svg>
                   Ver Historia Completa
                 </button>

                 <div class="flex gap-3">
                   <button @click="selectedEmergency = null" class="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 font-extrabold px-6 py-4 rounded-2xl transition-all border border-slate-200 dark:border-slate-700">Cancelar</button>
                   <button @click="handleQuickSave" :disabled="updateDataMutation.isPending.value" class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-blue-500/20 hover:shadow-2xl hover:-translate-y-0.5 transition-all disabled:opacity-50 min-w-[160px]">
                     {{ updateDataMutation.isPending.value ? 'Guardando...' : 'Guardar Cambios' }}
                   </button>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>

    </div>

    <!-- Right Sidebar Profile Panel -->
    <div class="w-full xl:w-[360px] shrink-0 bg-white dark:bg-slate-900 rounded-[2.5rem] py-10 px-8 shadow-[0_4px_25px_-5px_rgba(0,0,0,0.03)] border border-slate-50 dark:border-slate-800 flex flex-col gap-10 overflow-y-auto custom-scrollbar transition-all duration-500">
      
      <!-- My Profile Header -->
      <div class="flex flex-col items-center relative">
        <div class="flex w-full justify-between items-center mb-6 absolute top-0">
          <h3 class="text-lg font-extrabold text-slate-800 dark:text-white transition-colors duration-500">Mi Perfil</h3>
          <div class="flex items-center gap-2">
            <!-- Theme Toggle -->
            <button 
              @click="toggleDark()" 
              class="flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-500 border"
              :class="isDark ? 'bg-slate-800 text-amber-400 border-slate-700 hover:bg-slate-700' : 'bg-white text-slate-400 border-slate-100 hover:border-indigo-200 hover:text-indigo-600 shadow-sm'"
            >
              <component :is="isDark ? Moon : Sun" class="w-3.5 h-3.5" />
              <span>{{ isDark ? 'Oscuro' : 'Claro' }}</span>
            </button>

            <!-- Notifications -->
            <button class="text-slate-400 hover:text-blue-600 transition-colors bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-2.5 rounded-xl">
              <Bell class="w-[1.15rem] h-[1.15rem] stroke-[2.5px]" />
            </button>
            <!-- Logout -->
            <button @click="handleLogout" title="Cerrar Sessión" class="text-slate-400 hover:text-red-500 transition-colors bg-slate-50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 p-2.5 rounded-xl">
              <LogOut class="w-[1.15rem] h-[1.15rem] stroke-[2.5px]" />
            </button>
          </div>
        </div>
        
        <div @click="router.push('/profile')" class="mt-14 relative group cursor-pointer" title="Ir a Configuración de Perfil">
          <div class="absolute inset-0 bg-blue-400 rounded-full blur-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <div class="w-32 h-32 rounded-full border-[6px] border-white dark:border-slate-800 shadow-xl flex items-center justify-center text-5xl font-extrabold text-white bg-gradient-to-br from-blue-400 to-indigo-600 relative z-10 overflow-hidden transform transition-transform group-hover:scale-105">
            {{ authStore.user?.firstName?.[0] ?? '?' }}
          </div>
          <!-- Edit badge -->
          <div class="absolute bottom-2 right-2 bg-white dark:bg-slate-900 rounded-full p-2 shadow-sm text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity z-20 border border-slate-100 dark:border-slate-800">
             <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
          </div>
        </div>
        
        <h4 class="text-[1.3rem] font-extrabold text-slate-800 dark:text-white mt-6 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer" @click="router.push('/profile')">{{ authStore.fullName || 'Usuario' }}</h4>
        <p class="text-blue-600 dark:text-blue-400 font-bold text-xs tracking-wider uppercase bg-blue-50 dark:bg-blue-900/40 px-4 py-1.5 rounded-full mt-2 transition-colors">{{ authStore.user?.role || 'Médico' }}</p>
      </div>

      <hr class="border-slate-100 dark:border-slate-800" />

      <!-- Occupancy Widget -->
      <div>
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-[1.1rem] font-extrabold text-slate-800 dark:text-white transition-colors duration-500">Ocupación</h3>
          <span class="text-[10px] uppercase font-bold text-white bg-rose-500 px-2.5 py-1.5 rounded-lg shadow-sm animate-pulse">En vivo</span>
        </div>
        
        <div class="space-y-4" v-if="occupancy">
          <div class="bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-50 dark:hover:bg-slate-700/50 rounded-2xl p-5 flex items-center justify-between border border-slate-100 dark:border-slate-800 hover:border-blue-100 dark:hover:border-blue-900 transition-all shadow-[0_2px_10px_-4px_rgba(0,0,0,0.02)]">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 flex items-center justify-center text-lg shadow-sm">🛏️</div>
              <div>
                <p class="font-bold text-slate-700 dark:text-slate-300 text-sm">Emergencia</p>
                <p class="text-xs text-slate-400 font-medium">Camillas Ocupadas</p>
              </div>
            </div>
            <span class="text-lg font-extrabold text-slate-800 dark:text-white tabular-nums transition-colors">{{ (occupancy as Record<string, Record<string, number>>).emergencyBeds?.occupied || 0 }}</span>
          </div>

          <div class="bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-50 dark:hover:bg-slate-700/50 rounded-2xl p-5 flex items-center justify-between border border-slate-100 dark:border-slate-800 hover:border-blue-100 dark:hover:border-blue-900 transition-all shadow-[0_2px_10px_-4px_rgba(0,0,0,0.02)]">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-lg shadow-sm">🩺</div>
              <div>
                <p class="font-bold text-slate-700 dark:text-slate-300 text-sm">Observación</p>
                <p class="text-xs text-slate-400 font-medium">Camas de paso</p>
              </div>
            </div>
            <span class="text-lg font-extrabold text-slate-800 dark:text-white tabular-nums transition-colors">{{ (occupancy as Record<string, Record<string, number>>).observationBeds?.occupied || 0 }}</span>
          </div>
        </div>
      </div>

      <!-- Low Stock Alerts Widget -->
      <div>
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-[1.1rem] font-extrabold text-slate-800 dark:text-white transition-colors duration-500">Alertas de Stock</h3>
          <span @click="router.push('/pharmacy')" class="text-slate-400 hover:text-blue-600 text-sm font-bold cursor-pointer transition-colors hover:underline">Ver todas</span>
        </div>
        
        <div v-if="Array.isArray(lowStock) && lowStock.length > 0" class="space-y-4">
          <div v-for="(med, i) in (lowStock).slice(0, 3)" :key="i" class="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700 cursor-pointer">
            <div class="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 overflow-hidden shrink-0 flex items-center justify-center text-rose-500 font-bold text-sm">
              !
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-bold text-slate-800 dark:text-white truncate">{{ (med as any).name }}</p>
              <p class="text-xs font-semibold text-rose-500 mt-0.5">Quedan {{ (med as any).current_stock }} uds</p>
            </div>
          </div>
        </div>
        
        <div v-else class="text-center p-8 bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
          <p class="text-slate-400 dark:text-slate-500 font-bold text-sm">✅ Inventario en orden</p>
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
  background: #e2e8f0;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-enter-from {
  opacity: 0;
  transform: scale(0.95);
}

.modal-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>

