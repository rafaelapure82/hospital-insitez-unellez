"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PharmacyService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const database_1 = require("@hospital-insitez/database");
const events_gateway_1 = require("../../../websockets/events.gateway");
const encryption_service_1 = require("../../../../common/encryption/encryption.service");
let PharmacyService = class PharmacyService {
    prisma;
    eventsGateway;
    encryption;
    constructor(prisma, eventsGateway, encryption) {
        this.prisma = prisma;
        this.eventsGateway = eventsGateway;
        this.encryption = encryption;
    }
    async createMedication(data) {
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
                    action: 'CREATE',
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
    async updateMedication(id, data) {
        const prev = await this.prisma.medication.findUnique({ where: { id } });
        if (!prev) {
            throw new common_1.NotFoundException('Medication not found');
        }
        const updated = await this.prisma.medication.update({
            where: { id },
            data: {
                ...data,
                expirationDate: data.expirationDate ? new Date(data.expirationDate) : undefined,
            },
        });
        if (data.currentStock !== undefined && data.currentStock !== prev.currentStock) {
            await this.prisma.auditLog.create({
                data: {
                    action: database_1.AuditAction.UPDATE,
                    entityType: 'Medication',
                    entityId: id,
                    description: `Cambio de stock: ${prev.currentStock} -> ${updated.currentStock} (${updated.currentStock > prev.currentStock ? '+' : ''}${updated.currentStock - prev.currentStock})`,
                    metadata: { prevStock: prev.currentStock, newStock: updated.currentStock }
                }
            });
        }
        this.eventsGateway.emitDispensationUpdate(null);
        return updated;
    }
    async findAll(filters) {
        if (filters?.lowStock) {
            return this.getLowStockAlerts(filters.area);
        }
        const where = { isActive: true };
        if (filters?.area)
            where.area = filters.area;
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
    async getLowStockAlerts(area) {
        if (area) {
            return this.prisma.$queryRaw `
        SELECT * FROM medications 
        WHERE current_stock <= minimum_stock 
        AND area = ${area}::"MedicationArea"
        AND is_active = true
        ORDER BY name ASC
      `;
        }
        return this.prisma.$queryRaw `
      SELECT * FROM medications 
      WHERE current_stock <= minimum_stock 
      AND is_active = true
      ORDER BY name ASC
    `;
    }
    async dispenseMedication(data) {
        let finalPatientId = data.patientId;
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(data.patientId)) {
            const targetCi = data.patientId.trim().toLowerCase();
            const allPatients = await this.prisma.patient.findMany({ select: { id: true, cedula: true } });
            const found = allPatients.find(p => {
                const decryptedCi = this.encryption.tryDecrypt(p.cedula).trim().toLowerCase();
                return decryptedCi === targetCi;
            });
            if (!found) {
                throw new common_1.NotFoundException(`Paciente con C.I. ${data.patientId} no encontrado en el sistema`);
            }
            finalPatientId = found.id;
        }
        const medication = await this.prisma.medication.findUnique({ where: { id: data.medicationId } });
        if (!medication)
            throw new common_1.NotFoundException('Medicamento no encontrado');
        if (medication.currentStock < data.quantity) {
            throw new common_1.BadRequestException('Stock insuficiente');
        }
        const [dispensation] = await this.prisma.$transaction([
            this.prisma.dispensation.create({
                data: {
                    medicationId: data.medicationId,
                    patientId: finalPatientId,
                    dispensedById: data.dispensedById,
                    quantity: data.quantity,
                    prescriptionRef: data.prescriptionRef,
                    status: database_1.DispensationStatus.DISPENSADO,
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
                    action: 'UPDATE',
                    entityType: 'Dispensation',
                    entityId: data.medicationId,
                    description: `Dispensación de ${data.quantity} x ${medication.name} a paciente ID: ${data.patientId}`,
                    metadata: { quantity: data.quantity, medicationId: data.medicationId, patientId: data.patientId },
                },
            }),
        ]);
        this.eventsGateway.emitDispensationUpdate(dispensation);
        return dispensation;
    }
    async getDispensationHistory(patientId) {
        return this.prisma.dispensation.findMany({
            where: { patientId },
            include: { medication: true, dispensedBy: { select: { firstName: true, lastName: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getInventoryByArea() {
        const result = await Promise.all(Object.values(database_1.MedicationArea).map(async (area) => {
            const total = await this.prisma.medication.count({ where: { area, isActive: true } });
            const lowStockResult = await this.prisma.$queryRaw `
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
        }));
        return result;
    }
    async createPendingPrescriptions(patientId, prescriptions, encounterId) {
        const createdDispensations = [];
        for (const p of prescriptions) {
            const dispensation = await this.prisma.dispensation.create({
                data: {
                    patientId,
                    medicationId: p.medicationId,
                    quantity: p.quantity,
                    status: database_1.DispensationStatus.PENDIENTE,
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
            where: { status: database_1.DispensationStatus.PENDIENTE },
            include: { patient: true, medication: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateDispensationStatus(id, status) {
        const dispensation = await this.prisma.dispensation.findUnique({
            where: { id },
            include: { medication: true },
        });
        if (!dispensation)
            throw new common_1.NotFoundException('Dispensación no encontrada');
        if (status === database_1.DispensationStatus.DISPENSADO && dispensation.status !== database_1.DispensationStatus.DISPENSADO) {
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
                        action: 'UPDATE',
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
};
exports.PharmacyService = PharmacyService;
exports.PharmacyService = PharmacyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        events_gateway_1.EventsGateway,
        encryption_service_1.EncryptionService])
], PharmacyService);
//# sourceMappingURL=pharmacy.service.js.map