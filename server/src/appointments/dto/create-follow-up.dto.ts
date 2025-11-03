import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export class CreateFollowUpDto {
    @ApiProperty({
        description: 'ID da consulta original (deve estar COMPLETED e dentro dos últimos 30 dias)',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @IsNotEmpty({ message: 'O ID da consulta original é obrigatório' })
    @IsUUID('4', { message: 'O ID da consulta original deve ser um UUID válido' })
    originAppointmentId: string;

    @ApiProperty({
        description: 'Data do retorno (formato: YYYY-MM-DD)',
        example: '2025-12-15',
    })
    @IsNotEmpty({ message: 'A data é obrigatória' })
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'A data deve estar no formato YYYY-MM-DD',
    })
    date: string;

    @ApiProperty({
        description: 'Horário de início do retorno (formato: HH:MM)',
        example: '14:00',
    })
    @IsNotEmpty({ message: 'O horário de início é obrigatório' })
    @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
        message: 'O horário de início deve estar no formato HH:MM',
    })
    startTime: string;

    @ApiProperty({
        description: 'Observações sobre o retorno (máximo 150 caracteres)',
        example: 'Retorno para verificação dos resultados',
        required: false,
    })
    @IsOptional()
    @IsString()
    observation?: string;
}
