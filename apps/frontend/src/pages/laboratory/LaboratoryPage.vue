<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { 
  Beaker, 
  Search, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  MoreHorizontal,
  LayoutDashboard,
  FlaskConical,
  History,
  FileText,
  Save,
  Trash2,
  ClipboardList
} from 'lucide-vue-next';
import { 
  usePendingLabOrders, 
  useLabStats, 
  useCreateLabOrder, 
  useRecordSampleCollection, 
  useAddLabResults,
  usePatients
} from '@/composables/useApi';
import { refDebounced } from '@vueuse/core';
import LabReport from '@/components/reports/LabReport.vue';

const router = useRouter();

// --- State ---
const searchQuery = ref('');
const statusFilter = ref('TODOS');
const showAddModal = ref(false);
const showResultModal = ref(false);
const selectedOrder = ref<any>(null);
const printOrder = ref<any>(null);

const triggerPrint = (order: any) => {
  printOrder.value = order;
  // Use a small timeout to ensure the component is rendered before printing
  setTimeout(() => {
    window.print();
  }, 300);
};

// Patient Search State
const patientSearch = ref('');
const patientSearchDebounced = refDebounced(patientSearch, 500);
const showPatientDropdown = ref(false);

const { data: patientsList } = usePatients(computed(() => ({ 
  search: patientSearchDebounced.value.length >= 3 ? patientSearchDebounced.value : '' 
})));
const patientsSuggestions = computed(() => {
  if (patientSearchDebounced.value.length < 3) return [];
  return patientsList.value?.data || [];
});

// --- Data Queries ---
const { data: orders, isLoading: loadingOrders } = usePendingLabOrders();
const { data: stats } = useLabStats();

// --- Mutations ---
const { mutate: createOrder, isPending: creating } = useCreateLabOrder();
const { mutate: collectSample } = useRecordSampleCollection();
const { mutate: addResults, isPending: savingResults } = useAddLabResults();

// --- Form State ---
const orderForm = ref({
  patientId: '',
  category: 'RUTINA',
  examTypes: [] as string[],
  priority: false,
  clinicalIndication: ''
});

const resultForm = ref<Array<{ examName: string; result: string; unit: string; referenceRange: string; isAbnormal: boolean }>>([]);

// --- Helpers ---
const filteredOrders = computed(() => {
  if (!orders.value) return [];
  return orders.value.filter((o: any) => {
    const searchLow = searchQuery.value.toLowerCase();
    const matchesSearch = o.orderNumber.toLowerCase().includes(searchLow) || 
                         `${o.patient?.firstName} ${o.patient?.lastName}`.toLowerCase().includes(searchLow);
    const matchesStatus = statusFilter.value === 'TODOS' || o.status === statusFilter.value;
    return matchesSearch && matchesStatus;
  });
});

const selectPatient = (patient: any) => {
  orderForm.value.patientId = patient.id;
  patientSearch.value = `${patient.firstName} ${patient.lastName} — ${patient.cedula}`;
  // Delay closing to prevent immediate disappearance before selection registers (though @click handles it)
  setTimeout(() => {
    showPatientDropdown.value = false;
  }, 100);
};

const openResultModal = (order: any) => {
  selectedOrder.value = order;
  // Initialize result form based on examTypes
  // examTypes in DB is Json (array of strings)
  const exams = Array.isArray(order.examTypes) ? (order.examTypes as string[]) : [];
  resultForm.value = exams.map((name: string) => ({
    examName: name,
    result: '',
    unit: '',
    referenceRange: '',
    isAbnormal: false
  }));
  showResultModal.value = true;
};

// --- Handlers ---
const handleCreateOrder = () => {
  if (!orderForm.value.patientId) {
    alert('Seleccione un paciente');
    return;
  }
  if (orderForm.value.examTypes.length === 0) {
    alert('Ingrese al menos un tipo de examen');
    return;
  }

  createOrder(orderForm.value, {
    onSuccess: () => {
      showAddModal.value = false;
      resetOrderForm();
    }
  });
};

const handleSaveResults = () => {
  addResults({ id: selectedOrder.value.id, results: resultForm.value }, {
    onSuccess: () => {
      showResultModal.value = true;
      showResultModal.value = false;
    }
  });
};

