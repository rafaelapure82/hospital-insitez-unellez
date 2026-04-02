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
exports.AdministrativeService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const encryption_service_1 = require("../../../../common/encryption/encryption.service");
const database_1 = require("@hospital-insitez/database");
let AdministrativeService = class AdministrativeService {
    prisma;
    encryption;
    constructor(prisma, encryption) {
        this.prisma = prisma;
        this.encryption = encryption;
    }
    async createAvalLetter(data) {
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
    async findAllAvalLetters(status) {
        const where = {};
        if (status)
            where.status = status;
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
    async updateAvalStatus(id, status) {
        const data = { status };
        if (status === database_1.AvalStatus.APROBADA)
            data.approvedAt = new Date();
        if (status === database_1.AvalStatus.UTILIZADA)
            data.usedAt = new Date();
        return this.prisma.avalLetter.update({ where: { id }, data: data });
    }
    async createReimbursement(data) {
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
    async findAllReimbursements(status) {
        const where = {};
        if (status)
            where.status = status;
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
    async reviewReimbursement(id, reviewerId, approved, approvedAmount, rejectionReason) {
        return this.prisma.reimbursement.update({
            where: { id },
            data: {
                status: approved ? database_1.ReimbursementStatus.APROBADO : database_1.ReimbursementStatus.RECHAZADO,
                reviewedById: reviewerId,
                reviewedAt: new Date(),
                approvedAmount,
                rejectionReason,
            },
        });
    }
    async createCensus(data) {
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
    async getDashboardStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [appointments, emergencies, labOrders, dispensations, avalLetters, totalPatients, users, totalMedications] = await Promise.all([
            this.prisma.appointment.count(),
            this.prisma.emergency.count({ where: { arrivalTime: { gte: today }, status: { not: 'ALTA' } } }),
            this.prisma.labOrder.count(),
            this.prisma.dispensation.count({ where: { createdAt: { gte: today } } }),
            this.prisma.avalLetter.count({ where: { createdAt: { gte: today } } }),
            this.prisma.patient.count({ where: { isActive: true } }),
            this.prisma.user.count({ where: { isActive: true } }),
            this.prisma.medication.count({ where: { isActive: true } }),
        ]);
        const lowStockRaw = await this.prisma.$queryRaw `SELECT COUNT(*)::int as count FROM medications WHERE current_stock <= minimum_stock AND is_active = true`;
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
    async generateLetterNumber(prefix) {
        const date = new Date();
        const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
        const count = prefix === 'AVAL'
            ? await this.prisma.avalLetter.count({ where: { letterNumber: { startsWith: `${prefix}-${dateStr}` } } })
            : await this.prisma.reimbursement.count({ where: { requestNumber: { startsWith: `${prefix}-${dateStr}` } } });
        return `${prefix}-${dateStr}-${String(count + 1).padStart(4, '0')}`;
    }
    async findAllStaff(role) {
        const where = {
            isActive: true,
            role: role ? role : { in: ['MEDICO', 'ENFERMERIA'] }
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
};
exports.AdministrativeService = AdministrativeService;
exports.AdministrativeService = AdministrativeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        encryption_service_1.EncryptionService])
], AdministrativeService);
//# sourceMappingURL=administrative.service.js.map