import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PatientService } from '../../application/services/patient.service';
import { CreatePatientDto, UpdatePatientDto, CreateEncounterDto, CreateAttachmentDto, UpdateMedicalRecordDto } from '../../application/dtos/patient.dto';
import { JwtAuthGuard, RolesGuard } from '../../../../common/guards';
import { Roles } from '../../../../common/decorators';
import { Role } from '@hospital-insitez/shared-types';

@ApiTags('patients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('patients')
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Post()
  @Roles(Role.ADMIN, Role.MEDICO, Role.ADMINISTRATIVO, Role.ENFERMERIA)
  @ApiOperation({ summary: 'Registrar nuevo paciente' })
  async create(@Body() dto: CreatePatientDto) {
    return this.patientService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar pacientes con paginación' })
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    @Query('search') search?: string,
  ) {
    return this.patientService.findAll({ page, limit, sortBy, sortOrder, search });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener paciente por ID' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.patientService.findById(id);
  }

  @Put(':id')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Actualizar paciente' })
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePatientDto) {
    return this.patientService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar paciente (soft delete)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.patientService.softDelete(id);
  }

  @Post('encounters')
  @Roles(Role.ADMIN, Role.MEDICO)
  @ApiOperation({ summary: 'Registrar nueva evolución médica' })
  async createEncounter(@Body() dto: CreateEncounterDto, @Query('doctorId') doctorId: string) {
    // Nota: Deberíamos extraer doctorId del JWT, por ahora se pasa por query para facilitar pruebas
    return this.patientService.createEncounter(doctorId, dto);
  }

  @Post('attachments')
  @Roles(Role.ADMIN, Role.MEDICO, Role.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Adjuntar documento al paciente' })
  async createAttachment(@Body() dto: CreateAttachmentDto) {
    return this.patientService.createAttachment(dto);
  }

  @Patch(':id/medical-record')
  @Roles(Role.ADMIN, Role.MEDICO)
  @ApiOperation({ summary: 'Actualizar antecedentes de la historia clínica' })
  async updateMedicalRecord(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateMedicalRecordDto) {
    return this.patientService.updateMedicalRecord(id, dto);
  }
}

