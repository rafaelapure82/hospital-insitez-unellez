<template>
  <div class="p-8">
    <div class="flex items-center justify-between mb-8">
      <h1 class="text-3xl font-bold text-red-500 flex items-center gap-3">
        <span class="animate-pulse">🚨</span> Panel de Emergencia 24h
      </h1>
      <div v-if="isConnected" class="flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-full border border-emerald-500/30">
        <div class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
        <span class="text-sm font-medium tracking-wide">En vivo</span>
      </div>
      <div v-else class="flex items-center gap-2 bg-slate-800 text-slate-400 px-4 py-2 rounded-full border border-slate-700">
        <div class="w-2 h-2 rounded-full bg-slate-500"></div>
        <span class="text-sm font-medium tracking-wide">Desconectado</span>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
      
      <!-- Lista de Emergencias Activas -->
      <div class="lg:col-span-2 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <h2 class="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          🔴 Pacientes Activos
          <span class="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded-full border border-red-500/30">
            {{ activeEmergencies?.length || 0 }} en sala
          </span>
        </h2>
        
        <div class="space-y-4">
          <div v-if="isLoading" class="text-slate-400 text-center py-8 animate-pulse">Cargando datos...</div>
          <div v-else-if="activeEmergencies?.length === 0" class="text-slate-500 text-center py-8">
            No hay emergencias activas en este momento.
          </div>
          <TransitionGroup v-else name="list" tag="div" class="space-y-3">
            <div 
              v-for="em in activeEmergencies" 
              :key="em.id"
              @click="openAssignment(em)"
              class="group flex items-center justify-between p-5 rounded-xl border border-slate-700/50 hover:border-blue-500/50 hover:bg-slate-800/40 transition-all bg-slate-800/20 cursor-pointer shadow-lg relative overflow-hidden"
            >
              <div class="flex items-center gap-5">
                <div :class="[triageColor(em.triageLevel), 'w-3 h-14 rounded-full']"></div>
                <div>
                  <h3 class="text-white font-semibold text-xl group-hover:text-blue-400 transition-colors">
                    {{ em.patient?.firstName }} {{ em.patient?.lastName }}
                  </h3>
                  <div class="flex flex-wrap items-center gap-3 mt-1.5 overflow-hidden">
                    <p class="text-slate-400 text-sm whitespace-nowrap">C.I: {{ em.patient?.cedula }}</p>
                    <span class="text-slate-600">•</span>
                    <p class="text-slate-300 text-sm font-medium">{{ formatTime(em.arrivalTime) }}</p>
                  </div>
                  <!-- Mini Signos Vitales -->
                  <div v-if="em.vitalSigns && Object.values(em.vitalSigns).some(v => v)" class="flex gap-2 mt-2">
                    <span v-if="em.vitalSigns.ta" class="text-[9px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20">
                      {{ em.vitalSigns.ta }}
                    </span>
                    <span v-if="em.vitalSigns.temp" class="text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20">
                      {{ em.vitalSigns.temp }}°C
                    </span>
                    <span v-if="em.vitalSigns.spo2" class="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      {{ em.vitalSigns.spo2 }}%
                    </span>
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-6">
                <!-- Staff Asignado -->
                <div class="hidden md:flex flex-col items-end gap-1">
                  <div class="flex items-center gap-2 text-xs">
                    <span class="text-slate-500">👨‍⚕️</span>
                    <span :class="em.attendingDoctor ? 'text-blue-400 font-medium' : 'text-slate-600 italic'">
                      {{ em.attendingDoctor ? `${em.attendingDoctor.firstName} ${em.attendingDoctor.lastName}` : 'Sin Médico' }}
                    </span>
                  </div>
                  <div class="flex items-center gap-2 text-xs text-right">
                    <span class="text-slate-500">👩‍⚕️</span>
                    <span :class="em.attendingNurse ? 'text-emerald-400 font-medium' : 'text-slate-600 italic'">
                      {{ em.attendingNurse ? `${em.attendingNurse.firstName} ${em.attendingNurse.lastName}` : 'Sin Enfermero' }}
                    </span>
                  </div>
                </div>

                <div class="text-right flex flex-col items-end shrink-0">
                  <div class="text-sm font-bold text-white px-3 py-1 rounded-lg bg-slate-700/50 border border-slate-600 mb-2 min-w-[100px] text-center">
                    {{ formatStatus(em.status) }}
                  </div>
                  <div v-if="em.bed" class="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded text-[10px] font-bold border border-blue-500/20 uppercase tracking-wider">
                    {{ em.bed.code }}
                  </div>
                </div>
                
                <div class="text-slate-700 group-hover:text-blue-500 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </TransitionGroup>
        </div>

        <!-- Modal de Asignación (Overlay) -->
        <Transition name="fade">
          <div v-if="selectedEmergency" class="absolute inset-0 bg-slate-950/90 backdrop-blur-xl z-50 flex items-center justify-center p-8">
            <div class="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-8 shadow-3xl animate-in fade-in zoom-in duration-300">
              <div class="flex justify-between items-start mb-6">
                <div>
                  <h3 class="text-2xl font-bold text-white mb-1">Asignar Personal</h3>
                  <p class="text-slate-400 text-sm">Paciente: {{ selectedEmergency.patient?.firstName }} {{ selectedEmergency.patient?.lastName }}</p>
                </div>
                <button @click="selectedEmergency = null" class="p-2 hover:bg-slate-800 rounded-full text-slate-400">✕</button>
              </div>

              <div class="space-y-6">
                <div class="space-y-2">
                  <label class="text-sm font-medium text-slate-300">Médico Tratante</label>
                  <select 
                    v-model="assignmentForm.doctorId"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  >
                    <option value="">-- Seleccionar Médico --</option>
                    <option v-for="d in doctors" :key="d.id" :value="d.id">
                      {{ d.firstName }} {{ d.lastName }} {{ d.specialty ? `(${formatSpecialty(d.specialty)})` : '' }}
                    </option>
                  </select>
                </div>

                <div class="space-y-2">
                  <label class="text-sm font-medium text-slate-300">Enfermero/a de Turno</label>
                  <select 
                    v-model="assignmentForm.nurseId"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  >
                    <option value="">-- Seleccionar Enfermero --</option>
                    <option v-for="n in nurses" :key="n.id" :value="n.id">
                      {{ n.firstName }} {{ n.lastName }} {{ n.specialty ? `(${formatSpecialty(n.specialty)})` : '' }}
                    </option>
                  </select>
                </div>

                <!-- Signos Vitales -->
                <div class="space-y-3">
                  <label class="text-sm font-medium text-slate-300 flex items-center gap-2">
                    🌡️ Signos Vitales
                  </label>
                  <div class="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    <div class="space-y-1">
                      <span class="text-[10px] text-slate-500 uppercase font-bold px-1">T.A</span>
                      <input v-model="assignmentForm.vitalSigns.ta" type="text" placeholder="120/80" class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-blue-500 outline-none" />
                    </div>
                    <div class="space-y-1">
                      <span class="text-[10px] text-slate-500 uppercase font-bold px-1">F.C</span>
                      <input v-model="assignmentForm.vitalSigns.fc" type="text" placeholder="72" class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-blue-500 outline-none" />
                    </div>
                    <div class="space-y-1">
                      <span class="text-[10px] text-slate-500 uppercase font-bold px-1">F.R</span>
                      <input v-model="assignmentForm.vitalSigns.fr" type="text" placeholder="16" class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-blue-500 outline-none" />
                    </div>
                    <div class="space-y-1">
                      <span class="text-[10px] text-slate-500 uppercase font-bold px-1">T°</span>
                      <input v-model="assignmentForm.vitalSigns.temp" type="text" placeholder="36.5" class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-blue-500 outline-none" />
                    </div>
                    <div class="space-y-1">
                      <span class="text-[10px] text-slate-500 uppercase font-bold px-1">SpO2</span>
                      <input v-model="assignmentForm.vitalSigns.spo2" type="text" placeholder="98" class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-blue-500 outline-none" />
                    </div>
                  </div>
                </div>

                <!-- Evaluación Inicial -->
                <div class="space-y-2">
                  <label class="text-sm font-medium text-slate-300">Evaluación Inicial / Notas de Triaje</label>
                  <textarea 
                    v-model="assignmentForm.initialAssessment" 
                    rows="3" 
                    placeholder="Escriba la evaluación inicial del paciente..."
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                  ></textarea>
                </div>


                <div class="pt-4 flex gap-3">
                  <button 
                    @click="handleAssign"
                    :disabled="updateDataMutation.isPending.value"
                    class="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-900/20 transition-all disabled:opacity-50"
                  >
                    {{ updateDataMutation.isPending.value ? 'Guardando...' : 'Guardar Datos' }}
                  </button>
                  <button 
                    @click="selectedEmergency = null"
                    class="px-6 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl transition-all"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <!-- Ocupación de Camas -->
      <div class="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-6 sticky top-8 h-fit">
        <div>
          <h2 class="text-xl font-semibold text-white mb-6">🛏️ Estado de Camas</h2>
          
          <div class="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 mb-4">
            <div class="flex justify-between items-center mb-2">
              <span class="text-slate-300 font-medium">Emergencia (Triage)</span>
              <span class="text-slate-400 text-sm">{{ occupancy?.emergencyBeds?.occupied || 0 }} / {{ occupancy?.emergencyBeds?.total || 0 }}</span>
            </div>
            <div class="w-full bg-slate-700 rounded-full h-2.5">
              <div class="bg-red-500 h-2.5 rounded-full transition-all duration-500" :style="{ width: getPercentage(occupancy?.emergencyBeds) + '%' }"></div>
            </div>
          </div>

          <div class="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div class="flex justify-between items-center mb-2">
              <span class="text-slate-300 font-medium">Sala de Observación</span>
              <span class="text-slate-400 text-sm">{{ occupancy?.observationBeds?.occupied || 0 }} / {{ occupancy?.observationBeds?.total || 0 }}</span>
            </div>
            <div class="w-full bg-slate-700 rounded-full h-2.5">
              <div class="bg-amber-500 h-2.5 rounded-full transition-all duration-500" :style="{ width: getPercentage(occupancy?.observationBeds) + '%' }"></div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { useSocket } from '../../composables/useSocket';
