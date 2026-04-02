import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { EncryptionService } from '@common/encryption/encryption.service';
import type { CreateEmergencyDto, UpdateEmergencyStatusDto } from '../dtos/emergency.dto';
import { EventsGateway } from '../../../websockets/events.gateway';
import { PharmacyService } from '../../../pharmacy/application/services/pharmacy.service';

@Injectable()
export class EmergencyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
    private readonly eventsGateway: EventsGateway,
    private readonly pharmacyService: PharmacyService,
  ) {}

  async create(dto: CreateEmergencyDto) {
    const emergency = await this.prisma.emergency.create({
      data: {
        patientId: dto.patientId,
        triageLevel: dto.triageLevel,
        chiefComplaint: this.encryption.encrypt(dto.chiefComplaint),
        initialAssessment: dto.initialAssessment ? this.encryption.encrypt(dto.initialAssessment) : null,
        attendingDoctorId: dto.attendingDoctorId ?? null,
        bedId: dto.bedId ?? null,
      },
      include: { patient: true, attendingDoctor: true, bed: true },
    });
    this.eventsGateway.emitEmergencyCreated(emergency);
    return emergency;
  }

  async findActive() {
    const records = await this.prisma.emergency.findMany({
      where: { status: { notIn: ['ALTA'] } },
      include: { 
        patient: true, 
        attendingDoctor: { select: { id: true, firstName: true, lastName: true } },
        attendingNurse: { select: { id: true, firstName: true, lastName: true } },
        bed: true 
      },
      orderBy: [
        { triageLevel: 'asc' },
        { arrivalTime: 'asc' },
      ],
    });

    return records.map(record => ({
      ...record,
      chiefComplaint: this.encryption.tryDecrypt(record.chiefComplaint),
      initialAssessment: record.initialAssessment ? this.encryption.tryDecrypt(record.initialAssessment) : null,
      patient: record.patient ? {
        ...record.patient,
        cedula: this.encryption.tryDecrypt(record.patient.cedula),
        phone: record.patient.phone ? this.encryption.tryDecrypt(record.patient.phone) : null,
      } : null
    }));
  }

  async findById(id: string) {
    const emergency = await this.prisma.emergency.findUnique({
      where: { id },
      include: { patient: true, attendingDoctor: true, bed: true, observationRecords: true },
    });
    if (!emergency) throw new NotFoundException('Emergencia no encontrada');
    return emergency;
  }

  async updateStatus(id: string, dto: UpdateEmergencyStatusDto) {
    await this.findById(id);
    const data: Record<string, unknown> = { status: dto.status };
    if (dto.treatmentNotes) data.treatmentNotes = this.encryption.encrypt(dto.treatmentNotes);
    if (dto.dischargeNotes) data.dischargeNotes = dto.dischargeNotes;
    if (dto.status === 'ALTA') data.dischargeTime = new Date();
    const updated = await this.prisma.emergency.update({ where: { id }, data: data as never });
    
    // Si es ALTA y trae recetas, notificamos a Farmacia
    if (dto.status === 'ALTA' && dto.prescriptions && dto.prescriptions.length > 0) {
      const pendingDispensations = await this.pharmacyService.createPendingPrescriptions(updated.patientId, dto.prescriptions);
      for (const pd of pendingDispensations) {
        this.eventsGateway.emitPrescriptionCreated(pd);
      }
    }

    this.eventsGateway.emitEmergencyUpdate(updated);
    return updated;
  }

  async getBedOccupancy() {
    const beds = await this.prisma.bed.findMany({
      include: { emergencies: { where: { status: { notIn: ['ALTA'] } } } },
    });
    const emergency = beds.filter((b) => b.type === 'CAMILLA_EMERGENCIA');
    const observation = beds.filter((b) => b.type === 'CAMA_OBSERVACION');
    return {
      emergencyBeds: {
        total: emergency.length,
        occupied: emergency.filter((b) => b.status === 'OCUPADA').length,
        available: emergency.filter((b) => b.status === 'DISPONIBLE').length,
      },
      observationBeds: {
        total: observation.length,
        occupied: observation.filter((b) => b.status === 'OCUPADA').length,
        available: observation.filter((b) => b.status === 'DISPONIBLE').length,
      },
    };
  }

  async assignBed(emergencyId: string, bedId: string) {
    await this.prisma.bed.update({ where: { id: bedId }, data: { status: 'OCUPADA' } });
    this.eventsGateway.emitBedUpdate({ id: bedId, status: 'OCUPADA' });
    const emergency = await this.prisma.emergency.update({
      where: { id: emergencyId },
      data: { bedId },
      include: { bed: true },
    });
    this.eventsGateway.emitEmergencyUpdate(emergency);
    return emergency;
  }

  async releaseBed(bedId: string) {
    const bed = await this.prisma.bed.update({ where: { id: bedId }, data: { status: 'DISPONIBLE' } });
    this.eventsGateway.emitBedUpdate(bed);
    return bed;
  }

  async updateEmergencyData(emergencyId: string, dto: { doctorId?: string; nurseId?: string; initialAssessment?: string; vitalSigns?: any }) {
    const data: any = {};
    if (dto.doctorId) data.attendingDoctorId = dto.doctorId;
    if (dto.nurseId) data.attendingNurseId = dto.nurseId;
    if (dto.initialAssessment) data.initialAssessment = this.encryption.encrypt(dto.initialAssessment);
    if (dto.vitalSigns) data.vitalSigns = dto.vitalSigns;
    
    const emergency = await this.prisma.emergency.update({
      where: { id: emergencyId },
      data,
      include: { 
        attendingDoctor: { select: { id: true, firstName: true, lastName: true } },
        attendingNurse: { select: { id: true, firstName: true, lastName: true } },
        patient: true
      },
    });
    
    const result = {
      ...emergency,
      initialAssessment: emergency.initialAssessment ? this.encryption.tryDecrypt(emergency.initialAssessment) : null,
      chiefComplaint: this.encryption.tryDecrypt(emergency.chiefComplaint),
    };

    this.eventsGateway.emitEmergencyUpdate(result);
    return result;
  }
}
