"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HospitalizationModule = void 0;
const common_1 = require("@nestjs/common");
const hospitalization_service_1 = require("./application/services/hospitalization.service");
const hospitalization_controller_1 = require("./interfaces/http/hospitalization.controller");
const encryption_1 = require("../../common/encryption");
let HospitalizationModule = class HospitalizationModule {
};
exports.HospitalizationModule = HospitalizationModule;
exports.HospitalizationModule = HospitalizationModule = __decorate([
    (0, common_1.Module)({
        imports: [encryption_1.EncryptionModule],
        controllers: [hospitalization_controller_1.HospitalizationController],
        providers: [hospitalization_service_1.HospitalizationService],
        exports: [hospitalization_service_1.HospitalizationService],
    })
], HospitalizationModule);
//# sourceMappingURL=hospitalization.module.js.map