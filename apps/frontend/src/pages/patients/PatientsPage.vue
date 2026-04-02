<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { useCreatePatient, usePatients, useCreateEmergency } from '@/composables/useApi';
import { useRouter } from 'vue-router';

const router = useRouter();
const { mutate: createPatient, isPending, isSuccess, isError, error } = useCreatePatient();
const { mutate: createEmergency, isPending: isEmergencyPending } = useCreateEmergency();
const successMessage = ref('La historia clínica ha sido almacenada exitosamente.');

// Vista principal vs Modo Formulario
const isCreating = ref(false);

// Objeto reactivo alineado con CreatePatientDto
const formData = reactive({
  cedula: '',
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: 'MASCULINO',
  patientType: 'ESTUDIANTE',
  phone: '',
  email: '',
  address: '',
  bloodType: '',
  allergies: '',
  emergencyContact: '',
  emergencyPhone: '',
  employeeId: '',
  department: '',
  studentId: '',
  admitToEmergency: false,
  triageLevel: 'NIVEL_3_URGENCIA',
  chiefComplaint: '',
});

// Búsqueda y Paginación
const searchQuery = ref('');
const { data: patientsResponse, isLoading: isLoadingPatients } = usePatients(computed(() => ({
  search: searchQuery.value,
  limit: 10
})));

const patients = computed(() => {
  const data = (patientsResponse.value as any)?.data || [];
  return data;
});

// Búsqueda por Voz
const isListening = ref(false);
const startVoiceSearch = () => {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert('Tu navegador no soporta búsqueda por voz.');
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'es-ES';
  recognition.interimResults = false;

  recognition.onstart = () => { isListening.value = true; };
  recognition.onend = () => { isListening.value = false; };
  recognition.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript;
    searchQuery.value = transcript;
  };

  recognition.start();
};

// Wizard state
const currentStep = ref(1);
const totalSteps = 4;

const nextStep = () => { if (currentStep.value < totalSteps) currentStep.value++; };
const prevStep = () => { if (currentStep.value > 1) currentStep.value--; };

const handleSubmit = () => {
  const payload = {
    ...formData,
    dateOfBirth: new Date(formData.dateOfBirth).toISOString(),
  };
  
  Object.keys(payload).forEach(key => {
    if ((payload as any)[key] === '') delete (payload as any)[key];
  });

  const { admitToEmergency, triageLevel, chiefComplaint, ...patientPayload } = payload as any;

  createPatient(patientPayload, {
    onSuccess: (res: any) => {
      if (admitToEmergency && res?.id) {
        successMessage.value = 'Paciente guardado... Ingresando a Emergencias...';
        createEmergency({ patientId: res.id, triageLevel, chiefComplaint }, {
          onSuccess: () => finalize('¡Paciente Registrado y Admitido en Emergencias!')
        });
      } else {
        finalize('La historia clínica ha sido almacenada exitosamente.');
      }
    }
  });

  function finalize(msg: string) {
    successMessage.value = msg;
    setTimeout(() => {
      isCreating.value = false;
      currentStep.value = 1;
      Object.assign(formData, { cedula:'', firstName:'', lastName:'', dateOfBirth:'', gender:'MASCULINO', patientType:'ESTUDIANTE', phone:'', email:'', address:'', bloodType:'', allergies:'', emergencyContact:'', emergencyPhone:'', employeeId:'', department:'', studentId:'', admitToEmergency: false, triageLevel: 'NIVEL_3_URGENCIA', chiefComplaint: '' });
    }, 2500);
  }
};
</script>

