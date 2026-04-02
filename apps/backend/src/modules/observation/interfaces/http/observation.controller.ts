import { Controller, Get, Post, Put, Body, Param, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ObservationService } from '../../application/services/observation.service';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles, CurrentUser } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';

@ApiTags('observation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('observation')
export class ObservationController {
  constructor(private readonly observationService: ObservationService) {}

  @Post(':emergencyId/admit')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ENFERMERIA)
  @ApiOperation({ summary: 'Admitir paciente a observación' })
  async admit(@Param('emergencyId', ParseUUIDPipe) emergencyId: string, @CurrentUser('id') doctorId: string) {
    return this.observationService.admitToObservation(emergencyId, doctorId);
  }

  @Get('active')
  @ApiOperation({ summary: 'Pacientes activos en observación' })
  async findActive() {
    return this.observationService.findActiveObservations();
  }

  @Get('occupancy')
  @ApiOperation({ summary: 'Estadísticas de ocupación' })
  async getOccupancy() {
    return this.observationService.getOccupancyStats();
  }

  @Put(':id/evolution')
  @Roles(Role.ADMIN, Role.MEDICO)
  @ApiOperation({ summary: 'Registrar evolución' })
  async updateEvolution(@Param('id', ParseUUIDPipe) id: string, @Body('evolution') evolution: string, @Body('treatment') treatment: string) {
    return this.observationService.updateEvolution(id, evolution, treatment);
  }

  @Put(':id/discharge')
  @Roles(Role.ADMIN, Role.MEDICO)
  @ApiOperation({ summary: 'Dar alta de observación' })
  async discharge(@Param('id', ParseUUIDPipe) id: string, @Body('outcome') outcome: string) {
    return this.observationService.discharge(id, outcome);
  }
}
