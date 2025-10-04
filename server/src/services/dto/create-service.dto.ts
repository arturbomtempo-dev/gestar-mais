import {
    IsString,
    IsNumber,
    IsEnum,
    IsInt,
    IsBoolean,
    IsOptional,
    MinLength,
    Min,
    Max,
    IsPositive,
} from 'class-validator';

enum Modalidade {
    PRESENCIAL = 'PRESENCIAL',
    HIBRIDO = 'HIBRIDO',
    ONLINE = 'ONLINE',
}

export class CreateServiceDto {
    @IsString()
    @MinLength(3, { message: 'Título deve ter pelo menos 3 caracteres' })
    title: string;

    @IsString()
    @MinLength(10, { message: 'Descrição deve ter pelo menos 10 caracteres' })
    description: string;

    @IsNumber(
        { maxDecimalPlaces: 2 },
        { message: 'Valor deve ser um número com no máximo 2 casas decimais' }
    )
    @IsPositive({ message: 'Valor deve ser positivo' })
    @Min(0.01, { message: 'Valor mínimo é R$ 0,01' })
    @Max(9999.99, { message: 'Valor máximo é R$ 9.999,99' })
    value: number;

    @IsEnum(Modalidade, { message: 'Modalidade deve ser PRESENCIAL, HÍBRIDO ou ONLINE' })
    modality: Modalidade;

    @IsInt({ message: 'Duração deve ser um número inteiro' })
    @Min(5, { message: 'Duração mínima é de 5 minutos' })
    @Max(480, { message: 'Duração máxima é de 480 minutos (8 horas)' })
    duration: number;

    @IsOptional()
    @IsBoolean({ message: 'Ativo deve ser um valor booleano' })
    active?: boolean;

    @IsOptional()
    @IsString()
    prerequisite?: string;
}
