"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClinicalAiService = void 0;
const common_1 = require("@nestjs/common");
const patient_service_1 = require("../patients/application/services/patient.service");
let ClinicalAiService = class ClinicalAiService {
    patientService;
    constructor(patientService) {
        this.patientService = patientService;
    }
    async generatePatientSummary(patientId) {
        const p = await this.patientService.findById(patientId);
        const age = new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear();
        const lastEmergency = p.emergencies?.[0];
        const lastEncounter = p.medicalRecord?.encounters?.[0];
        let lastVitals = null;
        if (lastEncounter?.vitalSigns && Object.keys(lastEncounter.vitalSigns).length > 0)
            lastVitals = lastEncounter.vitalSigns;
        else if (lastEmergency?.vitalSigns && Object.keys(lastEmergency.vitalSigns).length > 0)
            lastVitals = lastEmergency.vitalSigns;
        let summary = `Paciente ${p.patientType.replace('_', ' ')} de ${age} años, género ${p.gender}. `;
        if (p.bloodType)
            summary += `Grupo sanguíneo ${p.bloodType}. `;
        if (p.allergies)
            summary += `Alergias reportadas: ${p.allergies}. `;
        if (lastVitals) {
            summary += `Constantes vitales recientes: TA ${lastVitals.ta || '--'}, FC ${lastVitals.fc || '--'} bpm, T° ${lastVitals.temp || '--'}°C, SpO2 ${lastVitals.spo2 || '--'}%. `;
        }
        if (lastEmergency) {
            summary += `\n\nÚltimo evento crítico: Ingreso a Emergencias el ${new Date(lastEmergency.arrivalTime).toLocaleDateString()} por "${lastEmergency.chiefComplaint}". `;
        }
        if (lastEncounter) {
            summary += `\n\nEstado actual: Evolución médica en ${lastEncounter.specialty} el ${new Date(lastEncounter.encounterDate).toLocaleDateString()}. Diagnóstico: ${lastEncounter.diagnosis || 'Revisión periódica'}. `;
            if (lastEncounter.plan)
                summary += `Plan sugerido: ${lastEncounter.plan}. `;
        }
        const alerts = [];
        if (p.allergies)
            alerts.push('⚠️ Alerta: El paciente presenta alergias a ' + p.allergies);
        if (lastVitals?.fc > 100)
            alerts.push('🚩 Taquicardia detectada en último registro');
        if (lastVitals?.temp > 38)
            alerts.push('🚩 Estado febril detectado (' + lastVitals.temp + '°C)');
        return {
            summary,
            alerts,
            nextActions: ['Monitorear evolución de signos vitales', 'Verificar cumplimiento de tratamiento prescrito', 'Solicitar paraclínicos si amerita']
        };
    }
    async processChat(patientId, message) {
        const p = await this.patientService.findById(patientId);
        const msg = message.toLowerCase();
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
    async refineSoapNote(rawInput) {
        const lines = rawInput.split('\n').map(l => l.trim()).filter(l => l);
        const refined = {
            subjective: '',
            objective: '',
            assessment: '',
            plan: '',
            diagnosis: '',
            diagnosisCode: ''
        };
        lines.forEach(line => {
            const lower = line.toLowerCase();
            if (lower.includes('paciente') || lower.includes('refiere') || lower.includes('siente')) {
                refined.subjective += (refined.subjective ? ' ' : '') + line;
            }
            else if (lower.includes('ta:') || lower.includes('fc:') || lower.includes('temp:') || lower.includes('examen')) {
                refined.objective += (refined.objective ? ' ' : '') + line;
            }
            else if (lower.includes('sospecha') || lower.includes('probable') || lower.includes('impresión')) {
                refined.assessment += (refined.assessment ? ' ' : '') + line;
                refined.diagnosis = line.replace(/sospecha|probable|impresión:?/gi, '').trim();
            }
            else {
                refined.plan += (refined.plan ? ' ' : '') + line;
            }
        });
        if (!refined.subjective && lines.length > 0)
            refined.subjective = lines[0];
        if (!refined.plan && lines.length > 1)
            refined.plan = lines.slice(1).join(' ');
        return refined;
    }
};
exports.ClinicalAiService = ClinicalAiService;
exports.ClinicalAiService = ClinicalAiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [patient_service_1.PatientService])
], ClinicalAiService);
//# sourceMappingURL=clinical-ai.service.js.map