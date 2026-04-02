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
exports.LaboratoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const laboratory_service_1 = require("../../application/services/laboratory.service");
const guards_1 = require("../../../../common/guards");
const decorators_1 = require("../../../../common/decorators");
const shared_types_1 = require("@hospital-insitez/shared-types");
let LaboratoryController = class LaboratoryController {
    laboratoryService;
    constructor(laboratoryService) {
        this.laboratoryService = laboratoryService;
    }
    async getStats() {
        return this.laboratoryService.getStats();
    }
    async createOrder(data, doctorId) {
        return this.laboratoryService.createOrder({ ...data, orderingDoctorId: doctorId });
    }
    async findPending() {
        return this.laboratoryService.findPendingOrders();
    }
    async findByPatient(patientId) {
        return this.laboratoryService.findByPatient(patientId);
    }
    async recordSample(id) {
        return this.laboratoryService.recordSampleCollection(id);
    }
    async addResults(id, results) {
        return this.laboratoryService.addResults(id, results);
    }
};
exports.LaboratoryController = LaboratoryController;
__decorate([
    (0, common_1.Get)('stats'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.LABORATORIO),
    (0, swagger_1.ApiOperation)({ summary: 'Estadísticas de laboratorio' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "getStats", null);
__decorate([
    (0, common_1.Post)('orders'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.LABORATORIO),
    (0, swagger_1.ApiOperation)({ summary: 'Crear orden de laboratorio' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "createOrder", null);
__decorate([
    (0, common_1.Get)('orders/pending'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.LABORATORIO),
    (0, swagger_1.ApiOperation)({ summary: 'Órdenes pendientes' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "findPending", null);
__decorate([
    (0, common_1.Get)('orders/patient/:patientId'),
    (0, swagger_1.ApiOperation)({ summary: 'Órdenes por paciente' }),
    __param(0, (0, common_1.Param)('patientId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "findByPatient", null);
__decorate([
    (0, common_1.Put)('orders/:id/sample-collected'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.LABORATORIO),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar toma de muestra' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "recordSample", null);
__decorate([
    (0, common_1.Post)('orders/:id/results'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.LABORATORIO),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar resultados' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)('results')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Array]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "addResults", null);
exports.LaboratoryController = LaboratoryController = __decorate([
    (0, swagger_1.ApiTags)('laboratory'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, common_1.Controller)('laboratory'),
    __metadata("design:paramtypes", [laboratory_service_1.LaboratoryService])
], LaboratoryController);
//# sourceMappingURL=laboratory.controller.js.map