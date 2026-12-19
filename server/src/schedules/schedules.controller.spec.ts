import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AuthGuard } from 'src/auth/auth.guard';
import { RoleGuard } from 'src/auth/role/role.guard';
import { allowGuard } from 'src/testing/execution-context';
import { DayOfWeek } from './dto/create-schedule.dto';
import { SchedulesController } from './schedules.controller';
import { SchedulesService } from './schedules.service';

describe('SchedulesController', () => {
    let controller: SchedulesController;
    let schedulesService: Record<
        'create' | 'findAll' | 'findByNurse' | 'findByDay' | 'findOne' | 'update' | 'remove',
        jest.Mock
    >;

    beforeEach(async () => {
        schedulesService = {
            create: jest.fn(),
            findAll: jest.fn(),
            findByNurse: jest.fn(),
            findByDay: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
        };

        const moduleRef = await Test.createTestingModule({
            controllers: [SchedulesController],
            providers: [{ provide: SchedulesService, useValue: schedulesService }],
        })
            .overrideGuard(AuthGuard)
            .useValue(allowGuard)
            .overrideGuard(RoleGuard)
            .useValue(allowGuard)
            .compile();

        controller = moduleRef.get(SchedulesController);
    });

    it('delegates every operation to the service', async () => {
        const createDto = {
            nurseId: 'nurse-id',
            dayOfWeek: DayOfWeek.MONDAY,
            startTime: '08:00',
            endTime: '12:00',
        };

        await controller.create(createDto);
        await controller.findAll();
        await controller.findByNurse('nurse-id');
        await controller.findOne('schedule-id');
        await controller.update('schedule-id', { endTime: '13:00' });
        await controller.remove('schedule-id');

        expect(schedulesService.create).toHaveBeenCalledWith(createDto);
        expect(schedulesService.findAll).toHaveBeenCalled();
        expect(schedulesService.findByNurse).toHaveBeenCalledWith('nurse-id');
        expect(schedulesService.findOne).toHaveBeenCalledWith('schedule-id');
        expect(schedulesService.update).toHaveBeenCalledWith('schedule-id', { endTime: '13:00' });
        expect(schedulesService.remove).toHaveBeenCalledWith('schedule-id');
    });

    describe('findByDay', () => {
        it('accepts a valid day of the week', async () => {
            await controller.findByDay('MONDAY');

            expect(schedulesService.findByDay).toHaveBeenCalledWith(DayOfWeek.MONDAY);
        });

        it('rejects an invalid day of the week', async () => {
            await expect(controller.findByDay('FUNDAY')).rejects.toBeInstanceOf(
                BadRequestException
            );
            expect(schedulesService.findByDay).not.toHaveBeenCalled();
        });
    });
});
