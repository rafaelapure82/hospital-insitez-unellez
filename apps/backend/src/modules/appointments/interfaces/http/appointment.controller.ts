import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AppointmentService } from '../../application/services/appointment.service';
import { CreateAppointmentDto } from '../../application/dtos/appointment.dto';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';

@ApiTags('appointments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Post()
  @Roles(Role.ADMIN, Role.MEDICO, Role.ADMINISTRATIVO, Role.ENFERMERIA)
  @ApiOperation({ summary: 'Crear cita médica' })
  async create(@Body() dto: CreateAppointmentDto) {
    return this.appointmentService.create(dto);
  }

  @Get('reports/stats')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ADMINISTRATIVO, Role.ENFERMERIA)
  @ApiOperation({ summary: 'Estadísticas de citas' })
  async getStats() {
    return this.appointmentService.getStats();
  }

  @Get('available-doctors')
  @ApiOperation({ summary: 'Buscar médicos disponibles por especialidad' })
  async getAvailableDoctors(@Query('specialty') specialty: string, @Query('date') date: string) {
    return this.appointmentService.findAvailableDoctorsBySpecialty(specialty, date);
  }

  @Get()
  @ApiOperation({ summary: 'Listar citas' })
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('specialty') specialty?: string,
    @Query('status') status?: string,
    @Query('doctorId') doctorId?: string,
  ) {
    return this.appointmentService.findAll({ page, limit, specialty, status, doctorId });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener cita por ID' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.appointmentService.findById(id);
  }

  @Put(':id/status')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Actualizar estado de cita' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: string,
    @Body('cancelReason') cancelReason?: string,
  ) {
    return this.appointmentService.updateStatus(id, status, cancelReason);
  }

  @Get('doctor/:doctorId/schedule')
  @ApiOperation({ summary: 'Ver agenda del médico' })
  async getDoctorSchedule(@Param('doctorId', ParseUUIDPipe) doctorId: string, @Query('date') date: string) {
    return this.appointmentService.getDoctorSchedule(doctorId, date);
  }

  @Get('doctor/:doctorId/slots')
  @ApiOperation({ summary: 'Cupos disponibles' })
  async getAvailableSlots(@Param('doctorId', ParseUUIDPipe) doctorId: string, @Query('date') date: string) {
    return this.appointmentService.getAvailableSlots(doctorId, date);
  }
}
