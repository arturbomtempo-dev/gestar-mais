import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { Public } from '../auth/public.decorator';
import { RequiredRoles } from '../auth/required-roles.decorator';
import { RoleGuard } from '../auth/role/role.guard';
import { CreateScheduleDto, DayOfWeek } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import { SchedulesService } from './schedules.service';

@ApiTags('Horários')
@Controller('schedules')
export class SchedulesController {
    constructor(private readonly schedulesService: SchedulesService) {}

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Post()
    @ApiOperation({
        summary: 'Criar horário de atendimento',
        description:
            'Cria um novo horário de atendimento para uma enfermeira em um dia específico da semana.',
    })
    @ApiResponse({ status: 201, description: 'Horário criado com sucesso' })
    @ApiResponse({ status: 400, description: 'Dados inválidos ou conflito de horários' })
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createScheduleDto: CreateScheduleDto) {
        return this.schedulesService.create(createScheduleDto);
    }

    @Get()
    @ApiOperation({
        summary: 'Listar todos os horários',
        description: 'Retorna todos os horários de atendimento cadastrados no sistema.',
    })
    @ApiResponse({ status: 200, description: 'Lista de horários' })
    async findAll() {
        return this.schedulesService.findAll();
    }

    @Public()
    @Get('nurse/:nurseId')
    @ApiOperation({
        summary: 'Buscar horários por enfermeira',
        description:
            'Retorna todos os horários de atendimento configurados por uma enfermeira específica.',
    })
    @ApiParam({
        name: 'nurseId',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de horários da enfermeira',
        schema: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                    dayOfWeek: {
                        type: 'number',
                        example: 1,
                        description: '0=Domingo, 1=Segunda, ..., 6=Sábado',
                    },
                    startTime: { type: 'string', example: '08:00' },
                    endTime: { type: 'string', example: '12:00' },
                },
            },
        },
    })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    async findByNurse(@Param('nurseId', ParseUUIDPipe) nurseId: string) {
        return this.schedulesService.findByNurse(nurseId);
    }

    @Get('day/:dayOfWeek')
    @ApiOperation({
        summary: 'Buscar horários por dia da semana',
        description: 'Retorna todos os horários de atendimento para um dia específico da semana.',
    })
    @ApiParam({
        name: 'dayOfWeek',
        description: 'Dia da semana',
        enum: DayOfWeek,
        example: DayOfWeek.MONDAY,
    })
    @ApiResponse({ status: 200, description: 'Lista de horários do dia' })
    @ApiResponse({ status: 400, description: 'Dia da semana inválido' })
    async findByDay(@Param('dayOfWeek') dayOfWeek: string) {
        if (!Object.values(DayOfWeek).includes(dayOfWeek as DayOfWeek)) {
            throw new BadRequestException(
                `Invalid day of week: ${dayOfWeek}. Valid values: ${Object.values(DayOfWeek).join(', ')}`
            );
        }
        return this.schedulesService.findByDay(dayOfWeek as DayOfWeek);
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Buscar horário por ID',
        description: 'Retorna os detalhes de um horário específico.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do horário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Dados do horário' })
    @ApiResponse({ status: 404, description: 'Horário não encontrado' })
    async findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.schedulesService.findOne(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Patch(':id')
    @ApiOperation({
        summary: 'Atualizar horário',
        description: 'Atualiza os dados de um horário de atendimento existente.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do horário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Horário atualizado com sucesso' })
    @ApiResponse({ status: 400, description: 'Dados inválidos ou conflito de horários' })
    @ApiResponse({ status: 404, description: 'Horário não encontrado' })
    async update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateScheduleDto: UpdateScheduleDto
    ) {
        return this.schedulesService.update(id, updateScheduleDto);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Delete(':id')
    @ApiOperation({
        summary: 'Deletar horário',
        description: 'Remove um horário de atendimento do sistema.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do horário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 204, description: 'Horário deletado com sucesso' })
    @ApiResponse({ status: 404, description: 'Horário não encontrado' })
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
        return this.schedulesService.remove(id);
    }
}
