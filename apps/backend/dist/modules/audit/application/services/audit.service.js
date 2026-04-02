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
exports.AuditService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
let AuditService = class AuditService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async log(data) {
        return this.prisma.auditLog.create({ data: data });
    }
    async findAll(filters) {
        const { page = 1, limit = 50, ...rest } = filters;
        const where = {};
        if (rest.userId)
            where.userId = rest.userId;
        if (rest.action)
            where.action = rest.action;
        if (rest.entityType)
            where.entityType = rest.entityType;
        if (rest.startDate || rest.endDate) {
            where.createdAt = {};
            if (rest.startDate)
                where.createdAt.gte = new Date(rest.startDate);
            if (rest.endDate)
                where.createdAt.lte = new Date(rest.endDate);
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
    async getMedicalRecordAccessLog(recordId) {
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
    async getConsentLog(patientId) {
        return this.prisma.auditLog.findMany({
            where: {
                entityType: 'informed_consents',
                action: 'SIGN_CONSENT',
                metadata: { path: ['patientId'], equals: patientId },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.AuditService = AuditService;
exports.AuditService = AuditService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditService);
//# sourceMappingURL=audit.service.js.map