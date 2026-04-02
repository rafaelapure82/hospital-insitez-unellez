import type { PatientEntity } from '../entities/patient.entity';

export interface IPatientRepository {
  findById(id: string): Promise<PatientEntity | null>;
  findByCedula(cedula: string): Promise<PatientEntity | null>;
  save(patient: PatientEntity): Promise<PatientEntity>;
  delete(id: string): Promise<void>;
}

export const PATIENT_REPOSITORY = Symbol('IPatientRepository');
