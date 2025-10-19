import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CancelAppointmentDto {
    @ApiPropertyOptional({
        description:
            'Motivo do cancelamento (opcional, mas recomendado para registro e transparência)',
        example: 'Imprevisto pessoal',
        type: String,
        maxLength: 500,
    })
    @IsOptional()
    @IsString({ message: 'Cancellation reason must be a text string.' })
    @MaxLength(500, { message: 'Cancellation reason must be at most 500 characters long.' })
    cancellationReason?: string;
}
