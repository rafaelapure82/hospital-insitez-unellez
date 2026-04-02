import {
  IsString,
  IsEnum,
  IsOptional,
  IsDateString,
  IsBoolean,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PatientType, Gender } from '@hospital-insitez/shared-types';

export class CreatePatientDto {
  @ApiProperty() @IsString() cedula: string;
  @ApiProperty() @IsString() firstName: string;
  @ApiProperty() @IsString() lastName: string;
  @ApiProperty() @IsDateString() dateOfBirth: string;
  @ApiProperty({ enum: Gender }) @IsEnum(Gender) gender: Gender;
  @ApiProperty({ enum: PatientType }) @IsEnum(PatientType) patientType: PatientType;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bloodType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() allergies?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() emergencyContact?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() emergencyPhone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() employeeId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() department?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() studentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() insitezAuthorized?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsUUID() holderId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() relationship?: string;
}

export class UpdatePatientDto {
  @ApiPropertyOptional() @IsOptional() @IsString() firstName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() lastName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bloodType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() allergies?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() emergencyContact?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() emergencyPhone?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() insitezAuthorized?: boolean;
}

export class CreateEncounterDto {
  @ApiProperty() @IsUUID() patientId: string;
  @ApiProperty() @IsString() specialty: string;
  @ApiPropertyOptional() @IsOptional() @IsString() subjective?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() objective?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() assessment?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() plan?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() diagnosis?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() diagnosisCode?: string;
  @ApiPropertyOptional() @IsOptional() vitalSigns?: any;
  @ApiPropertyOptional() @IsOptional() prescriptions?: any[];
}

export class CreateAttachmentDto {
  @ApiProperty() @IsUUID() patientId: string;
  @ApiProperty() @IsString() name: string;
  @ApiProperty() @IsString() url: string;
  @ApiProperty() @IsString() type: string;
  @ApiPropertyOptional() @IsOptional() size?: number;
}

export class UpdateMedicalRecordDto {
  @ApiPropertyOptional() @IsOptional() @IsString() personalHistory?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() familyHistory?: string;
}


