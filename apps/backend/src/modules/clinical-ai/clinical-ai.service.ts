import { Injectable, NotFoundException } from '@nestjs/common';
import { PatientService } from '../patients/application/services/patient.service';

@Injectable()
export class ClinicalAiService {
  constructor(
    private readonly patientService: PatientService,
  ) {}

  async generatePatientSummary(patientId: string) {
    const p = await this.patientService.findById(patientId);
    
    // Motor de razonamiento local (pre-LLM) para generar el resumen ejecutivo
    const age = new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear();
    const lastEmergency = p.emergencies?.[0];
    const lastEncounter = p.medicalRecord?.encounters?.[0];

    // Extraer últimos signos vitales
    let lastVitals: any = null;
    if (lastEncounter?.vitalSigns && Object.keys(lastEncounter.vitalSigns).length > 0) lastVitals = lastEncounter.vitalSigns;
    else if (lastEmergency?.vitalSigns && Object.keys(lastEmergency.vitalSigns).length > 0) lastVitals = lastEmergency.vitalSigns;

    let summary = `Paciente ${p.patientType.replace('_', ' ')} de ${age} años, género ${p.gender}. `;
    
    if (p.bloodType) summary += `Grupo sanguíneo ${p.bloodType}. `;
    if (p.allergies) summary += `Alergias reportadas: ${p.allergies}. `;

    if (lastVitals) {
      summary += `Constantes vitales recientes: TA ${lastVitals.ta || '--'}, FC ${lastVitals.fc || '--'} bpm, T° ${lastVitals.temp || '--'}°C, SpO2 ${lastVitals.spo2 || '--'}%. `;
    }

    if (lastEmergency) {
      summary += `\n\nÚltimo evento crítico: Ingreso a Emergencias el ${new Date(lastEmergency.arrivalTime).toLocaleDateString()} por "${lastEmergency.chiefComplaint}". `;
    }

    if (lastEncounter) {
      summary += `\n\nEstado actual: Evolución médica en ${lastEncounter.specialty} el ${new Date(lastEncounter.encounterDate).toLocaleDateString()}. Diagnóstico: ${lastEncounter.diagnosis || 'Revisión periódica'}. `;
      if (lastEncounter.plan) summary += `Plan sugerido: ${lastEncounter.plan}. `;
    }

    const alerts = [];
    if (p.allergies) alerts.push('⚠️ Alerta: El paciente presenta alergias a ' + p.allergies);
    if (lastVitals?.fc > 100) alerts.push('🚩 Taquicardia detectada en último registro');
    if (lastVitals?.temp > 38) alerts.push('🚩 Estado febril detectado (' + lastVitals.temp + '°C)');

    return {
      summary,
      alerts,
      nextActions: ['Monitorear evolución de signos vitales', 'Verificar cumplimiento de tratamiento prescrito', 'Solicitar paraclínicos si amerita']
    };
  }


  async processChat(patientId: string, message: string) {
    const p = await this.patientService.findById(patientId);
    const msg = message.toLowerCase();

    // Inteligencia Contextual: El "Chá" responde basado en los datos reales del EHR
    if (msg.includes('resumen') || msg.includes('quién es')) {
      return this.generatePatientSummary(patientId);
    }

    if (msg.includes('alergia')) {
      return { response: p.allergies ? `Sí, el paciente tiene alergias a: ${p.allergies}.` : 'No se han reportado alergias.' };
    }

    if (msg.includes('diagnóstico') || msg.includes('qué tiene')) {
      const lastEnc = p.medicalRecord?.encounters?.[0];
      return { response: lastEnc ? `El último diagnóstico registrado es: ${lastEnc.diagnosis} (CIE-10: ${lastEnc.diagnosisCode}).` : 'No hay diagnósticos recientes registrados.' };
    }

    if (msg.includes('emergencia')) {
      const count = p.emergencies?.length || 0;
      return { response: `El paciente tiene ${count} registros de ingresos a emergencias en este sistema.` };
    }

    return { 
      response: `Soy tu Asistente Clínico IA. Tengo acceso a la historia de ${p.firstName}. De momento puedo darte resúmenes, confirmar alergias o el último diagnóstico. ¿Deseas algo específico?` 
    };
  }

  async refineSoapNote(rawInput: string) {
    // Motor Heurístico de Refinamiento Clínico (Simulación de IA de Clase Mundial)
    // En una fase posterior esto se conectaría a un LLM (OpenAI/Gemini)
    
    const lines = rawInput.split('\n').map(l => l.trim()).filter(l => l);
    
    const refined = {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
      diagnosis: '',
      diagnosisCode: ''
    };

    // Lógica de clasificación simplificada para la demo de optimización
    lines.forEach(line => {
      const lower = line.toLowerCase();
      if (lower.includes('paciente') || lower.includes('refiere') || lower.includes('siente')) {
        refined.subjective += (refined.subjective ? ' ' : '') + line;
      } else if (lower.includes('ta:') || lower.includes('fc:') || lower.includes('temp:') || lower.includes('examen')) {
        refined.objective += (refined.objective ? ' ' : '') + line;
      } else if (lower.includes('sospecha') || lower.includes('probable') || lower.includes('impresión')) {
        refined.assessment += (refined.assessment ? ' ' : '') + line;
        refined.diagnosis = line.replace(/sospecha|probable|impresión:?/gi, '').trim();
      } else {
        refined.plan += (refined.plan ? ' ' : '') + line;
      }
    });

    // Fallbacks si no se detectó nada específico
    if (!refined.subjective && lines.length > 0) refined.subjective = lines[0];
    if (!refined.plan && lines.length > 1) refined.plan = lines.slice(1).join(' ');

    return refined;
  }
}
