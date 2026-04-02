<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { 
  Calendar, Users, CheckCircle, Clock, Plus, Search, Filter, Stethoscope, CopyPlus, LayoutDashboard, Pill
} from 'lucide-vue-next';
import { 
  useAppointments, 
  useAppointmentReports, 
  useCreateAppointment, 
  useUpdateAppointmentStatus, 
  useAvailableDoctors,
  usePatients,
  useUsers,
} from '@/composables/useApi';
import { refDebounced } from '@vueuse/core';

const router = useRouter();

// State
const searchQuery = ref('');
const filterStatus = ref('');
const filterSpecialty = ref('');
const showAddModal = ref(false);

const today = new Date().toISOString().split('T')[0];

// Form
const appointmentForm = ref({
  patientId: '',
  doctorId: '',
  specialty: 'MEDICINA_GENERAL',
  appointmentType: 'CONSULTA_GENERAL',
  scheduledDate: today,
  startTime: '08:00',
  reason: '',
  attendingNurseId: '' // Optional assigning nurse
});

// Patient search
const patientSearchText = ref('');
const patientSearchDebounced = refDebounced(patientSearchText, 300);
const selectedPatient = ref<any>(null);

const { data: patientResults } = usePatients(computed(() => ({
  search: patientSearchDebounced.value && patientSearchDebounced.value.length >= 3 
    ? patientSearchDebounced.value 
    : undefined
})));
const patientList = computed<any[]>(() => {
  const raw = patientResults.value;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (Array.isArray((raw as any).data)) return (raw as any).data;
  return [];
});

function selectPatient(p: any) {
  selectedPatient.value = p;
  appointmentForm.value.patientId = p.id;
  patientSearchText.value = `${p.firstName} ${p.lastName} — ${p.cedula}`;
  showPatientDropdown.value = false;
}
const showPatientDropdown = ref(false);
watch(patientSearchDebounced, (v) => {
  showPatientDropdown.value = v.length >= 3 && !selectedPatient.value;
});

// Nurses list
const { data: usersRaw } = useUsers();
const nurseList = computed<any[]>(() => {
  const raw = (usersRaw.value as any) || [];
  const list = Array.isArray(raw) ? raw : (raw.data || []);
  return list.filter((u: any) => u.role === 'ENFERMERIA' && u.isActive);
});

function resetForm() {
  appointmentForm.value = {
    patientId: '', doctorId: '', specialty: 'MEDICINA_GENERAL',
    appointmentType: 'CONSULTA_GENERAL', scheduledDate: today, startTime: '08:00', reason: '', attendingNurseId: ''
  };
  selectedPatient.value = null;
  patientSearchText.value = '';
}

// Queries
const { data: appointmentData, isLoading: loadingAppointments } = useAppointments(computed(() => ({
  specialty: filterSpecialty.value || undefined,
  status: filterStatus.value || undefined
})));
const appointments = computed(() => appointmentData.value?.data || []);

const { data: statsData } = useAppointmentReports();
const stats = computed(() => statsData.value || { today: { total: 0, completed: 0, pending: 0 }, bySpecialty: [] });

// Dynamic available doctors based on selected specialty and date
const { data: availableDoctorsData } = useAvailableDoctors(computed(() => ({
  specialty: appointmentForm.value.specialty,
  date: appointmentForm.value.scheduledDate || new Date().toISOString().split('T')[0]
})));
const availableDoctorsList = computed<any[]>(() => {
  const raw = availableDoctorsData.value;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;          // plain array from backend
  if (Array.isArray((raw as any).data)) return (raw as any).data; // paginated wrapper
  return [];
});

// Mutations
const { mutate: createAppointment, isPending: creating } = useCreateAppointment();
const { mutate: updateStatus } = useUpdateAppointmentStatus();

// Handlers
const handleAddAppointment = () => {
  if (!appointmentForm.value.patientId) {
    alert('Seleccione un paciente de la lista.');
    return;
  }
  if (!appointmentForm.value.doctorId) {
    alert('Seleccione un médico disponible.');
    return;
  }
  // Strip empty string values — class-validator rejects '' for @IsUUID()
  const payload: Record<string, any> = {};
  for (const [k, v] of Object.entries(appointmentForm.value)) {
    if (v !== '' && v !== null && v !== undefined) {
      payload[k] = v;
    }
  }
  createAppointment(payload as any, {
    onSuccess: () => {
      showAddModal.value = false;
      resetForm();
    }
  });
};

