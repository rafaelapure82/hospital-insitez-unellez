"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
const prisma_module_1 = require("./prisma/prisma.module");
const auth_module_1 = require("./modules/auth/auth.module");
const patients_module_1 = require("./modules/patients/patients.module");
const appointments_module_1 = require("./modules/appointments/appointments.module");
const emergency_module_1 = require("./modules/emergency/emergency.module");
const observation_module_1 = require("./modules/observation/observation.module");
const hospitalization_module_1 = require("./modules/hospitalization/hospitalization.module");
const pharmacy_module_1 = require("./modules/pharmacy/pharmacy.module");
const laboratory_module_1 = require("./modules/laboratory/laboratory.module");
const administrative_module_1 = require("./modules/administrative/administrative.module");
const audit_module_1 = require("./modules/audit/audit.module");
const clinical_ai_module_1 = require("./modules/clinical-ai/clinical-ai.module");
const websockets_module_1 = require("./modules/websockets/websockets.module");
const users_module_1 = require("./modules/users/users.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: ['../../.env.local', '../../.env', '.env'],
            }),
            throttler_1.ThrottlerModule.forRoot([
                {
                    ttl: 60000,
                    limit: 100,
                },
            ]),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            patients_module_1.PatientsModule,
            appointments_module_1.AppointmentsModule,
            emergency_module_1.EmergencyModule,
            observation_module_1.ObservationModule,
            hospitalization_module_1.HospitalizationModule,
            pharmacy_module_1.PharmacyModule,
            laboratory_module_1.LaboratoryModule,
            administrative_module_1.AdministrativeModule,
            audit_module_1.AuditModule,
            clinical_ai_module_1.ClinicalAiModule,
            websockets_module_1.WebsocketsModule,
        ],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map