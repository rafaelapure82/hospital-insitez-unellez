import { Module } from '@nestjs/common';
import { LaboratoryService } from './application/services/laboratory.service';
import { LaboratoryController } from './interfaces/http/laboratory.controller';

@Module({
  controllers: [LaboratoryController],
  providers: [LaboratoryService],
  exports: [LaboratoryService],
})
export class LaboratoryModule {}
