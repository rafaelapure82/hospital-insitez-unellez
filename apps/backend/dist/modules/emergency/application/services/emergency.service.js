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
exports.EmergencyService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const encryption_service_1 = require("../../../../common/encryption/encryption.service");
const events_gateway_1 = require("../../../websockets/events.gateway");
const pharmacy_service_1 = require("../../../pharmacy/application/services/pharmacy.service");
let EmergencyService = class EmergencyService {
    prisma;
    encryption;
    eventsGateway;
    pharmacyService;
    constructor(prisma, encryption, eventsGateway, pharmacyService) {
        this.prisma = prisma;
        this.encryption = encryption;
        this.eventsGateway = eventsGateway;
        this.pharmacyService = pharmacyService;
    }
    async create(dto) {
        const emergency = await this.prisma.emergency.create({
            data: {
                patientId: dto.patientId,
                triageLevel: dto.triageLevel,
                chiefComplaint: this.encryption.encrypt(dto.chiefComplaint),
                initialAssessment: dto.initialAssessment ? this.encryption.encrypt(dto.initialAssessment) : null,
                attendingDoctorId: dto.attendingDoctorId ?? null,
                bedId: dto.bedId ?? null,
            },
            include: { patient: true, attendingDoctor: true, bed: true },
        });
        this.eventsGateway.emitEmergencyCreated(emergency);
        return emergency;
    }
    async findActive() {
        const records = await this.prisma.emergency.findMany({
            where: { status: { notIn: ['ALTA'] } },
            include: {
                patient: true,
                attendingDoctor: { select: { id: true, firstName: true, lastName: true } },
                attendingNurse: { select: { id: true, firstName: true, lastName: true } },
                bed: true
            },
            orderBy: [
                { triageLevel: 'asc' },
                { arrivalTime: 'asc' },
            ],
        });
        return records.map(record => ({
            ...record,
            chiefComplaint: this.encryption.tryDecrypt(record.chiefComplaint),
            initialAssessment: record.initialAssessment ? this.encryption.tryDecrypt(record.initialAssessment) : null,
            patient: record.patient ? {
                ...record.patient,
                cedula: this.encryption.tryDecrypt(record.patient.cedula),
                phone: record.patient.phone ? this.encryption.tryDecrypt(record.patient.phone) : null,
            } : null
        }));
    }
    async findById(id) {
        const emergency = await this.prisma.emergency.findUnique({
            where: { id },
            include: { patient: true, attendingDoctor: true, bed: true, observationRecords: true },
        });
        if (!emergency)
            throw new common_1.NotFoundException('Emergencia no encontrada');
        return emergency;
    }
    async updateStatus(id, dto) {
        await this.findById(id);
        const data = { status: dto.status };
        if (dto.treatmentNotes)
            data.treatmentNotes = this.encryption.encrypt(dto.treatmentNotes);
        if (dto.dischargeNotes)
            data.dischargeNotes = dto.dischargeNotes;
        if (dto.status === 'ALTA')
            data.dischargeTime = new Date();
        const updated = await this.prisma.emergency.update({ where: { id }, data: data });
        if (dto.status === 'ALTA' && dto.prescriptions && dto.prescriptions.length > 0) {
            const pendingDispensations = await this.pharmacyService.createPendingPrescriptions(updated.patientId, dto.prescriptions);
            for (const pd of pendingDispensations) {
                this.eventsGateway.emitPrescriptionCreated(pd);
            }
        }
        this.eventsGateway.emitEmergencyUpdate(updated);
        return updated;
    }
    async getBedOccupancy() {
        const beds = await this.prisma.bed.findMany({
            include: { emergencies: { where: { status: { notIn: ['ALTA'] } } } },
        });
        const emergency = beds.filter((b) => b.type === 'CAMILLA_EMERGENCIA');
        const observation = beds.filter((b) => b.type === 'CAMA_OBSERVACION');
        return {
            emergencyBeds: {
                total: emergency.length,
                occupied: emergency.filter((b) => b.status === 'OCUPADA').length,
                available: emergency.filter((b) => b.status === 'DISPONIBLE').length,
            },
            observationBeds: {
                total: observation.length,
                occupied: observation.filter((b) => b.status === 'OCUPADA').length,
                available: observation.filter((b) => b.status === 'DISPONIBLE').length,
            },
        };
    }
    async assignBed(emergencyId, bedId) {
        await this.prisma.bed.update({ where: { id: bedId }, data: { status: 'OCUPADA' } });
        this.eventsGateway.emitBedUpdate({ id: bedId, status: 'OCUPADA' });
        const emergency = await this.prisma.emergency.update({
            where: { id: emergencyId },
            data: { bedId },
            include: { bed: true },
        });
        this.eventsGateway.emitEmergencyUpdate(emergency);
        return emergency;
    }
    async releaseBed(bedId) {
        const bed = await this.prisma.bed.update({ where: { id: bedId }, data: { status: 'DISPONIBLE' } });
        this.eventsGateway.emitBedUpdate(bed);
        return bed;
    }
    async updateEmergencyData(emergencyId, dto) {
        const data = {};
        if (dto.doctorId)
            data.attendingDoctorId = dto.doctorId;
        if (dto.nurseId)
            data.attendingNurseId = dto.nurseId;
        if (dto.initialAssessment)
            data.initialAssessment = this.encryption.encrypt(dto.initialAssessment);
        if (dto.vitalSigns)
            data.vitalSigns = dto.vitalSigns;
        const emergency = await this.prisma.emergency.update({
            where: { id: emergencyId },
            data,
            include: {
                attendingDoctor: { select: { id: true, firstName: true, lastName: true } },
                attendingNurse: { select: { id: true, firstName: true, lastName: true } },
                patient: true
            },
        });
        const result = {
            ...emergency,
            initialAssessment: emergency.initialAssessment ? this.encryption.tryDecrypt(emergency.initialAssessment) : null,
            chiefComplaint: this.encryption.tryDecrypt(emergency.chiefComplaint),
        };
        this.eventsGateway.emitEmergencyUpdate(result);
        return result;
    }
};
exports.EmergencyService = EmergencyService;
exports.EmergencyService = EmergencyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        encryption_service_1.EncryptionService,
        events_gateway_1.EventsGateway,
        pharmacy_service_1.PharmacyService])
], EmergencyService);
//# sourceMappingURL=emergency.service.js.map