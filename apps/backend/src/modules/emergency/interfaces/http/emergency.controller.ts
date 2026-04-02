import { Controller, Get, Post, Put, Body, Param, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EmergencyService } from '../../application/services/emergency.service';
import { CreateEmergencyDto, UpdateEmergencyStatusDto } from '../../application/dtos/emergency.dto';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';

@ApiTags('emergency')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('emergency')
export class EmergencyController {
  constructor(private readonly emergencyService: EmergencyService) {}

  @Post()
  @Roles(Role.ADMIN, Role.MEDICO, Role.ENFERMERIA)
  @ApiOperation({ summary: 'Registrar emergencia' })
  async create(@Body() dto: CreateEmergencyDto) {
    return this.emergencyService.create(dto);
  }

  @Get('active')
  @ApiOperation({ summary: 'Emergencias activas (ordenadas por triage)' })
  async findActive() {
    return this.emergencyService.findActive();
  }

  @Get('occupancy')
  @ApiOperation({ summary: 'Ocupación de camas y camillas' })
  async getBedOccupancy() {
    return this.emergencyService.getBedOccupancy();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de emergencia' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.emergencyService.findById(id);
  }

  @Put(':id/status')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ENFERMERIA)
  @ApiOperation({ summary: 'Actualizar estado de emergencia' })
  async updateStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateEmergencyStatusDto) {
    return this.emergencyService.updateStatus(id, dto);
  }

  @Put(':id/assign-bed/:bedId')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ENFERMERIA)
  @ApiOperation({ summary: 'Asignar cama/camilla' })
  async assignBed(@Param('id', ParseUUIDPipe) id: string, @Param('bedId', ParseUUIDPipe) bedId: string) {
    return this.emergencyService.assignBed(id, bedId);
  }

  @Post(':id/assign-staff')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ENFERMERIA)
  @ApiOperation({ summary: 'Asignar personal y actualizar datos clínicos' })
  async updateEmergencyData(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: { doctorId?: string; nurseId?: string; initialAssessment?: string; vitalSigns?: any },
  ) {
    return this.emergencyService.updateEmergencyData(id, data);
  }
}
