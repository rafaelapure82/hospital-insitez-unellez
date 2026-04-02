<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQueryClient } from '@tanstack/vue-query';
import { 
  usePatient, 
  useClinicalAiSummary, 
  useCreateEncounter, 
  useCreateAttachment, 
  useUpdateMedicalRecord, 
  usePatientDispensationHistory,
  useMedications,
  useRefineSoap,
  usePatientLabHistory
} from '@/composables/useApi';
import ClinicalAssistant from '@/components/clinical-ai/ClinicalAssistant.vue';
import LabReport from '@/components/reports/LabReport.vue';
import { Printer } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth.store';
import { useSocket } from '@/composables/useSocket';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const queryClient = useQueryClient();
const { socket } = useSocket();
const patientId = route.params.id as string;

const { data: patient, isLoading } = usePatient(patientId as string);
const { data: pharmacyHistory } = usePatientDispensationHistory(patientId as string);
const { data: allMedications } = useMedications();
const { data: aiSummary } = useClinicalAiSummary(patientId);
const { data: labHistory } = usePatientLabHistory(patientId);

const { mutate: createEncounter, isPending: savingEncounter } = useCreateEncounter();
const { mutate: createAttachment, isPending: savingDoc } = useCreateAttachment();
const { mutate: updateHistory, isPending: savingHistory } = useUpdateMedicalRecord();
const { mutate: refineSoap, isPending: refining } = useRefineSoap();

const activeTab = ref('timeline');
const tabs = [
  { id: 'timeline', label: 'Línea de Tiempo', icon: '🕒' },
  { id: 'history', label: 'Historia Clínica', icon: '📜' },
  { id: 'vitals', label: 'Signos Vitales', icon: '🩺' },
  { id: 'pharmacy', label: 'Farmacia', icon: '💊' },
  { id: 'docs', label: 'Documentos', icon: '📂' },
];

// Modales
const showEncounterModal = ref(false);
const showVitalsModal = ref(false);
const vitalsContext = ref('all');
const showDocModal = ref(false);
const showQuickActions = ref(false);
const showAiModal = ref(false);
const showHistoryModal = ref(false);
const selectedEvent = ref<any>(null);
const printOrder = ref<any>(null);

const triggerPrintLab = (order: any) => {
  printOrder.value = order;
  setTimeout(() => {
    window.print();
  }, 300);
};

const encounterForm = ref({
  specialty: 'MEDICINA_GENERAL',
  subjective: '',
  objective: '',
  assessment: '',
  plan: '',
  diagnosis: '',
  diagnosisCode: '',
  vitalSigns: {},
  prescriptions: [] as any[],
});

// Prescription Helper State
const currentPrescription = ref({
  medicationId: '',
  quantity: 1,
  notes: '',
});

const addPrescriptionToPlan = () => {
  if (!currentPrescription.value.medicationId) return;
  const med = (allMedications.value as any[])?.find(m => m.id === currentPrescription.value.medicationId);
  if (!med) return;
  
  encounterForm.value.prescriptions.push({
    ...currentPrescription.value,
    medName: med.name,
    medGeneric: med.genericName,
  });
  
  // Reset helper
  currentPrescription.value = { medicationId: '', quantity: 1, notes: '' };
};

const removePrescription = (index: number) => {
  encounterForm.value.prescriptions.splice(index, 1);
};

const vitalsForm = ref({
  ta: '',
  fc: '',
  fr: '',
  temp: '',
  peso: '',
  talla: '',
  spo2: '',
});

const docForm = ref({
  name: '',
  type: 'ESTUDIO_IMAGEN',
  url: '',
});

const historyForm = ref({
  personalHistory: '',
  familyHistory: '',
});

const openHistoryModal = () => {
  if (patient.value?.medicalRecord) {
    historyForm.value = {
      personalHistory: (patient.value as any).medicalRecord.personalHistory || '',
      familyHistory: (patient.value as any).medicalRecord.familyHistory || '',
    };
  }
  showHistoryModal.value = true;
};

const handleSaveHistory = () => {
  updateHistory({
    patientId,
    data: historyForm.value,
  }, {
    onSuccess: () => {
      showHistoryModal.value = false;
    }
  });
};


const handleSaveEncounter = () => {
  if (!encounterForm.value.diagnosis) return;
  createEncounter({
    patientId,
    doctorId: authStore.user?.id,
    ...encounterForm.value,
  }, {
    onSuccess: () => {
      showEncounterModal.value = false;
      encounterForm.value = { specialty: 'MEDICINA_GENERAL', subjective: '', objective: '', assessment: '', plan: '', diagnosis: '', diagnosisCode: '', vitalSigns: {}, prescriptions: [] };
    }
  });
};

const handleRefineSoap = () => {
  const currentInput = encounterForm.value.subjective;
  if (!currentInput) {
    alert('Por favor, escribe algunas notas en el campo Subjetivo antes de optimizar con IA.');
    return;
  }

  refineSoap({ rawInput: currentInput }, {
    onSuccess: (data: any) => {
      encounterForm.value = {
        ...encounterForm.value,
        ...data
      };
    }
  });
};

const handleSaveVitals = () => {
  const f = vitalsForm.value;
  const isValid = 
    vitalsContext.value === 'all' ? (f.ta && f.fc) :
    (f as any)[vitalsContext.value];

  if (!isValid) return;

  createEncounter({
    patientId,
    doctorId: authStore.user?.id,
    specialty: 'MEDICINA_GENERAL',
    vitalSigns: vitalsForm.value,
    assessment: `Registro de ${vitalsContext.value === 'all' ? 'constantes vitales' : vitalsContext.value} solicitado por el médico.`,
  }, {
    onSuccess: () => {
      showVitalsModal.value = false;
      vitalsForm.value = { ta:'', fc:'', fr:'', temp:'', peso:'', talla:'', spo2:'' };
      vitalsContext.value = 'all';
    }
  });
};


const handleUploadDoc = () => {
  if (!docForm.value.name || !docForm.value.url) return;
  createAttachment({
    patientId,
    ...docForm.value,
    size: Math.floor(Math.random() * 5000) + 100, // mock size
  }, {
    onSuccess: () => {
       showDocModal.value = false;
       docForm.value = { name: '', type: 'ESTUDIO_IMAGEN', url: '' };
    }
  });
};


