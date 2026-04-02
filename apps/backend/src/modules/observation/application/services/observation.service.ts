import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { EncryptionService } from '@common/encryption/encryption.service';

@Injectable()
export class ObservationService {
  private readonly MAX_OBSERVATION_HOURS = 4;

  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  async admitToObservation(emergencyId: string, doctorId: string) {
    const emergency = await this.prisma.emergency.findUnique({ where: { id: emergencyId } });
    if (!emergency) throw new NotFoundException('Emergencia no encontrada');

    const now = new Date();
    const expectedDischarge = new Date(now.getTime() + this.MAX_OBSERVATION_HOURS * 60 * 60 * 1000);

    return this.prisma.observationRecord.create({
      data: {
        emergencyId,
        doctorId,
        admissionTime: now,
        expectedDischarge,
      },
      include: { emergency: { include: { patient: true } }, doctor: true },
    });
  }

  async findActiveObservations() {
    return this.prisma.observationRecord.findMany({
      where: { actualDischarge: null },
      include: { emergency: { include: { patient: true, bed: true } }, doctor: true },
      orderBy: { admissionTime: 'asc' },
    });
  }

  async updateEvolution(id: string, evolution: string, treatment: string) {
    return this.prisma.observationRecord.update({
      where: { id },
      data: {
        evolution: this.encryption.encrypt(evolution),
        treatment: this.encryption.encrypt(treatment),
      },
    });
  }

  async discharge(id: string, outcome: string) {
    const record = await this.prisma.observationRecord.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Registro de observación no encontrado');

    const now = new Date();
    const admitTime = new Date(record.admissionTime);
    const hoursInObservation = (now.getTime() - admitTime.getTime()) / (1000 * 60 * 60);

    if (hoursInObservation > this.MAX_OBSERVATION_HOURS + 0.5) {
      // Log warning: exceeded max observation time
    }

    return this.prisma.observationRecord.update({
      where: { id },
      data: {
        actualDischarge: now,
        outcome: this.encryption.encrypt(outcome),
      },
    });
  }

  async getOccupancyStats() {
    const active = await this.prisma.observationRecord.count({ where: { actualDischarge: null } });
    return { activePatients: active, maxCapacity: 4, occupancyRate: (active / 4) * 100 };
  }
}