const resetOrderForm = () => {
  orderForm.value = {
    patientId: '',
    category: 'RUTINA',
    examTypes: [],
    priority: false,
    clinicalIndication: ''
  };
  patientSearch.value = '';
};

// Dynamic exam input
const newExamType = ref('');
const addExamType = () => {
  if (newExamType.value.trim()) {
    orderForm.value.examTypes.push(newExamType.value.trim());
    newExamType.value = '';
  }
};
const removeExamType = (index: number) => {
  orderForm.value.examTypes.splice(index, 1);
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'SOLICITADO': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    case 'MUESTRA_TOMADA': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    case 'EN_PROCESO': return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
    case 'COMPLETADO': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
  }
};
</script>

<template>
  <div class="p-6 space-y-6 max-w-7xl mx-auto">
    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
          <div class="p-2 bg-indigo-500/20 rounded-lg">
            <Beaker class="w-6 h-6 text-indigo-400" />
          </div>
          Laboratorio Clínico
        </h1>
        <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Gestión de órdenes, muestras y resultados diagnósticos</p>
      </div>

      <div class="flex items-center gap-3">
        <button @click="router.push('/')" class="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 rounded-md transition-colors text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 border border-slate-200 dark:border-slate-700/50">
          <LayoutDashboard class="w-4 h-4" />
          <span class="text-sm font-medium">Dashboard</span>
        </button>
        <button @click="showAddModal = true" class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg transition-all shadow-lg shadow-indigo-500/20">
          <Plus class="w-4 h-4" />
          <span class="text-sm font-semibold whitespace-nowrap">Nueva Orden</span>
        </button>
      </div>
    </div>

    <!-- Quick Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-700/50 p-4 rounded-xl shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <div class="p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg">
            <FlaskConical class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <span class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-400/10 px-2 py-0.5 rounded-full">Total</span>
        </div>
        <div class="text-2xl font-bold text-slate-800 dark:text-white">{{ stats?.summary?.total || 0 }}</div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Órdenes totales registradas</p>
      </div>

      <div class="bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-700/50 p-4 rounded-xl shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <div class="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-lg">
            <Clock class="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <span class="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-400/10 px-2 py-0.5 rounded-full">Pendientes</span>
        </div>
        <div class="text-2xl font-bold text-slate-800 dark:text-white">{{ stats?.summary?.pending || 0 }}</div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Esperando toma o proceso</p>
      </div>

      <div class="bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-700/50 p-4 rounded-xl shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <div class="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg">
            <CheckCircle2 class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-400/10 px-2 py-0.5 rounded-full">Completadas</span>
        </div>
        <div class="text-2xl font-bold text-slate-800 dark:text-white">{{ stats?.summary?.completed || 0 }}</div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Resultados emitidos</p>
      </div>

      <div class="bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-700/50 p-4 rounded-xl shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <div class="p-2 bg-rose-50 dark:bg-rose-500/10 rounded-lg">
            <AlertCircle class="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
          <span class="text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-400/10 px-2 py-0.5 rounded-full">Críticas</span>
        </div>
        <div class="text-2xl font-bold text-slate-800 dark:text-white">0</div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Valores fuera de rango</p>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
      <!-- Table Filters -->
      <div class="p-4 border-b border-slate-100 dark:border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/20">
        <div class="relative flex-1 max-w-md">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Buscar por orden o paciente..." 
            class="w-full bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
          >
        </div>
        <div class="flex items-center gap-3">
          <select v-model="statusFilter" class="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="TODOS" class="dark:bg-slate-900">Todos los estados</option>
            <option value="SOLICITADO" class="dark:bg-slate-900">Solicitados</option>
            <option value="MUESTRA_TOMADA" class="dark:bg-slate-900">Muestra Tomada</option>
            <option value="EN_PROCESO" class="dark:bg-slate-900">En Proceso</option>
          </select>
          <button class="p-2 text-slate-400 hover:text-white transition-colors">
            <History class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Orders Table -->
      <div class="overflow-x-auto min-h-[400px]">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-900/30">
              <th class="px-6 py-4">Orden #</th>
              <th class="px-6 py-4">Paciente</th>
              <th class="px-6 py-4">Exámenes</th>
              <th class="px-6 py-4">Categoría</th>
              <th class="px-6 py-4">Estado</th>
              <th class="px-6 py-4">Solicitado por</th>
              <th class="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-700/50">
            <tr v-if="loadingOrders" v-for="i in 5" :key="i" class="animate-pulse">
              <td colspan="7" class="px-6 py-4 h-16 bg-slate-800/10"></td>
            </tr>
            <tr v-else-if="filteredOrders.length === 0" class="text-center py-20">
              <td colspan="7" class="px-6 py-12">
                <div class="flex flex-col items-center gap-2 text-slate-500">
                  <ClipboardList class="w-12 h-12 opacity-20" />
                  <p>No se encontraron órdenes de laboratorio</p>
                </div>
              </td>
            </tr>
            <tr v-for="order in filteredOrders" :key="order.id" class="group hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors">
               <td class="px-6 py-4">
                <div class="font-medium text-slate-800 dark:text-white">{{ order.orderNumber }}</div>
                <div class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{{ new Date(order.createdAt).toLocaleDateString() }}</div>
              </td>
              <td class="px-6 py-4">
                 <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-medium text-xs">
                    {{ order.patient?.firstName[0] }}{{ order.patient?.lastName[0] }}
                  </div>
                   <div>
                    <div class="text-sm font-semibold text-slate-700 dark:text-slate-200">{{ order.patient?.firstName }} {{ order.patient?.lastName }}</div>
                    <div class="text-xs text-slate-400 dark:text-slate-500">CI: {{ order.patient?.cedula }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                 <div class="flex flex-wrap gap-1 max-w-[200px]">
                  <span v-for="exam in order.examTypes" :key="exam" class="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 rounded-md border border-slate-200 dark:border-slate-700">
                    {{ exam }}
                  </span>
                </div>
              </td>
               <td class="px-6 py-4">
                <span class="text-xs px-2 py-1 bg-slate-50 dark:bg-slate-700/30 text-slate-500 dark:text-slate-400 rounded-full border border-slate-200 dark:border-slate-700/50">
                  {{ order.category }}
                </span>
                <span v-if="order.priority" class="ml-2 inline-block w-2 h-2 rounded-full bg-rose-500 animate-pulse" title="Alta Prioridad"></span>
              </td>
              <td class="px-6 py-4">
                <span :class="['text-[10px] px-2.5 py-1 rounded-full border font-bold', getStatusColor(order.status)]">
                  {{ order.status }}
                </span>
              </td>
               <td class="px-6 py-4">
                <div class="text-sm text-slate-600 dark:text-slate-300">Dr. {{ order.orderingDoctor?.firstName }} {{ order.orderingDoctor?.lastName }}</div>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    v-if="order.status === 'SOLICITADO'"
                    @click="collectSample(order.id)"
                    class="p-2 text-amber-400 hover:bg-amber-400/10 rounded-lg transition-colors"
                    title="Registrar Toma de Muestra"
                  >
                    <Clock class="w-4 h-4" />
                  </button>
                  <button 
                    v-if="['MUESTRA_TOMADA', 'EN_PROCESO'].includes(order.status)"
                    @click="openResultModal(order)"
                    class="p-2 text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-colors"
                    title="Ingresar Resultados"
                  >
                    <FileText class="w-4 h-4" />
                  </button>
                  <button 
                    v-if="order.status === 'COMPLETADO'"
                    @click="triggerPrint(order)"
                    class="p-2 text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors"
                    title="Imprimir Resultados Oficiales"
                  >
                    <FileText class="w-4 h-4" />
                  </button>
                  <button class="p-2 text-slate-400 hover:bg-slate-700/50 rounded-lg">
                    <MoreHorizontal class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modals -->
    
    <!-- New Order Modal -->
    <Teleport to="body">
      <div v-if="showAddModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
        <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" @click="showAddModal = false"></div>
        
        <div class="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <!-- Modal Header -->
          <div class="p-6 border-b border-slate-100 dark:border-slate-700/50 flex items-center justify-between bg-slate-50 dark:bg-slate-800/40">
            <div>
              <h3 class="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <FlaskConical class="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
                Nueva Orden de Laboratorio
              </h3>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Configure los exámenes y prioridad de la orden</p>
            </div>
            <button @click="showAddModal = false" class="text-slate-500 hover:text-white transition-colors">
              <Plus class="w-6 h-6 rotate-45" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 overflow-y-auto space-y-6">
            <!-- Patient Search -->
            <div class="space-y-4">
              <div class="relative">
                <label class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase mb-2 block tracking-wider">Buscar Paciente</label>
                <div class="relative">
                  <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input 
                    v-model="patientSearch"
                    @focus="showPatientDropdown = true"
                    type="text" 
                    placeholder="Nombre o Cédula..." 
                    class="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl pl-10 pr-4 py-3 focus:bg-white dark:focus:bg-slate-950 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  >
                </div>
                
                <!-- Suggestions -->
                <div v-if="showPatientDropdown && patientsSuggestions.length > 0" class="absolute z-50 w-full mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                  <div 
                    v-for="p in patientsSuggestions" 
                    :key="p.id"
                    @click="selectPatient(p)"
                    class="p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer border-b border-slate-100 dark:border-slate-700/50 last:border-0"
                  >
                    <div class="text-sm font-semibold text-slate-800 dark:text-white">{{ p.firstName }} {{ p.lastName }}</div>
                    <div class="text-xs text-slate-500 dark:text-slate-400">CI: {{ p.cedula }} • {{ p.patientType }}</div>
                  </div>
                </div>
              </div>

              <!-- Selected Patient Card -->
              <div v-if="orderForm.patientId" class="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-xl flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <CheckCircle2 class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span class="text-sm font-medium text-emerald-800 dark:text-emerald-200">Paciente vinculado correctamente</span>
                </div>
                <button @click="orderForm.patientId = ''; patientSearch = ''" class="text-xs text-emerald-600 dark:text-emerald-400 hover:underline">Cambiar</button>
              </div>
            </div>

            <!-- Category & Priority -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Categoría</label>
                <select v-model="orderForm.category" class="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-4 py-3 outline-none focus:bg-white dark:focus:bg-slate-950 focus:ring-2 focus:ring-indigo-500">
                  <option value="RUTINA" class="dark:bg-slate-900">Rutina</option>
                  <option value="ESPECIALIZADO" class="dark:bg-slate-900">Especializado</option>
                  <option value="MARCADORES_TUMORALES" class="dark:bg-slate-900">Marcadores Tumorales</option>
                  <option value="HORMONAS" class="dark:bg-slate-900">Hormonas</option>
                </select>
              </div>
              <div class="space-y-2">
                <label class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Prioridad</label>
                <div class="flex items-center gap-4 py-3">
                  <label class="flex items-center gap-2 cursor-pointer group">
                    <input type="checkbox" v-model="orderForm.priority" class="hidden">
                    <div :class="['w-10 h-6 rounded-full transition-all relative', orderForm.priority ? 'bg-rose-500' : 'bg-slate-200 dark:bg-slate-700']">
                      <div :class="['absolute top-1 w-4 h-4 bg-white rounded-full transition-all', orderForm.priority ? 'left-5' : 'left-1']"></div>
                    </div>
                    <span :class="['text-sm font-medium transition-colors', orderForm.priority ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-slate-500']">Urgencia / Emergencia</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- Exam Types -->
            <div class="space-y-2">
              <label class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Exámenes Requeridos</label>
              <div class="flex gap-2">
                <input 
                  v-model="newExamType"
                  @keypress.enter="addExamType"
                  type="text" 
                  placeholder="Ej: Hemoglobina, Glucosa, HIV..." 
                  class="flex-1 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-4 py-3 focus:bg-white dark:focus:bg-slate-950 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                <button @click="addExamType" class="px-4 bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors">
                  <Plus class="w-5 h-5 text-white" />
                </button>
              </div>
              
              <!-- Badges List -->
              <div class="flex flex-wrap gap-2 mt-3">
                <div v-for="(exam, idx) in orderForm.examTypes" :key="idx" class="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 px-3 py-1.5 rounded-lg text-sm border border-indigo-100 dark:border-indigo-500/30">
                  {{ exam }}
                  <button @click="removeExamType(idx)" class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-white transition-colors">
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Clinical Indication -->
            <div class="space-y-2">
              <label class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Indicación Clínica (Opcional)</label>
              <textarea v-model="orderForm.clinicalIndication" rows="3" class="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl p-4 focus:bg-white dark:focus:bg-slate-950 focus:ring-2 focus:ring-indigo-500 outline-none resize-none placeholder:text-slate-400 dark:placeholder:text-slate-600" placeholder="Motivo o diagnóstico presuntivo..."></textarea>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="p-6 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-end gap-3 bg-slate-50/50 dark:bg-slate-800/40">
            <button @click="showAddModal = false" class="px-6 py-2.5 text-slate-400 dark:text-slate-500 font-medium hover:text-slate-600 dark:hover:text-white transition-colors">Cancelar</button>
            <button 
              @click="handleCreateOrder"
              :disabled="creating"
              class="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all"
            >
              <Save v-if="!creating" class="w-4 h-4" />
              <div v-else class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              {{ creating ? 'Generando...' : 'Guardar Orden' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Results Modal -->
    <Teleport to="body">
      <div v-if="showResultModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 text-slate-800 dark:text-white text-xs">
        <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" @click="showResultModal = false"></div>
        <div class="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/50 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
          <div class="p-6 border-b border-slate-100 dark:border-slate-700/50 bg-slate-50 dark:bg-slate-800/40 flex justify-between items-center">
            <div>
              <h3 class="text-xl font-bold text-slate-800 dark:text-white">Registro de Resultados</h3>
              <p class="text-slate-500 dark:text-slate-400 mt-1">Orden: {{ selectedOrder?.orderNumber }} | Paciente: {{ selectedOrder?.patient?.firstName }} {{ selectedOrder?.patient?.lastName }}</p>
            </div>
            <button @click="showResultModal = false" class="text-slate-500 hover:text-white"><Plus class="w-6 h-6 rotate-45" /></button>
          </div>
          
          <div class="p-6 overflow-y-auto">
            <div class="grid grid-cols-1 gap-6">
              <div v-for="(exam, idx) in resultForm" :key="idx" class="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl group hover:border-indigo-500/50 transition-all">
                <div class="flex flex-col md:flex-row gap-4 items-end">
                  <div class="flex-1 space-y-2">
                    <label class="text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-widest text-[10px]">{{ exam.examName }}</label>
                    <input v-model="exam.result" type="text" placeholder="Resultado" class="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg py-2 focus:ring-1 focus:ring-indigo-500 outline-none px-3">
                  </div>
                  <div class="w-24 space-y-2 text-xs">
                    <label class="text-slate-400 dark:text-slate-500">Unidad</label>
                    <input v-model="exam.unit" type="text" placeholder="mg/dL" class="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg py-2 outline-none px-3">
                  </div>
                  <div class="w-40 space-y-2 text-xs">
                    <label class="text-slate-400 dark:text-slate-500">Rango Ref.</label>
                    <input v-model="exam.referenceRange" type="text" placeholder="70-110" class="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg py-2 outline-none px-3">
                  </div>
                  <div class="flex flex-col items-center gap-2 pb-1.5 px-4 text-xs">
                    <span class="text-slate-400 dark:text-slate-500">Anormal</span>
                    <input type="checkbox" v-model="exam.isAbnormal" class="w-5 h-5 accent-rose-500 rounded border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="p-6 border-t border-slate-100 dark:border-slate-700/50 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-800/40">
            <button @click="showResultModal = false" class="px-6 py-2 text-slate-400 dark:text-slate-500 underline underline-offset-4 hover:text-slate-600 dark:hover:text-white transition-colors">Cancelar</button>
            <button @click="handleSaveResults" class="bg-emerald-600 px-8 py-2 rounded-xl font-bold shadow-lg shadow-emerald-500/20">
              <span v-if="!savingResults">Validar y Publicar Resultados</span>
              <div v-else class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
    <!-- Prints (Hidden from screen) -->
    <div v-if="printOrder" class="hidden print:block">
      <LabReport :order="printOrder" />
    </div>
  </div>
</template>

<style scoped>
/* Custom scrollbar for better look */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.1);
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.2);
}
</style>