import { onMounted, onUnmounted, ref } from 'vue';
import { http } from '../../lib/http';
import { useStaff, useUpdateEmergencyData } from '../../composables/useApi';

const queryClient = useQueryClient();
const { socket, isConnected } = useSocket();

// State
const selectedEmergency = ref<any>(null);
const assignmentForm = ref({
  doctorId: '',
  nurseId: '',
  initialAssessment: '',
  vitalSigns: {
    ta: '',
    fc: '',
    fr: '',
    temp: '',
    spo2: ''
  }
});

// Queries
const { data: activeEmergencies, isLoading } = useQuery({
  queryKey: ['emergencies', 'active'],
  queryFn: async () => {
    const res = await http.get('/emergency/active');
    return res as unknown as any[];
  }
});

const { data: occupancy } = useQuery({
  queryKey: ['emergencies', 'occupancy'],
  queryFn: async () => {
    const res = await http.get('/emergency/occupancy');
    return res as unknown as any;
  }
});

const { data: doctors } = useStaff('MEDICO');
const { data: nurses } = useStaff('ENFERMERIA');
const updateDataMutation = useUpdateEmergencyData();

// Actions
function openAssignment(em: any) {
  selectedEmergency.value = em;
  assignmentForm.value = {
    doctorId: em.attendingDoctorId || '',
    nurseId: em.attendingNurseId || '',
    initialAssessment: em.initialAssessment || '',
    vitalSigns: em.vitalSigns || {
      ta: '',
      fc: '',
      fr: '',
      temp: '',
      spo2: ''
    }
  };
}

