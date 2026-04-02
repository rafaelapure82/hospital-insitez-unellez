import { Module } from '@nestjs/common';
import { AdministrativeService } from './application/services/administrative.service';
import { AdministrativeController } from './interfaces/http/administrative.controller';
import { EncryptionModule } from '../../common/encryption';

@Module({
  imports: [EncryptionModule],
  controllers: [AdministrativeController],
  providers: [AdministrativeService],
  exports: [AdministrativeService],
})
export class AdministrativeModule {}
