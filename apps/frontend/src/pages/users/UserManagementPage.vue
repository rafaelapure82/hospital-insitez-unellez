<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUsers, useCreateUser, useUpdateUser, useUpdateUserStatus } from '@/composables/useApi';

const router = useRouter();

// ─── State ──────────────────────────────────────────────────
const activeTab = ref<'MEDICO' | 'ENFERMERIA' | 'ADMINISTRATIVO'>('MEDICO');
const searchQuery = ref('');
const showModal = ref(false);
const isEditing = ref(false);
const selectedUserId = ref('');
const isSaving = ref(false);
const feedback = ref<{ type: 'success' | 'error'; message: string } | null>(null);

const userForm = ref({
  firstName: '',
  lastName: '',
  email: '',
  role: 'MEDICO' as string,
  identification: '',
  phone: '',
  specialty: 'MEDICINA_GENERAL',
  password: '',
});

// ─── Queries ─────────────────────────────────────────────────
const { data: usersRaw, isLoading } = useUsers();
const createUserMutation = useCreateUser();
const updateUserMutation = useUpdateUser();
const updateStatusMutation = useUpdateUserStatus();

const allUsers = computed<any[]>(() => (usersRaw.value as any) || []);

const doctors = computed(() => allUsers.value.filter((u: any) => u.role === 'MEDICO'));
const nurses = computed(() => allUsers.value.filter((u: any) => u.role === 'ENFERMERIA'));
const admins = computed(() => allUsers.value.filter((u: any) => u.role === 'ADMINISTRATIVO'));

const currentList = computed(() => {
  const map = { MEDICO: doctors.value, ENFERMERIA: nurses.value, ADMINISTRATIVO: admins.value };
  const base = map[activeTab.value] || [];
  const q = searchQuery.value.toLowerCase();
  if (!q) return base;
  return base.filter((u: any) => {
    return `${u.firstName} ${u.lastName} ${u.email} ${u.identification || ''}`.toLowerCase().includes(q);
  });
});

// ─── Tab Config ──────────────────────────────────────────────
const tabs = computed(() => [
  { key: 'MEDICO', label: 'Personal Médico', icon: '🩺', count: doctors.value.length, color: 'text-blue-400', activeBg: 'bg-blue-500/10 border-blue-500/30 text-blue-300' },
  { key: 'ENFERMERIA', label: 'Enfermería', icon: '💉', count: nurses.value.length, color: 'text-teal-400', activeBg: 'bg-teal-500/10 border-teal-500/30 text-teal-300' },
  { key: 'ADMINISTRATIVO', label: 'Administrativos', icon: '📋', count: admins.value.length, color: 'text-amber-400', activeBg: 'bg-amber-500/10 border-amber-500/30 text-amber-300' },
]);

const activeTabConfig = computed(() => tabs.value.find(t => t.key === activeTab.value)!);

// ─── Modals ──────────────────────────────────────────────────
function openCreate() {
  isEditing.value = false;
  const defaultSpecialty = activeTab.value === 'MEDICO' ? 'MEDICINA_GENERAL' : '';
  userForm.value = {
    firstName: '', lastName: '', email: '',
    role: activeTab.value,
    identification: '', phone: '',
    specialty: defaultSpecialty,
    password: '',
  };
  showModal.value = true;
}

function openEdit(user: any) {
  isEditing.value = true;
  selectedUserId.value = user.id;
  userForm.value = {
    firstName: user.firstName, lastName: user.lastName, email: user.email,
    role: user.role,
    identification: user.identification || '', phone: user.phone || '',
    specialty: user.specialty || '',
    password: '',
  };
  showModal.value = true;
}

