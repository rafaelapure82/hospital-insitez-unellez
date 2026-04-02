import { Module } from '@nestjs/common';
import { PatientService } from './application/services/patient.service';
import { PatientController } from './interfaces/http/patient.controller';
import { EncryptionModule } from '../../common/encryption';

@Module({
  imports: [EncryptionModule],
  controllers: [PatientController],
  providers: [PatientService],
  exports: [PatientService],
})
export class PatientsModule {}
