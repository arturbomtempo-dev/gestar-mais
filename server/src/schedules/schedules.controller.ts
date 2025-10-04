import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseUUIDPipe,
    HttpCode,
    HttpStatus,
    BadRequestException,
} from '@nestjs/common';
import { SchedulesService } from './schedules.service';
import { CreateScheduleDto, DayOfWeek } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
@Controller('schedules')
export class SchedulesController {
    constructor(private readonly schedulesService: SchedulesService) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createScheduleDto: CreateScheduleDto) {
        return this.schedulesService.create(createScheduleDto);
    }

    @Get()
    async findAll() {
        return this.schedulesService.findAll();
    }

    @Get('day/:dayOfWeek')
    async findByDay(@Param('dayOfWeek') dayOfWeek: string) {
        if (!Object.values(DayOfWeek).includes(dayOfWeek as DayOfWeek)) {
            throw new BadRequestException(
                `Invalid day of week: ${dayOfWeek}. Valid values: ${Object.values(DayOfWeek).join(', ')}`
            );
        }
        return this.schedulesService.findByDay(dayOfWeek as DayOfWeek);
    }

    @Get(':id')
    async findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.schedulesService.findOne(id);
    }

    @Patch(':id')
    async update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateScheduleDto: UpdateScheduleDto
    ) {
        return this.schedulesService.update(id, updateScheduleDto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
        return this.schedulesService.remove(id);
    }
}