// Computar eventos unificados para la línea de tiempo
const timelineEvents = computed(() => {
  if (!patient.value) return [];
  const p = patient.value as any;
  const events: any[] = [];

  // Emergencias
  p.emergencies?.forEach((e: any) => {
    events.push({
      id: e.id,
      date: new Date(e.arrivalTime),
      type: 'EMERGENCIA',
      title: 'Ingreso a Emergencias',
      desc: e.chiefComplaint,
      color: 'bg-rose-500',
      icon: '🚨',
      // Datos detallados para el modal
      subjective: e.chiefComplaint,
      objective: e.initialAssessment,
      plan: e.treatmentNotes,
      vitalSigns: e.vitalSigns
    });
  });


  // Citas
  p.appointments?.forEach((a: any) => {
    events.push({
      id: a.id,
      date: new Date(a.scheduledDate),
      type: 'CITA',
      title: `Cita: ${a.specialty}`,
      desc: `Médico: Dr. ${a.doctor?.lastName}`,
      color: 'bg-blue-500',
      icon: '📅'
    });
  });

  // Encuentros (Consultas reales)
  p.medicalRecord?.encounters?.forEach((enc: any) => {
    events.push({
      id: enc.id,
      date: new Date(enc.encounterDate),
      type: enc.specialty === 'TRIAJE' ? 'SIGNOS_VITALES' : 'CONSULTA',
      title: enc.specialty === 'TRIAJE' ? 'Registro de Vitales' : `Evolución Médica: ${enc.specialty}`,
      desc: enc.assessment || 'Revisión periódica', // Changed from diagnosis to assessment
      color: enc.specialty === 'TRIAJE' ? 'bg-amber-500' : 'bg-emerald-500',
      icon: enc.specialty === 'TRIAJE' ? '🩺' : '👨‍⚕️',
      // Datos detallados
      subjective: enc.subjective,
      objective: enc.objective,
      assessment: enc.assessment,
      plan: enc.plan,
      diagnosis: enc.diagnosis,
      diagnosisCode: enc.diagnosisCode,
      vitalSigns: enc.vitalSigns
    });
  });

  // Órdenes de Laboratorio
  labHistory.value?.forEach((o: any) => {
    if (o.status === 'COMPLETADO') {
      events.push({
        id: o.id,
        date: new Date(o.completedAt || o.createdAt),
        type: 'LABORATORIO',
        title: 'Resultados de Laboratorio',
        desc: `Exámenes: ${o.results?.map((r: any) => r.examName).join(', ')}`,
        color: 'bg-indigo-600',
        icon: '🔬',
        order: o // Adjuntar la orden para imprimir
      });
    }
  });

  return events.sort((a, b) => b.date.getTime() - a.date.getTime());
});

// Historia de Signos Vitales consolidada
const vitalsHistory = computed(() => {
  if (!patient.value) return [];
  const p = patient.value as any;
  const list: any[] = [];
  
  // Extraer de emergencias
  p.emergencies?.forEach((e: any) => {
    if (e.vitalSigns && Object.keys(e.vitalSigns).length > 0) {
      list.push({ date: new Date(e.arrivalTime), ...e.vitalSigns, source: 'Emergencia' });
    }
  });

  // Extraer de encuentros
  p.medicalRecord?.encounters?.forEach((enc: any) => {
    if (enc.vitalSigns && Object.keys(enc.vitalSigns).length > 0) {
      list.push({ date: new Date(enc.encounterDate), ...enc.vitalSigns, source: enc.specialty });
    }
  });

  return list.sort((a, b) => b.date.getTime() - a.date.getTime());
});

const sortedPharmacyHistory = computed(() => {
  if (!pharmacyHistory.value) return [];
  return [...(pharmacyHistory.value as any)].sort((a, b) => {
    const dateA = new Date(a.dispensedAt || a.createdAt).getTime();
    const dateB = new Date(b.dispensedAt || b.createdAt).getTime();
    return dateB - dateA;
  });
});

onMounted(() => {
  socket.on('dispensationUpdated', (data) => {
    // Si la actualización es para este paciente, invalidar cache
    if (data?.patientId === patientId) {
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'patient-history', patientId] });
    }
  });

  socket.on('prescriptionCreated', (data) => {
     if (data?.patientId === patientId) {
        queryClient.invalidateQueries({ queryKey: ['pharmacy', 'patient-history', patientId] });
     }
  });
});

</script>

