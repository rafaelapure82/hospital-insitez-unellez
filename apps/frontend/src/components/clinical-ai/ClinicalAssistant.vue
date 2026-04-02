<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { useClinicalAiChat } from '@/composables/useApi';

const props = defineProps<{
  patientId: string;
  patientName: string;
}>();

const isOpen = ref(false);
const message = ref('');
const chatHistory = ref([
  { role: 'assistant', text: `¡Hola! Soy el Asistente Clínico de Élite. Estoy analizando la historia de ${props.patientName}. ¿En qué puedo ayudarte hoy?` }
]);

const { mutate: sendMessage, isPending } = useClinicalAiChat();
const scrollContainer = ref<HTMLElement | null>(null);

const scrollToBottom = async () => {
  await nextTick();
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight;
  }
};

const handleSend = () => {
  if (!message.value.trim() || isPending.value) return;

  const userMsg = message.value;
  chatHistory.value.push({ role: 'user', text: userMsg });
  message.value = '';
  scrollToBottom();

  sendMessage({ patientId: props.patientId, message: userMsg }, {
    onSuccess: (res: any) => {
      chatHistory.value.push({ role: 'assistant', text: res.response || res.summary });
      scrollToBottom();
    },
    onError: () => {
      chatHistory.value.push({ role: 'assistant', text: 'Lo siento, hubo un error procesando tu consulta clínica. Por favor, intenta de nuevo.' });
      scrollToBottom();
    }
  });
};

watch(isOpen, (val) => {
  if (val) scrollToBottom();
});
</script>

<template>
  <div class="fixed bottom-8 right-8 z-[100] flex flex-col items-end">
    
    <!-- Chat Window -->
    <Transition name="fade-slide">
      <div v-if="isOpen" class="mb-4 w-[400px] h-[600px] bg-white rounded-[2rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-fade-in">
        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white flex justify-between items-center shadow-lg">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">✨</div>
            <div>
              <h3 class="font-black text-sm uppercase tracking-widest">Asistente IA</h3>
              <p class="text-[10px] font-bold text-blue-100 uppercase opacity-80">Modo: Análisis Clínico</p>
            </div>
          </div>
          <button @click="isOpen = false" class="text-white/60 hover:text-white transition-colors">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <!-- Chat History -->
        <div ref="scrollContainer" class="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 custom-scrollbar">
          <div v-for="(msg, i) in chatHistory" :key="i" :class="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'">
            <div 
              class="max-w-[85%] p-4 rounded-2xl text-sm font-bold leading-relaxed shadow-sm"
              :class="msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'"
            >
              {{ msg.text }}
            </div>
          </div>
          <div v-if="isPending" class="flex justify-start">
             <div class="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex gap-2">
                <div class="w-2 h-2 bg-blue-300 rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div class="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
             </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 bg-white border-t border-slate-100">
          <form @submit.prevent="handleSend" class="relative group">
            <input 
              v-model="message"
              placeholder="Pregunta algo sobre el historial..."
              class="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-semibold focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-300 outline-none transition-all placeholder:text-slate-400"
            />
            <button 
              type="submit" 
              :disabled="!message.trim() || isPending"
              class="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 hover:bg-blue-500 transition-all disabled:opacity-30 disabled:shadow-none"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </button>
          </form>
          <p class="text-[9px] text-center text-slate-400 mt-3 font-bold uppercase tracking-widest italic">El Chá: Inteligencia Artificial para Apoyo Médico</p>
        </div>
      </div>
    </Transition>

    <!-- Toggle Button -->
    <button 
      @click="isOpen = !isOpen"
      class="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-2xl shadow-blue-500/40 flex items-center justify-center text-white text-2xl hover:scale-110 active:scale-95 transition-all relative border-2 border-white/20"
      :class="{ 'opacity-0 scale-0 pointer-events-none': isOpen }"
    >
      <div class="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"></div>
      ✨
    </button>

  </div>
</template>

<style scoped>
.fade-slide-enter-active, .fade-slide-leave-active { transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.fade-slide-enter-from { opacity: 0; transform: translateY(20px) scale(0.95); }
.fade-slide-leave-to { opacity: 0; transform: translateY(20px) scale(0.95); }

.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
</style>
