import { Module } from '@nestjs/common';
import { EmergencyService } from './application/services/emergency.service';
import { EmergencyController } from './interfaces/http/emergency.controller';
import { EncryptionModule } from '../../common/encryption';
import { PharmacyModule } from '../pharmacy/pharmacy.module';

@Module({
  imports: [EncryptionModule, PharmacyModule],
  controllers: [EmergencyController],
  providers: [EmergencyService],
  exports: [EmergencyService],
})
export class EmergencyModule {}
