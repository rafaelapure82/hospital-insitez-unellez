import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LaboratoryService } from '../../application/services/laboratory.service';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles, CurrentUser } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';

@ApiTags('laboratory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('laboratory')
export class LaboratoryController {
  constructor(private readonly laboratoryService: LaboratoryService) {}

  @Get('stats')
  @Roles(Role.ADMIN, Role.LABORATORIO)
  @ApiOperation({ summary: 'Estadísticas de laboratorio' })
  async getStats() {
    return this.laboratoryService.getStats();
  }

  @Post('orders')
  @Roles(Role.ADMIN, Role.MEDICO, Role.LABORATORIO)
  @ApiOperation({ summary: 'Crear orden de laboratorio' })
  async createOrder(@Body() data: Record<string, unknown>, @CurrentUser('id') doctorId: string) {
    return this.laboratoryService.createOrder({ ...data, orderingDoctorId: doctorId } as never);
  }

  @Get('orders/pending')
  @Roles(Role.ADMIN, Role.LABORATORIO)
  @ApiOperation({ summary: 'Órdenes pendientes' })
  async findPending() {
    return this.laboratoryService.findPendingOrders();
  }

  @Get('orders/patient/:patientId')
  @ApiOperation({ summary: 'Órdenes por paciente' })
  async findByPatient(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.laboratoryService.findByPatient(patientId);
  }

  @Put('orders/:id/sample-collected')
  @Roles(Role.ADMIN, Role.LABORATORIO)
  @ApiOperation({ summary: 'Registrar toma de muestra' })
  async recordSample(@Param('id', ParseUUIDPipe) id: string) {
    return this.laboratoryService.recordSampleCollection(id);
  }

  @Post('orders/:id/results')
  @Roles(Role.ADMIN, Role.LABORATORIO)
  @ApiOperation({ summary: 'Registrar resultados' })
  async addResults(@Param('id', ParseUUIDPipe) id: string, @Body('results') results: unknown[]) {
    return this.laboratoryService.addResults(id, results as never);
  }
}
