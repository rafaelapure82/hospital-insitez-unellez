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
exports.ClinicalAiController = void 0;
const common_1 = require("@nestjs/common");
const clinical_ai_service_1 = require("./clinical-ai.service");
const guards_1 = require("../../common/guards");
let ClinicalAiController = class ClinicalAiController {
    aiService;
    constructor(aiService) {
        this.aiService = aiService;
    }
    async getSummary(patientId) {
        return this.aiService.generatePatientSummary(patientId);
    }
    async chat(body) {
        return this.aiService.processChat(body.patientId, body.message);
    }
    async refineSoap(body) {
        return this.aiService.refineSoapNote(body.rawInput);
    }
};
exports.ClinicalAiController = ClinicalAiController;
__decorate([
    (0, common_1.Get)('summary/:patientId'),
    __param(0, (0, common_1.Param)('patientId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ClinicalAiController.prototype, "getSummary", null);
__decorate([
    (0, common_1.Post)('chat'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClinicalAiController.prototype, "chat", null);
__decorate([
    (0, common_1.Post)('refine-soap'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClinicalAiController.prototype, "refineSoap", null);
exports.ClinicalAiController = ClinicalAiController = __decorate([
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard),
    (0, common_1.Controller)('clinical-ai'),
    __metadata("design:paramtypes", [clinical_ai_service_1.ClinicalAiService])
], ClinicalAiController);
//# sourceMappingURL=clinical-ai.controller.js.map