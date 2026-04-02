<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const authStore = useAuthStore();
const router = useRouter();

const email = ref('');
const password = ref('');
const totpCode = ref('');
const showTOTP = ref(false);
const error = ref('');
const loading = ref(false);

async function handleLogin() {
  error.value = '';
  loading.value = true;
  try {
    const result = await authStore.login(email.value, password.value, totpCode.value || undefined);
    if (result?.requires2FA) {
      showTOTP.value = true;
      return;
    }
    router.push('/');
  } catch (e: unknown) {
    error.value = (e as Error).message || 'Error al iniciar sesión';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-100 p-6 font-sans" style="background-image: radial-gradient(circle at 10% 20%, rgb(239, 246, 255) 0%, rgb(226, 232, 240) 90.2%);">
    
    <!-- Main Card Container -->
    <div class="w-full max-w-6xl h-[800px] bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(8,_112,_184,_0.1)] flex overflow-hidden border border-white/60">
      
      <!-- Left Split: Image and Glassmorphism Hero -->
      <div 
        class="hidden lg:flex w-[48%] relative bg-cover bg-center p-12 flex-col justify-between"
        style="background-image: url('/images/doctor_login.png');"
      >
        <!-- Overlay if image requires more contrast -->
        <div class="absolute inset-0 bg-blue-900/10 mixing-blend-overlay pointer-events-none"></div>

        <!-- Top Left Brand Badge -->
        <div class="relative z-10 flex items-center gap-2">
          <svg class="w-8 h-8 text-white shadow-sm" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
          <span class="text-white text-3xl font-extrabold tracking-tight drop-shadow-md">MedInsitez</span>
        </div>

        <!-- Floating Glassmorphism Badges -->
        <div class="relative z-10 space-y-5">
          <div class="absolute bottom-24 left-8 px-6 py-3 rounded-2xl bg-white/30 backdrop-blur-md border border-white/50 shadow-xl flex items-center gap-3 w-max">
            <div class="bg-white p-2.5 rounded-full text-blue-600 shadow-sm">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
              </svg>
            </div>
            <span class="text-white font-bold drop-shadow-md text-lg">5.7 Millones de consultas</span>
          </div>

          <div class="absolute bottom-8 right-8 px-6 py-3 rounded-2xl bg-white/30 backdrop-blur-md border border-white/50 shadow-xl flex items-center gap-3 w-max">
            <div class="bg-emerald-500 p-2 rounded-full text-white shadow-sm">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
            <span class="text-white font-bold drop-shadow-md text-sm">98% Efectividad clínica</span>
          </div>
        </div>
      </div>

      <!-- Right Split: Clean Registration/Login Form -->
      <div class="w-full lg:w-[52%] p-8 sm:p-16 xl:p-20 flex flex-col justify-center overflow-y-auto bg-white">
        
        <div class="max-w-md mx-auto w-full">
          <h1 class="text-[2.5rem] font-extrabold text-slate-800 tracking-tight leading-[1.15] mb-4">
            Sistema Hospitalario <br/><span class="text-blue-600">Gestión Segura</span> 👋
          </h1>
          <p class="text-slate-500 mb-10 font-medium text-lg">
            Ingresa tus credenciales para acceder a la red médica.
          </p>

          <form @submit.prevent="handleLogin" class="space-y-6">
            
            <!-- Email Input -->
            <div>
              <label for="email" class="block text-sm font-bold text-slate-700 mb-2">Correo Electrónico</label>
              <input
                id="email"
                v-model="email"
                type="email"
                required
                class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 placeholder-slate-400 focus:ring-4 focus:ring-blue-100 focus:border-blue-300 focus:bg-white outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] font-medium text-lg"
                placeholder="doctor@medical.com"
              />
            </div>

            <!-- Password Input -->
            <div>
              <label for="password" class="block text-sm font-bold text-slate-700 mb-2">Contraseña</label>
              <input
                id="password"
                v-model="password"
                type="password"
                required
                minlength="8"
                class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 placeholder-slate-400 focus:ring-4 focus:ring-blue-100 focus:border-blue-300 focus:bg-white outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] font-medium text-lg tracking-wider"
                placeholder="••••••••"
              />
            </div>

            <!-- TOTP Input (Conditional) -->
            <div v-if="showTOTP" class="transition-opacity duration-300">
              <label for="totp" class="block text-sm font-bold text-slate-700 mb-2">Código 2FA de Autenticador</label>
              <input
                id="totp"
                v-model="totpCode"
                type="text"
                maxlength="6"
                class="w-full px-5 py-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-slate-800 placeholder-emerald-300 focus:ring-4 focus:ring-emerald-100 focus:bg-white outline-none transition-all shadow-inner font-bold text-2xl text-center tracking-[0.5em]"
                placeholder="000000"
              />
            </div>

            <p v-if="error" class="text-red-600 font-semibold text-sm p-4 bg-red-50 rounded-2xl border border-red-100">{{ error }}</p>

            <!-- Submit Button -->
            <button
              type="submit"
              :disabled="loading"
              class="w-full py-4 mt-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-lg font-bold rounded-2xl shadow-lg shadow-blue-500/30 hover:shadow-blue-600/40 transform active:scale-[0.98] transition-all"
            >
              {{ loading ? 'Iniciando sesión...' : 'Ingresar al Portal' }}
            </button>
            
          </form>

          <p class="text-center text-slate-500 font-medium mt-10">
            ¿Requieres acceso de emergencias? <a href="#" class="text-blue-600 hover:text-blue-800 font-bold underline decoration-2 underline-offset-4">Solicita credenciales</a>
          </p>

        </div>
      </div>

    </div>
  </div>
</template>