async function handleSave() {
  isSaving.value = true;
  feedback.value = null;
  try {
    const payload = { ...userForm.value, specialty: userForm.value.specialty || null };
    if (isEditing.value) {
      await updateUserMutation.mutateAsync({ id: selectedUserId.value, ...payload });
      feedback.value = { type: 'success', message: '¡Perfil actualizado correctamente!' };
    } else {
      await createUserMutation.mutateAsync(payload);
      feedback.value = { type: 'success', message: '¡Nuevo colaborador registrado!' };
    }
    showModal.value = false;
    setTimeout(() => { feedback.value = null; }, 4000);
  } catch (e: any) {
    feedback.value = { type: 'error', message: e.response?.data?.message || 'Error al guardar.' };
  } finally {
    isSaving.value = false;
  }
}

async function toggleStatus(user: any) {
  try {
    await updateStatusMutation.mutateAsync({ id: user.id, isActive: !user.isActive });
  } catch {}
}

// ─── Helpers ─────────────────────────────────────────────────
const SPECIALTY_MAP: Record<string, string> = {
  MEDICINA_GENERAL: 'Medicina General',
  MEDICINA_INTERNA: 'Medicina Interna',
  GINECOLOGIA: 'Ginecología',
  PEDIATRIA: 'Pediatría',
  CIRUGIA: 'Cirugía',
  OFTALMOLOGIA: 'Oftalmología',
  ODONTOLOGIA: 'Odontología',
};

function specialtyLabel(s: string) {
  return SPECIALTY_MAP[s] || s?.replace(/_/g, ' ') || '—';
}

function roleColor(r: string) {
  if (r === 'MEDICO') return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
  if (r === 'ENFERMERIA') return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
  return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
}

function avatarColor(role: string) {
  if (role === 'MEDICO') return 'from-blue-600/30 to-blue-500/10 border-blue-500/30 text-blue-300';
  if (role === 'ENFERMERIA') return 'from-teal-600/30 to-teal-500/10 border-teal-500/30 text-teal-300';
  return 'from-amber-600/30 to-amber-500/10 border-amber-500/30 text-amber-300';
}
</script>

