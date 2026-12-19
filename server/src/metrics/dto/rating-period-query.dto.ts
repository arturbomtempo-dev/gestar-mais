import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
    IsDate,
    IsOptional,
    Validate,
    ValidationArguments,
    ValidatorConstraint,
    ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isBeforeEndDate', async: false })
class IsBeforeEndDateConstraint implements ValidatorConstraintInterface {
    validate(startDate: Date, args: ValidationArguments) {
        const { endDate } = args.object as RatingPeriodQueryDto;
        if (!endDate) return true;
        return startDate <= endDate;
    }

    defaultMessage() {
        return 'Start date must be before or equal to end date';
    }
}

export class RatingPeriodQueryDto {
    @ApiProperty({
        description:
            'Data de início do período (formato: YYYY-MM-DD). Será considerado a partir das 00:00:00. Opcional - se não fornecido, retorna todas as métricas.',
        example: '2025-11-01',
        type: String,
        required: false,
    })
    @IsOptional()
    @Transform(({ value }: { value: string | undefined }) => {
        if (!value || value === '') return undefined;
        const date = new Date(value);
        date.setHours(0, 0, 0, 0);
        return date;
    })
    @Type(() => Date)
    @IsDate({ message: 'Start date must be a valid date' })
    @Validate(IsBeforeEndDateConstraint)
    startDate?: Date;

    @ApiProperty({
        description:
            'Data de fim do período (formato: YYYY-MM-DD). Será considerado até as 23:59:59. Opcional - se não fornecido, retorna todas as métricas.',
        example: '2025-11-30',
        type: String,
        required: false,
    })
    @IsOptional()
    @Transform(({ value }: { value: string | undefined }) => {
        if (!value || value === '') return undefined;
        const date = new Date(value);
        date.setHours(23, 59, 59, 999);
        return date;
    })
    @Type(() => Date)
    @IsDate({ message: 'End date must be a valid date' })
    endDate?: Date;
}
