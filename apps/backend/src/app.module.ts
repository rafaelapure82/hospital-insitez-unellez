import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { PrismaModule } from './prisma/prisma.module';

// Bounded context modules
import { AuthModule } from './modules/auth/auth.module';
import { PatientsModule } from './modules/patients/patients.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { EmergencyModule } from './modules/emergency/emergency.module';
import { ObservationModule } from './modules/observation/observation.module';
import { HospitalizationModule } from './modules/hospitalization/hospitalization.module';
import { PharmacyModule } from './modules/pharmacy/pharmacy.module';
import { LaboratoryModule } from './modules/laboratory/laboratory.module';
import { AdministrativeModule } from './modules/administrative/administrative.module';
import { AuditModule } from './modules/audit/audit.module';
import { ClinicalAiModule } from './modules/clinical-ai/clinical-ai.module';
import { WebsocketsModule } from './modules/websockets/websockets.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env.local', '../../.env', '.env'],
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100,
      },
    ]),

    // Database
    PrismaModule,

    // Bounded contexts
    AuthModule,
    UsersModule,
    PatientsModule,
    AppointmentsModule,
    EmergencyModule,
    ObservationModule,
    HospitalizationModule,
    PharmacyModule,
    LaboratoryModule,
    AdministrativeModule,
    AuditModule,
    ClinicalAiModule,
    
    // Core Infrastructure
    WebsocketsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
