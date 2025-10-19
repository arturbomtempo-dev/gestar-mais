import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, Matches, IsUUID, IsEnum } from 'class-validator';
import { DayOfWeek } from '@prisma/client';

export { DayOfWeek };

export class CreateScheduleDto {
    @ApiProperty({
        description: 'ID da enfermeira que terá este horário de atendimento',
        example: '123e4567-e89b-12d3-a456-426614174000',
        format: 'uuid',
    })
    @IsUUID('4', { message: 'nurseId must be a valid UUID' })
    nurseId: string;

    @ApiProperty({
        description: 'Dia da semana do expediente',
        enum: DayOfWeek,
        example: DayOfWeek.MONDAY,
    })
    @IsEnum(DayOfWeek, {
        message:
            'dayOfWeek must be a valid day: SUNDAY, MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY',
    })
    dayOfWeek: DayOfWeek;

    @ApiProperty({
        description: 'Horário de início do expediente',
        example: '08:00',
        pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
    })
    @IsString({ message: 'startTime must be a string' })
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'startTime must be in HH:mm format (e.g., 08:00, 14:30)',
    })
    startTime: string;

    @ApiProperty({
        description: 'Horário de término do expediente',
        example: '12:00',
        pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
    })
    @IsString({ message: 'endTime must be a string' })
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'endTime must be in HH:mm format (e.g., 08:00, 14:30)',
    })
    endTime: string;

    @ApiPropertyOptional({
        description: 'Define se o horário está disponível para agendamentos',
        example: true,
        default: true,
    })
    @IsOptional()
    @IsBoolean({ message: 'isAvailable must be a boolean' })
    isAvailable?: boolean = true;
}
