import { Injectable } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import type { AuditAction } from '@hospital-insitez/shared-types';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(data: {
    userId?: string;
    action: AuditAction;
    entityType: string;
    entityId?: string;
    description?: string;
    metadata?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return this.prisma.auditLog.create({ data: data as never });
  }

  async findAll(filters: {
    userId?: string;
    action?: string;
    entityType?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }) {
    const { page = 1, limit = 50, ...rest } = filters;
    const where: Record<string, unknown> = {};
    if (rest.userId) where.userId = rest.userId;
    if (rest.action) where.action = rest.action;
    if (rest.entityType) where.entityType = rest.entityType;
    if (rest.startDate || rest.endDate) {
      where.createdAt = {};
      if (rest.startDate) (where.createdAt as Record<string, unknown>).gte = new Date(rest.startDate);
      if (rest.endDate) (where.createdAt as Record<string, unknown>).lte = new Date(rest.endDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { firstName: true, lastName: true, email: true, role: true } } },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async getMedicalRecordAccessLog(recordId: string) {
    return this.prisma.auditLog.findMany({
      where: {
        entityType: 'medical_records',
        entityId: recordId,
        action: 'ACCESS_MEDICAL_RECORD',
      },
      include: { user: { select: { firstName: true, lastName: true, role: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getConsentLog(patientId: string) {
    return this.prisma.auditLog.findMany({
      where: {
        entityType: 'informed_consents',
        action: 'SIGN_CONSENT',
        metadata: { path: ['patientId'], equals: patientId },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
