<script setup lang="ts">
import ReportTemplate from './ReportTemplate.vue';

defineProps<{
  order: any;
}>();
</script>

<template>
  <ReportTemplate 
    v-if="order"
    title="Reporte de Resultados de Laboratorio"
    :document-number="order.orderNumber"
    :date="order.completedAt ? new Date(order.completedAt).toLocaleDateString() : undefined"
  >
    <!-- Patient Info Summary Block -->
    <div class="grid grid-cols-2 gap-4 mb-8 bg-slate-50 p-4 border-l-4 border-slate-300">
      <div class="space-y-1">
        <p class="text-[10px] text-slate-500 font-bold uppercase">Paciente</p>
        <p class="text-sm font-bold">{{ order.patient?.firstName }} {{ order.patient?.lastName }}</p>
        <p class="text-xs text-slate-600">C.I.: {{ order.patient?.cedula }}</p>
      </div>
      <div class="space-y-1 text-right border-l border-slate-200 pl-4">
        <p class="text-[10px] text-slate-500 font-bold uppercase">Médico Solicitante</p>
        <p class="text-sm">Dr(a). {{ order.orderingDoctor?.firstName }} {{ order.orderingDoctor?.lastName }}</p>
        <p class="text-xs text-slate-600 capitalize">Especialidad: {{ order.orderingDoctor?.specialty || 'General' }}</p>
      </div>
    </div>

    <!-- Results Table -->
    <table class="w-full border-collapse mb-8 border border-slate-300">
      <thead class="bg-slate-100 border-b-2 border-slate-300">
        <tr class="text-left text-[11px] font-bold uppercase">
          <th class="px-3 py-2 border-r border-slate-300">Examen</th>
          <th class="px-3 py-2 border-r border-slate-300 text-center">Resultado</th>
          <th class="px-3 py-2 border-r border-slate-300">Unidad</th>
          <th class="px-3 py-2">Valores de Referencia</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-300">
        <tr v-for="res in order.results" :key="res.id" class="text-xs">
          <td class="px-3 py-4 font-bold border-r border-slate-200">{{ res.examName }}</td>
          <td :class="['px-3 py-2 text-center border-r border-slate-200 font-bold text-sm', res.isAbnormal ? 'text-rose-600 underline' : 'text-slate-900']">
            {{ res.result }}
            <span v-if="res.isAbnormal" class="ml-1 text-[10px] font-bold">(H)</span>
          </td>
          <td class="px-3 py-2 border-r border-slate-200 italic">{{ res.unit || '---' }}</td>
          <td class="px-3 py-2 text-slate-600 font-sans tracking-tight">{{ res.referenceRange || 'No definido' }}</td>
        </tr>
      </tbody>
    </table>

    <!-- Observations -->
    <div class="space-y-2 mb-8">
      <h4 class="text-[10px] font-bold uppercase text-slate-500">Observaciones y Nota Clínica:</h4>
      <div class="p-3 bg-white border border-slate-200 min-h-[80px] text-xs italic text-slate-700">
        {{ order.clinicalIndication || 'Sin observaciones adicionales reportadas por el especialista.' }}
      </div>
    </div>

    <!-- Indications Footer (Optional) -->
    <div class="text-[10px] text-slate-400 text-justify leading-snug">
      <p>Este reporte electrónico es un documento oficial emitido por el Instituto de Salud Integral de los Trabajadores (INSITEZ) - UNELLEZ. Los resultados aquí presentados deben ser interpretados únicamente por personal médico calificado en el contexto de la historia clínica del paciente. (H) Indica valores fuera del rango esperado de referencia.</p>
    </div>
  </ReportTemplate>
</template>
