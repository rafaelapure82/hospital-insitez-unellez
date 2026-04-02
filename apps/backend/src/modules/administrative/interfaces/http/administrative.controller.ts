import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdministrativeService } from '../../application/services/administrative.service';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles, CurrentUser } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';
import { AvalStatus, ReimbursementStatus } from '@hospital-insitez/database';

@ApiTags('administrative')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('administrative')
export class AdministrativeController {
  constructor(private readonly administrativeService: AdministrativeService) {}

  // ─── Cartas Avales ──────────────────────────────────────────
  @Post('aval-letters')
  @Roles(Role.ADMIN, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Emitir carta aval' })
  async createAvalLetter(@Body() data: Record<string, unknown>, @CurrentUser('id') userId: string) {
    return this.administrativeService.createAvalLetter({ ...data, issuedById: userId } as never);
  }

  @Get('aval-letters')
  @ApiOperation({ summary: 'Listar cartas avales' })
  async findAllAvalLetters(@Query('status') status?: string) {
    return this.administrativeService.findAllAvalLetters(status as AvalStatus);
  }

  @Put('aval-letters/:id/status')
  @Roles(Role.ADMIN, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Actualizar estado de carta aval' })
  async updateAvalStatus(@Param('id', ParseUUIDPipe) id: string, @Body('status') status: string) {
    return this.administrativeService.updateAvalStatus(id, status as AvalStatus);
  }

  // ─── Reintegros ─────────────────────────────────────────────
  @Post('reimbursements')
  @Roles(Role.ADMIN, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Solicitar reintegro' })
  async createReimbursement(@Body() data: Record<string, unknown>) {
    return this.administrativeService.createReimbursement(data as never);
  }

  @Get('reimbursements')
  @ApiOperation({ summary: 'Listar reintegros' })
  async findAllReimbursements(@Query('status') status?: string) {
    return this.administrativeService.findAllReimbursements(status as ReimbursementStatus);
  }

  @Put('reimbursements/:id/review')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Revisar reintegro' })
  async reviewReimbursement(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') reviewerId: string,
    @Body() body: { approved: boolean; approvedAmount?: number; rejectionReason?: string },
  ) {
    return this.administrativeService.reviewReimbursement(id, reviewerId, body.approved, body.approvedAmount, body.rejectionReason);
  }

  // ─── Censos ─────────────────────────────────────────────────
  @Post('censuses')
  @Roles(Role.ADMIN, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Crear censo especial' })
  async createCensus(@Body() data: Record<string, unknown>) {
    return this.administrativeService.createCensus(data as never);
  }

  @Get('censuses')
  @ApiOperation({ summary: 'Censos activos' })
  async getActiveCensuses() {
    return this.administrativeService.getActiveCensuses();
  }

  // ─── Dashboard ──────────────────────────────────────────────
  @Get('dashboard')
  @ApiOperation({ summary: 'Estadísticas del dashboard' })
  async getDashboard() {
    return this.administrativeService.getDashboardStats();
  }

  @Get('staff')
  @ApiOperation({ summary: 'Listar personal por rol' })
  async findAllStaff(@Query('role') role?: string) {
    return this.administrativeService.findAllStaff(role);
  }
}
