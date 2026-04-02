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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const patient_service_1 = require("../../application/services/patient.service");
const patient_dto_1 = require("../../application/dtos/patient.dto");
const guards_1 = require("../../../../common/guards");
const decorators_1 = require("../../../../common/decorators");
const shared_types_1 = require("@hospital-insitez/shared-types");
let PatientController = class PatientController {
    patientService;
    constructor(patientService) {
        this.patientService = patientService;
    }
    async create(dto) {
        return this.patientService.create(dto);
    }
    async findAll(page = 1, limit = 20, sortBy, sortOrder, search) {
        return this.patientService.findAll({ page, limit, sortBy, sortOrder, search });
    }
    async findById(id) {
        return this.patientService.findById(id);
    }
    async update(id, dto) {
        return this.patientService.update(id, dto);
    }
    async remove(id) {
        return this.patientService.softDelete(id);
    }
    async createEncounter(dto, doctorId) {
        return this.patientService.createEncounter(doctorId, dto);
    }
    async createAttachment(dto) {
        return this.patientService.createAttachment(dto);
    }
    async updateMedicalRecord(id, dto) {
        return this.patientService.updateMedicalRecord(id, dto);
    }
};
exports.PatientController = PatientController;
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ADMINISTRATIVO, shared_types_1.Role.ENFERMERIA),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar nuevo paciente' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [patient_dto_1.CreatePatientDto]),
    __metadata("design:returntype", Promise)
], PatientController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listar pacientes con paginación' }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('sortBy')),
    __param(3, (0, common_1.Query)('sortOrder')),
    __param(4, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String, String]),
    __metadata("design:returntype", Promise)
], PatientController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener paciente por ID' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PatientController.prototype, "findById", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar paciente' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, patient_dto_1.UpdatePatientDto]),
    __metadata("design:returntype", Promise)
], PatientController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Eliminar paciente (soft delete)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PatientController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)('encounters'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar nueva evolución médica' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Query)('doctorId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [patient_dto_1.CreateEncounterDto, String]),
    __metadata("design:returntype", Promise)
], PatientController.prototype, "createEncounter", null);
__decorate([
    (0, common_1.Post)('attachments'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Adjuntar documento al paciente' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [patient_dto_1.CreateAttachmentDto]),
    __metadata("design:returntype", Promise)
], PatientController.prototype, "createAttachment", null);
__decorate([
    (0, common_1.Patch)(':id/medical-record'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar antecedentes de la historia clínica' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, patient_dto_1.UpdateMedicalRecordDto]),
    __metadata("design:returntype", Promise)
], PatientController.prototype, "updateMedicalRecord", null);
exports.PatientController = PatientController = __decorate([
    (0, swagger_1.ApiTags)('patients'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, common_1.Controller)('patients'),
    __metadata("design:paramtypes", [patient_service_1.PatientService])
], PatientController);
//# sourceMappingURL=patient.controller.js.map