<template>
  <div class="p-4 sm:p-8 max-w-7xl mx-auto h-full flex flex-col font-sans animate-fade-in">
    
    <!-- Top Navigation -->
    <div class="flex items-center justify-between mb-8">
      <button @click="router.push('/patients')" class="inline-flex items-center gap-2 text-slate-400 hover:text-blue-500 font-bold transition-colors group">
        <div class="p-2 bg-white/5 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors border border-white/10">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </div>
        <span>Regresar a Listado</span>
      </button>

      <!-- AI RESUMEN EJECUTIVO (Quick View) -->
      <div 
        v-if="aiSummary" 
        @click="showAiModal = true"
        class="hidden md:flex flex-1 max-w-2xl mx-8 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 border border-blue-500/20 rounded-2xl p-4 items-center gap-4 animate-fade-in-up cursor-pointer hover:border-blue-500/40 transition-all"
      >
         <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white text-lg shadow-lg">✨</div>
         <div class="flex-1">
            <p class="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-0.5">Resumen de Inteligencia Clínica</p>
            <p class="text-xs font-bold text-slate-700 line-clamp-1 italic">"{{ (aiSummary as any).summary.split('\n')[0] }}"</p>
         </div>
      </div>


      <div class="flex items-center gap-4 relative">
         <button 
           @click="showQuickActions = !showQuickActions"
           class="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-500 transition-all flex items-center gap-2"
         >
           <span>⚡</span> Acciones Rápidas
         </button>
         
         <!-- Dropdown Menu -->
         <div v-if="showQuickActions" class="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate-fade-in-up">
            <button @click="showEncounterModal = true; showQuickActions = false" class="w-full px-6 py-4 text-left hover:bg-slate-50 flex items-center gap-4 border-b border-slate-50 transition-colors">
              <span class="text-xl">✍️</span>
              <div>
                <p class="text-sm font-black text-slate-800">Nueva Evolución</p>
                <p class="text-[10px] font-bold text-slate-400">Nota SOAP detallada</p>
              </div>
            </button>
            <button @click="vitalsContext = 'all'; showVitalsModal = true; showQuickActions = false" class="w-full px-6 py-4 text-left hover:bg-slate-50 flex items-center gap-4 border-b border-slate-50 transition-colors">
              <span class="text-xl">🩺</span>
              <div>
                <p class="text-sm font-black text-slate-800">Signos Vitales</p>
                <p class="text-[10px] font-bold text-slate-400">Triaje y Biometría</p>
              </div>
            </button>
            <button @click="showDocModal = true; showQuickActions = false" class="w-full px-6 py-4 text-left hover:bg-slate-50 flex items-center gap-4 transition-colors">
              <span class="text-xl">📄</span>
              <div>
                <p class="text-sm font-black text-slate-800">Cargar Documento</p>
                <p class="text-[10px] font-bold text-slate-400">PDFs, Imágenes, Estudios</p>
              </div>
            </button>
         </div>
      </div>
    </div>

    <!-- Error/Loading -->
    <div v-if="isLoading" class="flex-1 flex flex-col items-center justify-center py-20">
      <div class="animate-spin text-5xl mb-4 text-blue-600">🌀</div>
      <p class="text-slate-500 font-bold">Descifrando Ecosistema Clínico...</p>
    </div>

    <div v-else-if="patient" class="flex-1 flex flex-col xl:flex-row gap-8 min-h-0">
      
      <!-- Side Info Panel -->
      <div class="w-full xl:w-[350px] shrink-0 space-y-6">
        <div class="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-50 relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500"></div>
          
          <div class="relative z-10 flex flex-col items-center text-center">
            <div class="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-4xl text-white font-black mb-6 shadow-xl shadow-blue-500/20">
              {{ (patient as any).firstName.charAt(0) }}{{ (patient as any).lastName.charAt(0) }}
            </div>
            <h2 class="text-2xl font-black text-slate-800 uppercase tracking-tight leading-tight mb-1">{{ (patient as any).firstName }} {{ (patient as any).lastName }}</h2>
            <p class="text-blue-600 font-black text-sm tracking-widest uppercase mb-4">{{ (patient as any).cedula }}</p>
            
            <div class="grid grid-cols-2 gap-3 w-full mt-4">
              <div class="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tipo Sangre</p>
                <p class="text-lg font-black text-rose-500">{{ (patient as any).bloodType || 'N/A' }}</p>
              </div>
              <div class="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <p class="text-lg font-black text-slate-700">{{ new Date().getFullYear() - new Date((patient as any).dateOfBirth).getFullYear() }}</p>
              </div>
            </div>
          </div>

          <div class="mt-8 pt-8 border-t border-dashed border-slate-200 space-y-4">
             <div class="flex justify-between items-center text-sm">
               <span class="font-bold text-slate-400">Tipo de Paciente</span>
               <span class="font-black text-slate-700 bg-blue-50 px-3 py-1 rounded-lg">{{ (patient as any).patientType?.replace('_', ' ') }}</span>
             </div>
             <div class="flex justify-between items-center text-sm">
               <span class="font-bold text-slate-400">Género</span>
               <span class="font-black text-slate-700">{{ (patient as any).gender }}</span>
             </div>
             <div class="flex flex-col gap-1">
               <span class="font-bold text-slate-400 text-xs">Alergias Conocidas</span>
               <p class="text-sm font-black text-rose-600 truncate" :title="(patient as any).allergies">{{ (patient as any).allergies || 'Ninguna reportada' }}</p>
             </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-[2.5rem] p-6 text-white shadow-2xl relative overflow-hidden">
           <div class="absolute -right-8 -bottom-8 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl"></div>
           <h4 class="font-black text-sm uppercase tracking-widest text-blue-400 mb-2">Asistente IA Clínico</h4>
           <div class="bg-white/5 backdrop-blur-md rounded-xl p-3 border border-white/10 mb-4">
              <p class="text-[10px] font-bold text-blue-200 mb-1 italic">Dato Relevante</p>
              <p class="text-xs leading-relaxed text-slate-100">Paciente con {{ (patient as any).allergies || 'sin alergias' }} reportadas. Último ingreso: {{ timelineEvents[0]?.date.toLocaleDateString() || 'Ninguno' }}</p>
           </div>
           <button class="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
             <span>🧠</span> Consultar al "Chá"
           </button>
        </div>
      </div>

      <!-- Main EHR Content -->
      <div class="flex-1 flex flex-col min-w-0">
        
        <!-- Tab Navigation -->
        <div class="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex gap-2 mb-6 overscroll-x-contain overflow-x-auto">
          <button 
            v-for="tab in tabs" 
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="activeTab === tab.id ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'"
            class="flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
          >
            <span>{{ tab.icon }}</span>
            {{ tab.label }}
          </button>
        </div>

        <!-- Tab Content -->
        <div class="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-12">
          
          <!-- TIMELINE TAB -->
          <div v-if="activeTab === 'timeline'" class="space-y-6">
            <div v-if="timelineEvents.length === 0" class="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-[2.5rem]">
               <div class="text-5xl mb-4 text-slate-200">⏳</div>
               <p class="font-bold uppercase tracking-widest text-xs">Sin eventos registrados</p>
            </div>
            
            <div v-else class="relative pl-8 space-y-12 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
              <div v-for="event in timelineEvents" :key="event.id" class="relative group animate-fade-in-up">
                <div class="absolute -left-10 top-0 w-5 h-5 rounded-full border-4 border-white shadow-sm transition-all group-hover:scale-125 z-10" :class="event.color"></div>
                
                <div class="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 group-hover:border-blue-200 transition-all group-hover:shadow-xl relative overflow-hidden">
                  <div class="absolute right-0 top-0 h-full w-1" :class="event.color"></div>
                  
                  <div class="flex justify-between items-start mb-2">
                    <span class="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 px-2 py-1 rounded-md">{{ event.date.toLocaleDateString() }} - {{ event.date.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }}</span>
                    <span class="text-xl">{{ event.icon }}</span>
                  </div>
                  <h4 class="text-lg font-black text-slate-800 uppercase tracking-tight">{{ event.title }}</h4>
                  <p class="text-slate-500 font-medium text-sm mt-1 mb-4 leading-relaxed">{{ event.desc || 'Sin descripción detallada' }}</p>
                  
                  <div class="flex justify-between items-center mt-4">
                    <button 
                      @click="selectedEvent = event"
                      class="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-800 transition-all flex items-center gap-1 group/btn"
                    >
                      Ver Registro Expandido
                      <span class="group-hover/btn:translate-x-1 transition-transform">→</span>
                    </button>

                    <button 
                      v-if="event.type === 'LABORATORIO'"
                      @click="triggerPrintLab(event.order)"
                      class="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-sm shadow-indigo-500/10 border border-indigo-100"
                    >
                      <Printer class="w-3.5 h-3.5" />
                      Imprimir Resultados
                    </button>
                  </div>

                </div>
              </div>
            </div>
          </div>

          <!-- HISTORY TAB -->
          <div v-if="activeTab === 'history'" class="space-y-6 animate-fade-in">
             <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Antecedentes -->
                <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm col-span-2">
                   <div class="flex justify-between items-center mb-6">
                     <h4 class="text-xl font-black text-slate-800 flex items-center gap-3">
                       <span class="p-2 bg-indigo-50 text-indigo-600 rounded-xl">📋</span> Antecedentes Patológicos
                     </h4>
                     <button @click="openHistoryModal" class="p-2 text-slate-400 hover:text-blue-600 transition-colors">✏️</button>
                   </div>
                   <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <p class="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Personales</p>
                        <p class="text-sm font-bold text-slate-700 leading-relaxed">{{ (patient as any).medicalRecord?.personalHistory || 'Sin registros cargados.' }}</p>
                      </div>
                      <div>
                        <p class="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Familiares</p>
                        <p class="text-sm font-bold text-slate-700 leading-relaxed">{{ (patient as any).medicalRecord?.familyHistory || 'Sin registros cargados.' }}</p>
                      </div>
                   </div>
                </div>

                <!-- Evoluciones SOAP -->
                <div v-for="enc in (patient as any).medicalRecord?.encounters?.filter((e:any) => e.specialty !== 'TRIAJE') || []" :key="enc.id" class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col">
                   <div class="flex justify-between items-start mb-6">
                     <div>
                       <h4 class="text-lg font-black text-slate-800 uppercase tracking-tight">Evolución: {{ enc.specialty?.replace('_', ' ') }}</h4>
                       <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Dr. {{ enc.doctor?.lastName }} • {{ new Date(enc.encounterDate).toLocaleDateString() }}</p>
                     </div>
                     <span class="p-2 bg-emerald-50 text-emerald-600 rounded-xl shadow-sm">✍️</span>
                   </div>
                   
                   <div class="space-y-5 flex-1">
                      <div>
                        <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Diagnóstico (CIE-10)</p>
                        <p class="text-sm font-black text-slate-800 border-l-4 border-blue-500 pl-3 py-1">{{ enc.diagnosis || 'Revisión periódica' }} <span class="text-blue-500 font-mono ml-2">#{{ enc.diagnosisCode || 'Z00.0' }}</span></p>
                      </div>
                      <div class="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                         <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Plan y Tratamiento</p>
                         <p class="text-xs font-bold text-slate-600 leading-relaxed">{{ enc.plan }}</p>
                      </div>
                   </div>
                </div>
                
                <div v-if="!(patient as any).medicalRecord?.encounters?.length" class="col-span-2 py-10 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center text-slate-400">
                   <span class="text-4xl mb-2">📋</span>
                   <p class="font-bold text-xs uppercase tracking-widest">No hay evoluciones médicas registradas</p>
                </div>
             </div>
          </div>

          <!-- VITALS TAB -->
          <div v-if="activeTab === 'vitals'" class="space-y-6 animate-fade-in">
             <!-- Latest Vitals Cards -->
             <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div @click="vitalsContext = 'ta'; showVitalsModal = true" class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center cursor-pointer hover:border-blue-500/50 hover:shadow-lg transition-all group">
                   <p class="text-[10px] font-black text-slate-400 uppercase mb-3 group-hover:text-blue-500 transition-colors">Tensión Arterial</p>
                   <p class="text-2xl font-black text-slate-800">{{ vitalsHistory[0]?.ta || '--/--' }}</p>
                   <p class="text-[10px] font-bold text-blue-500 mt-1 uppercase">mmHg</p>
                </div>
                <div @click="vitalsContext = 'fc'; showVitalsModal = true" class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center cursor-pointer hover:border-rose-500/50 hover:shadow-lg transition-all group">
                   <p class="text-[10px] font-black text-slate-400 uppercase mb-3 group-hover:text-rose-500 transition-colors">Freq. Cardíaca</p>
                   <p class="text-2xl font-black text-slate-800">{{ vitalsHistory[0]?.fc || '--' }}</p>
                   <p class="text-[10px] font-bold text-rose-500 mt-1 uppercase">BPM</p>
                </div>
                <div @click="vitalsContext = 'temp'; showVitalsModal = true" class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center cursor-pointer hover:border-amber-500/50 hover:shadow-lg transition-all group">
                   <p class="text-[10px] font-black text-slate-400 uppercase mb-3 group-hover:text-amber-500 transition-colors">Temperatura</p>
                   <p class="text-2xl font-black text-slate-800">{{ vitalsHistory[0]?.temp || '--' }}</p>
                   <p class="text-[10px] font-bold text-amber-500 mt-1 uppercase">°C</p>
                </div>
                <div @click="vitalsContext = 'spo2'; showVitalsModal = true" class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center cursor-pointer hover:border-emerald-500/50 hover:shadow-lg transition-all group">
                   <p class="text-[10px] font-black text-slate-400 uppercase mb-3 group-hover:text-emerald-500 transition-colors">Saturación O2</p>
                   <p class="text-2xl font-black text-slate-800">{{ vitalsHistory[0]?.spo2 || '--' }}</p>
                <p class="text-[10px] font-bold text-emerald-500 mt-1 uppercase">% SpO2</p>
                </div>
             </div>

             <!-- Vitals Table History -->
             <div class="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl">
                <table class="w-full text-left">
                  <thead>
                    <tr class="bg-slate-50/50 border-b border-slate-100">
                      <th class="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha</th>
                      <th class="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">TA</th>
                      <th class="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">FC</th>
                      <th class="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">FR</th>
                      <th class="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">T°</th>
                      <th class="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Peso</th>
                      <th class="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">SPO2</th>
                      <th class="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Origen</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-50">
                    <tr v-for="(v, i) in vitalsHistory" :key="i" class="hover:bg-slate-50/50 transition-colors">
                      <td class="px-6 py-4">
                        <p class="text-xs font-black text-slate-800">{{ v.date.toLocaleDateString() }}</p>
                        <p class="text-[10px] font-bold text-slate-400">{{ v.date.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }}</p>
                      </td>
                      <td class="px-4 py-4 text-center font-bold text-slate-700 text-sm">{{ v.ta || '--' }}</td>
                      <td class="px-4 py-4 text-center font-bold text-slate-700 text-sm">{{ v.fc || '--' }}</td>
                      <td class="px-4 py-4 text-center font-bold text-slate-700 text-sm">{{ v.fr || '--' }}</td>
                      <td class="px-4 py-4 text-center font-bold text-slate-700 text-sm">{{ v.temp ? v.temp + '°' : '--' }}</td>
                      <td class="px-4 py-4 text-center font-bold text-slate-700 text-sm">{{ v.peso ? v.peso + 'kg' : '--' }}</td>
                      <td class="px-4 py-4 text-center font-bold text-emerald-600 text-sm">{{ v.spo2 ? v.spo2 + '%' : '--' }}</td>
                      <td class="px-6 py-4 text-right">
                         <span class="text-[9px] font-black uppercase tracking-widest bg-slate-100 px-2 py-1 rounded text-slate-500">{{ v.source }}</span>
                      </td>
                    </tr>
                    <tr v-if="!vitalsHistory.length">
                       <td colspan="8" class="py-20 text-center text-slate-300 font-bold uppercase tracking-widest text-xs">Sin registros de constantes vitales</td>
                    </tr>
                  </tbody>
                </table>
             </div>
          </div>

          <!-- PHARMACY TAB -->
          <div v-if="activeTab === 'pharmacy'" class="animate-fade-in space-y-6">
             <div class="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl">
                <table class="w-full text-left">
                  <thead>
                    <tr class="bg-slate-50/50 border-b border-slate-100">
                      <th class="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Medicamento</th>
                      <th class="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Cant.</th>
                      <th class="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Estado</th>
                      <th class="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Despachado</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-50">
                    <tr v-for="d in sortedPharmacyHistory" :key="d.id" class="hover:bg-slate-50/50 transition-colors">
                      <td class="px-6 py-4">
                        <p class="text-xs font-black text-slate-800">{{ d.medication.name }}</p>
                        <p class="text-[10px] font-bold text-slate-400">{{ d.medication.genericName }} • {{ d.medication.concentration }}</p>
                      </td>
                      <td class="px-6 py-4 text-center font-bold text-slate-700 text-sm">{{ d.quantity }}</td>
                      <td class="px-6 py-4 text-center">
                         <span :class="d.status === 'DISPENSADO' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'" class="px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest border">
                            {{ d.status }}
                         </span>
                      </td>
                      <td class="px-6 py-4 text-right">
                        <p class="text-xs font-black text-slate-800">{{ new Date(d.dispensedAt || d.createdAt).toLocaleDateString() }}</p>
                        <p class="text-[10px] font-bold text-slate-400">Por: {{ d.dispensedBy?.firstName }} {{ d.dispensedBy?.lastName }}</p>
                      </td>
                    </tr>
                    <tr v-if="!pharmacyHistory?.length">
                       <td colspan="4" class="py-20 text-center text-slate-300 font-bold uppercase tracking-widest text-xs">Sin historial de farmacia</td>
                    </tr>
                  </tbody>
                </table>
             </div>
          </div>

          <!-- DOCS TAB -->
          <div v-if="activeTab === 'docs'" class="animate-fade-in grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
             <!-- Existing Docs -->
             <div v-for="doc in (patient as any).attachments || []" :key="doc.id" class="group bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col items-center text-center relative">
                <div class="w-14 h-14 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                   {{ doc.type?.includes('IMAGEN') ? '🖼️' : '📄' }}
                </div>
                <h5 class="text-xs font-black text-slate-800 truncate w-full mb-1">{{ doc.name }}</h5>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">{{ doc.type?.replace('_', ' ') }}</p>
                
                <a :href="doc.url" target="_blank" class="w-full py-2 bg-slate-50 hover:bg-blue-600 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Ver Archivo</a>
                
                <button class="absolute top-4 right-4 text-slate-200 hover:text-rose-500 transition-colors">🗑️</button>
             </div>

             <!-- Upload Placeholder -->
             <div @click="showDocModal = true" class="bg-white rounded-3xl aspect-square border-2 border-dashed border-slate-100 flex flex-col items-center justify-center p-6 text-slate-300 hover:border-blue-200 hover:bg-blue-50/50 transition-all cursor-pointer group">
                <span class="text-4xl mb-4 group-hover:scale-110 transition-transform">➕</span>
                <p class="text-[10px] font-black uppercase tracking-widest text-center px-4 leading-relaxed text-slate-400">Subir Estudio / Imágen Médica</p>
             </div>
          </div>

        </div>
      </div>
    </div>

    <!-- MODALES DE CARGA REAL -->

    <!-- Modal: Evolución SOAP -->
    <div v-if="showEncounterModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
       <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" @click="showEncounterModal = false"></div>
       <div class="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-fade-in-up flex flex-col max-h-[90vh]">
          <div class="bg-blue-600 p-8 text-white relative">
             <div class="absolute right-8 top-1/2 -translate-y-1/2 opacity-20 text-6xl">✍️</div>
             <h3 class="text-2xl font-black uppercase tracking-tight">Nueva Evolución Médica</h3>
             <p class="text-blue-100 font-bold opacity-80">Registro estructurado SOAP del encuentro clínico.</p>
          </div>
          
          <div class="p-8 sm:p-10 overflow-y-auto custom-scrollbar flex-1">
             <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div class="md:col-span-2">
                   <label class="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Especialidad / Servicio</label>
                   <select v-model="encounterForm.specialty" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all">
                      <option value="MEDICINA_GENERAL">Medicina General</option>
                      <option value="MEDICINA_INTERNA">Medicina Interna</option>
                      <option value="PEDIATRIA">Pediatría</option>
                      <option value="GINECOLOGIA">Ginecología</option>
                      <option value="TRAUMATOLOGIA">Traumatología</option>
                      <option value="CIRUGIA">Cirugía</option>
                   </select>
                </div>
                
                <div class="space-y-6">
                   <div>
                      <label class="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Sujetivo (S)</label>
                      <textarea v-model="encounterForm.subjective" rows="3" placeholder="Síntomas, motivo de consulta, evolución..." class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all custom-scrollbar"></textarea>
                   </div>
                   <div>
                      <label class="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Objetivo (O)</label>
                      <textarea v-model="encounterForm.objective" rows="3" placeholder="Hallazgos físicos, signos..." class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all custom-scrollbar"></textarea>
                   </div>
                </div>

                <div class="space-y-6">
                   <div>
                      <label class="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Análisis y Diagnóstico (A)</label>
                      <input v-model="encounterForm.diagnosis" placeholder="Nombre de la patología..." class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all mb-3" />
                      <input v-model="encounterForm.diagnosisCode" placeholder="Código CIE-10 (Ej: J06.9)" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-mono font-bold text-blue-600 focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all" />
                   </div>
                   <div>
                      <label class="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Plan y Tratamiento (P)</label>
                      <textarea v-model="encounterForm.plan" rows="3" placeholder="Indicaciones, recetas, paraclínicos..." class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all custom-scrollbar"></textarea>
                   </div>
                </div>

                <!-- Digital Prescription Sync -->
                <div class="md:col-span-2 bg-blue-50/50 p-8 rounded-[2rem] border border-blue-100/50">
                   <h4 class="text-sm font-black text-blue-800 uppercase tracking-widest mb-6 flex items-center gap-2">
                      <span class="text-xl">💊</span> Prescripción Digital Sincronizada
                   </h4>
                   
                   <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end mb-6">
                      <div class="md:col-span-2">
                         <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Medicamento del Inventario</label>
                         <select v-model="currentPrescription.medicationId" class="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-100">
                            <option value="">Seleccione medicamento...</option>
                            <option v-for="m in (allMedications as any[])" :key="m.id" :value="m.id">
                               {{ m.name }} ({{ m.genericName }} - {{ m.concentration }}) - Stock: {{ m.currentStock }}
                            </option>
                         </select>
                      </div>
                      <div>
                         <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Cantidad</label>
                         <input v-model.number="currentPrescription.quantity" type="number" class="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none" />
                      </div>
                      <button @click="addPrescriptionToPlan" class="py-4 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all">
                         Añadir a Receta
                      </button>
                   </div>

                   <div v-if="encounterForm.prescriptions.length > 0" class="space-y-2">
                      <div v-for="(p, idx) in encounterForm.prescriptions" :key="idx" class="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-100 shadow-sm animate-fade-in">
                         <div class="flex items-center gap-4">
                            <span class="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-black text-xs">x{{ p.quantity }}</span>
                            <div>
                               <p class="text-xs font-black text-slate-800">{{ p.medName }}</p>
                               <p class="text-[9px] font-bold text-slate-400 uppercase">{{ p.medGeneric }}</p>
                            </div>
                         </div>
                         <button @click="removePrescription(idx)" class="text-slate-300 hover:text-rose-500 transition-colors">🗑️</button>
                      </div>
                   </div>
                   <div v-else class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-[10px] font-black uppercase tracking-widest">
                      No se han añadido medicamentos del sistema a esta receta.
                   </div>
                </div>
             </div>
          </div>
          
          <div class="p-8 border-t border-slate-50 flex justify-end gap-4 bg-slate-50/50">
             <button 
               @click="handleRefineSoap"
               :disabled="refining"
               class="mr-auto px-6 py-4 bg-emerald-100 text-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-200 transition-all flex items-center gap-2 border border-emerald-200 shadow-sm"
             >
               <span v-if="refining" class="animate-spin text-sm">🌀</span>
               <span v-else>✨</span>
               Optimizar con IA
             </button>
             <button @click="showEncounterModal = false" class="px-6 py-2 font-black uppercase tracking-widest text-slate-400 text-xs">Cancelar</button>
             <button 
               @click="handleSaveEncounter" 
               :disabled="savingEncounter"
               class="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all text-xs uppercase tracking-widest flex items-center gap-2"
             >
               <span v-if="savingEncounter" class="animate-spin text-sm">🌀</span>
               Guardar Encuentro
             </button>
          </div>
       </div>
    </div>

    <!-- Modal: Signos Vitales -->
     <div v-if="showVitalsModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" @click="showVitalsModal = false"></div>
        <div class="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-fade-in-up">
           <div class="bg-amber-500 p-8 text-white">
              <h3 class="text-2xl font-black uppercase tracking-tight">
                 {{ vitalsContext === 'all' ? 'Registro de Biometría' : 'Actualizar Dato Clínico' }}
              </h3>
              <p class="text-amber-100 font-bold opacity-80">
                 {{ vitalsContext === 'all' ? 'Actualización de constantes vitales del paciente.' : 'Ingrese el valor medido para continuar.' }}
              </p>
           </div>
           <div class="p-8 space-y-6">
              <div v-if="vitalsContext === 'all' || vitalsContext === 'ta'">
                 <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tensión Arterial (mmHg)</label>
                 <input v-model="vitalsForm.ta" placeholder="Ej: 120/80" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-800 focus:bg-white focus:ring-4 focus:ring-amber-100 outline-none transition-all" />
              </div>
              <div v-if="vitalsContext === 'all' || vitalsContext === 'fc'">
                 <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Frecuencia Cardíaca (BPM)</label>
                 <input v-model="vitalsForm.fc" placeholder="Ej: 72" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-800 focus:bg-white focus:ring-4 focus:ring-amber-100 outline-none transition-all" />
              </div>
              <div v-if="vitalsContext === 'all' || vitalsContext === 'temp'">
                 <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Temperatura (°C)</label>
                 <input v-model="vitalsForm.temp" placeholder="Ej: 36.5" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-800 focus:bg-white focus:ring-4 focus:ring-amber-100 outline-none transition-all" />
              </div>
              <div v-if="vitalsContext === 'all' || vitalsContext === 'spo2'">
                 <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Saturación O2 (%)</label>
                 <input v-model="vitalsForm.spo2" placeholder="Ej: 98" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-800 focus:bg-white focus:ring-4 focus:ring-amber-100 outline-none transition-all" />
              </div>
              <div v-if="vitalsContext === 'all'" class="grid grid-cols-2 gap-4">
                 <div>
                    <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Peso (Kg)</label>
                    <input v-model="vitalsForm.peso" placeholder="70" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-800 focus:bg-white focus:ring-4 focus:ring-amber-100 outline-none transition-all" />
                 </div>
                 <div>
                    <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Frec. Resp.</label>
                    <input v-model="vitalsForm.fr" placeholder="18" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-slate-800 focus:bg-white focus:ring-4 focus:ring-amber-100 outline-none transition-all" />
                 </div>
              </div>
           </div>
           <div class="p-8 border-t border-slate-50 flex justify-end gap-4">
              <button @click="showVitalsModal = false" class="px-8 py-3 font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors">Cancelar</button>
              <button @click="handleSaveVitals" class="px-10 py-3 bg-amber-500 text-white rounded-xl font-black shadow-lg shadow-amber-500/30 hover:bg-amber-600 transition-all">✅ Registrar {{ vitalsContext === 'all' ? 'Todo' : 'Dato' }}</button>
           </div>
        </div>
     </div>

    <!-- Modal: Cargar Documento -->
    <div v-if="showDocModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
       <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" @click="showDocModal = false"></div>
       <div class="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-fade-in-up">
          <div class="bg-indigo-600 p-8 text-white text-center">
             <div class="text-4xl mb-2">📁</div>
             <h3 class="text-xl font-black uppercase tracking-tight">Archivo Clínico</h3>
             <p class="text-indigo-100 text-sm font-bold opacity-80">Sube escaneos, PDFs o fotografías médicas.</p>
          </div>
          <div class="p-8 space-y-6">
             <div>
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Nombre del Documento</label>
                <input v-model="docForm.name" placeholder="Ej: Rayos X de Torax" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-800 focus:bg-white outline-none transition-all" />
             </div>
             <div>
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tipo</label>
                <select v-model="docForm.type" class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-800 focus:bg-white outline-none transition-all">
                   <option value="ESTUDIO_IMAGEN">Imagen / Rayos X</option>
                   <option value="LABORATORIO_EXTERNO">Laboratorio Externo</option>
                   <option value="INFORME_MEDICO">Informe / Referencia</option>
                   <option value="OTROS">Otros</option>
                </select>
             </div>
             <div>
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">URL del Archivo (Simulación)</label>
                <input v-model="docForm.url" placeholder="https://..." class="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-800 focus:bg-white outline-none transition-all" />
             </div>
          </div>
          <div class="p-8 bg-slate-50/50 flex justify-end gap-3">
             <button @click="showDocModal = false" class="px-6 py-2 font-black uppercase tracking-widest text-slate-400 text-xs">Cerrar</button>
             <button @click="handleUploadDoc" :disabled="savingDoc" class="px-8 py-3 bg-indigo-600 text-white rounded-xl font-black shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all text-sm disabled:opacity-50">
                <span v-if="savingDoc" class="animate-pulse">Subiendo...</span>
                <span v-else>✅ Subir</span>
             </button>
          </div>
       </div>
    </div>
    
    <!-- MODALES DE CARGA REAL (continuación del cambio anterior) -->
    
    <!-- Modal: Editar Antecedentes -->
    <div v-if="showHistoryModal" class="fixed inset-0 z-[120] flex items-center justify-center p-4">
       <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-md" @click="showHistoryModal = false"></div>
       <div class="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl relative overflow-hidden animate-fade-in-up border border-white/20">
          <div class="bg-gradient-to-br from-slate-800 to-slate-900 p-10 text-white relative">
             <div class="w-16 h-16 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-2xl">📋</div>
             <h3 class="text-3xl font-black uppercase tracking-tight mb-2">Editar Antecedentes</h3>
             <p class="text-slate-400 font-bold opacity-90 leading-relaxed text-sm">Actualiza el historial patológico del paciente. Los datos se guardarán de forma encriptada.</p>
          </div>
          
          <div class="p-10 space-y-8 bg-slate-50/30">
             <div class="grid grid-cols-1 gap-6">
                <div class="space-y-3">
                   <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Antecedentes Personales</label>
                   <textarea 
                     v-model="historyForm.personalHistory"
                     rows="4"
                     class="w-full bg-white border border-slate-100 rounded-3xl p-6 font-bold text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-sm placeholder:text-slate-300"
                     placeholder="Ej: Hipertensión, Diabetes Tipo 2, Cirugías previas..."
                   ></textarea>
                </div>
                
                <div class="space-y-3">
                   <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Antecedentes Familiares</label>
                   <textarea 
                     v-model="historyForm.familyHistory"
                     rows="4"
                     class="w-full bg-white border border-slate-100 rounded-3xl p-6 font-bold text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-sm placeholder:text-slate-300"
                     placeholder="Ej: Padre con cardiopatía, Madre con cáncer de mama..."
                   ></textarea>
                </div>
             </div>
          </div>
          
          <div class="p-10 bg-white flex justify-end gap-4 shadow-[0_-20px_40px_-15px_rgba(0,0,0,0.05)]">
             <button @click="showHistoryModal = false" class="px-10 py-4 font-black uppercase tracking-widest text-slate-400 text-xs hover:text-slate-600 transition-all">Cancelar</button>
             <button 
               @click="handleSaveHistory" 
               :disabled="savingHistory"
               class="px-14 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl hover:bg-slate-800 transition-all text-xs uppercase tracking-widest flex items-center gap-3 disabled:opacity-50"
             >
                <span v-if="savingHistory" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                {{ savingHistory ? 'Guardando...' : 'Guardar Historial' }}
             </button>
          </div>
       </div>
    </div>

    <!-- Modal: Resumen Maestro IA -->

    <div v-if="showAiModal && aiSummary" class="fixed inset-0 z-[110] flex items-center justify-center p-4">
       <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-md" @click="showAiModal = false"></div>
       <div class="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl relative overflow-hidden animate-fade-in-up border border-white/20">
          <div class="bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-700 p-10 text-white relative">
             <div class="absolute right-[-20px] top-[-20px] w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
             <div class="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-2xl">✨</div>
             <h3 class="text-3xl font-black uppercase tracking-tight mb-2">Resumen Clínico Inteligente</h3>
             <p class="text-blue-100 font-bold opacity-90 leading-relaxed text-sm">Visión ejecutiva generada por el motor de razonamiento de Antigravity Hub.</p>
          </div>
          
          <div class="p-10 space-y-8 bg-slate-50/30">
             <div class="space-y-4">
                <p class="text-[10px] font-black text-blue-500 uppercase tracking-widest">Análisis Narrativo</p>
                <p class="text-slate-700 font-bold leading-relaxed italic text-base">"{{ (aiSummary as any).summary }}"</p>
             </div>
             
             <div class="grid grid-cols-1 gap-4">
                <div v-if="(aiSummary as any).alerts?.length" class="space-y-3">
                   <p class="text-[10px] font-black text-rose-500 uppercase tracking-widest">Alertas Detectadas</p>
                   <div v-for="alert in (aiSummary as any).alerts" :key="alert" class="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-700 font-bold text-xs shadow-sm">
                      <span>🚩</span> {{ alert }}
                   </div>
                </div>
                
                <div class="space-y-3">
                   <p class="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Acciones Sugeridas</p>
                   <div v-for="action in (aiSummary as any).nextActions" :key="action" class="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-700 font-bold text-xs shadow-sm">
                      <span>🎯</span> {{ action }}
                   </div>
                </div>
             </div>
          </div>
          
          <div class="p-8 text-center bg-white">
             <button @click="showAiModal = false" class="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl hover:bg-slate-800 transition-all text-sm uppercase tracking-widest">Entendido, Cerrar</button>
          </div>
       </div>
    </div>

    <!-- Modal: Detalle de Registro (Timeline) -->
     <div v-if="selectedEvent" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" @click="selectedEvent = null"></div>
        <div class="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-fade-in-up">
           <div class="p-8 border-b border-slate-50 flex justify-between items-center">
              <div class="flex items-center gap-4">
                 <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" :class="selectedEvent.color.replace('bg-', 'bg-opacity-10 text-')">
                    {{ selectedEvent.icon }}
                 </div>
                 <div>
                    <h4 class="text-lg font-black text-slate-800 uppercase tracking-tight">{{ selectedEvent.title }}</h4>
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">{{ selectedEvent.date.toLocaleString() }}</p>
                 </div>
              </div>
              <button @click="selectedEvent = null" class="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 text-xl">✕</button>
           </div>
           
           <div class="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-8">
              <!-- Signos Vitales si existen -->
              <div v-if="selectedEvent.vitalSigns && Object.keys(selectedEvent.vitalSigns).length > 0" class="space-y-4">
                 <p class="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2">
                    <span class="w-2 h-2 bg-blue-500 rounded-full"></span> Constantes Vitales registradas
                 </p>
                 <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div v-for="(label, key) in { ta: 'Tensión', fc: 'Frecuencia', temp: 'Temp.', spo2: 'SpO2' }" :key="key" class="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col items-center">
                       <span class="text-[9px] font-black text-slate-400 uppercase">{{ label }}</span>
                       <span class="text-sm font-black text-slate-700">{{ selectedEvent.vitalSigns[key] || '--' }}</span>
                    </div>
                 </div>

              </div>

              <!-- SOAP y Notas -->
              <div class="space-y-6">
                 <div v-if="selectedEvent.subjective">
                    <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Subjetivo (S)</p>
                    <p class="text-sm font-bold text-slate-700 bg-slate-50/50 p-4 rounded-2xl border border-slate-50">{{ selectedEvent.subjective }}</p>
                 </div>
                 <div v-if="selectedEvent.objective">
                    <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Objetivo (O)</p>
                    <p class="text-sm font-bold text-slate-700 bg-slate-50/50 p-4 rounded-2xl border border-slate-50">{{ selectedEvent.objective }}</p>
                 </div>
                 <div v-if="selectedEvent.desc || selectedEvent.assessment">
                    <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Análisis / Evolución (A)</p>
                    <p class="text-sm font-black text-blue-600 bg-blue-50/30 p-4 rounded-2xl border border-blue-100">{{ selectedEvent.desc || selectedEvent.assessment }}</p>
                 </div>
                 <div v-if="selectedEvent.diagnosis">
                    <p class="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2">Diagnóstico</p>
                    <div class="flex items-center gap-3">
                       <span class="px-3 py-1 bg-rose-100 text-rose-600 rounded-lg font-mono text-xs font-black">{{ selectedEvent.diagnosisCode || 'CIE-10' }}</span>
                       <span class="text-sm font-black text-slate-800">{{ selectedEvent.diagnosis }}</span>
                    </div>
                 </div>
                 <div v-if="selectedEvent.plan">
                    <p class="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Plan y Tratamiento (P)</p>
                    <p class="text-sm font-bold text-slate-700 bg-emerald-50/30 p-4 rounded-2xl border border-emerald-100">{{ selectedEvent.plan }}</p>
                 </div>
              </div>

              <div class="pt-4 border-t border-slate-50 flex items-center justify-between">
                 <div class="flex items-center gap-2">
                    <span class="text-[10px] font-black text-slate-300 uppercase">ID de Seguimiento</span>
                    <span class="text-[9px] font-mono bg-slate-50 px-2 py-1 rounded text-slate-400">{{ selectedEvent.id }}</span>
                 </div>
              </div>
           </div>
           
           <div class="p-8 bg-slate-50/50 text-center">
              <button @click="selectedEvent = null" class="px-12 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-black shadow-sm hover:bg-slate-50 transition-all text-xs uppercase tracking-widest">Cerrar Detalle</button>
           </div>
        </div>
     </div>

      <!-- Modal: Resumen IA -->
      <div v-if="showAiModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
         <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-md" @click="showAiModal = false"></div>
         <div class="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-fade-in-up flex flex-col max-h-[80vh]">
            <div class="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white relative">
               <div class="absolute right-8 top-1/2 -translate-y-1/2 opacity-20 text-6xl">✨</div>
               <h3 class="text-2xl font-black uppercase tracking-tight">Resumen Inteligente</h3>
               <p class="text-blue-100 font-bold opacity-80">Análisis automático del historial clínico.</p>
            </div>
            
            <div class="p-8 sm:p-10 overflow-y-auto custom-scrollbar flex-1">
               <div class="prose prose-slate max-w-none text-slate-700 font-bold leading-relaxed whitespace-pre-wrap">
                  {{ (aiSummary as any)?.summary }}
               </div>
            </div>
            
            <div class="p-8 border-t border-slate-50 flex justify-center bg-slate-50/50">
               <button @click="showAiModal = false" class="px-12 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all text-xs uppercase tracking-widest">Entendido</button>
            </div>
         </div>
      </div>
    
    <!-- Floating AI Assistant -->
    <ClinicalAssistant 
      v-if="patient" 
      :patientId="patientId" 
      :patientName="`${(patient as any).firstName} ${(patient as any).lastName}`" 
    />

    <!-- Hidden Print Area -->
    <Teleport to="body">
      <div v-if="printOrder" class="hidden print:block bg-white text-black">
        <LabReport :order="printOrder" />
      </div>
    </Teleport>
  </div>
</template>



<style scoped>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}
.animate-fade-in-up {
  animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
</style>
