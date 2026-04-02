// Domain entity for Patient bounded context
export class PatientEntity {
  readonly id: string;
  readonly cedula: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly dateOfBirth: Date;
  readonly gender: string;
  readonly patientType: string;
  readonly isActive: boolean;

  constructor(props: Partial<PatientEntity>) {
    Object.assign(this, props);
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get age(): number {
    const today = new Date();
    const birth = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }

  isCaregaFamiliar(): boolean {
    return this.patientType === 'CARGA_FAMILIAR';
  }

  isStudent(): boolean {
    return this.patientType === 'ESTUDIANTE';
  }
}
