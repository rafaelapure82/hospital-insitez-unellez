import { Module } from '@nestjs/common';
import { HospitalizationService } from './application/services/hospitalization.service';
import { HospitalizationController } from './interfaces/http/hospitalization.controller';
import { EncryptionModule } from '../../common/encryption';

@Module({
  imports: [EncryptionModule],
  controllers: [HospitalizationController],
  providers: [HospitalizationService],
  exports: [HospitalizationService],
})
export class HospitalizationModule {}
