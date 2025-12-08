import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Max,
    MaxLength,
    Min,
} from 'class-validator';

export class CreateRatingDto {
    @ApiProperty({
        description: 'Nota da avaliação (escala de 1 a 5)',
        example: 4.5,
        minimum: 1,
        maximum: 5,
        type: 'number',
    })
    @IsNotEmpty({ message: 'A nota é obrigatória' })
    @IsNumber(
        { maxDecimalPlaces: 1 },
        { message: 'A nota deve ser um número com no máximo 1 casa decimal' }
    )
    @Min(1, { message: 'A nota mínima é 1' })
    @Max(5, { message: 'A nota máxima é 5' })
    score: number;

    @ApiPropertyOptional({
        description: 'Comentário sobre a consulta (opcional, máximo 500 caracteres)',
        example:
            'Excelente atendimento! A enfermeira foi muito atenciosa e esclareceu todas as minhas dúvidas.',
        maxLength: 500,
        required: false,
    })
    @IsOptional()
    @IsString({ message: 'O comentário deve ser um texto' })
    @MaxLength(500, { message: 'O comentário deve ter no máximo 500 caracteres' })
    comment?: string;

    @ApiProperty({
        description: 'ID da consulta que está sendo avaliada',
        example: '123e4567-e89b-12d3-a456-426614174000',
        format: 'uuid',
    })
    @IsNotEmpty({ message: 'O ID da consulta é obrigatório' })
    @IsUUID('4', { message: 'O ID da consulta deve ser um UUID válido' })
    appointmentId: string;

    @ApiProperty({
        description: 'ID da enfermeira que está sendo avaliada',
        example: '123e4567-e89b-12d3-a456-426614174001',
        format: 'uuid',
    })
    @IsNotEmpty({ message: 'O ID da enfermeira é obrigatório' })
    @IsUUID('4', { message: 'O ID da enfermeira deve ser um UUID válido' })
    nurseId: string;

    @ApiProperty({
        description: 'ID do paciente que está fazendo a avaliação',
        example: '123e4567-e89b-12d3-a456-426614174002',
        format: 'uuid',
    })
    @IsNotEmpty({ message: 'O ID do paciente é obrigatório' })
    @IsUUID('4', { message: 'O ID do paciente deve ser um UUID válido' })
    patientId: string;
}
