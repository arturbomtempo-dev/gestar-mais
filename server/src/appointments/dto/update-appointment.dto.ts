import { ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import { CreateAppointmentDto } from './create-appointment.dto';
import { IsEnum, IsOptional } from 'class-validator';

export enum AppointmentStatus {
    SCHEDULED = 'SCHEDULED',
    CONFIRMED = 'CONFIRMED',
    CANCELLED = 'CANCELLED',
    COMPLETED = 'COMPLETED',
}

export class UpdateAppointmentDto extends PartialType(CreateAppointmentDto) {
    @ApiPropertyOptional({
        description: 'Status da consulta (geralmente modificado pelo sistema automaticamente)',
        enum: AppointmentStatus,
        example: AppointmentStatus.CONFIRMED,
    })
    @IsOptional()
    @IsEnum(AppointmentStatus, { message: 'Status inválido' })
    status?: AppointmentStatus;
}