async function handleAssign() {
  if (!selectedEmergency.value) return;
  
  await updateDataMutation.mutateAsync({
    id: selectedEmergency.value.id,
    doctorId: assignmentForm.value.doctorId || undefined,
    nurseId: assignmentForm.value.nurseId || undefined,
    initialAssessment: assignmentForm.value.initialAssessment || undefined,
    vitalSigns: assignmentForm.value.vitalSigns
  });
  
  selectedEmergency.value = null;
}


// Socket listeners para reactividad en tiempo real
onMounted(() => {
  if (socket) {
    socket.on('emergencyCreated', () => {
      queryClient.invalidateQueries({ queryKey: ['emergencies', 'active'] });
      queryClient.invalidateQueries({ queryKey: ['emergencies', 'occupancy'] });
    });
    
    socket.on('emergencyUpdated', (updated: any) => {
      queryClient.invalidateQueries({ queryKey: ['emergencies', 'active'] });
      queryClient.invalidateQueries({ queryKey: ['emergencies', 'occupancy'] });
      
      // Si el paciente seleccionado se actualizó externamente, refrescamos el modal local
      if (selectedEmergency.value?.id === updated.id) {
        selectedEmergency.value = { ...selectedEmergency.value, ...updated };
      }
    });

    socket.on('bedUpdated', () => {
      queryClient.invalidateQueries({ queryKey: ['emergencies', 'occupancy'] });
    });
  }
});

onUnmounted(() => {
  if (socket) {
    socket.off('emergencyCreated');
    socket.off('emergencyUpdated');
    socket.off('bedUpdated');
  }
});

// Utils
function formatTime(isoString: string) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function triageColor(level: string) {
  switch (level) {
    case 'NIVEL_1_RESUCITACION': return 'bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)]';
    case 'NIVEL_2_EMERGENCIA': return 'bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]';
    case 'NIVEL_3_URGENCIA': return 'bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.5)]';
    case 'NIVEL_4_MENOS_URGENTE': return 'bg-emerald-500';
    case 'NIVEL_5_NO_URGENTE': return 'bg-blue-500';
    default: return 'bg-slate-500';
  }
}

function formatStatus(status: string) {
  const map: Record<string, string> = {
    'INGRESADO': 'Ingresado',
    'EN_TRIAGE': 'En Triage',
    'EN_ATENCION': 'En Atención',
    'EN_OBSERVACION': 'En Observación',
    'REFERIDO': 'Referido',
  };
  return map[status] || status;
}

function getPercentage(stats: any) {
  if (!stats || stats.total === 0) return 0;
  return (stats.occupied / stats.total) * 100;
}

function formatSpecialty(spec: string) {
  if (!spec) return '';
  return spec.replace(/_/g, ' ').toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());
}
</script>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
