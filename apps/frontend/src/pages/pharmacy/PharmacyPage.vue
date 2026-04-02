<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { refDebounced } from '@vueuse/core';
import { useQueryClient } from '@tanstack/vue-query';
import { 
  useMedications, 
  useInventoryByArea, 
  useDispenseMedication, 
  useCreateMedication,
  useLowStockAlerts,
  usePendingDispensations,
  useUpdateDispensationStatus,
  useUpdateMedication,
  DispensationStatus,
  queryKeys
} from '@/composables/useApi';
import { useSocket } from '@/composables/useSocket';
const MedicationArea = {
  PEDIATRIA: 'PEDIATRIA',
  MEDICINA: 'MEDICINA',
  GINECOLOGIA: 'GINECOLOGIA',
  CIRUGIA: 'CIRUGIA',
  GENERAL: 'GENERAL',
} as const;

const router = useRouter();
const queryClient = useQueryClient();
const { socket, isConnected } = useSocket();

// State
const activeTab = ref('inventory'); // 'inventory' | 'prescriptions'
const selectedArea = ref<string>('');
const searchQuery = ref('');
const debouncedSearch = refDebounced(searchQuery, 300);
const showDispenseModal = ref(false);
const selectedMedication = ref<any>(null);
const dispenseForm = ref({
  patientId: '',
  quantity: 1,
  prescriptionRef: ''
});

const showAddModal = ref(false);
const showStockModal = ref(false); // Added as per instruction
const stockToUpdate = ref(0); // Added as per instruction
const medicationForm = ref({
  code: '',
  name: '',
  genericName: '',
  presentation: 'Tableta',
  concentration: '',
  area: 'GENERAL',
  currentStock: 0,
  minimumStock: 5,
  lotNumber: '',
  supplier: ''
});

// Queries
const { data: medications, isLoading: _loadingMeds } = useMedications(computed(() => ({
  area: selectedArea.value || undefined,
  search: debouncedSearch.value && debouncedSearch.value.length >= 3 ? debouncedSearch.value : undefined
})));

const { data: pendingDispensations } = usePendingDispensations();
const { data: inventoryStats } = useInventoryByArea();
const { data: _lowStockAlerts } = useLowStockAlerts();

// Mutations
const { mutate: dispense, isPending: dispensing } = useDispenseMedication();
const { mutate: updateDispensation, isPending: updatingDisp } = useUpdateDispensationStatus();
const { mutate: createMedication, isPending: creatingMed } = useCreateMedication();
const { mutate: updateMedication, isPending: updatingStock } = useUpdateMedication(); // Added as per instruction

// Real-time updates
onMounted(() => {
  if (socket) {
    socket.on('dispensationUpdated', () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.medications });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.inventory });
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'pending-dispensations'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.lowStock });
    });

    socket.on('inventoryUpdated', () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.medications });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.inventory });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.lowStock });
    });

    socket.on('prescriptionCreated', () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.medications }); // Keep this for general medication list refresh
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'pending-dispensations'] });
    });
  }
});

onUnmounted(() => {
  if (socket) {
    socket.off('prescriptionCreated');
    socket.off('dispensationUpdated');
    socket.off('inventoryUpdated');
  }
});

// Actions
const openDispense = (med: any) => {
  selectedMedication.value = med;
  dispenseForm.value.quantity = 1;
  showDispenseModal.value = true;
};

const handleDispense = () => {
  if (!selectedMedication.value || !dispenseForm.value.patientId) return;
  
  dispense({
    medicationId: selectedMedication.value.id,
    ...dispenseForm.value
  }, {
    onSuccess: () => {
      showDispenseModal.value = false;
      selectedMedication.value = null;
      dispenseForm.value = { patientId: '', quantity: 1, prescriptionRef: '' };
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Error al dispensar medicamento');
    }
  });
};

const handleAddMedication = () => {
   createMedication(medicationForm.value, {
      onSuccess: () => {
         showAddModal.value = false;
         medicationForm.value = {
            code: '', name: '', genericName: '', presentation: 'Tableta',
            concentration: '', area: 'GENERAL', currentStock: 0, minimumStock: 5,
            lotNumber: '', supplier: ''
         };
      }
   });
};

