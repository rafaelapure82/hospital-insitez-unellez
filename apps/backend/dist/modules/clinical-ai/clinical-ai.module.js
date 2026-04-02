"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClinicalAiModule = void 0;
const common_1 = require("@nestjs/common");
const clinical_ai_service_1 = require("./clinical-ai.service");
const clinical_ai_controller_1 = require("./clinical-ai.controller");
const patients_module_1 = require("../patients/patients.module");
let ClinicalAiModule = class ClinicalAiModule {
};
exports.ClinicalAiModule = ClinicalAiModule;
exports.ClinicalAiModule = ClinicalAiModule = __decorate([
    (0, common_1.Module)({
        imports: [patients_module_1.PatientsModule],
        providers: [clinical_ai_service_1.ClinicalAiService],
        controllers: [clinical_ai_controller_1.ClinicalAiController],
        exports: [clinical_ai_service_1.ClinicalAiService],
    })
], ClinicalAiModule);
//# sourceMappingURL=clinical-ai.module.js.map