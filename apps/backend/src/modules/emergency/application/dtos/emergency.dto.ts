import { IsString, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TriageLevel } from '@hospital-insitez/shared-types';

export class CreateEmergencyDto {
  @ApiProperty() @IsUUID() patientId: string;
  @ApiProperty({ enum: TriageLevel }) @IsEnum(TriageLevel) triageLevel: TriageLevel;
  @ApiProperty() @IsString() chiefComplaint: string;
  @ApiPropertyOptional() @IsOptional() @IsString() initialAssessment?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() attendingDoctorId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() bedId?: string;
}

export class UpdateEmergencyStatusDto {
  @ApiProperty() @IsString() status: string;
  @ApiPropertyOptional() @IsOptional() @IsString() treatmentNotes?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() dischargeNotes?: string;
  @ApiPropertyOptional() @IsOptional() prescriptions?: any[];
}
