<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { refDebounced } from '@vueuse/core';
import { 
  FileText, 
  Plus, 
  Search, 
  Printer, 
  TrendingUp,
  CreditCard,
  ClipboardList,
  Users,
  X,
  CheckCircle2,
  Home,
  Settings,
  Users2
} from 'lucide-vue-next';
import { 
  useAvalLetters, 
  useReimbursements, 
  useActiveCensuses,
  useCreateAvalLetter,
  useCreateReimbursement,
  useCreateCensus,
  usePatients
} from '@/composables/useApi';
import AvalLetterReport from '@/components/reports/AvalLetterReport.vue';
import ReimbursementReport from '@/components/reports/ReimbursementReport.vue';

const router = useRouter();

// --- Tabs & Filters ---
const activeTab = ref<'avales' | 'reintegros' | 'censos'>('avales');
const searchQuery = ref('');

// --- Modal & Form State ---
const showModal = ref(false);
const recordType = ref<'avales' | 'reintegros' | 'censos'>('avales');
const isSaving = ref(false);
const showSuccess = ref(false);
const patientSearch = ref('');
const debouncedSearch = refDebounced(patientSearch, 300);
const selectedPatient = ref<any>(null);

const form = ref<any>({
  // Aval common
  serviceType: '',
  externalFacility: '',
  diagnosis: '',
  // Reintegro common
  amount: '',
  description: '',
  // Census common
  name: '',
  censusType: 'GENERAL',
  startDate: new Date().toISOString().split('T')[0],
  endDate: ''
});

// --- Data Queries ---
const { data: avalLetters } = useAvalLetters();
const { data: reimbursements } = useReimbursements();
const { data: censuses } = useActiveCensuses();

// --- Patient Search ---
const { data: patientsData } = usePatients(computed(() => ({ search: debouncedSearch.value })));
const patients = computed(() => {
  if (debouncedSearch.value.length < 3) return [];
  // Seamos ultra-robustos con el path de datos
  const data = patientsData.value as any;
  if (data?.data) return data.data;
  if (data?.items) return data.items;
  if (Array.isArray(data)) return data;
  return [];
});

// --- Mutations ---
const createAval = useCreateAvalLetter();
const createReint = useCreateReimbursement();
const createCenso = useCreateCensus();

// --- Methods ---
const openModal = () => {
  showModal.value = true;
  recordType.value = activeTab.value; // Initialize with current dashboard view
  selectedPatient.value = null;
  patientSearch.value = '';
  resetForm();
};

const resetForm = () => {
  selectedPatient.value = null;
  patientSearch.value = '';
  form.value = {
    serviceType: '', externalFacility: '', diagnosis: '',
    amount: '', description: '',
    name: '', censusType: 'GENERAL',
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  };
};

const handleSave = async () => {
  if (!selectedPatient.value && recordType.value !== 'censos') return;
  
  isSaving.value = true;
  try {
    if (recordType.value === 'avales') {
      await createAval.mutateAsync({
        patientId: selectedPatient.value.id,
        serviceType: form.value.serviceType,
        externalFacility: form.value.externalFacility,
        diagnosis: form.value.diagnosis
      });
    } else if (recordType.value === 'reintegros') {
      await createReint.mutateAsync({
        patientId: selectedPatient.value.id,
        amount: Number(form.value.amount),
        description: form.value.description
      });
    } else if (recordType.value === 'censos') {
      await createCenso.mutateAsync({
        name: form.value.name,
        censusType: form.value.censusType,
        startDate: new Date(form.value.startDate).toISOString(),
        endDate: form.value.endDate ? new Date(form.value.endDate).toISOString() : null,
        description: form.value.description
      });
    }
    
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
      showModal.value = false;
    }, 2000);
  } catch (error) {
    console.error('Error saving record:', error);
  } finally {
    isSaving.value = false;
  }
};

// --- Computed Filters ---
const filteredAvales = computed(() => {
  if (!avalLetters.value) return [];
  return avalLetters.value.filter((l: any) => {
    const searchLow = searchQuery.value.toLowerCase();
    return l.letterNumber.toLowerCase().includes(searchLow) || 
           `${l.patient?.firstName} ${l.patient?.lastName}`.toLowerCase().includes(searchLow);
  });
});