const handleProcessPending = (id: string) => {
   updateDispensation({ id, status: DispensationStatus.DISPENSADO }, {
      onError: (err: any) => alert(err.response?.data?.message || 'Error al procesar orden')
   });
};

const openStock = (med: any) => {
   selectedMedication.value = med;
   stockToUpdate.value = 10; // Default increment
   showStockModal.value = true;
};

const handleUpdateStock = () => {
   if (!selectedMedication.value || stockToUpdate.value <= 0) return;
   
   const newStock = selectedMedication.value.currentStock + stockToUpdate.value;
   updateMedication({ 
      id: selectedMedication.value.id, 
      data: { currentStock: newStock } 
   }, {
      onSuccess: () => {
         showStockModal.value = false;
         selectedMedication.value = null;
      },
      onError: (err: any) => alert(err.response?.data?.message || 'Error al actualizar inventario')
   });
};

const getAreaColor = (area: string) => {
  const colors: Record<string, string> = {
    PEDIATRIA: 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400 border-pink-200 dark:border-pink-800',
    MEDICINA: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
    GINECOLOGIA: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800',
    CIRUGIA: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
    GENERAL: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-700',
  };
  return colors[area] || 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400';
};

</script>

<template>
  <div class="p-4 sm:p-8 max-w-7xl mx-auto h-full flex flex-col font-sans animate-fade-in">
    
    <!-- Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
      <div>
        <div class="flex items-center gap-3 mb-4">
           <button @click="router.push('/')" class="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-800 transition-all group shadow-sm flex items-center gap-2 pr-4">
             <svg class="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
             <span class="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Panel Central</span>
           </button>
           <button @click="router.push('/patients')" class="px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-800 transition-all shadow-sm flex items-center gap-2">
             <span>👥</span> Pacientes
           </button>
           <button @click="router.push('/appointments')" class="px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-800 transition-all shadow-sm flex items-center gap-2">
             <span>📅</span> Citas
           </button>
        </div>
        <h1 class="text-4xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
          💊 Gestión de Farmacia
          <span v-if="isConnected" class="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">En Vivo</span>
        </h1>
        <p class="text-slate-500 dark:text-slate-400 font-bold mt-1">Control de inventario de medicamentos y dispensación institucional.</p>
      </div>
      
      <div class="flex items-center gap-3">
         <div class="bg-white dark:bg-slate-800 p-1 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex gap-1">
            <button 
              @click="activeTab = 'inventory'"
              :class="activeTab === 'inventory' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'"
              class="px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all"
            >
              Inventario
            </button>
             <button 
               @click="activeTab = 'prescriptions'"
               :class="activeTab === 'prescriptions' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'"
               class="px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all"
             >
               Dispensación
             </button>
          </div>
          
          <button 
             @click="showAddModal = true"
             class="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl hover:shadow-blue-500/20 active:scale-95"
          >
             ➕ Nuevo Medicamento
          </button>
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
       <div v-for="stat in inventoryStats" :key="stat.area" class="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
          <div class="absolute -right-4 -top-4 w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full group-hover:scale-110 transition-transform"></div>
          <p class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 relative z-10">{{ stat.area }}</p>
          <div class="flex items-end justify-between relative z-10">
             <h3 class="text-3xl font-black text-slate-800 dark:text-white">{{ stat.totalMedications }}</h3>
             <span v-if="stat.lowStock > 0" class="text-[10px] bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 px-2 py-1 rounded-lg font-black border border-rose-100 dark:border-rose-800">
               ⚠️ {{ stat.lowStock }} bajos
             </span>
          </div>
       </div>
    </div>

    <!-- Main Content -->
    <div v-if="activeTab === 'inventory'" class="flex-1 flex flex-col min-h-0 animate-fade-in-up">
       <!-- Search & Filters -->
       <div class="flex flex-col md:flex-row gap-4 mb-6">
          <div class="flex-1 relative group">
             <span class="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">🔍</span>
             <input 
               v-model="searchQuery"
               type="text" 
               placeholder="Buscar medicamento o componente..." 
               class="w-full pl-14 pr-6 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all font-bold text-slate-700 dark:text-slate-100" 
             />
          </div>
          <select v-model="selectedArea" class="px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm font-bold text-slate-700 dark:text-slate-100 outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 min-w-[200px]">
             <option value="" class="dark:bg-slate-900">Todas las Áreas</option>
             <option v-for="area in Object.values(MedicationArea)" :key="area" :value="area" class="dark:bg-slate-900">{{ area }}</option>
          </select>
       </div>

       <!-- Table -->
       <div class="flex-1 bg-white dark:bg-slate-900 rounded-[2.5rem] overflow-hidden border border-slate-100 dark:border-slate-800 shadow-xl flex flex-col">
          <div class="overflow-x-auto flex-1 custom-scrollbar">
             <table class="w-full">
                <thead>
                   <tr class="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700 sticky top-0 z-10">
                      <th class="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Medicamento</th>
                      <th class="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Área</th>
                      <th class="px-6 py-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock Actual</th>
                      <th class="px-6 py-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Estado</th>
                      <th class="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Acciones</th>
                   </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 dark:divide-slate-800">
                   <tr v-for="med in medications" :key="med.id" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td class="px-8 py-5">
                         <div>
                            <p class="font-black text-slate-800 dark:text-white text-lg leading-tight">{{ med.name }}</p>
                            <p class="text-xs font-bold text-slate-400 dark:text-slate-500">{{ med.genericName }} • {{ med.presentation }} ({{ med.concentration }})</p>
                         </div>
                      </td>
                      <td class="px-6 py-5">
                         <span :class="getAreaColor(med.area)" class="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border">
                            {{ med.area }}
                         </span>
                      </td>
                      <td class="px-6 py-5 text-center">
                         <span :class="med.currentStock <= med.minimumStock ? 'text-rose-600' : 'text-slate-700 dark:text-slate-300'" class="text-xl font-black">
                            {{ med.currentStock }}
                         </span>
                         <p class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Min: {{ med.minimumStock }}</p>
                      </td>
                      <td class="px-6 py-5 text-center">
                         <div v-if="med.currentStock <= med.minimumStock" class="inline-flex items-center gap-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 px-3 py-1.5 rounded-xl border border-rose-100 dark:border-rose-800">
                            <span class="flex h-2 w-2 rounded-full bg-rose-600"></span>
                            <span class="text-[10px] font-black uppercase tracking-widest">Stock Crítico</span>
                         </div>
                         <div v-else class="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-800">
                            <span class="flex h-2 w-2 rounded-full bg-emerald-600"></span>
                            <span class="text-[10px] font-black uppercase tracking-widest">Suficiente</span>
                         </div>
                      </td>
                      <td class="px-8 py-5 text-right flex items-center justify-end gap-2">
                         <button 
                           @click="openStock(med)"
                           class="px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/10 active:scale-95"
                         >
                           Recargar
                         </button>
                         <button 
                           @click="openDispense(med)"
                           class="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg hover:shadow-blue-500/20 active:scale-95"
                         >
                           Dispensar
                         </button>
                      </td>
                   </tr>
                </tbody>
             </table>
          </div>
       </div>
    </div>

    <!-- Prescriptions Tab (Real-time Pending Orders) -->
    <div v-else class="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden animate-fade-in-up">
       <div v-if="!pendingDispensations || pendingDispensations.length === 0" class="flex-1 flex flex-col items-center justify-center p-12 text-center">
          <div class="text-6xl mb-6">📝</div>
          <h2 class="text-2xl font-black text-slate-800 dark:text-white mb-2">No hay prescripciones pendientes</h2>
          <p class="text-slate-500 dark:text-slate-400 font-bold max-w-md mx-auto">Las recetas emitidas en consulta aparecerán aquí en tiempo real para ser despachadas.</p>
       </div>
       <div v-else class="flex-1 flex flex-col">
          <div class="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/30 dark:bg-slate-800/30">
             <h2 class="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Ordenes por Despachar</h2>
             <span class="px-4 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full font-black text-[10px] uppercase">{{ pendingDispensations.length }} pendientes</span>
          </div>
          <div class="flex-1 overflow-auto custom-scrollbar">
             <table class="w-full text-left border-collapse">
                <thead class="sticky top-0 bg-white dark:bg-slate-900 z-10">
                   <tr class="border-b border-slate-50 dark:border-slate-800">
                      <th class="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Paciente / Fecha</th>
                      <th class="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Medicamento</th>
                      <th class="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Cantidad</th>
                      <th class="px-8 py-5 text-right text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Acción</th>
                   </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 dark:divide-slate-800">
                   <tr v-for="order in pendingDispensations" :key="order.id" class="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors group">
                      <td class="px-8 py-5">
                         <div class="flex items-center gap-4">
                            <div class="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500 font-black text-xs group-hover:bg-blue-100 dark:group-hover:bg-blue-900 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                               {{ order.patient.firstName[0] }}{{ order.patient.lastName[0] }}
                            </div>
                            <div>
                               <p class="text-xs font-black text-slate-800 dark:text-white">{{ order.patient.firstName }} {{ order.patient.lastName }}</p>
                               <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tight">{{ new Date(order.createdAt).toLocaleString() }}</p>
                            </div>
                         </div>
                      </td>
                      <td class="px-8 py-5">
                         <p class="text-xs font-black text-slate-800 dark:text-white">{{ order.medication.name }}</p>
                         <p class="text-[10px] font-bold text-blue-500 dark:text-blue-400 uppercase">{{ order.medication.genericName }} • {{ order.medication.concentration }}</p>
                      </td>
                      <td class="px-8 py-5">
                         <span class="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg font-black text-[10px]">x{{ order.quantity }}</span>
                      </td>
                      <td class="px-8 py-5 text-right">
                         <button 
                           @click="handleProcessPending(order.id)"
                           :disabled="updatingDisp"
                           class="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/10 active:scale-95 disabled:opacity-50"
                         >
                           Despachar
                         </button>
                      </td>
                   </tr>
                </tbody>
             </table>
          </div>
       </div>
    </div>

    <!-- Dispense Modal -->
    <div v-if="showDispenseModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
       <div class="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-md" @click="showDispenseModal = false"></div>
       <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-fade-in-up">
          <div class="bg-indigo-600 p-8 text-white">
             <h3 class="text-2xl font-black uppercase tracking-tight">Dispensación</h3>
             <p class="text-indigo-100 font-bold opacity-80">{{ selectedMedication?.name }} ({{ selectedMedication?.concentration }})</p>
          </div>
          <div class="p-8 space-y-6">
             <div>
                <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">ID del Paciente (C.I.)</label>
                <input v-model="dispenseForm.patientId" placeholder="Ej: V-12345678" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 outline-none transition-all" />
             </div>
             <div class="grid grid-cols-2 gap-4">
                <div>
                   <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Cantidad</label>
                   <input v-model.number="dispenseForm.quantity" type="number" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 outline-none transition-all" />
                </div>
                <div>
                   <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Referencia Receta</label>
                   <input v-model="dispenseForm.prescriptionRef" placeholder="#001" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 outline-none transition-all" />
                </div>
             </div>
          </div>
          <div class="p-8 border-t border-slate-50 flex justify-end gap-3">
             <button @click="showDispenseModal = false" class="px-6 py-2 font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 text-xs hover:text-rose-500 transition-colors">Cancelar</button>
             <button @click="handleDispense" :disabled="dispensing" class="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all text-xs uppercase tracking-widest flex items-center gap-2">
                <span v-if="dispensing" class="animate-spin text-sm">🌀</span>
                Confirmar Despacho
             </button>
          </div>
       </div>
    </div>

    <!-- Add Medication Modal -->
    <div v-if="showAddModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
       <div class="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-md" @click="showAddModal = false"></div>
       <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-fade-in-up flex flex-col max-h-[90vh]">
          <div class="bg-slate-900 dark:bg-slate-950 p-8 text-white">
             <h3 class="text-2xl font-black uppercase tracking-tight">Nuevo Ingreso a Farmacia</h3>
             <p class="text-slate-400 dark:text-slate-500 font-bold">Registro detallado de stock inicial y catalogación por área.</p>
          </div>
          
          <div class="p-8 space-y-6 overflow-y-auto custom-scrollbar flex-1">
             <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Código Barra/Lote</label>
                  <input v-model="medicationForm.code" placeholder="Ejem: PED-001" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all" />
                </div>
                <div>
                  <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Nombre Comercial</label>
                  <input v-model="medicationForm.name" placeholder="Ejem: Ibuprofeno Jarabe" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all" />
                </div>
                <div>
                  <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Nombre Genérico</label>
                  <input v-model="medicationForm.genericName" placeholder="Ejem: Ibuprofeno" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all" />
                </div>
                <div>
                  <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Área de Destino</label>
                  <select v-model="medicationForm.area" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all">
                     <option v-for="area in Object.values(MedicationArea)" :key="area" :value="area" class="dark:bg-slate-900">{{ area }}</option>
                  </select>
                </div>
                <div>
                  <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Presentación</label>
                  <input v-model="medicationForm.presentation" placeholder="Tableta, Jarabe, etc." class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all" />
                </div>
                <div>
                  <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Concentración</label>
                  <input v-model="medicationForm.concentration" placeholder="500mg, 100mg/5ml" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all" />
                </div>
                <div>
                  <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Stock Inicial</label>
                  <input v-model.number="medicationForm.currentStock" type="number" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all" />
                </div>
                <div>
                  <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Mínimo en Almacén</label>
                  <input v-model.number="medicationForm.minimumStock" type="number" class="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-slate-800 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all" />
                </div>
             </div>
          </div>
          
          <div class="p-8 border-t border-slate-50 flex justify-end gap-3">
             <button @click="showAddModal = false" class="px-6 py-2 font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 text-xs hover:text-rose-500 transition-colors">Cancelar</button>
             <button @click="handleAddMedication" :disabled="creatingMed" class="px-10 py-4 bg-slate-900 dark:bg-slate-700 text-white rounded-2xl font-black shadow-lg hover:bg-blue-600 transition-all text-xs uppercase tracking-widest flex items-center gap-2">
                <span v-if="creatingMed" class="animate-spin text-sm">🌀</span>
                Guardar Medicamento
             </button>
          </div>
       </div>
    </div>

  </div>
     <!-- Modal: Recargar Stock -->
     <div v-if="showStockModal && selectedMedication" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-md" @click="showStockModal = false"></div>
        <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-fade-in-up">
           <div class="bg-emerald-600 dark:bg-emerald-700 p-8 text-white relative">
              <div class="absolute right-8 top-1/2 -translate-y-1/2 opacity-20 text-6xl">📦</div>
              <h3 class="text-2xl font-black uppercase tracking-tight">Recargar Inventario</h3>
              <p class="text-emerald-100 dark:text-emerald-200 font-bold opacity-80">Incrementar existencias de medicamento.</p>
           </div>
           
           <div class="p-8 space-y-6">
              <div class="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                 <p class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Medicamento Seleccionado</p>
                 <p class="text-sm font-black text-slate-800 dark:text-white">{{ selectedMedication.name }}</p>
                 <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">{{ selectedMedication.genericName }} • Stock Actual: {{ selectedMedication.currentStock }}</p>
              </div>

              <div>
                 <label class="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Cantidad a Ingresar</label>
                 <div class="flex items-center gap-4">
                    <input 
                      v-model.number="stockToUpdate" 
                      type="number" 
                      min="1"
                      class="flex-1 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl font-black text-xl text-emerald-600 dark:text-emerald-400 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-emerald-100 dark:focus:ring-emerald-900/20 outline-none transition-all" 
                    />
                    <div class="flex flex-col gap-1">
                       <button @click="stockToUpdate += 10" class="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-black transition-colors">+10</button>
                       <button @click="stockToUpdate = Math.max(1, stockToUpdate - 10)" class="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-black transition-colors">-10</button>
                    </div>
                 </div>
              </div>
           </div>

           <div class="p-8 border-t border-slate-50 dark:border-slate-800 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-800/30">
              <button @click="showStockModal = false" class="px-6 py-2 font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 text-xs hover:text-rose-500 transition-colors">Cancelar</button>
              <button 
                @click="handleUpdateStock" 
                :disabled="updatingStock"
                class="px-10 py-4 bg-emerald-600 dark:bg-emerald-700 text-white rounded-2xl font-black shadow-lg shadow-emerald-500/30 hover:bg-emerald-700 dark:hover:bg-emerald-600 transition-all text-xs uppercase tracking-widest flex items-center gap-2"
              >
                <span v-if="updatingStock" class="animate-spin text-sm">🌀</span>
                Confirmar Ingreso
              </button>
           </div>
        </div>
     </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}
.animate-fade-in-up {
  animation: fadeInUp 0.5s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Custom Scrollbar for premium feel */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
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
</style>
