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
exports.ObservationController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const observation_service_1 = require("../../application/services/observation.service");
const guards_1 = require("../../../../common/guards");
const decorators_1 = require("../../../../common/decorators");
const shared_types_1 = require("@hospital-insitez/shared-types");
let ObservationController = class ObservationController {
    observationService;
    constructor(observationService) {
        this.observationService = observationService;
    }
    async admit(emergencyId, doctorId) {
        return this.observationService.admitToObservation(emergencyId, doctorId);
    }
    async findActive() {
        return this.observationService.findActiveObservations();
    }
    async getOccupancy() {
        return this.observationService.getOccupancyStats();
    }
    async updateEvolution(id, evolution, treatment) {
        return this.observationService.updateEvolution(id, evolution, treatment);
    }
    async discharge(id, outcome) {
        return this.observationService.discharge(id, outcome);
    }
};
exports.ObservationController = ObservationController;
__decorate([
    (0, common_1.Post)(':emergencyId/admit'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ENFERMERIA),
    (0, swagger_1.ApiOperation)({ summary: 'Admitir paciente a observación' }),
    __param(0, (0, common_1.Param)('emergencyId', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ObservationController.prototype, "admit", null);
__decorate([
    (0, common_1.Get)('active'),
    (0, swagger_1.ApiOperation)({ summary: 'Pacientes activos en observación' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ObservationController.prototype, "findActive", null);
__decorate([
    (0, common_1.Get)('occupancy'),
    (0, swagger_1.ApiOperation)({ summary: 'Estadísticas de ocupación' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ObservationController.prototype, "getOccupancy", null);
__decorate([
    (0, common_1.Put)(':id/evolution'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar evolución' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)('evolution')),
    __param(2, (0, common_1.Body)('treatment')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], ObservationController.prototype, "updateEvolution", null);
__decorate([
    (0, common_1.Put)(':id/discharge'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO),
    (0, swagger_1.ApiOperation)({ summary: 'Dar alta de observación' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)('outcome')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ObservationController.prototype, "discharge", null);
exports.ObservationController = ObservationController = __decorate([
    (0, swagger_1.ApiTags)('observation'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, common_1.Controller)('observation'),
    __metadata("design:paramtypes", [observation_service_1.ObservationService])
], ObservationController);
//# sourceMappingURL=observation.controller.js.map