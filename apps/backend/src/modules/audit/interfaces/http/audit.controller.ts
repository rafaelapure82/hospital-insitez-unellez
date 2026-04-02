import { Controller, Get, Query, UseGuards, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from '../../application/services/audit.service';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';

@ApiTags('audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.AUDITOR)
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  @ApiOperation({ summary: 'Consultar logs de auditoría' })
  async findAll(
    @Query('userId') userId?: string,
    @Query('action') action?: string,
    @Query('entityType') entityType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    return this.auditService.findAll({ userId, action, entityType, startDate, endDate, page, limit });
  }

  @Get('medical-record/:recordId/access')
  @ApiOperation({ summary: 'Trazabilidad de accesos a historia clínica' })
  async getMedicalRecordAccess(@Param('recordId', ParseUUIDPipe) recordId: string) {
    return this.auditService.getMedicalRecordAccessLog(recordId);
  }

  @Get('consents/patient/:patientId')
  @ApiOperation({ summary: 'Registro de consentimientos informados' })
  async getConsentLog(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.auditService.getConsentLog(patientId);
  }
}
