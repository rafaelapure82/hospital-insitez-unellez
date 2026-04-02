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
exports.PharmacyController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const pharmacy_service_1 = require("../../application/services/pharmacy.service");
const guards_1 = require("../../../../common/guards");
const decorators_1 = require("../../../../common/decorators");
const shared_types_1 = require("@hospital-insitez/shared-types");
let PharmacyController = class PharmacyController {
    pharmacyService;
    constructor(pharmacyService) {
        this.pharmacyService = pharmacyService;
    }
    async createMedication(data) {
        return this.pharmacyService.createMedication(data);
    }
    async updateStock(id, data) {
        return this.pharmacyService.updateMedication(id, data);
    }
    async findAll(area, lowStock, search) {
        return this.pharmacyService.findAll({ area, lowStock, search });
    }
    async getLowStockAlerts() {
        return this.pharmacyService.getLowStockAlerts();
    }
    async getInventoryByArea() {
        return this.pharmacyService.getInventoryByArea();
    }
    async dispenseMedication(data, userId) {
        return this.pharmacyService.dispenseMedication({ ...data, dispensedById: userId });
    }
    async dispenseMedicationAlias(data, userId) {
        return this.pharmacyService.dispenseMedication({ ...data, dispensedById: userId });
    }
    async getPendingDispensations() {
        return this.pharmacyService.getPendingDispensations();
    }
    async updateStatus(id, status) {
        return this.pharmacyService.updateDispensationStatus(id, status);
    }
    async getHistory(patientId) {
        return this.pharmacyService.getDispensationHistory(patientId);
    }
};
exports.PharmacyController = PharmacyController;
__decorate([
    (0, common_1.Post)('medications'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.FARMACIA),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar medicamento' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "createMedication", null);
__decorate([
    (0, common_1.Patch)(':id/stock'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.FARMACIA),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar stock de medicamento' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "updateStock", null);
__decorate([
    (0, common_1.Get)('medications'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar medicamentos' }),
    __param(0, (0, common_1.Query)('area')),
    __param(1, (0, common_1.Query)('lowStock')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Boolean, String]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('alerts/low-stock'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.FARMACIA),
    (0, swagger_1.ApiOperation)({ summary: 'Alertas de stock mínimo' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "getLowStockAlerts", null);
__decorate([
    (0, common_1.Get)('inventory/by-area'),
    (0, swagger_1.ApiOperation)({ summary: 'Inventario por área' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "getInventoryByArea", null);
__decorate([
    (0, common_1.Post)('dispensations'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.FARMACIA),
    (0, swagger_1.ApiOperation)({ summary: 'Dispensar medicamento' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "dispenseMedication", null);
__decorate([
    (0, common_1.Post)('dispense'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.FARMACIA),
    (0, swagger_1.ApiOperation)({ summary: 'Dispensar medicamento (Alias)' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "dispenseMedicationAlias", null);
__decorate([
    (0, common_1.Get)('dispensations/pending'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.FARMACIA),
    (0, swagger_1.ApiOperation)({ summary: 'Listar prescripciones pendientes' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "getPendingDispensations", null);
__decorate([
    (0, common_1.Patch)('dispensations/:id/status'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.FARMACIA),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar estado de dispensación (Despachar)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Get)('dispensations/patient/:patientId'),
    (0, swagger_1.ApiOperation)({ summary: 'Historial de dispensación por paciente' }),
    __param(0, (0, common_1.Param)('patientId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "getHistory", null);
exports.PharmacyController = PharmacyController = __decorate([
    (0, swagger_1.ApiTags)('pharmacy'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, common_1.Controller)('pharmacy'),
    __metadata("design:paramtypes", [pharmacy_service_1.PharmacyService])
], PharmacyController);
//# sourceMappingURL=pharmacy.controller.js.map