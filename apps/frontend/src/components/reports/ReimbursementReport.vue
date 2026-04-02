<script setup lang="ts">
import ReportTemplate from './ReportTemplate.vue';

defineProps<{
  reimbursement: any;
}>();
</script>

<template>
  <ReportTemplate 
    v-if="reimbursement"
    title="Solicitud de Reintegro de Gastos Médicos"
    :document-number="reimbursement.requestNumber"
    :date="new Date(reimbursement.createdAt).toLocaleDateString()"
  >
    <div class="space-y-6 text-sm">
      <!-- Patient / Affiliated Info -->
      <div class="grid grid-cols-2 gap-6 bg-slate-50 p-4 border border-slate-200">
        <div class="space-y-1">
          <p class="text-[10px] text-slate-500 font-bold uppercase">Nombre del Afiliado/Beneficiario</p>
          <p class="text-sm font-bold uppercase">{{ reimbursement.patient?.firstName }} {{ reimbursement.patient?.lastName }}</p>
          <p class="text-xs">Cédula: {{ reimbursement.patient?.cedula }}</p>
        </div>
        <div class="space-y-1 text-right">
          <p class="text-[10px] text-slate-500 font-bold uppercase">Estado de la Solicitud</p>
          <p class="text-xs font-bold uppercase underline">{{ reimbursement.status }}</p>
        </div>
      </div>

      <!-- Description of Expenses -->
      <div class="space-y-3">
        <h3 class="text-xs font-bold uppercase border-b border-slate-300 pb-1">Descripción del Gasto</h3>
        <p class="text-justify indent-4 italic text-slate-700">
          "{{ reimbursement.description || 'Sin descripción detallada' }}"
        </p>
      </div>

      <!-- Amounts table -->
      <div class="mt-8 border border-slate-300">
        <div class="grid grid-cols-2 bg-slate-100 border-b border-slate-300 font-bold text-[10px] uppercase">
          <div class="p-2 border-r border-slate-300">Concepto / Referencias</div>
          <div class="p-2 text-right">Monto Solicitado</div>
        </div>
        <div class="grid grid-cols-2 text-xs">
          <div class="p-4 border-r border-slate-300">
            <p>Facturas presentadas:</p>
            <ul class="mt-2 list-disc list-inside text-[10px] text-slate-600">
              <li v-for="num in (reimbursement.receiptNumbers || [])" :key="num">Nro. Factura: {{ num }}</li>
              <li v-if="!reimbursement.receiptNumbers?.length">Sin referencias de factura cargadas</li>
            </ul>
          </div>
          <div class="p-4 text-right flex flex-col justify-center bg-slate-50/50">
            <span class="text-lg font-bold">Bs. {{ reimbursement.amount?.toLocaleString() || '0,00' }}</span>
            <p v-if="reimbursement.approvedAmount" class="text-[10px] text-emerald-600 font-bold uppercase mt-2">Monto Aprobado: Bs. {{ reimbursement.approvedAmount.toLocaleString() }}</p>
          </div>
        </div>
      </div>

      <!-- Audit/Review info if available -->
      <div v-if="reimbursement.reviewedBy" class="mt-6 p-4 bg-slate-50 border-l-2 border-indigo-400">
        <p class="text-[10px] text-slate-500 font-bold uppercase">Revisión Administrativa:</p>
        <p class="text-xs">Este trámite fue revisado por: <strong>Dr(a). {{ reimbursement.reviewedBy.firstName }} {{ reimbursement.reviewedBy.lastName }}</strong> en fecha {{ new Date(reimbursement.reviewedAt).toLocaleDateString() }}.</p>
        <p v-if="reimbursement.rejectionReason" class="mt-2 text-rose-600 italic">MOTIVO DE RECHAZO: {{ reimbursement.rejectionReason }}</p>
      </div>

      <div class="mt-8 text-justify italic text-[10px] text-slate-500">
        <p>Certifico que los gastos aquí detallados corresponden a servicios médicos necesarios y han sido cancelados en su totalidad. Este formato de solicitud está sujeto a la normativa vigente del Reglamento Interno de Beneficios de Salud de la UNELLEZ.</p>
      </div>
    </div>
  </ReportTemplate>
</template>
