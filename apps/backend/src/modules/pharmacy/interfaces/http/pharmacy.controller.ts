import { Controller, Get, Post, Body, Param, Query, UseGuards, ParseUUIDPipe, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PharmacyService } from '../../application/services/pharmacy.service';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles, CurrentUser } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';

@ApiTags('pharmacy')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('pharmacy')
export class PharmacyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  @Post('medications')
  @Roles(Role.ADMIN, Role.FARMACIA)
  @ApiOperation({ summary: 'Registrar medicamento' })
  async createMedication(@Body() data: Record<string, unknown>) {
    return this.pharmacyService.createMedication(data as never);
  }
  
  @Patch(':id/stock')
  @Roles(Role.ADMIN, Role.FARMACIA)
  @ApiOperation({ summary: 'Actualizar stock de medicamento' })
  async updateStock(@Param('id', ParseUUIDPipe) id: string, @Body() data: Record<string, unknown>) {
    return this.pharmacyService.updateMedication(id, data as never);
  }

  @Get('medications')
  @ApiOperation({ summary: 'Listar medicamentos' })
  async findAll(
    @Query('area') area?: string, 
    @Query('lowStock') lowStock?: boolean,
    @Query('search') search?: string
  ) {
    return this.pharmacyService.findAll({ area, lowStock, search });
  }

  @Get('alerts/low-stock')
  @Roles(Role.ADMIN, Role.FARMACIA)
  @ApiOperation({ summary: 'Alertas de stock mínimo' })
  async getLowStockAlerts() {
    return this.pharmacyService.getLowStockAlerts();
  }

  @Get('inventory/by-area')
  @ApiOperation({ summary: 'Inventario por área' })
  async getInventoryByArea() {
    return this.pharmacyService.getInventoryByArea();
  }

  @Post('dispensations')
  @Roles(Role.ADMIN, Role.FARMACIA)
  @ApiOperation({ summary: 'Dispensar medicamento' })
  async dispenseMedication(@Body() data: Record<string, unknown>, @CurrentUser('id') userId: string) {
    return this.pharmacyService.dispenseMedication({ ...data, dispensedById: userId } as any);
  }

  @Post('dispense')
  @Roles(Role.ADMIN, Role.FARMACIA)
  @ApiOperation({ summary: 'Dispensar medicamento (Alias)' })
  async dispenseMedicationAlias(@Body() data: Record<string, unknown>, @CurrentUser('id') userId: string) {
    return this.pharmacyService.dispenseMedication({ ...data, dispensedById: userId } as any);
  }

  @Get('dispensations/pending')
  @Roles(Role.ADMIN, Role.FARMACIA)
  @ApiOperation({ summary: 'Listar prescripciones pendientes' })
  async getPendingDispensations() {
    return this.pharmacyService.getPendingDispensations();
  }

  @Patch('dispensations/:id/status')
  @Roles(Role.ADMIN, Role.FARMACIA)
  @ApiOperation({ summary: 'Actualizar estado de dispensación (Despachar)' })
  async updateStatus(@Param('id', ParseUUIDPipe) id: string, @Body('status') status: any) {
    return this.pharmacyService.updateDispensationStatus(id, status);
  }

  @Get('dispensations/patient/:patientId')
  @ApiOperation({ summary: 'Historial de dispensación por paciente' })
  async getHistory(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.pharmacyService.getDispensationHistory(patientId);
  }
}
