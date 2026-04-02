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
exports.EmergencyController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const emergency_service_1 = require("../../application/services/emergency.service");
const emergency_dto_1 = require("../../application/dtos/emergency.dto");
const guards_1 = require("../../../../common/guards");
const decorators_1 = require("../../../../common/decorators");
const shared_types_1 = require("@hospital-insitez/shared-types");
let EmergencyController = class EmergencyController {
    emergencyService;
    constructor(emergencyService) {
        this.emergencyService = emergencyService;
    }
    async create(dto) {
        return this.emergencyService.create(dto);
    }
    async findActive() {
        return this.emergencyService.findActive();
    }
    async getBedOccupancy() {
        return this.emergencyService.getBedOccupancy();
    }
    async findById(id) {
        return this.emergencyService.findById(id);
    }
    async updateStatus(id, dto) {
        return this.emergencyService.updateStatus(id, dto);
    }
    async assignBed(id, bedId) {
        return this.emergencyService.assignBed(id, bedId);
    }
    async updateEmergencyData(id, data) {
        return this.emergencyService.updateEmergencyData(id, data);
    }
};
exports.EmergencyController = EmergencyController;
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ENFERMERIA),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar emergencia' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [emergency_dto_1.CreateEmergencyDto]),
    __metadata("design:returntype", Promise)
], EmergencyController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('active'),
    (0, swagger_1.ApiOperation)({ summary: 'Emergencias activas (ordenadas por triage)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmergencyController.prototype, "findActive", null);
__decorate([
    (0, common_1.Get)('occupancy'),
    (0, swagger_1.ApiOperation)({ summary: 'Ocupación de camas y camillas' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmergencyController.prototype, "getBedOccupancy", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Detalle de emergencia' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmergencyController.prototype, "findById", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ENFERMERIA),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar estado de emergencia' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, emergency_dto_1.UpdateEmergencyStatusDto]),
    __metadata("design:returntype", Promise)
], EmergencyController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Put)(':id/assign-bed/:bedId'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ENFERMERIA),
    (0, swagger_1.ApiOperation)({ summary: 'Asignar cama/camilla' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Param)('bedId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], EmergencyController.prototype, "assignBed", null);
__decorate([
    (0, common_1.Post)(':id/assign-staff'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ENFERMERIA),
    (0, swagger_1.ApiOperation)({ summary: 'Asignar personal y actualizar datos clínicos' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EmergencyController.prototype, "updateEmergencyData", null);
exports.EmergencyController = EmergencyController = __decorate([
    (0, swagger_1.ApiTags)('emergency'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, common_1.Controller)('emergency'),
    __metadata("design:paramtypes", [emergency_service_1.EmergencyService])
], EmergencyController);
//# sourceMappingURL=emergency.controller.js.map