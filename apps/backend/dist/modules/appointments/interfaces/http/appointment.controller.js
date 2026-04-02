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
exports.AppointmentController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const appointment_service_1 = require("../../application/services/appointment.service");
const appointment_dto_1 = require("../../application/dtos/appointment.dto");
const guards_1 = require("../../../../common/guards");
const decorators_1 = require("../../../../common/decorators");
const shared_types_1 = require("@hospital-insitez/shared-types");
let AppointmentController = class AppointmentController {
    appointmentService;
    constructor(appointmentService) {
        this.appointmentService = appointmentService;
    }
    async create(dto) {
        return this.appointmentService.create(dto);
    }
    async getStats() {
        return this.appointmentService.getStats();
    }
    async getAvailableDoctors(specialty, date) {
        return this.appointmentService.findAvailableDoctorsBySpecialty(specialty, date);
    }
    async findAll(page = 1, limit = 20, specialty, status, doctorId) {
        return this.appointmentService.findAll({ page, limit, specialty, status, doctorId });
    }
    async findById(id) {
        return this.appointmentService.findById(id);
    }
    async updateStatus(id, status, cancelReason) {
        return this.appointmentService.updateStatus(id, status, cancelReason);
    }
    async getDoctorSchedule(doctorId, date) {
        return this.appointmentService.getDoctorSchedule(doctorId, date);
    }
    async getAvailableSlots(doctorId, date) {
        return this.appointmentService.getAvailableSlots(doctorId, date);
    }
};
exports.AppointmentController = AppointmentController;
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ADMINISTRATIVO, shared_types_1.Role.ENFERMERIA),
    (0, swagger_1.ApiOperation)({ summary: 'Crear cita médica' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [appointment_dto_1.CreateAppointmentDto]),
    __metadata("design:returntype", Promise)
], AppointmentController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('reports/stats'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ADMINISTRATIVO, shared_types_1.Role.ENFERMERIA),
    (0, swagger_1.ApiOperation)({ summary: 'Estadísticas de citas' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AppointmentController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('available-doctors'),
    (0, swagger_1.ApiOperation)({ summary: 'Buscar médicos disponibles por especialidad' }),
    __param(0, (0, common_1.Query)('specialty')),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AppointmentController.prototype, "getAvailableDoctors", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listar citas' }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('specialty')),
    __param(3, (0, common_1.Query)('status')),
    __param(4, (0, common_1.Query)('doctorId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String, String]),
    __metadata("design:returntype", Promise)
], AppointmentController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener cita por ID' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AppointmentController.prototype, "findById", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar estado de cita' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)('status')),
    __param(2, (0, common_1.Body)('cancelReason')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AppointmentController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Get)('doctor/:doctorId/schedule'),
    (0, swagger_1.ApiOperation)({ summary: 'Ver agenda del médico' }),
    __param(0, (0, common_1.Param)('doctorId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AppointmentController.prototype, "getDoctorSchedule", null);
__decorate([
    (0, common_1.Get)('doctor/:doctorId/slots'),
    (0, swagger_1.ApiOperation)({ summary: 'Cupos disponibles' }),
    __param(0, (0, common_1.Param)('doctorId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AppointmentController.prototype, "getAvailableSlots", null);
exports.AppointmentController = AppointmentController = __decorate([
    (0, swagger_1.ApiTags)('appointments'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, common_1.Controller)('appointments'),
    __metadata("design:paramtypes", [appointment_service_1.AppointmentService])
], AppointmentController);
//# sourceMappingURL=appointment.controller.js.map