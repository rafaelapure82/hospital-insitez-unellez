import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { EncryptionService } from '@common/encryption/encryption.service';

@Injectable()
export class HospitalizationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  async createReferral(data: {
    patientId: string;
    referralType: string;
    externalFacility: string;
    diagnosis: string;
    reason: string;
    procedure?: string;
    scheduledDate?: string;
    avalLetterId?: string;
  }) {
    return this.prisma.referral.create({
      data: {
        patientId: data.patientId,
        referralType: data.referralType as never,
        externalFacility: data.externalFacility,
        diagnosis: this.encryption.encrypt(data.diagnosis),
        reason: this.encryption.encrypt(data.reason),
        procedure: data.procedure,
        scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : null,
        avalLetterId: data.avalLetterId,
      },
      include: { patient: true, avalLetter: true },
    });
  }

  async findAllReferrals(filters?: { status?: string; type?: string }) {
    const where: Record<string, unknown> = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.type) where.referralType = filters.type;
    return this.prisma.referral.findMany({
      where,
      include: { patient: true, avalLetter: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findReferralById(id: string) {
    const referral = await this.prisma.referral.findUnique({
      where: { id },
      include: { patient: true, avalLetter: true },
    });
    if (!referral) throw new NotFoundException('Referencia no encontrada');
    return referral;
  }

  async updateReferralStatus(id: string, status: string, resultNotes?: string) {
    const data: Record<string, unknown> = { status: status as never };
    if (status === 'COMPLETADA') data.completedDate = new Date();
    if (resultNotes) data.resultNotes = this.encryption.encrypt(resultNotes);
    return this.prisma.referral.update({ where: { id }, data: data as never });
  }
}
