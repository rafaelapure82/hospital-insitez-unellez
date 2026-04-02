import { Module } from '@nestjs/common';
import { ClinicalAiService } from './clinical-ai.service';
import { ClinicalAiController } from './clinical-ai.controller';
import { PatientsModule } from '../patients/patients.module';

@Module({
  imports: [PatientsModule],
  providers: [ClinicalAiService],
  controllers: [ClinicalAiController],
  exports: [ClinicalAiService],
})
export class ClinicalAiModule {}
