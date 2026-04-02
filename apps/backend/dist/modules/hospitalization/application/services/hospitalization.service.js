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
exports.HospitalizationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const encryption_service_1 = require("../../../../common/encryption/encryption.service");
let HospitalizationService = class HospitalizationService {
    prisma;
    encryption;
    constructor(prisma, encryption) {
        this.prisma = prisma;
        this.encryption = encryption;
    }
    async createReferral(data) {
        return this.prisma.referral.create({
            data: {
                patientId: data.patientId,
                referralType: data.referralType,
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
    async findAllReferrals(filters) {
        const where = {};
        if (filters?.status)
            where.status = filters.status;
        if (filters?.type)
            where.referralType = filters.type;
        return this.prisma.referral.findMany({
            where,
            include: { patient: true, avalLetter: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findReferralById(id) {
        const referral = await this.prisma.referral.findUnique({
            where: { id },
            include: { patient: true, avalLetter: true },
        });
        if (!referral)
            throw new common_1.NotFoundException('Referencia no encontrada');
        return referral;
    }
    async updateReferralStatus(id, status, resultNotes) {
        const data = { status: status };
        if (status === 'COMPLETADA')
            data.completedDate = new Date();
        if (resultNotes)
            data.resultNotes = this.encryption.encrypt(resultNotes);
        return this.prisma.referral.update({ where: { id }, data: data });
    }
};
exports.HospitalizationService = HospitalizationService;
exports.HospitalizationService = HospitalizationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        encryption_service_1.EncryptionService])
], HospitalizationService);
//# sourceMappingURL=hospitalization.service.js.map