import { Module } from '@nestjs/common';
import { ObservationService } from './application/services/observation.service';
import { ObservationController } from './interfaces/http/observation.controller';
import { EncryptionModule } from '../../common/encryption';

@Module({
  imports: [EncryptionModule],
  controllers: [ObservationController],
  providers: [ObservationService],
  exports: [ObservationService],
})
export class ObservationModule {}
