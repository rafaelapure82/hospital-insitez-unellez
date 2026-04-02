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
exports.AdministrativeController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const administrative_service_1 = require("../../application/services/administrative.service");
const guards_1 = require("../../../../common/guards");
const decorators_1 = require("../../../../common/decorators");
const shared_types_1 = require("@hospital-insitez/shared-types");
let AdministrativeController = class AdministrativeController {
    administrativeService;
    constructor(administrativeService) {
        this.administrativeService = administrativeService;
    }
    async createAvalLetter(data, userId) {
        return this.administrativeService.createAvalLetter({ ...data, issuedById: userId });
    }
    async findAllAvalLetters(status) {
        return this.administrativeService.findAllAvalLetters(status);
    }
    async updateAvalStatus(id, status) {
        return this.administrativeService.updateAvalStatus(id, status);
    }
    async createReimbursement(data) {
        return this.administrativeService.createReimbursement(data);
    }
    async findAllReimbursements(status) {
        return this.administrativeService.findAllReimbursements(status);
    }
    async reviewReimbursement(id, reviewerId, body) {
        return this.administrativeService.reviewReimbursement(id, reviewerId, body.approved, body.approvedAmount, body.rejectionReason);
    }
    async createCensus(data) {
        return this.administrativeService.createCensus(data);
    }
    async getActiveCensuses() {
        return this.administrativeService.getActiveCensuses();
    }
    async getDashboard() {
        return this.administrativeService.getDashboardStats();
    }
    async findAllStaff(role) {
        return this.administrativeService.findAllStaff(role);
    }
};
exports.AdministrativeController = AdministrativeController;
__decorate([
    (0, common_1.Post)('aval-letters'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Emitir carta aval' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "createAvalLetter", null);
__decorate([
    (0, common_1.Get)('aval-letters'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar cartas avales' }),
    __param(0, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "findAllAvalLetters", null);
__decorate([
    (0, common_1.Put)('aval-letters/:id/status'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar estado de carta aval' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "updateAvalStatus", null);
__decorate([
    (0, common_1.Post)('reimbursements'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Solicitar reintegro' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "createReimbursement", null);
__decorate([
    (0, common_1.Get)('reimbursements'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar reintegros' }),
    __param(0, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "findAllReimbursements", null);
__decorate([
    (0, common_1.Put)('reimbursements/:id/review'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Revisar reintegro' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "reviewReimbursement", null);
__decorate([
    (0, common_1.Post)('censuses'),
    (0, decorators_1.Roles)(shared_types_1.Role.ADMIN, shared_types_1.Role.ADMINISTRATIVO),
    (0, swagger_1.ApiOperation)({ summary: 'Crear censo especial' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "createCensus", null);
__decorate([
    (0, common_1.Get)('censuses'),
    (0, swagger_1.ApiOperation)({ summary: 'Censos activos' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "getActiveCensuses", null);
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Estadísticas del dashboard' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('staff'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar personal por rol' }),
    __param(0, (0, common_1.Query)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdministrativeController.prototype, "findAllStaff", null);
exports.AdministrativeController = AdministrativeController = __decorate([
    (0, swagger_1.ApiTags)('administrative'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, common_1.Controller)('administrative'),
    __metadata("design:paramtypes", [administrative_service_1.AdministrativeService])
], AdministrativeController);
//# sourceMappingURL=administrative.controller.js.map