<template>
  <div class="p-4 sm:p-8 max-w-7xl mx-auto h-full flex flex-col font-sans">
    
    <!-- Volver Switch -->
    <div class="mb-6">
      <button 
        @click="router.push('/')" 
        class="inline-flex items-center gap-3 text-slate-400 hover:text-blue-500 font-extrabold transition-colors group"
      >
        <div class="p-2.5 bg-white/5 dark:bg-slate-800/40 backdrop-blur-md rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm border border-white/10 dark:border-slate-700 group-active:scale-95">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </div>
        <span>Volver al Dashboard</span>
      </button>
    </div>

    <!-- MAIN VIEW: Listing -->
    <div v-if="!isCreating" class="animate-fade-in-up flex-1 flex flex-col">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
        <div class="flex-1 w-full max-w-2xl">
          <h1 class="text-[2.5rem] font-extrabold text-slate-800 dark:text-white tracking-tight leading-none mb-3">Gestión de Pacientes</h1>
          <p class="text-slate-500 dark:text-slate-400 font-medium mb-6">Administración de historias clínicas y admisiones de la institución.</p>
          
          <div class="relative group flex items-center gap-3">
            <div class="relative flex-1">
              <span class="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">🔍</span>
              <input 
                v-model="searchQuery"
                type="text" 
                placeholder="Buscar por Nombre, Apellido o Cédula..." 
                class="w-full pl-14 pr-6 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] shadow-sm focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold text-slate-700 dark:text-slate-100"
              />
            </div>
            <button 
              @click="startVoiceSearch"
              class="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-200 dark:hover:border-blue-800 transition-all text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm"
              title="Buscar por voz"
            >
              <span v-if="isListening" class="animate-pulse">🎙️</span>
              <span v-else>🎤</span>
            </button>
          </div>
        </div>
        <button @click="isCreating = true" class="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-lg font-extrabold rounded-2xl shadow-xl shadow-blue-500/30 transition-all transform hover:-translate-y-1 flex items-center gap-3 shrink-0">
          <span>+</span> Nueva Historia / Admisión
        </button>
      </div>

      <!-- TABLE VIEW -->
      <div class="flex-1 bg-white dark:bg-slate-900 rounded-[2.5rem] overflow-hidden border border-slate-100 dark:border-slate-800 shadow-[0_4px_30px_-5px_rgba(0,0,0,0.03)] flex flex-col">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                  <th class="px-8 py-5 text-left text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Paciente</th>
                  <th class="px-6 py-5 text-left text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Identificación</th>
                  <th class="px-6 py-5 text-left text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Tipo</th>
                  <th class="px-6 py-5 text-left text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Contacto</th>
                  <th class="px-8 py-5 text-right text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50 dark:divide-slate-800">
                <tr v-for="patient in patients" :key="patient.id" class="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors group">
                  <td class="px-8 py-5">
                    <div class="flex items-center gap-4">
                      <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center text-xl font-bold text-slate-500 dark:text-slate-400 group-hover:from-blue-100 group-hover:to-blue-200 dark:group-hover:from-blue-900 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all">
                        {{ patient.firstName.charAt(0) }}{{ patient.lastName.charAt(0) }}
                      </div>
                      <div>
                        <p class="font-extrabold text-slate-800 dark:text-white text-lg leading-tight uppercase">{{ patient.firstName }} {{ patient.lastName }}</p>
                        <p class="text-xs font-bold text-slate-400 dark:text-slate-500">{{ new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear() }} años • {{ patient.gender }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-5">
                    <span class="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-sm font-black tracking-wider uppercase border border-slate-200 dark:border-slate-700">{{ patient.cedula }}</span>
                  </td>
                  <td class="px-6 py-5">
                    <span class="text-sm font-bold text-slate-500 dark:text-slate-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-full border border-blue-100 dark:border-blue-800">{{ patient.patientType?.replace('_', ' ') }}</span>
                  </td>
                  <td class="px-6 py-5">
                    <p class="text-sm font-bold text-slate-600 dark:text-slate-300">{{ patient.phone || 'Sin teléfono' }}</p>
                    <p class="text-xs font-semibold text-slate-400 dark:text-slate-500">{{ patient.email || 'Sin correo' }}</p>
                  </td>
                  <td class="px-8 py-5 text-right">
                    <button 
                      @click="router.push(`/patients/${patient.id}`)"
                      class="px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black text-sm rounded-xl hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white dark:hover:text-white hover:border-blue-600 dark:hover:border-blue-500 transition-all shadow-sm hover:shadow-blue-500/20"
                    >
                      📂 Abrir Historia
                    </button>
                  </td>
                </tr>
                <tr v-if="patients.length === 0 && !isLoadingPatients">
                  <td colspan="5" class="py-20 text-center">
                    <div class="text-6xl mb-4">🔍</div>
                    <h3 class="text-xl font-bold text-slate-800 dark:text-white">No se encontraron pacientes</h3>
                    <p class="text-slate-500 dark:text-slate-400">Prueba con otros criterios de búsqueda o registra uno nuevo.</p>
                  </td>
                </tr>
                <tr v-if="isLoadingPatients">
                  <td colspan="5" class="py-20 text-center">
                    <div class="animate-spin text-4xl mb-4 inline-block">⏳</div>
                    <p class="text-slate-500 font-bold">Cargando base de datos...</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
      </div>
    </div>

    <!-- FORM VIEW: Wizard -->
    <div v-else class="animate-fade-in-up flex flex-col xl:flex-row gap-8 flex-1 min-h-0">
      
      <!-- Progress Sidebar -->
      <div class="w-full xl:w-[320px] shrink-0 space-y-4 relative">
        <div class="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2.5rem] p-8 shadow-xl shadow-blue-500/20 text-white relative overflow-hidden">
          <div class="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          
          <h2 class="text-2xl font-extrabold mb-8 tracking-tight relative z-10">Historia Clínica<br/><span class="text-blue-200">Admisión</span></h2>
          
          <div class="relative z-10 space-y-8">
            <div class="flex items-start gap-4" :class="currentStep === 1 ? 'opacity-100' : 'opacity-50'">
              <div class="w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold font-mono transition-colors" :class="currentStep >= 1 ? 'bg-white text-blue-600' : 'bg-blue-500/50 text-white'">1</div>
              <div>
                <h4 class="font-bold text-lg">Identidad</h4>
                <p class="text-xs text-blue-200 font-medium">Datos biométricos y personales del paciente.</p>
              </div>
            </div>
            
            <div class="flex items-start gap-4" :class="currentStep === 2 ? 'opacity-100' : 'opacity-40'">
              <div class="w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold font-mono transition-colors" :class="currentStep >= 2 ? 'bg-white text-blue-600' : 'bg-blue-500/50 text-white'">2</div>
              <div>
                <h4 class="font-bold text-lg">Contacto & Alergias</h4>
                <p class="text-xs text-blue-200 font-medium">Dirección, grupo sanguíneo y emergencia.</p>
              </div>
            </div>

            <div class="flex items-start gap-4" :class="currentStep === 3 ? 'opacity-100' : 'opacity-40'">
              <div class="w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold font-mono transition-colors" :class="currentStep >= 3 ? 'bg-white text-blue-600' : 'bg-blue-500/50 text-white'">3</div>
              <div>
                <h4 class="font-bold text-lg">Institucional</h4>
                <p class="text-xs text-blue-200 font-medium">Vinculación universitaria.</p>
              </div>
            </div>

            <div class="flex items-start gap-4" :class="currentStep === 4 ? 'opacity-100' : 'opacity-40'">
              <div class="w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold font-mono transition-colors" :class="currentStep >= 4 ? 'bg-white text-blue-600' : 'bg-blue-500/50 text-white'">4</div>
              <div>
                <h4 class="font-bold text-lg">Admisión <span class="text-xs bg-white/20 px-2 py-0.5 border border-white/30 rounded-full ml-1">Opcional</span></h4>
                <p class="text-xs text-blue-200 font-medium">Triaje y Motivo de Consulta.</p>
              </div>
            </div>
          </div>
        </div>
        
        <button @click="isCreating = false" class="w-full py-4 text-slate-500 hover:text-rose-500 font-bold transition-colors">
          Cancelar Admisión
        </button>
      </div>

      <!-- Wizard Form Area -->
      <div class="flex-1 bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 sm:p-12 shadow-[0_4px_30px_-5px_rgba(0,0,0,0.03)] border border-slate-50 dark:border-slate-800 overflow-y-auto custom-scrollbar relative flex flex-col">
        
        <div v-if="isSuccess" class="absolute inset-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-[2.5rem]">
           <div class="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 dark:text-emerald-400 rounded-full flex items-center justify-center text-5xl mb-6 shadow-lg shadow-emerald-500/30">✅</div>
           <h2 class="text-3xl font-extrabold text-slate-800 dark:text-white mb-2">¡Completado!</h2>
           <p class="text-slate-600 dark:text-slate-300 font-bold text-center px-8 text-lg">{{ successMessage }}</p>
        </div>

        <form @submit.prevent="handleSubmit" class="flex-1 flex flex-col min-h-0">
          <!-- Step 1: Identidad -->
          <div v-show="currentStep === 1" class="space-y-8 animate-fade-in-up flex-1">
            <h3 class="text-[1.75rem] font-extrabold text-slate-800 dark:text-white tracking-tight">Identificación Personal</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Cédula o Pasaporte <span class="text-rose-500">*</span></label>
                <input v-model="formData.cedula" required type="text" placeholder="Ej. V-12345678" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
              
              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Nombres <span class="text-rose-500">*</span></label>
                <input v-model="formData.firstName" required type="text" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Apellidos <span class="text-rose-500">*</span></label>
                <input v-model="formData.lastName" required type="text" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Fecha de Nacimiento <span class="text-rose-500">*</span></label>
                <input v-model="formData.dateOfBirth" required type="date" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Género Biológico <span class="text-rose-500">*</span></label>
                <select v-model="formData.gender" required class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold">
                  <option value="MASCULINO">Masculino</option>
                  <option value="FEMENINO">Femenino</option>
                  <option value="OTRO">Otro</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Step 2: Clinico / Contacto -->
          <div v-show="currentStep === 2" class="space-y-8 animate-fade-in-up flex-1">
            <h3 class="text-[1.75rem] font-extrabold text-slate-800 dark:text-white tracking-tight">Comunicación e Historial Base</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Dirección de Residencia</label>
                <textarea v-model="formData.address" rows="2" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold custom-scrollbar"></textarea>
              </div>
              
              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Teléfono Personal</label>
                <input v-model="formData.phone" type="tel" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Correo Electrónico</label>
                <input v-model="formData.email" type="email" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>

              <div class="p-6 bg-red-50/50 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-900/30 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="md:col-span-2 flex items-center gap-2 mb-2">
                  <span class="text-xl">🩸</span> <h4 class="font-extrabold text-red-900 dark:text-red-400">Alerta Clínica Primaria</h4>
                </div>
                <div>
                  <label class="block text-sm font-bold text-red-800 dark:text-red-400 mb-2">Tipo de Sangre</label>
                  <input v-model="formData.bloodType" type="text" placeholder="Ej. O+" class="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-red-100 dark:border-red-900/30 rounded-2xl text-slate-800 dark:text-slate-100 focus:ring-4 focus:ring-red-100 outline-none transition-all font-semibold" />
                </div>
                <div>
                  <label class="block text-sm font-bold text-red-800 dark:text-red-400 mb-2">Alergias Conocidas</label>
                  <input v-model="formData.allergies" type="text" placeholder="Medicamentos, Alimentos..." class="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-red-100 dark:border-red-900/30 rounded-2xl text-slate-800 dark:text-slate-100 focus:ring-4 focus:ring-red-100 outline-none transition-all font-semibold" />
                </div>
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Contacto de Emergencia</label>
                <input v-model="formData.emergencyContact" type="text" placeholder="Nombre (Parentesco)" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Teléfono de Emergencia</label>
                <input v-model="formData.emergencyPhone" type="tel" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
            </div>
          </div>

          <!-- Step 3: Institucional -->
          <div v-show="currentStep === 3" class="space-y-8 animate-fade-in-up flex-1">
            <h3 class="text-[1.75rem] font-extrabold text-slate-800 dark:text-white tracking-tight">Vinculación Universitaria</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Clasificación del Paciente <span class="text-rose-500">*</span></label>
                <select v-model="formData.patientType" required class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold">
                  <option value="ESTUDIANTE">Estudiante</option>
                  <option value="DOCENTE">Docente</option>
                  <option value="ADMINISTRATIVO">Personal Administrativo</option>
                  <option value="OBRERO">Obrero</option>
                  <option value="CARGA_FAMILIAR">Carga Familiar</option>
                  <option value="JUBILADO">Jubilado / Pensionado</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">ID Empleado (Si aplica)</label>
                <input v-model="formData.employeeId" type="text" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">ID Estudiante / Matrícula</label>
                <input v-model="formData.studentId" type="text" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Departamento / Facultad</label>
                <input v-model="formData.department" type="text" class="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-300 dark:focus:border-blue-800 outline-none transition-all font-semibold" />
              </div>
            </div>
          </div>

          <!-- Step 4: Admisión Medica -->
          <div v-show="currentStep === 4" class="space-y-8 animate-fade-in-up flex-1">
            <h3 class="text-[1.75rem] font-extrabold text-slate-800 dark:text-white tracking-tight">Ingreso Médico a Emergencias</h3>
            
            <div class="p-6 bg-rose-50 dark:bg-rose-950/20 rounded-2xl border border-rose-100 dark:border-rose-900/30 flex gap-4 items-start cursor-pointer hover:bg-rose-100/50 dark:hover:bg-rose-900/40 transition-colors" @click="formData.admitToEmergency = !formData.admitToEmergency">
              <input type="checkbox" v-model="formData.admitToEmergency" class="w-6 h-6 mt-1 rounded text-rose-500 focus:ring-rose-500 cursor-pointer" />
              <div>
                <h4 class="text-lg font-bold text-rose-900 dark:text-rose-300">Admitir en Sala de Emergencias Inmediatamente</h4>
                <p class="text-sm font-medium text-rose-700 dark:text-rose-400">Si activas esta option, el paciente será ingresado automáticamente a Emergencias y aparecerá de inmediato en el Dashboard para ser atendido por el Personal de Guardia.</p>
              </div>
            </div>

            <div v-if="formData.admitToEmergency" class="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up mt-6">
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Motivo de Consulta / Patología <span class="text-rose-500">*</span></label>
                <textarea v-model="formData.chiefComplaint" :required="formData.admitToEmergency" rows="3" placeholder="Síntomas principales, dolor agudo, trauma..." class="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-900/20 focus:border-rose-300 dark:focus:border-rose-800 outline-none transition-all font-semibold custom-scrollbar"></textarea>
              </div>
              
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Clasificación de Triaje (Escala Manchester) <span class="text-rose-500">*</span></label>
                <select v-model="formData.triageLevel" :required="formData.admitToEmergency" class="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-900/20 focus:border-rose-300 dark:focus:border-rose-800 outline-none transition-all font-semibold">
                  <option value="NIVEL_1_RESUCITACION">🔴 Nivel 1: Resucitación (Atención inmediata)</option>
                  <option value="NIVEL_2_EMERGENCIA">🟠 Nivel 2: Emergencia (Hasta 10 minutos)</option>
                  <option value="NIVEL_3_URGENCIA">🟡 Nivel 3: Urgencia (Hasta 60 minutos)</option>
                  <option value="NIVEL_4_MENOS_URGENTE">🟢 Nivel 4: Menos Urgente (Hasta 2 horas)</option>
                  <option value="NIVEL_5_NO_URGENTE">🔵 Nivel 5: No Urgente (Hasta 4 horas)</option>
                </select>
              </div>
            </div>
            
            <!-- Error message feedback -->
            <div v-if="isError" class="p-4 bg-rose-50 dark:bg-rose-900/30 border border-rose-100 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 font-bold text-sm">
              Error durante el procesamiento. Verifica que no haya datos duplicados o contacta soporte técnico.
            </div>
          </div>

          <!-- Footer Actions -->
          <div class="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center mt-auto shrink-0">
            <button type="button" v-if="currentStep > 1" @click="prevStep" class="px-8 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-extrabold rounded-2xl transition-all">
              ⬅ Atrás
            </button>
            <div v-else></div>

            <button type="button" v-if="currentStep < totalSteps" @click="nextStep" class="px-10 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-2xl shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2">
              Siguiente ➡
            </button>
            
            <button type="submit" v-if="currentStep === totalSteps" :disabled="isPending || isEmergencyPending" class="px-10 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-2xl shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-2 disabled:opacity-50 mt-4 md:mt-0">
              <span v-if="isPending || isEmergencyPending" class="animate-pulse">Guardando Datos...</span>
              <span v-else>✅ Finalizar y Guardar</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in-up {
  animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
