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
exports.ObservationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const encryption_service_1 = require("../../../../common/encryption/encryption.service");
let ObservationService = class ObservationService {
    prisma;
    encryption;
    MAX_OBSERVATION_HOURS = 4;
    constructor(prisma, encryption) {
        this.prisma = prisma;
        this.encryption = encryption;
    }
    async admitToObservation(emergencyId, doctorId) {
        const emergency = await this.prisma.emergency.findUnique({ where: { id: emergencyId } });
        if (!emergency)
            throw new common_1.NotFoundException('Emergencia no encontrada');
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
    async updateEvolution(id, evolution, treatment) {
        return this.prisma.observationRecord.update({
            where: { id },
            data: {
                evolution: this.encryption.encrypt(evolution),
                treatment: this.encryption.encrypt(treatment),
            },
        });
    }
    async discharge(id, outcome) {
        const record = await this.prisma.observationRecord.findUnique({ where: { id } });
        if (!record)
            throw new common_1.NotFoundException('Registro de observación no encontrado');
        const now = new Date();
        const admitTime = new Date(record.admissionTime);
        const hoursInObservation = (now.getTime() - admitTime.getTime()) / (1000 * 60 * 60);
        if (hoursInObservation > this.MAX_OBSERVATION_HOURS + 0.5) {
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
};
exports.ObservationService = ObservationService;
exports.ObservationService = ObservationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        encryption_service_1.EncryptionService])
], ObservationService);
//# sourceMappingURL=observation.service.js.map