const filteredReintegros = computed(() => {
  if (!reimbursements.value) return [];
  return reimbursements.value.filter((r: any) => {
    const searchLow = searchQuery.value.toLowerCase();
    return r.requestNumber.toLowerCase().includes(searchLow) || 
           `${r.patient?.firstName} ${r.patient?.lastName}`.toLowerCase().includes(searchLow);
  });
});

const getStatusColor = (status: string) => {
  switch (status) {
    case 'PENDIENTE': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    case 'APROBADA': case 'APROBADO': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    case 'UTILIZADA': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    case 'RECHAZADO': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
    default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
  }
};

// --- Print State ---
const printData = ref<any>(null);
const printType = ref<'AVAL' | 'REINT' | null>(null);

const triggerPrint = (data: any, type: 'AVAL' | 'REINT') => {
  printData.value = data;
  printType.value = type;
  setTimeout(() => {
    window.print();
  }, 300);
};
</script>

<template>
  <div class="p-6 space-y-6 max-w-7xl mx-auto min-h-screen pb-20 relative no-print bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-500">
    <!-- Navbar -->
    <div class="flex items-center gap-3 mb-8 bg-white dark:bg-slate-800/30 backdrop-blur-md p-1.5 rounded-xl w-fit border border-slate-200 dark:border-slate-700/30 shadow-sm transition-all duration-500">
      <button @click="router.push('/')" class="px-4 py-2 rounded-lg text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all flex items-center gap-2">
        <Home class="w-3.5 h-3.5" /> Inicio
      </button>
      <div class="h-4 w-px bg-slate-200 dark:bg-slate-700/50"></div>
      <button @click="router.push('/users')" class="px-4 py-2 rounded-lg text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all flex items-center gap-2">
        <Users2 class="w-3.5 h-3.5" /> Personal
      </button>
      <div class="h-4 w-px bg-slate-200 dark:bg-slate-700/50"></div>
      <button class="px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 flex items-center gap-2">
        <Settings class="w-3.5 h-3.5" /> Configuración
      </button>
    </div>

    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-700/50 pb-6 transition-colors duration-500">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3 font-serif transition-colors duration-500">
          <div class="p-2 bg-indigo-500/20 rounded-lg text-indigo-600 dark:text-indigo-400">
            <ClipboardList class="w-6 h-6" />
          </div>
          Administración UNELLEZ VPDR
        </h1>
        <p class="text-slate-500 dark:text-slate-400 text-sm mt-1 uppercase tracking-wider text-[10px] font-bold transition-colors">Gestión de Beneficios de Salud y Control Administrativo</p>
      </div>

      <div class="flex items-center gap-2 bg-white dark:bg-slate-800/50 p-1 rounded-xl border border-slate-100 dark:border-slate-700/50 shadow-inner md:shadow-none transition-all">
        <button 
          v-for="tab in ['avales', 'reintegros', 'censos']" 
          :key="tab"
          @click="activeTab = tab as any"
          :class="['px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all', activeTab === tab ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/40' : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-white']"
        >
          {{ tab }}
        </button>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-700/50 p-4 rounded-xl shadow-sm hover:border-indigo-500/50 transition-all duration-300 group">
        <div class="flex items-center justify-between mb-2">
          <div class="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all">
            <FileText class="w-5 h-5" />
          </div>
          <span class="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">Cartas Avales</span>
        </div>
        <div class="text-2xl font-black text-slate-800 dark:text-white transition-colors">{{ filteredAvales.length }}</div>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-tighter">Registros Gestionados</p>
      </div>

      <div class="bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-700/50 p-4 rounded-xl shadow-sm hover:border-amber-500/50 transition-all duration-300 group">
        <div class="flex items-center justify-between mb-2">
          <div class="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-lg text-amber-600 dark:text-amber-400 group-hover:bg-amber-500 group-hover:text-white transition-all">
            <CreditCard class="w-5 h-5" />
          </div>
          <span class="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">Reintegros</span>
        </div>
        <div class="text-2xl font-black text-slate-800 dark:text-white transition-colors">{{ filteredReintegros.length }}</div>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-tighter">Solicitudes en Trámite</p>
      </div>

      <div class="bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-700/50 p-4 rounded-xl shadow-sm hover:border-emerald-500/50 transition-colors group">
        <div class="flex items-center justify-between mb-2">
          <div class="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-all">
            <Users class="w-5 h-5" />
          </div>
          <span class="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Censos</span>
        </div>
        <div class="text-2xl font-black text-slate-800 dark:text-white transition-colors">{{ censuses?.length || 0 }}</div>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-tighter">Campañas Activas</p>
      </div>

      <div class="bg-indigo-600/10 border border-indigo-500/30 p-4 rounded-xl shadow-sm group relative overflow-hidden">
        <div class="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform">
          <TrendingUp class="w-24 h-24 text-white" />
        </div>
        <div class="flex items-center justify-between mb-2">
          <div class="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
            <TrendingUp class="w-5 h-5" />
          </div>
        </div>
        <div class="text-2xl font-black text-white">VPDR</div>
        <p class="text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em]">San Fernando</p>
      </div>
    </div>

    <!-- Main List Container -->
    <div class="bg-white dark:bg-slate-900/50 backdrop-blur-sm border border-slate-100 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500">
      <!-- Toolbar -->
      <div class="p-4 border-b border-slate-100 dark:border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/20">
        <div class="relative flex-1 max-w-md">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            v-model="searchQuery"
            type="text" 
            :placeholder="`Buscar ${activeTab}...`" 
            class="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500/50 transition-all outline-none"
          >
        </div>
        <button 
          @click="openModal"
          class="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5"
        >
          <Plus class="w-4 h-4" />
          <span>Nuevo Registro</span>
        </button>
      </div>

      <!-- Tab Content Area -->
      <div class="overflow-x-auto min-h-[400px]">
        <!-- Table view (Shared structure) -->
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700/50 whitespace-nowrap">
              <template v-if="activeTab === 'avales'">
                <th class="px-6 py-5">Nro. Carta</th>
                <th class="px-6 py-5">Beneficiario / Cédula</th>
                <th class="px-6 py-5">Servicio / Destino</th>
                <th class="px-6 py-5 text-center">Estado</th>
                <th class="px-6 py-5 text-right">Acciones</th>
              </template>
              <template v-else-if="activeTab === 'reintegros'">
                <th class="px-6 py-5">Nro. Solicitud</th>
                <th class="px-6 py-5">Beneficiario</th>
                <th class="px-6 py-5">Monto Solicitado</th>
                <th class="px-6 py-5 text-center">Estado</th>
                <th class="px-6 py-5 text-right">Acciones</th>
              </template>
              <template v-else>
                <th class="px-6 py-5" colspan="5">Campañas de Capacidad Activas</th>
              </template>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/50 transition-colors">
            <!-- Avales Rows -->
            <template v-if="activeTab === 'avales'">
              <tr v-for="aval in filteredAvales" :key="aval.id" class="group hover:bg-indigo-50 dark:hover:bg-indigo-500/5 transition-colors border-l-2 border-transparent hover:border-indigo-500">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-black text-slate-800 dark:text-white transition-colors">{{ aval.letterNumber }}</div>
                  <div class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">{{ new Date(aval.createdAt).toLocaleDateString() }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase transition-colors">{{ aval.patient?.firstName }} {{ aval.patient?.lastName }}</div>
                  <div class="text-[10px] text-indigo-400 font-black">V-{{ aval.patient?.cedula }}</div>
                </td>
                <td class="px-6 py-4 max-w-[200px]">
                  <div class="text-sm text-slate-600 dark:text-slate-300 font-semibold truncate">{{ aval.serviceType }}</div>
                  <div class="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest truncate">{{ aval.externalFacility }}</div>
                </td>
                <td class="px-6 py-4 text-center">
                  <span :class="['text-[9px] px-2.5 py-1 rounded-full border font-black uppercase tracking-widest', getStatusColor(aval.status)]">
                    {{ aval.status }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button 
                      @click="triggerPrint(aval, 'AVAL')"
                      class="p-2 text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all" 
                      title="Imprimir Formato Oficial"
                    >
                      <Printer class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </template>

            <!-- Reintegros Rows -->
            <template v-if="activeTab === 'reintegros'">
              <tr v-for="reint in filteredReintegros" :key="reint.id" class="group hover:bg-amber-50 dark:hover:bg-amber-500/5 transition-colors border-l-2 border-transparent hover:border-amber-500">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-black text-slate-800 dark:text-white transition-colors">{{ reint.requestNumber }}</div>
                  <div class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">{{ new Date(reint.createdAt).toLocaleDateString() }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase transition-colors">{{ reint.patient?.firstName }} {{ reint.patient?.lastName }}</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-black tracking-widest">CI: {{ reint.patient?.cedula }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm font-black text-indigo-600 dark:text-indigo-400">Bs. {{ reint.amount?.toLocaleString() }}</div>
                  <div v-if="reint.approvedAmount" class="text-[8px] text-emerald-600 dark:text-emerald-500 font-black uppercase tracking-[0.1em]">Aprobado: {{ reint.approvedAmount.toLocaleString() }}</div>
                </td>
                <td class="px-6 py-4 text-center">
                  <span :class="['text-[9px] px-2.5 py-1 rounded-full border font-black uppercase tracking-widest', getStatusColor(reint.status)]">
                    {{ reint.status }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button 
                      @click="triggerPrint(reint, 'REINT')"
                      class="p-2 text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                    >
                      <Printer class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </template>

            <!-- Censos view -->
            <template v-if="activeTab === 'censos'">
              <tr>
                <td colspan="5" class="p-8">
                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div v-for="census in censuses" :key="census.id" class="bg-white dark:bg-slate-900/80 border border-slate-100 dark:border-slate-700/50 p-6 rounded-2xl relative overflow-hidden group hover:border-indigo-500/50 transition-all shadow-lg active:scale-[0.98]">
                      <div class="absolute top-0 right-0 p-4">
                        <span class="text-[8px] font-black px-2 py-0.5 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/30 rounded uppercase tracking-widest">Activo</span>
                      </div>
                      <h3 class="text-lg font-black text-slate-800 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase">{{ census.name }}</h3>
                      <p class="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-[0.2em] border-b border-slate-50 dark:border-slate-800 pb-2 mb-4">{{ census.censusType }}</p>
                      <p class="text-xs text-slate-500 dark:text-slate-400 mb-6 italic font-serif leading-relaxed line-clamp-2">"{{ census.description || 'Sin descripción detallada' }}"</p>
                      <div class="flex items-center justify-between text-[9px]">
                        <div class="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">Inicio: <span class="text-slate-600 dark:text-slate-300">{{ new Date(census.startDate).toLocaleDateString() }}</span></div>
                        <button class="text-indigo-400 font-black uppercase tracking-widest hover:underline flex items-center gap-1 group/btn">
                          Ver Detalle <Plus class="w-3 h-3 group-hover/btn:rotate-90 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal "Nuevo Registro" -->
    <Transition name="fade">
      <div v-if="showModal" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] transition-all duration-500">
          <!-- Modal Header -->
          <div class="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/20 transition-colors duration-500">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h2 class="text-xl font-black text-slate-800 dark:text-white uppercase tracking-wider transition-colors">Nuevo Registro Administrativo</h2>
                <p class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Seleccione el tipo de trámite a procesar</p>
              </div>
              <button @click="showModal = false" class="p-2 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all">
                <X class="w-5 h-5" />
              </button>
            </div>

            <!-- Record Type Selector (Intelligent) -->
            <div class="flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors">
              <button 
                v-for="type in ['avales', 'reintegros', 'censos']" 
                :key="type"
                @click="recordType = type as any; resetForm();"
                :class="['flex-1 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all', 
                        recordType === type ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-white']"
              >
                {{ type }}
              </button>
            </div>
          </div>

          <!-- Modal Body -->
          <div class="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
            <!-- Process Banner -->
            <div class="bg-indigo-600/5 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/20 p-4 rounded-2xl flex items-center gap-4">
              <div class="p-3 bg-indigo-50 dark:bg-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                <FileText v-if="recordType === 'avales'" class="w-5 h-5" />
                <CreditCard v-else-if="recordType === 'reintegros'" class="w-5 h-5" />
                <Users v-else class="w-5 h-5" />
              </div>
              <div>
                <h4 class="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">
                  Proceso: {{ recordType === 'avales' ? 'Emisión de Carta Aval' : recordType === 'reintegros' ? 'Solicitud de Reintegro' : 'Apertura de Censo' }}
                </h4>
                <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Siga los pasos para formalizar el registro en el sistema.</p>
              </div>
            </div>

            <!-- Patient Search (Step 1 for Avales and Reintegros) -->
            <div v-if="recordType !== 'censos'" class="space-y-3">
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Users2 class="w-3 h-3" /> 1. Vincular Beneficiario / Paciente
              </label>
              <div class="relative">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                <input 
                  v-model="patientSearch"
                  type="text" 
                  placeholder="Escanee Cédula o escriba Nombre..." 
                  class="form-input pl-10"
                >
                <!-- Search Results (Intelligent Dropdown) -->
                <Transition name="fade">
                  <div v-if="patientSearch.length >= 3" class="absolute top-[115%] left-0 right-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden ring-4 ring-black/5 dark:ring-black/50 transition-all duration-500">
                    <div v-if="patients.length > 0">
                      <div v-for="p in patients" :key="p.id" 
                        @click="selectedPatient = p; patientSearch = '';"
                        class="p-4 hover:bg-slate-50 dark:hover:bg-indigo-600/20 cursor-pointer border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between group transition-colors"
                      >
                        <div class="flex items-center gap-3">
                          <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-black text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                            {{ p.firstName[0] }}{{ p.lastName[0] }}
                          </div>
                          <div>
                            <div class="text-xs font-black text-slate-800 dark:text-white uppercase group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">{{ p.firstName }} {{ p.lastName }}</div>
                            <div class="text-[9px] text-slate-400 dark:text-slate-500 font-bold tracking-widest">C.I. {{ p.cedula }}</div>
                          </div>
                        </div>
                        <CheckCircle2 v-if="selectedPatient?.id === p.id" class="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                        <Plus v-else class="w-4 h-4 text-slate-400 dark:text-slate-600 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                      </div>
                    </div>
                    <div v-else class="p-8 text-center bg-slate-50 dark:bg-slate-900/50">
                      <p class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest italic">No se encontraron resultados</p>
                      <p class="text-[9px] text-slate-500 dark:text-slate-600 mt-1">Verifique el número de cédula e intente de nuevo.</p>
                    </div>
                  </div>
                </Transition>
              </div>

              <!-- Selected Patient Card (High Fidelity) -->
              <Transition name="fade">
                <div v-if="selectedPatient" class="bg-gradient-to-r from-indigo-50 dark:from-indigo-600/20 to-blue-50 dark:to-blue-600/10 border border-indigo-100 dark:border-indigo-500/30 p-4 rounded-2xl flex items-center justify-between shadow-lg dark:shadow-indigo-900/10">
                  <div class="flex items-center gap-4">
                    <div class="w-12 h-12 bg-indigo-100 dark:bg-indigo-600/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-black shadow-inner border border-indigo-200 dark:border-indigo-500/20">
                      {{ selectedPatient.firstName[0] }}
                    </div>
                    <div>
                      <div class="text-xs font-black text-indigo-500 dark:text-indigo-300 uppercase letter-spacing-1">Paciente Seleccionado</div>
                      <div class="text-sm font-black text-slate-800 dark:text-white uppercase">{{ selectedPatient.firstName }} {{ selectedPatient.lastName }}</div>
                      <div class="text-[10px] text-slate-500 dark:text-slate-400 font-bold tracking-widest">C.I. {{ selectedPatient.cedula }}</div>
                    </div>
                  </div>
                  <button @click="selectedPatient = null" class="w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-600/20 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl transition-all border border-slate-200 dark:border-slate-700">
                    <X class="w-4 h-4" />
                  </button>
                </div>
              </Transition>
            </div>

            <!-- Specific Fields (Step 2) -->
            <div class="space-y-5">
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <ClipboardList class="w-3 h-3" /> 2. Detalles del Trámite
              </label>
              
              <div class="grid grid-cols-1 gap-4">
                <!-- Aval Fields -->
                <template v-if="recordType === 'avales'">
                  <div class="space-y-2">
                    <label class="form-label">Tipo de Servicio Solicitado</label>
                    <input v-model="form.serviceType" type="text" placeholder="Ej: Rayos X, Examen Especial, Intervención..." class="form-input">
                  </div>
                  <div class="space-y-2">
                    <label class="form-label">Centro de Salud Destino</label>
                    <input v-model="form.externalFacility" type="text" placeholder="Ej: Clínica Privada, Hospital Especializado..." class="form-input">
                  </div>
                  <div class="space-y-2">
                    <label class="form-label">Justificación Médica / Diagnóstico</label>
                    <textarea v-model="form.diagnosis" class="form-input h-24 resize-none" placeholder="Indique brevemente el motivo médico..."></textarea>
                  </div>
                </template>

                <!-- Reintegro Fields -->
                <template v-if="recordType === 'reintegros'">
                  <div class="space-y-2">
                    <label class="form-label">Monto a Reintegrar (Bs.)</label>
                    <div class="relative">
                      <span class="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 font-black text-xs">Bs.</span>
                      <input v-model="form.amount" type="number" step="0.01" class="form-input pl-12" placeholder="0.00">
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="form-label">Relación de Facturas / Gastos</label>
                    <textarea v-model="form.description" class="form-input h-32 resize-none" placeholder="Detalle los conceptos de los gastos realizados..."></textarea>
                  </div>
                </template>

                <!-- Census Fields -->
                <template v-if="recordType === 'censos'">
                  <div class="space-y-2">
                    <label class="form-label">Título del Censo u Operativo</label>
                    <input v-model="form.name" type="text" placeholder="Ej: Censo de Salud Estudiantil 2024" class="form-input">
                  </div>
                  <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                      <label class="form-label">Categoría</label>
                      <select v-model="form.censusType" class="form-input">
                        <option value="GENERAL">📍 General / Comunitario</option>
                        <option value="ESPECIALIZADO">🔬 Especializado</option>
                        <option value="ESTUDIANTIL">🎓 Estudiantil</option>
                      </select>
                    </div>
                    <div class="space-y-2">
                      <label class="form-label">Fecha de Inicio</label>
                      <input v-model="form.startDate" type="date" class="form-input">
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="form-label">Descripción del Alcance</label>
                    <textarea v-model="form.description" class="form-input h-24 resize-none" placeholder="Resumen del operativo..."></textarea>
                  </div>
                </template>
              </div>
            </div>

            <!-- Success Message (High Visibility) -->
            <Transition name="fade">
              <div v-if="showSuccess" class="bg-emerald-500/10 border border-emerald-500/30 p-5 rounded-2xl flex items-center justify-center gap-4 text-emerald-400 shadow-lg shadow-emerald-500/10">
                <CheckCircle2 class="w-6 h-6 animate-bounce" />
                <div>
                  <span class="text-sm font-black uppercase tracking-[0.2em]">¡Registro Exitoso!</span>
                  <p class="text-[9px] font-bold text-emerald-500/70 uppercase">Sincronizando con base de datos...</p>
                </div>
              </div>
            </Transition>
          </div>

          <!-- Modal Footer -->
          <div class="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/10 flex gap-3">
            <button 
              @click="showModal = false" 
              class="flex-1 px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest text-xs hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-all outline-none"
            >
              Cancelar
            </button>
            <button 
              @click="handleSave"
              :disabled="isSaving || (!selectedPatient && recordType !== 'censos')"
              class="flex-[2] bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-30 text-white font-black uppercase tracking-widest text-xs py-3 rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 group outline-none"
            >
              <template v-if="isSaving">
                <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Procesando Trámite...
              </template>
              <template v-else>
                <span>Finalizar Registro</span>
                <CheckCircle2 class="w-4 h-4 group-hover:scale-110 transition-transform" />
              </template>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Hidden Print Area -->
    <Teleport to="body">
      <div v-if="printData" class="hidden print:block bg-white text-black p-0 m-0 w-full min-h-screen">
        <AvalLetterReport v-if="printType === 'AVAL'" :letter="printData" />
        <ReimbursementReport v-if="printType === 'REINT'" :reimbursement="printData" />
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.form-label {
  @apply text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1;
}
.form-input {
  @apply w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-700 shadow-inner;
}
.custom-scrollbar::-webkit-scrollbar { width: 5px; }
.custom-scrollbar::-webkit-scrollbar-thumb { @apply bg-slate-200 dark:bg-slate-800 rounded-full; }

.fade-enter-active, .fade-leave-active { transition: all 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(10px); }
</style>

<!-- Standardized Print styles -->
<style>
@media print {
  /* Hide standard UI elements */
  .no-print, header, nav, .layout-sidebar, .layout-header {
    display: none !important;
  }
}
</style>
