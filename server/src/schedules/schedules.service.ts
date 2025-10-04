import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateScheduleDto, DayOfWeek } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
@Injectable()
export class SchedulesService {
    constructor(private prisma: PrismaService) {}

    async create(createScheduleDto: CreateScheduleDto) {
        const nurse = await this.prisma.user.findUnique({
            where: {
                id: createScheduleDto.nurseId,
                role: {
                    in: ['NURSE', 'ADMIN'],
                },
            },
        });

        if (!nurse) {
            throw new NotFoundException(
                'Enfermeira não encontrada ou usuário não é uma enfermeira'
            );
        }

        if (createScheduleDto.startTime >= createScheduleDto.endTime) {
            throw new BadRequestException('Horário de início deve ser anterior ao horário de fim');
        }

        // Verificar conflito de horários
        const conflictingSchedule = await this.checkTimeConflict(
            createScheduleDto.nurseId,
            createScheduleDto.dayOfWeek,
            createScheduleDto.startTime,
            createScheduleDto.endTime
        );

        if (conflictingSchedule) {
            throw new BadRequestException(
                'Já existe um horário cadastrado que conflita com este período'
            );
        }

        try {
            const schedule = await this.prisma.schedule.create({
                data: createScheduleDto,
                include: {
                    nurse: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });

            return schedule;
        } catch (error) {
            if (error.code === 'P2002') {
                throw new BadRequestException('Já existe um horário para este dia e hora');
            }
            throw error;
        }
    }

    async findAll() {
        const schedules = await this.prisma.schedule.findMany({
            include: {
                nurse: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        });

        return schedules;
    }

    async findByNurse(nurseId: string) {
        const nurse = await this.prisma.user.findUnique({
            where: {
                id: nurseId,
                role: {
                    in: ['NURSE', 'ADMIN'],
                },
            },
        });

        if (!nurse) {
            throw new NotFoundException(
                'Enfermeira não encontrada ou usuário não é uma enfermeira'
            );
        }

        const schedules = await this.prisma.schedule.findMany({
            where: { nurseId },
            include: {
                nurse: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        });

        return schedules;
    }

    async findByDay(dayOfWeek: DayOfWeek) {
        const schedules = await this.prisma.schedule.findMany({
            where: {
                dayOfWeek,
                isAvailable: true,
            },
            include: {
                nurse: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { startTime: 'asc' },
        });

        return schedules;
    }

    async findOne(id: string) {
        const schedule = await this.prisma.schedule.findUnique({
            where: { id },
            include: {
                nurse: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!schedule) {
            throw new NotFoundException('Horário não encontrado');
        }

        return schedule;
    }

    async update(id: string, updateScheduleDto: UpdateScheduleDto) {
        const existingSchedule = await this.findOne(id);

        if (updateScheduleDto.startTime || updateScheduleDto.endTime) {
            const startTime = updateScheduleDto.startTime || existingSchedule.startTime;
            const endTime = updateScheduleDto.endTime || existingSchedule.endTime;

            if (startTime >= endTime) {
                throw new BadRequestException(
                    'Horário de início deve ser anterior ao horário de fim'
                );
            }

            const conflictingSchedule = await this.checkTimeConflict(
                existingSchedule.nurseId,
                existingSchedule.dayOfWeek,
                startTime,
                endTime,
                id
            );

            if (conflictingSchedule) {
                throw new BadRequestException(
                    'Já existe um horário cadastrado que conflita com este período'
                );
            }
        }

        const updatedSchedule = await this.prisma.schedule.update({
            where: { id },
            data: updateScheduleDto,
            include: {
                nurse: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return updatedSchedule;
    }

    async remove(id: string): Promise<void> {
        await this.findOne(id);
        await this.prisma.schedule.delete({ where: { id } });
    }

    private async checkTimeConflict(
        nurseId: string,
        dayOfWeek: DayOfWeek,
        startTime: string,
        endTime: string,
        excludeId?: string
    ): Promise<boolean> {
        const conflictingSchedules = await this.prisma.schedule.findMany({
            where: {
                nurseId,
                dayOfWeek,
                id: excludeId ? { not: excludeId } : undefined,
                OR: [
                    {
                        startTime: { lte: startTime },
                        endTime: { gt: startTime },
                    },
                    {
                        startTime: { lt: endTime },
                        endTime: { gte: endTime },
                    },
                    {
                        startTime: { gte: startTime },
                        endTime: { lte: endTime },
                    },
                    {
                        startTime: { equals: endTime },
                    },
                    {
                        endTime: { equals: startTime },
                    },
                ],
            },
        });

        return conflictingSchedules.length > 0;
    }
}
