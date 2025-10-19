import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsEnum,
    IsInt,
    IsNumber,
    IsOptional,
    IsPositive,
    IsString,
    Max,
    Min,
    MinLength,
} from 'class-validator';

enum Modalidade {
    PRESENCIAL = 'PRESENCIAL',
    HIBRIDO = 'HIBRIDO',
    ONLINE = 'ONLINE',
}

export class CreateServiceDto {
    @ApiProperty({
        description: 'Título do serviço de saúde',
        example: 'Consulta Pré-Natal',
        minLength: 3,
    })
    @IsString()
    @MinLength(3, { message: 'Título deve ter pelo menos 3 caracteres' })
    title: string;

    @ApiProperty({
        description: 'Descrição detalhada do serviço oferecido',
        example: 'Acompanhamento completo de gestantes com orientações sobre saúde e bem-estar',
        minLength: 3,
    })
    @IsString()
    @MinLength(3, { message: 'Descrição deve ter pelo menos 3 caracteres' })
    description: string;

    @ApiProperty({
        description: 'Valor do serviço em reais (R$)',
        example: 150.0,
        minimum: 0.01,
        type: 'number',
        format: 'decimal',
    })
    @IsNumber(
        { maxDecimalPlaces: 2 },
        { message: 'Valor deve ser um número com no máximo 2 casas decimais' }
    )
    @IsPositive({ message: 'Valor deve ser positivo' })
    @Min(0.01, { message: 'Valor mínimo é R$ 0,01' })
    value: number;

    @ApiProperty({
        description: 'Modalidade de atendimento do serviço',
        enum: Modalidade,
        example: Modalidade.PRESENCIAL,
    })
    @IsEnum(Modalidade, { message: 'Modalidade deve ser PRESENCIAL, HÍBRIDO ou ONLINE' })
    modality: Modalidade;

    @ApiProperty({
        description: 'Duração do serviço em minutos',
        example: 60,
        minimum: 5,
        type: 'integer',
    })
    @IsInt({ message: 'Duração deve ser um número inteiro' })
    @Min(5, { message: 'Duração mínima é de 5 minutos' })
    duration: number;

    @ApiPropertyOptional({
        description: 'Define se o serviço está ativo e disponível para agendamento',
        example: true,
        default: true,
    })
    @IsOptional()
    @IsBoolean({ message: 'Ativo deve ser um valor booleano' })
    active?: boolean;

    @ApiPropertyOptional({
        description: 'Pré-requisitos ou orientações para a paciente antes do atendimento',
        example: 'Trazer exames anteriores e carteira de vacinação',
    })
    @IsOptional()
    @IsString()
    prerequisite?: string;
}
