<script setup lang="ts">
import ReportTemplate from './ReportTemplate.vue';

defineProps<{
  letter: any;
}>();
</script>

<template>
  <ReportTemplate 
    v-if="letter"
    title="Carta de Autorización (Carta Aval)"
    :document-number="letter.letterNumber"
    :date="new Date(letter.createdAt).toLocaleDateString()"
    :issued-by="`${letter.issuedBy?.firstName || ''} ${letter.issuedBy?.lastName || ''}`.trim()"
  >
    <div class="space-y-6 text-sm">
      <!-- Recipient -->
      <div class="mb-8">
        <p class="font-bold">Ciudadano(a):</p>
        <p class="font-bold text-slate-800 uppercase">{{ letter.externalFacility || 'CENTRO DE SALUD EN CONVENIO' }}</p>
        <p class="text-xs italic">Presente.-</p>
      </div>

      <!-- Main Body text -->
      <div class="text-justify leading-relaxed indent-8">
        <p>
          Por medio de la presente, el <strong>Instituto de Salud Integral de los Trabajadores de la Unellez (INSITEZ)</strong>, 
          hace constar que autoriza la prestación del servicio médico denominado: 
          <span class="font-bold underline uppercase">{{ letter.serviceType }}</span>, 
          a favor del ciudadano(a) <span class="font-bold uppercase">{{ letter.patient?.firstName }} {{ letter.patient?.lastName }}</span>, 
          portador de la Cédula de Identidad Nro. <span class="font-bold">{{ letter.patient?.cedula }}</span>, 
          quien es beneficiario activo de nuestra institución.
        </p>

        <p class="mt-4">
          Dicho servicio está justificado bajo el diagnóstico médico de: 
          <span class="italic text-slate-700 font-bold">{{ letter.diagnosis || 'Pendiente por especificar' }}</span>. 
          Se estima un costo de cobertura de <span class="font-bold">Bs. {{ letter.estimatedCost?.toLocaleString() || '---' }}</span>.
        </p>
      </div>

      <!-- Formal Closure -->
      <div class="mt-8 text-justify leading-relaxed">
        <p>
          Agradecemos la atención prestada a nuestro afiliado y solicitamos remitir la factura correspondiente a nombre de <strong>INSITEZ</strong> para el trámite administrativo respectivo. 
          Este documento tiene una vigencia de treinta (30) días continuos, válida desde el <strong>{{ new Date(letter.validFrom).toLocaleDateString() }}</strong> hasta el <strong>{{ new Date(letter.validUntil).toLocaleDateString() }}</strong>.
        </p>
        <p class="mt-4">
          Válido únicamente para el servicio y beneficiario indicados. Sin más a que hacer referencia.
        </p>
      </div>

      <p class="mt-12 text-center text-xs italic font-bold">"Insitez: Salud Integral para la Familia unellista"</p>
    </div>
  </ReportTemplate>
</template>
