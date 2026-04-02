"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientEntity = void 0;
class PatientEntity {
    id;
    cedula;
    firstName;
    lastName;
    dateOfBirth;
    gender;
    patientType;
    isActive;
    constructor(props) {
        Object.assign(this, props);
    }
    get fullName() {
        return `${this.firstName} ${this.lastName}`;
    }
    get age() {
        const today = new Date();
        const birth = new Date(this.dateOfBirth);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    }
    isCaregaFamiliar() {
        return this.patientType === 'CARGA_FAMILIAR';
    }
    isStudent() {
        return this.patientType === 'ESTUDIANTE';
    }
}
exports.PatientEntity = PatientEntity;
//# sourceMappingURL=patient.entity.js.map