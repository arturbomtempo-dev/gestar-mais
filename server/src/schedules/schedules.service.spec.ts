import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { buildUser } from 'src/testing/fixtures';
import { createPrismaMock, PrismaMock, providePrismaMock } from 'src/testing/prisma.mock';
import { CreateScheduleDto, DayOfWeek } from './dto/create-schedule.dto';
import { SchedulesService } from './schedules.service';

describe('SchedulesService', () => {
    let service: SchedulesService;
    let prisma: PrismaMock;

    const createScheduleDto: CreateScheduleDto = {
        nurseId: 'nurse-id',
        dayOfWeek: DayOfWeek.MONDAY,
        startTime: '08:00',
        endTime: '12:00',
    };

    const existingSchedule = {
        id: 'schedule-id',
        nurseId: 'nurse-id',
        dayOfWeek: DayOfWeek.MONDAY,
        startTime: '08:00',
        endTime: '12:00',
    };

    beforeEach(async () => {
        prisma = createPrismaMock();

        const moduleRef = await Test.createTestingModule({
            providers: [SchedulesService, providePrismaMock(prisma)],
        }).compile();

        service = moduleRef.get(SchedulesService);
    });

    describe('create', () => {
        beforeEach(() => {
            prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'NURSE' }));
        });

        it('creates a schedule without conflicts', async () => {
            prisma.schedule.findMany.mockResolvedValue([]);
            prisma.schedule.create.mockResolvedValue(existingSchedule);

            await expect(service.create(createScheduleDto)).resolves.toBe(existingSchedule);
        });

        it('throws when the nurse does not exist', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(service.create(createScheduleDto)).rejects.toBeInstanceOf(
                NotFoundException
            );
        });

        it('requires the start time to be before the end time', async () => {
            await expect(
                service.create({ ...createScheduleDto, startTime: '12:00', endTime: '08:00' })
            ).rejects.toBeInstanceOf(BadRequestException);
            expect(prisma.schedule.create).not.toHaveBeenCalled();
        });

        it('rejects overlapping schedules', async () => {
            prisma.schedule.findMany.mockResolvedValue([existingSchedule]);

            await expect(service.create(createScheduleDto)).rejects.toBeInstanceOf(
                BadRequestException
            );
        });

        it('translates unique constraint errors', async () => {
            prisma.schedule.findMany.mockResolvedValue([]);
            prisma.schedule.create.mockRejectedValue({ code: 'P2002' });

            await expect(service.create(createScheduleDto)).rejects.toBeInstanceOf(
                BadRequestException
            );
        });
    });

    describe('findByNurse', () => {
        it('throws when the nurse does not exist', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(service.findByNurse('missing')).rejects.toBeInstanceOf(NotFoundException);
        });
    });

    describe('update', () => {
        beforeEach(() => {
            prisma.schedule.findUnique.mockResolvedValue(existingSchedule);
        });

        it('checks conflicts ignoring the schedule being edited', async () => {
            prisma.schedule.findMany.mockResolvedValue([]);

            await service.update('schedule-id', { endTime: '13:00' });

            expect(prisma.schedule.findMany).toHaveBeenCalledWith({
                where: expect.objectContaining({
                    nurseId: 'nurse-id',
                    dayOfWeek: DayOfWeek.MONDAY,
                    id: { not: 'schedule-id' },
                }) as object,
            });
            expect(prisma.schedule.update).toHaveBeenCalled();
        });

        it('validates the resulting period', async () => {
            await expect(
                service.update('schedule-id', { startTime: '13:00' })
            ).rejects.toBeInstanceOf(BadRequestException);
        });
    });

    describe('remove', () => {
        it('throws when the schedule does not exist', async () => {
            prisma.schedule.findUnique.mockResolvedValue(null);

            await expect(service.remove('missing')).rejects.toBeInstanceOf(NotFoundException);
            expect(prisma.schedule.delete).not.toHaveBeenCalled();
        });
    });
});
