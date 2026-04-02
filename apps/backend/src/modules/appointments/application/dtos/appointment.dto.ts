import { IsString, IsOptional, IsDateString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAppointmentDto {
  @ApiProperty() @IsUUID() patientId: string;
  @ApiProperty() @IsUUID() doctorId: string;
  @ApiProperty() @IsString() specialty: string;
  @ApiProperty() @IsString() appointmentType: string;
  @ApiProperty() @IsDateString() scheduledDate: string;
  @ApiProperty() @IsString() startTime: string;
  @ApiPropertyOptional() @IsOptional() @IsString() endTime?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() reason?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() avalLetterId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() attendingNurseId?: string;
}
