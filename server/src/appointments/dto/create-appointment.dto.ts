import { ApiProperty } from '@nestjs/swagger';
import {
    IsDateString,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    Matches,
    MaxLength,
} from 'class-validator';

export class CreateAppointmentDto {
    @ApiProperty({
        description: 'ID da enfermeira que realizará a consulta',
        example: '123e4567-e89b-12d3-a456-426614174001',
        type: String,
        format: 'uuid',
    })
    @IsNotEmpty({ message: 'The nurse ID is required.' })
    @IsUUID('4', { message: 'The nurse ID must be a valid UUID.' })
    nurseId: string;

    @ApiProperty({
        description: 'ID da paciente que receberá a consulta',
        example: '123e4567-e89b-12d3-a456-426614174002',
        type: String,
        format: 'uuid',
    })
    @IsNotEmpty({ message: 'The patient ID is required.' })
    @IsUUID('4', { message: 'The patient ID must be a valid UUID.' })
    patientId: string;

    @ApiProperty({
        description: 'ID do serviço a ser prestado na consulta',
        example: '123e4567-e89b-12d3-a456-426614174003',
        type: String,
        format: 'uuid',
    })
    @IsNotEmpty({ message: 'The service ID is required.' })
    @IsUUID('4', { message: 'The service ID must be a valid UUID.' })
    serviceId: string;

    @ApiProperty({
        description: 'Data da consulta (entre hoje e 6 meses no futuro)',
        example: '2025-10-25',
        type: String,
        format: 'date',
    })
    @IsNotEmpty({ message: 'The appointment date is required.' })
    @IsDateString({}, { message: 'The date must be a valid date string (YYYY-MM-DD).' })
    date: string;

    @ApiProperty({
        description:
            'Horário de início da consulta (deve estar dentro do expediente da enfermeira)',
        example: '14:00',
        type: String,
        pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
    })
    @IsNotEmpty({ message: 'The start time is required.' })
    @IsString()
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'The time must be in the format HH:MM.',
    })
    startTime: string;

    @ApiProperty({
        description: 'Observações adicionais sobre a consulta (opcional)',
        example: 'Primeira consulta de pré-natal',
        type: String,
        required: false,
        maxLength: 150,
    })
    @IsOptional()
    @IsString({ message: 'The observation must be a text string.' })
    @MaxLength(150, { message: 'The observation must be at most 150 characters long.' })
    observation?: string;

}
