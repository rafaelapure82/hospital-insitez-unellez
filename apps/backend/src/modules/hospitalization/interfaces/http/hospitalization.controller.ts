import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { HospitalizationService } from '../../application/services/hospitalization.service';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';

@ApiTags('hospitalization')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('hospitalization')
export class HospitalizationController {
  constructor(private readonly hospitalizationService: HospitalizationService) {}

  @Post('referrals')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Crear referencia a tercero' })
  async createReferral(@Body() data: Record<string, unknown>) {
    return this.hospitalizationService.createReferral(data as never);
  }

  @Get('referrals')
  @ApiOperation({ summary: 'Listar referencias' })
  async findAllReferrals(@Query('status') status?: string, @Query('type') type?: string) {
    return this.hospitalizationService.findAllReferrals({ status, type });
  }

  @Get('referrals/:id')
  @ApiOperation({ summary: 'Detalle de referencia' })
  async findReferralById(@Param('id', ParseUUIDPipe) id: string) {
    return this.hospitalizationService.findReferralById(id);
  }

  @Put('referrals/:id/status')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Actualizar estado de referencia' })
  async updateReferralStatus(@Param('id', ParseUUIDPipe) id: string, @Body('status') status: string, @Body('resultNotes') resultNotes?: string) {
    return this.hospitalizationService.updateReferralStatus(id, status, resultNotes);
  }
}
