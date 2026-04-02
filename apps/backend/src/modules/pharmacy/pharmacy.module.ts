import { Module } from '@nestjs/common';
import { PharmacyService } from './application/services/pharmacy.service';
import { PharmacyController } from './interfaces/http/pharmacy.controller';
import { WebsocketsModule } from '../websockets/websockets.module';
import { EncryptionModule } from '../../common/encryption/encryption.module';

@Module({
  imports: [WebsocketsModule, EncryptionModule],
  controllers: [PharmacyController],
  providers: [PharmacyService],
  exports: [PharmacyService],
})
export class PharmacyModule {}
