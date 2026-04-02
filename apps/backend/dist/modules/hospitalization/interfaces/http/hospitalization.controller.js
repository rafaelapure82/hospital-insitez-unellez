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
exports.HospitalizationController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const hospitalization_service_1 = require("../../application/services/hospitalization.service");
const guards_1 = require("../../../../common/guards");
const decorators_1 = require("../../../../common/decorators");
const shared_types_1 = require("@hospital-insitez/shared-types");
let HospitalizationController = class HospitalizationController {
    hospitalizationService;
    constructor(hospitalizationService) {
        this.hospitalizationService = hospitalizationService;
    }
    async createReferral(data) {
        return this.hospitalizationService.createReferral(data);
    }
    async findAllReferrals(status, type) {
        return this.hospitalizationService.findAllReferrals({ status, type });
    }
    async findReferralById(id) {
        return this.hospitalizationService.findReferralById(id);
    }
    async updateReferralStatus(id, status, resultNotes) {
        return this.hospitalizationService.updateReferralStatus(id, status, resultNotes);
    }
};
exports.HospitalizationController = HospitalizationController;
__decorate([
    (0, common_1.Post)('referrals'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Crear referencia a tercero' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], HospitalizationController.prototype, "createReferral", null);
__decorate([
    (0, common_1.Get)('referrals'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar referencias' }),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], HospitalizationController.prototype, "findAllReferrals", null);
__decorate([
    (0, common_1.Get)('referrals/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Detalle de referencia' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HospitalizationController.prototype, "findReferralById", null);
__decorate([
    (0, common_1.Put)('referrals/:id/status'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.MEDICO, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar estado de referencia' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)('status')),
    __param(2, (0, common_1.Body)('resultNotes')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], HospitalizationController.prototype, "updateReferralStatus", null);
exports.HospitalizationController = HospitalizationController = __decorate([
    (0, swagger_1.ApiTags)('hospitalization'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, common_1.Controller)('hospitalization'),
    __metadata("design:paramtypes", [hospitalization_service_1.HospitalizationService])
], HospitalizationController);
//# sourceMappingURL=hospitalization.controller.js.map