<template>
  <div class="p-6 lg:p-8 min-h-screen relative bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-500">
    <!-- Dynamic BG Glows -->
    <div class="absolute inset-0 pointer-events-none -z-10 overflow-hidden rounded-3xl">
      <div class="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/15 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
      <div class="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/15 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
    </div>

    <!-- Navbar -->
    <div class="flex items-center gap-3 mb-8 bg-white dark:bg-slate-800/30 backdrop-blur-md p-1.5 rounded-xl w-fit border border-slate-100 dark:border-slate-700/30 shadow-sm transition-all duration-500">
      <button @click="router.push('/')" class="px-4 py-2 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white transition-all flex items-center gap-2">
        🏠 Inicio
      </button>
      <div class="h-4 w-px bg-slate-200 dark:bg-slate-700/50 transition-colors"></div>
      <button class="px-4 py-2 rounded-lg text-xs font-bold text-blue-600 dark:text-blue-300 bg-blue-500/10 border border-blue-500/20 flex items-center gap-2">
        👥 Personal
      </button>
      <div class="h-4 w-px bg-slate-200 dark:bg-slate-700/50 transition-colors"></div>
      <button @click="router.push('/admin')" class="px-4 py-2 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white transition-all flex items-center gap-2">
        ⚙️ Configuración
      </button>
    </div>

    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
      <div>
        <h1 class="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3 transition-colors duration-500">
          Control de Personal
          <span class="text-xs font-bold px-2.5 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg">ADMIN</span>
        </h1>
        <p class="text-slate-500 dark:text-slate-400 mt-1.5 transition-colors">Gestión del personal médico, enfermería y administrativo del INSITEZ.</p>
      </div>
      <button @click="openCreate()" class="shrink-0 flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-blue-900/20 transition-all hover:-translate-y-0.5">
        <span class="text-lg">✨</span>
        Nuevo {{ activeTab === 'MEDICO' ? 'Médico' : activeTab === 'ENFERMERIA' ? 'Enfermero(a)' : 'Administrativo' }}
      </button>
    </div>

    <!-- Feedback -->
    <Transition name="fade">
      <div v-if="feedback" :class="[feedback.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400', 'mb-6 px-5 py-4 rounded-xl border flex items-center justify-between']">
        <span class="font-bold">{{ feedback.type === 'success' ? '✅' : '❌' }} {{ feedback.message }}</span>
        <button @click="feedback = null" class="opacity-60 hover:opacity-100">✕</button>
      </div>
    </Transition>

    <!-- Stats Cards -->
    <div class="grid grid-cols-3 gap-4 mb-8">
      <div v-for="t in tabs" :key="t.key"
           @click="activeTab = t.key as any"
           class="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-xl p-5 cursor-pointer transition-all hover:border-blue-500/50 shadow-sm"
           :class="{ 'ring-2 ring-blue-500/30 border-blue-500/30': activeTab === t.key }">
        <div class="flex items-center gap-4">
          <span class="text-3xl">{{ t.icon }}</span>
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">{{ t.label }}</p>
            <p class="text-2xl font-black text-slate-800 dark:text-white transition-colors">{{ t.count }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab Navigation -->
    <div class="flex items-center gap-2 mb-6 bg-white dark:bg-slate-800/30 p-1.5 rounded-xl w-fit border border-slate-100 dark:border-slate-700/30 shadow-sm transition-all duration-500">
      <button
        v-for="t in tabs"
        :key="t.key"
        @click="activeTab = t.key as any; searchQuery = ''"
        class="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all"
        :class="activeTab === t.key ? t.activeBg : 'text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white'"
      >
        {{ t.icon }} {{ t.label }}
        <span class="text-xs font-black opacity-70">({{ t.count }})</span>
      </button>
    </div>

    <!-- Searchbar -->
    <div class="mb-5 relative max-w-sm">
      <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="`Buscar ${activeTab === 'MEDICO' ? 'médico' : activeTab === 'ENFERMERIA' ? 'enfermera(o)' : 'administrativo'}...`"
        class="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all shadow-sm"
      />
    </div>

    <!-- Staff Table -->
    <div class="bg-white dark:bg-slate-800/30 border border-slate-100 dark:border-slate-700/40 rounded-2xl overflow-hidden shadow-sm transition-all duration-500">
      <!-- Loading -->
      <div v-if="isLoading" class="p-12 flex justify-center h-64 items-center">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
      
      <table v-else class="w-full text-sm text-left">
        <thead class="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700/50 transition-colors">
          <tr class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-extrabold">
            <th class="px-5 py-4 font-black">Colaborador</th>
            <th class="px-5 py-4 font-black" v-if="activeTab === 'MEDICO'">Especialidad</th>
            <th class="px-5 py-4 font-black">Identificación</th>
            <th class="px-5 py-4 font-black">Teléfono</th>
            <th class="px-5 py-4 font-black">Estado</th>
            <th class="px-5 py-4 font-black text-right">Acciones</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-700/30 transition-colors">
          <tr v-for="user in currentList" :key="user.id" class="hover:bg-blue-50 dark:hover:bg-slate-700/20 transition-colors group">
            <!-- Name & Avatar -->
            <td class="px-5 py-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br shrink-0 flex items-center justify-center text-sm font-black border overflow-hidden"
                     :class="avatarColor(user.role)">
                  <img v-if="user.avatarUrl" :src="user.avatarUrl" class="w-full h-full object-cover" />
                  <span v-else>{{ user.firstName?.[0] }}{{ user.lastName?.[0] }}</span>
                </div>
                <div>
                  <p class="font-bold text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">
                    {{ activeTab === 'MEDICO' ? 'Dr.' : activeTab === 'ENFERMERIA' ? 'Lic.' : '' }}
                    {{ user.firstName }} {{ user.lastName }}
                  </p>
                  <p class="text-xs text-slate-500">{{ user.email }}</p>
                </div>
              </div>
            </td>
            <!-- Specialty (doctors only) -->
            <td v-if="activeTab === 'MEDICO'" class="px-5 py-4">
              <span v-if="user.specialty" class="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {{ specialtyLabel(user.specialty) }}
              </span>
              <span v-else class="text-slate-500 text-xs italic">Sin especialidad asignada ⚠️</span>
            </td>
            <!-- ID -->
            <td class="px-5 py-4 text-slate-600 dark:text-slate-300 font-mono text-xs transition-colors">{{ user.identification || '—' }}</td>
            <!-- Phone -->
            <td class="px-5 py-4 text-slate-500 dark:text-slate-400 text-xs transition-colors">{{ user.phone || '—' }}</td>
            <!-- Status -->
            <td class="px-5 py-4">
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 rounded-full" :class="user.isActive ? 'bg-emerald-400 shadow-emerald-400/50 shadow-sm' : 'bg-rose-400'"></div>
                <span class="text-xs font-semibold" :class="user.isActive ? 'text-emerald-400' : 'text-rose-400'">
                  {{ user.isActive ? 'Activo' : 'Inactivo' }}
                </span>
              </div>
            </td>
            <!-- Actions -->
            <td class="px-5 py-4 text-right">
              <div class="flex justify-end gap-2">
                <button @click="openEdit(user)" title="Editar"
                        class="w-8 h-8 flex items-center justify-center bg-slate-700/30 hover:bg-blue-600/50 text-slate-400 hover:text-white rounded-lg transition-all text-sm">
                  ✏️
                </button>
                <button @click="toggleStatus(user)" :title="user.isActive ? 'Desactivar' : 'Activar'"
                        class="w-8 h-8 flex items-center justify-center bg-slate-700/30 hover:bg-amber-600/50 text-slate-400 hover:text-white rounded-lg transition-all text-sm">
                  {{ user.isActive ? '🔒' : '🔓' }}
                </button>
              </div>
            </td>
          </tr>
          <!-- Empty state -->
          <tr v-if="currentList.length === 0">
            <td :colspan="activeTab === 'MEDICO' ? 6 : 5" class="px-5 py-16 text-center text-slate-500">
              <div class="flex flex-col items-center gap-2">
                <span class="text-4xl">{{ activeTabConfig.icon }}</span>
                <span class="font-semibold">No hay {{ activeTabConfig.label.toLowerCase() }} registrados</span>
                <button @click="openCreate()" class="text-xs text-blue-400 hover:underline mt-1">Crear el primero →</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create / Edit Modal -->
    <Transition name="modal">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 dark:bg-black/70 backdrop-blur-sm p-4">
        <div class="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
          <!-- Modal Header -->
          <div class="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 rounded-t-2xl">
            <div>
              <h2 class="text-xl font-black text-slate-800 dark:text-white transition-colors">
                {{ isEditing ? 'Editar Colaborador' : 'Nuevo Colaborador' }}
              </h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wider font-semibold transition-colors">
                {{ userForm.role === 'MEDICO' ? 'Personal Médico · Requiere especialidad' : userForm.role === 'ENFERMERIA' ? 'Personal de Enfermería' : 'Personal Administrativo' }}
              </p>
            </div>
            <button @click="showModal = false" class="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 hover:text-white dark:hover:text-white hover:bg-rose-600 dark:hover:bg-rose-600 flex items-center justify-center transition-all">✕</button>
          </div>

          <!-- Modal Body -->
          <div class="flex-1 overflow-y-auto p-6 custom-scrollbar">
            <form @submit.prevent="handleSave" class="space-y-5">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-1.5">
                  <label class="field-label">Nombres</label>
                  <input v-model="userForm.firstName" required class="field-input" placeholder="Ej. María">
                </div>
                <div class="space-y-1.5">
                  <label class="field-label">Apellidos</label>
                  <input v-model="userForm.lastName" required class="field-input" placeholder="Ej. González">
                </div>
                <div class="space-y-1.5">
                  <label class="field-label">Correo Institucional</label>
                  <input v-model="userForm.email" type="email" :disabled="isEditing" required class="field-input disabled:opacity-50" placeholder="correo@insitez.gob.ve">
                </div>
                <div class="space-y-1.5">
                  <label class="field-label">Rol en el Sistema</label>
                  <select v-model="userForm.role" class="field-input">
                    <option value="MEDICO">👨‍⚕️ Médico</option>
                    <option value="ENFERMERIA">💉 Enfermería</option>
                    <option value="ADMINISTRATIVO">📋 Administrativo</option>
                    <option value="FARMACIA">💊 Farmacia</option>
                    <option value="LABORATORIO">🔬 Laboratorio</option>
                    <option value="ADMIN">🔐 Admin Sistema</option>
                  </select>
                </div>
                <div class="space-y-1.5">
                  <label class="field-label">Cédula de Identidad</label>
                  <input v-model="userForm.identification" class="field-input" placeholder="V-21200200">
                </div>
                <div class="space-y-1.5">
                  <label class="field-label">Teléfono de Contacto</label>
                  <input v-model="userForm.phone" type="tel" class="field-input" placeholder="0414-1234567">
                </div>
              </div>

              <!-- Specialty — shown for MEDICO (mandatory) and ENFERMERIA (optional) -->
              <div v-if="userForm.role === 'MEDICO' || userForm.role === 'ENFERMERIA'"
                   class="p-4 rounded-xl border space-y-3 transition-all"
                   :class="userForm.role === 'MEDICO' ? 'bg-blue-50 dark:bg-blue-500/5 border-blue-100 dark:border-blue-500/20' : 'bg-teal-50 dark:bg-teal-500/5 border-teal-100 dark:border-teal-500/20'">
                <label class="field-label flex items-center gap-2">
                  Especialidad Clínica
                  <span v-if="userForm.role === 'MEDICO'" class="text-rose-500 dark:text-rose-400 text-xs">* Obligatorio para médicos</span>
                </label>
                <select v-model="userForm.specialty" class="field-input"
                        :required="userForm.role === 'MEDICO'">
                  <option value="">— Sin especialidad (General) —</option>
                  <option value="MEDICINA_GENERAL">🩺 Medicina General</option>
                  <option value="MEDICINA_INTERNA">🫀 Medicina Interna</option>
                  <option value="PEDIATRIA">👶 Pediatría</option>
                  <option value="GINECOLOGIA">🌸 Ginecología</option>
                  <option value="CIRUGIA">🔪 Cirugía</option>
                  <option value="OFTALMOLOGIA">👁️ Oftalmología</option>
                  <option value="ODONTOLOGIA">🦷 Odontología</option>
                </select>
                <p v-if="userForm.role === 'MEDICO' && !userForm.specialty" class="text-xs text-amber-600 dark:text-amber-400 font-bold transition-colors">
                  ⚠️ Sin especialidad, este médico no aparecerá en el motor de asignación de Consultas.
                </p>
              </div>

              <!-- Password (create only) -->
              <div v-if="!isEditing" class="space-y-1.5">
                <label class="field-label">Contraseña Temporal <span class="text-slate-500 normal-case">(mín. 8 caracteres)</span></label>
                <input v-model="userForm.password" type="password" class="field-input" placeholder="••••••••">
                <p class="text-xs text-slate-500">Si no se ingresa, la contraseña por defecto es: <code class="text-amber-600 dark:text-amber-400 font-black">Insitez2024!</code></p>
              </div>
            </form>
          </div>

          <!-- Modal Footer -->
          <div class="p-6 border-t border-slate-100 dark:border-slate-800 flex gap-3 bg-slate-50/50 dark:bg-slate-900/50">
            <button @click="handleSave" :disabled="isSaving"
                    class="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/20">
              <span v-if="isSaving" class="flex items-center justify-center gap-2">
                <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                Guardando...
              </span>
              <span v-else>{{ isEditing ? '💾 Guardar Cambios' : '✨ Crear Colaborador' }}</span>
            </button>
            <button @click="showModal = false" class="px-6 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-white font-bold py-3 rounded-xl transition-all border border-slate-200 dark:border-slate-700">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.field-label {
  @apply text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1;
}
.field-input {
  @apply w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-700 dark:text-white
         focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none;
}
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }

.modal-enter-active, .modal-leave-active { transition: all 0.25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }
.fade-enter-active, .fade-leave-active { transition: all 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-10px); }
</style>
