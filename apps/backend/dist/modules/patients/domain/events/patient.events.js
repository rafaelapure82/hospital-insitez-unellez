"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientUpdatedEvent = exports.PatientRegisteredEvent = void 0;
class PatientRegisteredEvent {
    patientId;
    patientType;
    registeredAt;
    constructor(patientId, patientType, registeredAt = new Date()) {
        this.patientId = patientId;
        this.patientType = patientType;
        this.registeredAt = registeredAt;
    }
}
exports.PatientRegisteredEvent = PatientRegisteredEvent;
class PatientUpdatedEvent {
    patientId;
    updatedFields;
    updatedAt;
    constructor(patientId, updatedFields, updatedAt = new Date()) {
        this.patientId = patientId;
        this.updatedFields = updatedFields;
        this.updatedAt = updatedAt;
    }
}
exports.PatientUpdatedEvent = PatientUpdatedEvent;
//# sourceMappingURL=patient.events.js.map