import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { EncryptionService } from '@common/encryption/encryption.service';
import type { CreatePatientDto, UpdatePatientDto, CreateEncounterDto, CreateAttachmentDto, UpdateMedicalRecordDto } from '../dtos/patient.dto';
import type { PaginationParams } from '@hospital-insitez/shared-types';
import { Specialty } from '@hospital-insitez/shared-types';
import { DispensationStatus } from '@hospital-insitez/database';

@Injectable()
export class PatientService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  async create(dto: CreatePatientDto) {
    try {
      const existing = await this.prisma.patient.findFirst({
        where: { cedula: this.encryption.encrypt(dto.cedula) },
      });
      if (existing) {
        throw new ConflictException('Ya existe un paciente con esta cédula');
      }

      return await this.prisma.patient.create({
        data: {
          ...dto,
          cedula: this.encryption.encrypt(dto.cedula),
          phone: dto.phone ? this.encryption.encrypt(dto.phone) : null,
          email: dto.email ? this.encryption.encrypt(dto.email) : null,
          address: dto.address ? this.encryption.encrypt(dto.address) : null,
          emergencyPhone: dto.emergencyPhone ? this.encryption.encrypt(dto.emergencyPhone) : null,
          dateOfBirth: new Date(dto.dateOfBirth),
          medicalRecord: {
            create: {
              recordNumber: `HC-${dto.cedula.slice(-6)}-${Math.floor(Math.random() * 1000)}`,
            }
          }
        },
      });
    } catch (error) {
      console.error('==== ERROR EN PATIENT.SERVICE.CREATE ====', error);
      throw error;
    }
  }

  async findAll(params: PaginationParams & { search?: string }) {
    const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc', search } = params;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Sincronizado con Dashboard (AdministrativeService)
    const where: any = { isActive: true };

    if (search && search.trim() !== '') {
      const cleanSearch = search.trim();
      where.OR = [
        { firstName: { contains: cleanSearch, mode: 'insensitive' } },
        { lastName: { contains: cleanSearch, mode: 'insensitive' } },
        // Para la cédula, buscamos coincidencia exacta de lo que el usuario tipea vs el valor encriptado (opcionalmente)
        // o mejor aún, buscamos si el cleanSearch coincide con la encripción de cleanSearch
        { cedula: { contains: cleanSearch } },
      ];
    }

    const [records, total] = await Promise.all([
      this.prisma.patient.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy]: sortOrder },
        include: {
          medicalRecord: { select: { id: true, recordNumber: true } },
        },
      }),
      this.prisma.patient.count({ where }),
    ]);

    const decryptedData = records.map(p => ({
      ...p,
      cedula: this.encryption.tryDecrypt(p.cedula),
      phone: p.phone ? this.encryption.tryDecrypt(p.phone) : null,
      email: p.email ? this.encryption.tryDecrypt(p.email) : null,
    }));

    return {
      data: decryptedData,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        medicalRecord: {
          include: {
            encounters: {
              include: { doctor: { select: { firstName: true, lastName: true } } },
              orderBy: { encounterDate: 'desc' },
            },
          },
        },
        familyMembers: true,
        emergencies: {
          orderBy: { arrivalTime: 'desc' },
        },
        appointments: {
          include: { doctor: { select: { firstName: true, lastName: true } } },
          orderBy: { scheduledDate: 'desc' },
        },
        attachments: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!patient) throw new NotFoundException('Paciente no encontrado');

    const decryptedPatient = {
      ...patient,
      cedula: this.encryption.tryDecrypt(patient.cedula),
      phone: patient.phone ? this.encryption.tryDecrypt(patient.phone) : null,
      email: patient.email ? this.encryption.tryDecrypt(patient.email) : null,
      address: patient.address ? this.encryption.tryDecrypt(patient.address) : null,
      emergencyPhone: patient.emergencyPhone ? this.encryption.tryDecrypt(patient.emergencyPhone) : null,
      emergencies: patient.emergencies.map(e => ({
        ...e,
        chiefComplaint: this.encryption.tryDecrypt(e.chiefComplaint),
        initialAssessment: e.initialAssessment ? this.encryption.tryDecrypt(e.initialAssessment) : null,
        treatmentNotes: e.treatmentNotes ? this.encryption.tryDecrypt(e.treatmentNotes) : null,
      })),
      medicalRecord: patient.medicalRecord ? {
        ...patient.medicalRecord,
        personalHistory: this.encryption.tryDecrypt(patient.medicalRecord.personalHistory),
        familyHistory: this.encryption.tryDecrypt(patient.medicalRecord.familyHistory),
        surgicalHistory: this.encryption.tryDecrypt(patient.medicalRecord.surgicalHistory),
        encounters: patient.medicalRecord.encounters.map(enc => ({
          ...enc,
          subjective: this.encryption.tryDecrypt(enc.subjective),
          objective: this.encryption.tryDecrypt(enc.objective),
          assessment: this.encryption.tryDecrypt(enc.assessment),
          plan: this.encryption.tryDecrypt(enc.plan),
          diagnosis: this.encryption.tryDecrypt(enc.diagnosis),
        })),
      } : null,
    };

    return decryptedPatient;
  }

  async update(id: string, dto: UpdatePatientDto) {
    await this.findById(id);
    return this.prisma.patient.update({
      where: { id },
      data: {
        ...dto,
        phone: dto.phone ? this.encryption.encrypt(dto.phone) : undefined,
        email: dto.email ? this.encryption.encrypt(dto.email) : undefined,
        address: dto.address ? this.encryption.encrypt(dto.address) : undefined,
        emergencyPhone: dto.emergencyPhone ? this.encryption.encrypt(dto.emergencyPhone) : undefined,
      },
    });
  }

  async softDelete(id: string) {
    await this.findById(id);
    return this.prisma.patient.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    });
  }

  private async getOrCreateMedicalRecord(patientId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: { medicalRecord: true },
    });

    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }

    if (patient.medicalRecord) {
      return patient.medicalRecord;
    }

    // Crear historia clínica si no existe (para pacientes antiguos)
    return this.prisma.medicalRecord.create({
      data: {
        patientId: patient.id,
        recordNumber: `HC-${Date.now().toString().slice(-10)}${Math.random().toString(36).substring(7).toUpperCase()}`,
      },
    });
  }

  async createEncounter(doctorId: string, dto: CreateEncounterDto) {
    const medicalRecord = await this.getOrCreateMedicalRecord(dto.patientId);

    return this.prisma.$transaction(async (tx) => {
      const encounter = await tx.medicalEncounter.create({
        data: {
          medicalRecordId: medicalRecord.id,
          doctorId,
          specialty: dto.specialty as Specialty,
          subjective: dto.subjective ? this.encryption.encrypt(dto.subjective) : null,
          objective: dto.objective ? this.encryption.encrypt(dto.objective) : null,
          assessment: dto.assessment ? this.encryption.encrypt(dto.assessment) : null,
          plan: dto.plan ? this.encryption.encrypt(dto.plan) : null,
          diagnosis: dto.diagnosis ? this.encryption.encrypt(dto.diagnosis) : null,
          diagnosisCode: dto.diagnosisCode,
          vitalSigns: dto.vitalSigns || {},
          prescriptions: dto.prescriptions || [],
        },
      });

      // Crear dispensaciones pendientes si hay prescripciones conectadas a medicamentos del sistema
      if (dto.prescriptions && Array.isArray(dto.prescriptions)) {
        for (const p of dto.prescriptions) {
          if (p.medicationId) {
            await tx.dispensation.create({
              data: {
                patientId: dto.patientId,
                medicationId: p.medicationId,
                quantity: Number(p.quantity) || 1,
                status: DispensationStatus.PENDIENTE,
                notes: p.notes || `Prescrito en consulta de ${dto.specialty}`,
                encounterId: encounter.id,
              },
            });
          }
        }
      }

      return encounter;
    });
  }

  async createAttachment(dto: CreateAttachmentDto) {
    return this.prisma.attachment.create({
      data: {
        patientId: dto.patientId,
        name: dto.name,
        url: dto.url,
        type: dto.type,
        size: dto.size,
      },
    });
  }

  async updateMedicalRecord(patientId: string, dto: UpdateMedicalRecordDto) {
    const medicalRecord = await this.getOrCreateMedicalRecord(patientId);

    return this.prisma.medicalRecord.update({
      where: { id: medicalRecord.id },
      data: {
        personalHistory: dto.personalHistory ? this.encryption.encrypt(dto.personalHistory) : undefined,
        familyHistory: dto.familyHistory ? this.encryption.encrypt(dto.familyHistory) : undefined,
      },
    });
  }
}

