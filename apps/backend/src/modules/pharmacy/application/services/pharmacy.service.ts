import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { Medication, DispensationStatus, MedicationArea, AuditAction } from '@hospital-insitez/database';
import { EventsGateway } from '../../../websockets/events.gateway';
import { EncryptionService } from '@common/encryption/encryption.service';

@Injectable()
export class PharmacyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsGateway: EventsGateway,
    private readonly encryption: EncryptionService,
  ) {}

  async createMedication(data: {
    code: string;
    name: string;
    genericName: string;
    presentation: string;
    concentration?: string;
    area: MedicationArea;
    currentStock: number;
    minimumStock: number;
    maximumStock?: number;
    expirationDate?: string;
    lotNumber?: string;
    supplier?: string;
    createdBy?: string;
  }) {
    const { createdBy, ...rest } = data;
    const medication = await this.prisma.medication.create({
      data: {
        ...rest,
        expirationDate: data.expirationDate ? new Date(data.expirationDate) : null,
      },
    });

    if (createdBy) {
      await this.prisma.auditLog.create({
        data: {
          userId: createdBy,
          action: 'CREATE' as AuditAction,
          entityType: 'Medication',
          entityId: medication.id,
          description: `Ingreso de nuevo medicamento: ${medication.name} (${medication.code})`,
          metadata: { initialStock: medication.currentStock },
        },
      });
    }

    this.eventsGateway.emitDispensationUpdate(null);
    return medication;
  }

  async updateMedication(id: string, data: Partial<Medication>) {
    const prev = await this.prisma.medication.findUnique({ where: { id } });
    if (!prev) {
      throw new NotFoundException('Medication not found');
    }

    const updated = await this.prisma.medication.update({
      where: { id },
      data: {
        ...data,
        expirationDate: data.expirationDate ? new Date(data.expirationDate) : undefined,
      } as any, // Cast to any to handle Partial<Medication> with Prisma's expected input
    });

    // Audit if stock changed
    if (data.currentStock !== undefined && data.currentStock !== prev.currentStock) {
       await this.prisma.auditLog.create({
         data: {
           action: AuditAction.UPDATE,
           entityType: 'Medication',
           entityId: id,
           description: `Cambio de stock: ${prev.currentStock} -> ${updated.currentStock} (${updated.currentStock > prev.currentStock ? '+' : ''}${updated.currentStock - prev.currentStock})`,
           metadata: { prevStock: prev.currentStock, newStock: updated.currentStock }
         }
       });
    }

    this.eventsGateway.emitDispensationUpdate(null); // Assuming this should trigger a general update for inventory changes
    return updated;
  }

  async findAll(filters?: { area?: string; lowStock?: boolean; search?: string }) {
    if (filters?.lowStock) {
      return this.getLowStockAlerts(filters.area as MedicationArea);
    }

    const where: any = { isActive: true };
    if (filters?.area) where.area = filters.area;
    if (filters?.search && filters.search.trim().length >= 3) {
      const s = filters.search.trim();
      where.OR = [
        { name: { contains: s, mode: 'insensitive' } },
        { genericName: { contains: s, mode: 'insensitive' } },
        { code: { contains: s, mode: 'insensitive' } },
      ];
    }

    return this.prisma.medication.findMany({
      where,
      orderBy: { name: 'asc' },
    });
  }

  async getLowStockAlerts(area?: MedicationArea) {
    // Forzado a raw query para comparar dos columnas dinámicamente
    if (area) {
      return this.prisma.$queryRaw`
        SELECT * FROM medications 
        WHERE current_stock <= minimum_stock 
        AND area = ${area}::"MedicationArea"
        AND is_active = true
        ORDER BY name ASC
      `;
    }
    return this.prisma.$queryRaw`
      SELECT * FROM medications 
      WHERE current_stock <= minimum_stock 
      AND is_active = true
      ORDER BY name ASC
    `;
  }

  async dispenseMedication(data: {
    patientId: string;
    medicationId: string;
    dispensedById: string;
    quantity: number;
    prescriptionRef?: string;
  }) {
    let finalPatientId = data.patientId;

    // Si no es un UUID, buscar por CI
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(data.patientId)) {
      const targetCi = data.patientId.trim().toLowerCase();
      const allPatients = await this.prisma.patient.findMany({ select: { id: true, cedula: true } });
      const found = allPatients.find(p => {
        const decryptedCi = this.encryption.tryDecrypt(p.cedula).trim().toLowerCase();
        return decryptedCi === targetCi;
      });
      if (!found) {
        throw new NotFoundException(`Paciente con C.I. ${data.patientId} no encontrado en el sistema`);
      }
      finalPatientId = found.id;
    }

    const medication = await this.prisma.medication.findUnique({ where: { id: data.medicationId } });
    if (!medication) throw new NotFoundException('Medicamento no encontrado');
    if (medication.currentStock < data.quantity) {
      throw new BadRequestException('Stock insuficiente');
    }

    const [dispensation] = await this.prisma.$transaction([
      this.prisma.dispensation.create({
        data: {
          medicationId: data.medicationId,
          patientId: finalPatientId,
          dispensedById: data.dispensedById,
          quantity: data.quantity,
          prescriptionRef: data.prescriptionRef,
          status: DispensationStatus.DISPENSADO,
          dispensedAt: new Date(),
        },
        include: { patient: true, medication: true },
      }),
      this.prisma.medication.update({
        where: { id: data.medicationId },
        data: { currentStock: { decrement: data.quantity } },
      }),
      this.prisma.auditLog.create({
        data: {
          userId: data.dispensedById,
          action: 'UPDATE' as AuditAction,
          entityType: 'Dispensation',
          entityId: data.medicationId, // Use medicationId as target entity here or link to patient
          description: `Dispensación de ${data.quantity} x ${medication.name} a paciente ID: ${data.patientId}`,
          metadata: { quantity: data.quantity, medicationId: data.medicationId, patientId: data.patientId },
        },
      }),
    ]);

    this.eventsGateway.emitDispensationUpdate(dispensation);
    return dispensation;
  }

  async getDispensationHistory(patientId: string) {
    return this.prisma.dispensation.findMany({
      where: { patientId },
      include: { medication: true, dispensedBy: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getInventoryByArea() {
    const result = await Promise.all(
      Object.values(MedicationArea).map(async (area) => {
        const total = await this.prisma.medication.count({ where: { area, isActive: true } });
        // Usamos queryRaw para contar los que están bajo el mínimo
        const lowStockResult: any[] = await this.prisma.$queryRaw`
          SELECT COUNT(*)::int as count FROM medications 
          WHERE area = ${area}::"MedicationArea" 
          AND current_stock <= minimum_stock 
          AND is_active = true
        `;
        
        return {
          area,
          totalMedications: total,
          lowStock: lowStockResult[0]?.count || 0,
        };
      }),
    );
    return result;
  }

  async createPendingPrescriptions(patientId: string, prescriptions: any[], encounterId?: string) {
    const createdDispensations = [];
    for (const p of prescriptions) {
      const dispensation = await this.prisma.dispensation.create({
        data: {
          patientId,
          medicationId: p.medicationId,
          quantity: p.quantity,
          status: DispensationStatus.PENDIENTE,
          notes: p.notes,
          encounterId,
        },
        include: { patient: true, medication: true },
      });
      this.eventsGateway.emitPrescriptionCreated(dispensation);
      createdDispensations.push(dispensation);
    }
    return createdDispensations;
  }

  async getPendingDispensations() {
    return this.prisma.dispensation.findMany({
      where: { status: DispensationStatus.PENDIENTE },
      include: { patient: true, medication: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateDispensationStatus(id: string, status: DispensationStatus) {
    const dispensation = await this.prisma.dispensation.findUnique({
      where: { id },
      include: { medication: true },
    });

    if (!dispensation) throw new NotFoundException('Dispensación no encontrada');

    // Si pasamos a DISPENSADO, restamos stock
    if (status === DispensationStatus.DISPENSADO && dispensation.status !== DispensationStatus.DISPENSADO) {
      return this.prisma.$transaction(async (tx) => {
        const updated = await tx.dispensation.update({
          where: { id },
          data: { status, dispensedAt: new Date() },
          include: { patient: true, medication: true },
        });

        await tx.medication.update({
          where: { id: dispensation.medicationId },
          data: { currentStock: { decrement: dispensation.quantity } },
        });

        await tx.auditLog.create({
          data: {
            action: 'UPDATE' as AuditAction,
            entityType: 'Dispensation',
            entityId: dispensation.id,
            description: `Orden despachada: ${dispensation.quantity}x ${dispensation.medication.name}`,
            metadata: { prevStatus: dispensation.status, newStatus: status },
          },
        });

        this.eventsGateway.emitDispensationUpdate(updated);
        return updated;
      });
    }

    const updated = await this.prisma.dispensation.update({
      where: { id },
      data: { status },
      include: { patient: true, medication: true },
    });

    this.eventsGateway.emitDispensationUpdate(updated);
    return updated;
  }
}
