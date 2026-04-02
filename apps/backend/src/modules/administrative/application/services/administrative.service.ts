import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { EncryptionService } from '@common/encryption/encryption.service';
import { AvalStatus, ReimbursementStatus, AuditAction } from '@hospital-insitez/database';

@Injectable()
export class AdministrativeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  // ─── Cartas Avales ──────────────────────────────────────────
  async createAvalLetter(data: {
    patientId: string;
    issuedById: string;
    externalFacility: string;
    serviceType: string;
    diagnosis: string;
    estimatedCost?: number;
    validFrom: string;
    validUntil: string;
  }) {
    const letterNumber = await this.generateLetterNumber('AVAL');
    const letter = await this.prisma.avalLetter.create({
      data: {
        ...data,
        letterNumber,
        diagnosis: this.encryption.encrypt(data.diagnosis),
        estimatedCost: data.estimatedCost,
        validFrom: data.validFrom ? new Date(data.validFrom) : new Date(),
        validUntil: data.validUntil ? new Date(data.validUntil) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      include: { patient: true, issuedBy: { select: { id: true, firstName: true, lastName: true } } },
    });

    return {
      ...letter,
      diagnosis: this.encryption.tryDecrypt(letter.diagnosis),
      patient: letter.patient ? {
        ...letter.patient,
        cedula: this.encryption.tryDecrypt(letter.patient.cedula),
      } : null,
    };
  }

  async findAllAvalLetters(status?: AvalStatus) {
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    const items = await this.prisma.avalLetter.findMany({
      where,
      include: { 
        patient: true, 
        issuedBy: { select: { firstName: true, lastName: true } } 
      },
      orderBy: { createdAt: 'desc' },
    });

    return items.map(item => ({
      ...item,
      diagnosis: item.diagnosis ? this.encryption.tryDecrypt(item.diagnosis) : '',
      patient: item.patient ? {
        ...item.patient,
        cedula: item.patient.cedula ? this.encryption.tryDecrypt(item.patient.cedula) : '',
      } : null,
    }));
  }

  async updateAvalStatus(id: string, status: AvalStatus) {
    const data: Record<string, unknown> = { status };
    if (status === AvalStatus.APROBADA) data.approvedAt = new Date();
    if (status === AvalStatus.UTILIZADA) data.usedAt = new Date();
    return this.prisma.avalLetter.update({ where: { id }, data: data as any });
  }

  // ─── Reintegros ─────────────────────────────────────────────
  async createReimbursement(data: {
    patientId: string;
    description: string;
    amount: number;
    receiptNumbers: string[];
  }) {
    const requestNumber = await this.generateLetterNumber('REINT');
    const reimbursement = await this.prisma.reimbursement.create({
      data: {
        ...data,
        requestNumber,
        receiptNumbers: data.receiptNumbers || [],
      },
      include: { patient: true },
    });

    return {
      ...reimbursement,
      description: this.encryption.tryDecrypt(reimbursement.description),
      patient: reimbursement.patient ? {
        ...reimbursement.patient,
        cedula: this.encryption.tryDecrypt(reimbursement.patient.cedula),
      } : null,
    };
  }

  async findAllReimbursements(status?: ReimbursementStatus) {
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    const items = await this.prisma.reimbursement.findMany({
      where,
      include: { 
        patient: true, 
        reviewedBy: { select: { firstName: true, lastName: true } } 
      },
      orderBy: { createdAt: 'desc' },
    });

    return items.map(item => ({
      ...item,
      description: item.description ? this.encryption.tryDecrypt(item.description) : '',
      patient: item.patient ? {
        ...item.patient,
        cedula: item.patient.cedula ? this.encryption.tryDecrypt(item.patient.cedula) : '',
      } : null,
    }));
  }

  async reviewReimbursement(id: string, reviewerId: string, approved: boolean, approvedAmount?: number, rejectionReason?: string) {
    return this.prisma.reimbursement.update({
      where: { id },
      data: {
        status: approved ? ReimbursementStatus.APROBADO : ReimbursementStatus.RECHAZADO,
        reviewedById: reviewerId,
        reviewedAt: new Date(),
        approvedAmount,
        rejectionReason,
      },
    });
  }

  // ─── Censos Especiales ──────────────────────────────────────
  async createCensus(data: { name: string; censusType: string; description?: string; startDate: string; endDate?: string }) {
    return this.prisma.specialCensus.create({
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
    });
  }

  async getActiveCensuses() {
    return this.prisma.specialCensus.findMany({ where: { isActive: true }, orderBy: { startDate: 'desc' } });
  }

  // ─── Reportes ───────────────────────────────────────────────
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [appointments, emergencies, labOrders, dispensations, avalLetters, totalPatients, users, totalMedications] = await Promise.all([
      this.prisma.appointment.count(),  // total de todas las citas (sin filtro de fecha)
      this.prisma.emergency.count({ where: { arrivalTime: { gte: today }, status: { not: 'ALTA' } } }),
      this.prisma.labOrder.count(), // total global de ordenes de laboratorio
      this.prisma.dispensation.count({ where: { createdAt: { gte: today } } }),
      this.prisma.avalLetter.count({ where: { createdAt: { gte: today } } }),
      this.prisma.patient.count({ where: { isActive: true } }),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.medication.count({ where: { isActive: true } }),
    ]);

    const lowStockRaw = await this.prisma.$queryRaw<any[]>`SELECT COUNT(*)::int as count FROM medications WHERE current_stock <= minimum_stock AND is_active = true`;
    const lowStockCount = lowStockRaw[0]?.count || 0;

    return { 
      totalAppointments: appointments, 
      emergencies, 
      labOrders, 
      dispensations, 
      avalLetters, 
      totalPatients, 
      users,
      totalMedications,
      lowStockCount
    };
  }

  private async generateLetterNumber(prefix: string): Promise<string> {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    const count = prefix === 'AVAL'
      ? await this.prisma.avalLetter.count({ where: { letterNumber: { startsWith: `${prefix}-${dateStr}` } } })
      : await this.prisma.reimbursement.count({ where: { requestNumber: { startsWith: `${prefix}-${dateStr}` } } });
    return `${prefix}-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }

  async findAllStaff(role?: string) {
    const where: any = { 
      isActive: true,
      role: role ? (role as any) : { in: ['MEDICO', 'ENFERMERIA'] }
    };
    
    return this.prisma.user.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
        specialty: true,
        avatarUrl: true,
      },
      orderBy: { lastName: 'asc' },
    });
  }
}