const handleStatusChange = (id: string, newStatus: string) => {
  updateStatus({ id, status: newStatus });
};

// UI Helpers
const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    PROGRAMADA: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    CONFIRMADA: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    EN_CURSO: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    COMPLETADA: 'bg-green-500/10 text-green-400 border-green-500/20',
    CANCELADA: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    NO_ASISTIO: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  };
  return map[status] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';
};
</script>

<template>
  <div class="p-6 lg:p-8 space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Calendar class="w-6 h-6 text-teal-400" />
          Consulta Médica
        </h1>
        <p class="text-slate-400 mt-1">Gestión de citas, asignación y reportes de atención</p>
      </div>

      <!-- Navigation & Actions -->
      <div class="flex items-center gap-3">
        <div class="flex items-center bg-slate-800/50 rounded-lg p-1 border border-slate-700/50">
          <button @click="router.push('/')" class="flex items-center gap-2 px-3 py-2 rounded-md transition-colors text-slate-400 hover:text-white hover:bg-slate-700/50">
            <LayoutDashboard class="w-4 h-4" />
            <span class="text-sm font-medium">Dashboard</span>
          </button>
          <button @click="router.push('/pharmacy')" class="flex items-center gap-2 px-3 py-2 rounded-md transition-colors text-slate-400 hover:text-teal-400 hover:bg-teal-500/10">
            <Pill class="w-4 h-4" />
            <span class="text-sm font-medium">Farmacia</span>
          </button>
        </div>
        <button @click="showAddModal = true" class="btn-primary">
          <Plus class="w-4 h-4 mr-2" />
          Nueva Cita
        </button>
      </div>
    </div>

    <!-- Stats Dashboard -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 relative overflow-hidden group">
        <div class="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div class="flex items-center gap-4">
          <div class="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
            <Users class="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-400">Total Hoy</p>
            <p class="text-2xl font-bold text-white">{{ stats.today.total }}</p>
          </div>
        </div>
      </div>
      <div class="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 relative overflow-hidden group">
        <div class="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div class="flex items-center gap-4">
          <div class="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
            <CheckCircle class="w-6 h-6 text-green-400" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-400">Completadas</p>
            <p class="text-2xl font-bold text-white">{{ stats.today.completed }}</p>
          </div>
        </div>
      </div>
      <div class="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 relative overflow-hidden group">
        <div class="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div class="flex items-center gap-4">
          <div class="p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
            <Clock class="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-400">Pendientes</p>
            <p class="text-2xl font-bold text-white">{{ stats.today.pending }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Panel -->
    <div class="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden flex flex-col h-[600px]">
      <div class="border-b border-slate-700/50 p-4 flex flex-col sm:flex-row gap-4 justify-between bg-slate-800/80">
        <div class="flex items-center gap-4">
          <div class="relative">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Buscar paciente..." 
              class="pl-9 pr-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-sm text-white focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 outline-none w-64"
            >
          </div>
          <div class="flex items-center gap-2">
            <Filter class="w-4 h-4 text-slate-400" />
            <select v-model="filterSpecialty" class="bg-slate-900/50 border border-slate-700 rounded-lg text-sm text-white px-3 py-2 outline-none focus:border-teal-500">
              <option value="">Todas Especialidades</option>
              <option value="MEDICINA_GENERAL">Medicina General</option>
              <option value="PEDIATRIA">Pediatría</option>
              <option value="GINECOLOGIA">Ginecología</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Appts Table -->
      <div class="flex-1 overflow-auto p-4 custom-scrollbar">
        <div v-if="loadingAppointments" class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
        
        <table v-else class="w-full text-sm text-left">
          <thead class="text-xs text-slate-400 uppercase bg-slate-900/50">
            <tr>
              <th class="px-4 py-3 font-medium rounded-tl-lg">Hora/Fecha</th>
              <th class="px-4 py-3 font-medium">Paciente</th>
              <th class="px-4 py-3 font-medium">Especialidad</th>
              <th class="px-4 py-3 font-medium">Médico Asignado</th>
              <th class="px-4 py-3 font-medium">Enfermera(o)</th>
              <th class="px-4 py-3 font-medium">Estado</th>
              <th class="px-4 py-3 font-medium rounded-tr-lg text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/50">
            <tr v-for="apt in appointments" :key="apt.id" class="hover:bg-slate-700/20 transition-colors group">
              <td class="px-4 py-3 text-slate-300">
                <div class="font-medium">{{ apt.startTime }}</div>
                <div class="text-xs text-slate-500">{{ new Date(apt.scheduledDate).toLocaleDateString() }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="text-white font-medium">{{ apt.patient?.firstName }} {{ apt.patient?.lastName }}</div>
                <div class="text-xs text-slate-500">CI: {{ apt.patient?.cedula }}</div>
              </td>
              <td class="px-4 py-3 text-slate-300">
                <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-700/50 text-slate-300 border border-slate-600/50">
                  {{ apt.specialty.replace('_', ' ') }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div class="w-6 h-6 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 text-xs font-bold">
                    {{ apt.doctor?.firstName?.[0] }}{{ apt.doctor?.lastName?.[0] }}
                  </div>
                  <span class="text-slate-300">Dr. {{ apt.doctor?.lastName }}</span>
                </div>
              </td>
              <td class="px-4 py-3">
                <span v-if="apt.attendingNurse" class="text-slate-400 text-sm">
                  Lic. {{ apt.attendingNurse.lastName }}
                </span>
                <span v-else class="text-slate-500 italic text-xs">No asignado</span>
              </td>
              <td class="px-4 py-3">
                <select 
                  :value="apt.status"
                  @change="handleStatusChange(apt.id, ($event.target as HTMLSelectElement).value)"
                  class="text-xs font-medium px-2 py-1 rounded-md border outline-none appearance-none cursor-pointer"
                  :class="getStatusColor(apt.status)"
                >
                  <option value="PROGRAMADA" class="bg-slate-800 text-slate-200">PROGRAMADA</option>
                  <option value="CONFIRMADA" class="bg-slate-800 text-slate-200">CONFIRMADA</option>
                  <option value="EN_CURSO" class="bg-slate-800 text-slate-200">EN CURSO</option>
                  <option value="COMPLETADA" class="bg-slate-800 text-slate-200">COMPLETADA</option>
                  <option value="CANCELADA" class="bg-slate-800 text-slate-200">CANCELADA</option>
                  <option value="NO_ASISTIO" class="bg-slate-800 text-slate-200">NO ASISTIO</option>
                </select>
              </td>
              <td class="px-4 py-3 text-right">
                <button 
                  @click="router.push(`/patients/${apt.patientId}`)"
                  class="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
                  title="Ver Historia y Evolucionar"
                >
                  <CopyPlus class="w-4 h-4" />
                </button>
              </td>
            </tr>
            <tr v-if="appointments.length === 0">
              <td colspan="7" class="px-4 py-12 text-center text-slate-500">
                No hay citas encontradas con esos filtros.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add Appointment Modal (Asignación Inteligente) -->
    <div v-if="showAddModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div class="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div class="p-6 border-b border-slate-800/50 flex justify-between items-center bg-slate-800/20">
          <h3 class="text-lg font-bold text-white flex items-center gap-2">
            <Plus class="w-5 h-5 text-teal-400" />
            Asignación de Cita Médica
          </h3>
          <button @click="showAddModal = false" class="text-slate-400 hover:text-white">✕</button>
        </div>
        
        <div class="p-6">
          <form @submit.prevent="handleAddAppointment" class="space-y-6">
            <div class="space-y-1 col-span-2">
                <label class="text-xs font-medium text-slate-400">Buscar Paciente <span class="text-rose-400">*</span></label>
                <div class="relative">
                  <input
                    v-model="patientSearchText"
                    @input="selectedPatient = null; appointmentForm.patientId = ''"
                    type="text"
                    placeholder="Escriba apellido, nombre o cédula..."
                    class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 outline-none"
                    autocomplete="off"
                  >
                  <!-- Autocomplete Dropdown -->
                  <div v-if="showPatientDropdown && patientList.length > 0"
                       class="absolute top-full left-0 right-0 z-10 bg-slate-800 border border-slate-700 rounded-lg mt-1 max-h-48 overflow-y-auto shadow-2xl">
                    <button
                      v-for="p in patientList"
                      :key="p.id"
                      type="button"
                      @click="selectPatient(p)"
                      class="w-full text-left px-4 py-2.5 hover:bg-teal-500/10 hover:text-teal-300 transition-colors flex items-center gap-3 text-sm border-b border-slate-700/50 last:border-0"
                    >
                      <span class="font-bold text-white">{{ p.firstName }} {{ p.lastName }}</span>
                      <span class="text-slate-400 text-xs ml-auto">CI: {{ p.cedula }}</span>
                    </button>
                  </div>
                  <div v-if="showPatientDropdown && patientList.length === 0"
                       class="absolute top-full left-0 right-0 z-10 bg-slate-800 border border-slate-700 rounded-lg mt-1 p-3 text-xs text-slate-400 text-center">
                    No se encontró ningún paciente.
                  </div>
                </div>
                <!-- Selected Patient Badge -->
                <div v-if="selectedPatient" class="flex items-center gap-2 mt-1.5">
                  <span class="text-xs text-teal-400 font-semibold">✅ {{ selectedPatient.firstName }} {{ selectedPatient.lastName }} — CI: {{ selectedPatient.cedula }}</span>
                  <button type="button" @click="selectedPatient = null; appointmentForm.patientId = ''; patientSearchText = ''" class="text-xs text-rose-400 hover:underline">Cambiar</button>
                </div>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-medium text-slate-400">Tipo de Cita</label>
                <select v-model="appointmentForm.appointmentType" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white">
                  <option value="CONSULTA_GENERAL">Consulta General</option>
                  <option value="CONSULTA_ESPECIALIZADA">Consulta Especializada</option>
                  <option value="CONTROL">Control</option>
                </select>
              </div>

            <!-- Intelligent Assignment Section -->
            <div class="p-4 bg-slate-800/30 rounded-lg border border-teal-500/20 space-y-4">
              <div class="flex items-center gap-2 mb-2">
                <Stethoscope class="w-4 h-4 text-teal-400" />
                <h4 class="text-sm font-semibold text-teal-400">Asignación Inteligente</h4>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="text-xs font-medium text-slate-400">Especialidad Requerida</label>
                  <select v-model="appointmentForm.specialty" class="w-full bg-slate-800 border-slate-700">
                    <option value="MEDICINA_GENERAL">Medicina General</option>
                    <option value="PEDIATRIA">Pediatría</option>
                    <option value="GINECOLOGIA">Ginecología</option>
                    <option value="CIRUGIA">Cirugía</option>
                  </select>
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-medium text-slate-400">Fecha</label>
                  <input type="date" v-model="appointmentForm.scheduledDate" required class="w-full bg-slate-800 border-slate-700" :min="new Date().toISOString().split('T')[0]">
                </div>
              </div>

              <!-- Available Doctors based on Specialty -->
              <div class="space-y-1">
                <label class="text-xs font-medium text-slate-400">Médico Disponible <span v-if="!appointmentForm.scheduledDate" class="text-rose-400">(Seleccione fecha)</span></label>
                <select v-model="appointmentForm.doctorId" required class="w-full bg-slate-800 border-slate-700" :disabled="!appointmentForm.scheduledDate">
                  <option value="" disabled>Seleccionar especialista...</option>
                  <option v-for="doc in availableDoctorsList" :key="doc.id" :value="doc.id">
                    Dr. {{ doc.firstName }} {{ doc.lastName }}
                  </option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-medium text-slate-400">Hora de Inicio</label>
                <input type="time" v-model="appointmentForm.startTime" required class="w-full bg-slate-800 border-slate-700">
              </div>
              <div class="space-y-1">
                <label class="text-xs font-medium text-slate-400">Enfermera(o) Responsable (Opcional)</label>
                <select v-model="appointmentForm.attendingNurseId" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-teal-500">
                  <option value="">— Sin asignar —</option>
                  <option v-for="nurse in nurseList" :key="nurse.id" :value="nurse.id">
                    Lic. {{ nurse.firstName }} {{ nurse.lastName }}
                  </option>
                </select>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-medium text-slate-400">Motivo</label>
              <textarea v-model="appointmentForm.reason" rows="2" class="w-full bg-slate-800 border-slate-700 p-2" placeholder="Motivo de la consulta..."></textarea>
            </div>
            
            <div class="flex gap-3 justify-end pt-4 border-t border-slate-800/50">
              <button type="button" @click="showAddModal = false" class="btn-ghost">Cancelar</button>
              <button type="submit" class="btn-primary" :disabled="creating">
                {{ creating ? 'Agendando...' : 'Confirmar y Agendar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
input, select, textarea {
  @apply rounded-lg border px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all;
}
</style>
