import { PartialType, OmitType, IntersectionType } from '@nestjs/mapped-types';
import { CreateScheduleDto } from './create-schedule.dto';

export class UpdateScheduleDto extends IntersectionType(
    PartialType(OmitType(CreateScheduleDto, ['nurseId', 'dayOfWeek'] as const))
) {}
