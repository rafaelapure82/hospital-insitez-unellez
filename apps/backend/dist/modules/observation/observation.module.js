"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ObservationModule = void 0;
const common_1 = require("@nestjs/common");
const observation_service_1 = require("./application/services/observation.service");
const observation_controller_1 = require("./interfaces/http/observation.controller");
const encryption_1 = require("../../common/encryption");
let ObservationModule = class ObservationModule {
};
exports.ObservationModule = ObservationModule;
exports.ObservationModule = ObservationModule = __decorate([
    (0, common_1.Module)({
        imports: [encryption_1.EncryptionModule],
        controllers: [observation_controller_1.ObservationController],
        providers: [observation_service_1.ObservationService],
        exports: [observation_service_1.ObservationService],
    })
], ObservationModule);
//# sourceMappingURL=observation.module.js.map