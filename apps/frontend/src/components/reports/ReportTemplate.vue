<script setup lang="ts">
const props = defineProps<{
  title: string;
  documentNumber?: string;
  date?: string;
  issuedBy?: string;
  reviewer?: string;
}>();

const formattedDate = props.date || new Date().toLocaleDateString('es-VE', {
  day: '2-digit',
  month: 'long',
  year: 'numeric'
});

const print = () => {
  window.print();
};

defineExpose({ print });

const unellezLogo = '/logo_unellez.png';
const insitezLogo = '/logo_insitez.png';
</script>

<template>
  <div class="report-container bg-white text-slate-900 font-serif leading-relaxed p-0">
    <!-- Action Bar (Hidden on Print) -->
    <div class="print:hidden fixed top-0 right-0 p-4 z-[200]">
      <button 
        @click="print" 
        class="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg shadow-xl font-bold transition-all flex items-center gap-2"
      >
        <span>🖨️ Imprimir Reporte</span>
      </button>
    </div>

    <!-- Official Header -->
    <header class="flex items-start justify-between border-b-2 border-slate-300 pb-4 mb-8">
      <!-- Left Logo: UNELLEZ -->
      <div class="w-24 h-24 flex-shrink-0">
        <img :src="unellezLogo" alt="UNELLEZ" class="w-full h-full object-contain" onerror="this.src='https://via.placeholder.com/100?text=Logo+UNELLEZ'">
      </div>

      <!-- Center Text -->
      <div class="flex-1 text-center px-4 space-y-0.5">
        <h4 class="text-[10px] font-bold uppercase tracking-tight">República Bolivariana de Venezuela</h4>
        <h4 class="text-[10px] font-bold uppercase tracking-tight leading-tight">Universidad Nacional Experimental de los Llanos Occidentales<br>"Ezequiel Zamora"</h4>
        <h5 class="text-[9px] font-bold uppercase text-slate-600">Vicerrectorado de Planificación y Desarrollo Regional (VPDR)</h5>
        <div class="h-0.5 w-16 bg-slate-400 mx-auto my-1"></div>
        <h5 class="text-[10px] font-bold uppercase tracking-widest text-indigo-900 font-sans">INSITEZ</h5>
        <p class="text-[8px] font-medium uppercase text-slate-500 italic">Instituto de Salud Integral de los Trabajadores de la Unellez</p>
      </div>

      <!-- Right Logo: INSITEZ -->
      <div class="w-24 h-24 flex-shrink-0">
        <img :src="insitezLogo" alt="INSITEZ" class="w-full h-full object-contain" onerror="this.src='https://via.placeholder.com/100?text=Logo+INSITEZ'">
      </div>
    </header>

    <!-- Document Title & Meta -->
    <div class="flex justify-between items-baseline mb-6 border-b border-slate-100 pb-2">
      <h1 class="text-xl font-bold uppercase text-slate-800 tracking-wide">{{ title }}</h1>
      <div class="text-right">
        <div v-if="documentNumber" class="text-xs font-bold text-slate-600">NRO: <span class="text-slate-900">{{ documentNumber }}</span></div>
        <div class="text-[10px] text-slate-500 font-medium">FECHA DE EMISIÓN: {{ formattedDate }}</div>
      </div>
    </div>

    <!-- Main Content Slot -->
    <main class="min-h-[200px] text-sm">
      <slot></slot>
    </main>

    <!-- Official Footer / Signatures -->
    <footer class="mt-16 pt-8">
      <div class="grid grid-cols-3 gap-8 text-center pt-8 border-t border-slate-200">
        <!-- Stamp Area -->
        <div class="space-y-2">
          <div class="h-24 w-24 border border-dashed border-slate-300 mx-auto rounded-full flex items-center justify-center">
            <span class="text-[8px] text-slate-400 uppercase font-bold">Sello de la<br>Institución</span>
          </div>
        </div>

        <!-- Doctor/IssuedBy Signature -->
        <div class="flex flex-col justify-end">
          <div class="border-t border-slate-900 w-48 mx-auto mb-2"></div>
          <p class="text-[10px] font-bold uppercase text-slate-800">{{ issuedBy || 'Firma Autorizada' }}</p>
          <p class="text-[9px] text-slate-500 uppercase">Coordinación Médica INSITEZ</p>
        </div>

        <!-- Patient Signature -->
        <div class="flex flex-col justify-end">
          <div class="border-t border-slate-900 w-48 mx-auto mb-2"></div>
          <p class="text-[10px] font-bold uppercase text-slate-800">Firma del Recibido</p>
          <p class="text-[9px] text-slate-500 uppercase">Titular / Beneficiario</p>
        </div>
      </div>

      <!-- Bottom Disclaimer -->
      <div class="mt-12 text-center border-t border-slate-100 pt-4">
        <p class="text-[8px] text-slate-400 font-medium italic">
          VPDR - Apure | Ciudad Universitaria, Campus Universitario El Recreo, San Fernando de Apure.<br>
          "Insitez: Salud Integral para la Familia unellista"
        </p>
      </div>
    </footer>
  </div>
</template>

<style>
@media print {
  /* Reset background and colors for printing */
  html, body {
    background: white !important;
    color: black !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .report-container {
    width: 100% !important;
    max-width: none !important;
    padding: 1.5cm !important;
    box-shadow: none !important;
    background: white !important;
  }

  /* Force headers to show logos */
  img {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* Hide navigation elements */
  .layout-sidebar, .layout-header, .print-hidden {
    display: none !important;
  }
}

/* Screen display styles */
.report-container {
  max-width: 21cm;
  margin: 2rem auto;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  padding: 2cm;
}

@page {
  size: letter;
  margin: 1cm;
}
</style>
