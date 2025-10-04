import { IsString, IsBoolean, IsOptional, Matches, IsUUID, IsEnum } from 'class-validator';
import { DayOfWeek } from '@prisma/client';

export { DayOfWeek };

export class CreateScheduleDto {
    @IsUUID('4', { message: 'nurseId must be a valid UUID' })
    nurseId: string;

    @IsEnum(DayOfWeek, {
        message:
            'dayOfWeek must be a valid day: SUNDAY, MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY',
    })
    dayOfWeek: DayOfWeek;

    @IsString({ message: 'startTime must be a string' })
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'startTime must be in HH:mm format (e.g., 08:00, 14:30)',
    })
    startTime: string;

    @IsString({ message: 'endTime must be a string' })
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'endTime must be in HH:mm format (e.g., 08:00, 14:30)',
    })
    endTime: string;

    @IsOptional()
    @IsBoolean({ message: 'isAvailable must be a boolean' })
    isAvailable?: boolean = true;
}
