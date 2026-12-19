import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
    buildAppointment,
    buildService,
    buildUser,
    formatLocalDate,
    localDateFromToday,
} from 'src/testing/fixtures';
import { createPrismaMock, PrismaMock, providePrismaMock } from 'src/testing/prisma.mock';
import { AppointmentsValidator } from './appointments.validator';

describe('AppointmentsValidator', () => {
    let validator: AppointmentsValidator;
    let prisma: PrismaMock;

    beforeEach(async () => {
        prisma = createPrismaMock();

        const moduleRef = await Test.createTestingModule({
            providers: [AppointmentsValidator, providePrismaMock(prisma)],
        }).compile();

        validator = moduleRef.get(AppointmentsValidator);
    });

    describe('validateNurse', () => {
        it('returns an approved nurse', async () => {
            const nurse = buildUser({ id: 'nurse-id', role: 'NURSE' });
            prisma.user.findUnique.mockResolvedValue(nurse);

            await expect(validator.validateNurse('nurse-id')).resolves.toBe(nurse);
        });

        it('accepts an admin as the professional', async () => {
            prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'ADMIN' }));

            await expect(validator.validateNurse('admin-id')).resolves.toBeDefined();
        });

        it('throws when the nurse does not exist', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(validator.validateNurse('missing')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });

        it.each([
            ['a patient', buildUser({ role: 'PATIENT' })],
            ['a deactivated nurse', buildUser({ role: 'NURSE', status: 'DEACTIVATED' })],
            ['a pending nurse', buildUser({ role: 'NURSE', status: 'PENDING' })],
        ])('rejects %s', async (_, user) => {
            prisma.user.findUnique.mockResolvedValue(user);

            await expect(validator.validateNurse(user.id)).rejects.toBeInstanceOf(
                BadRequestException
            );
        });
    });

    describe('validatePatient', () => {
        it('returns an existing patient', async () => {
            const patient = buildUser();
            prisma.user.findUnique.mockResolvedValue(patient);

            await expect(validator.validatePatient(patient.id)).resolves.toBe(patient);
        });

        it('throws when the patient does not exist', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(validator.validatePatient('missing')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });

        it('rejects users that are not patients', async () => {
            prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'NURSE' }));

            await expect(validator.validatePatient('nurse-id')).rejects.toBeInstanceOf(
                BadRequestException
            );
        });
    });

    describe('validateService', () => {
        it('returns an active service', async () => {
            const service = buildService();
            prisma.service.findUnique.mockResolvedValue(service);

            await expect(validator.validateService(service.id)).resolves.toBe(service);
        });

        it('throws when the service does not exist', async () => {
            prisma.service.findUnique.mockResolvedValue(null);

            await expect(validator.validateService('missing')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });

        it('rejects inactive services', async () => {
            prisma.service.findUnique.mockResolvedValue(buildService({ active: false }));

            await expect(validator.validateService('service-id')).rejects.toBeInstanceOf(
                BadRequestException
            );
        });
    });

    describe('validateNurseServiceAssociation', () => {
        it('rejects a nurse that does not provide the service', async () => {
            prisma.nurseService.findUnique.mockResolvedValue(null);

            await expect(
                validator.validateNurseServiceAssociation('nurse-id', 'service-id')
            ).rejects.toBeInstanceOf(BadRequestException);
        });
    });

    describe('validateDateRange', () => {
        const today = formatLocalDate(new Date());

        it('requires patients to choose a future date', () => {
            expect(() => validator.validateDateRange(today)).toThrow(BadRequestException);
            expect(() => validator.validateDateRange(localDateFromToday(1))).not.toThrow();
        });

        it('allows nurses and admins to choose today', () => {
            expect(() => validator.validateDateRange(today, true)).not.toThrow();
        });

        it('rejects past dates for nurses and admins', () => {
            expect(() => validator.validateDateRange(localDateFromToday(-1), true)).toThrow(
                BadRequestException
            );
        });

        it('rejects dates more than six months ahead', () => {
            expect(() => validator.validateDateRange(localDateFromToday(0, 6))).not.toThrow();
            expect(() => validator.validateDateRange(localDateFromToday(1, 6))).toThrow(
                BadRequestException
            );
        });
    });

    describe('validateNurseSchedule', () => {
        it('accepts a start time inside a working period', async () => {
            prisma.schedule.findMany.mockResolvedValue([{ startTime: '08:00', endTime: '12:00' }]);

            await expect(
                validator.validateNurseSchedule('nurse-id', 'MONDAY', '11:30')
            ).resolves.toHaveLength(1);
        });

        it('rejects days without schedules', async () => {
            prisma.schedule.findMany.mockResolvedValue([]);

            await expect(
                validator.validateNurseSchedule('nurse-id', 'MONDAY', '09:00')
            ).rejects.toThrow('Segunda-feira');
        });

        it('rejects a start time outside the working periods', async () => {
            prisma.schedule.findMany.mockResolvedValue([{ startTime: '08:00', endTime: '12:00' }]);

            await expect(
                validator.validateNurseSchedule('nurse-id', 'MONDAY', '12:00')
            ).rejects.toThrow('08:00 às 12:00');
        });
    });

    describe('validateAppointmentFitsInSchedule', () => {
        beforeEach(() => {
            prisma.schedule.findMany.mockResolvedValue([{ startTime: '08:00', endTime: '12:00' }]);
        });

        it('accepts an appointment that ends within the working period', async () => {
            await expect(
                validator.validateAppointmentFitsInSchedule('nurse-id', 'MONDAY', '11:00', '12:00')
            ).resolves.toBeUndefined();
        });

        it('rejects an appointment that ends after the working period', async () => {
            await expect(
                validator.validateAppointmentFitsInSchedule('nurse-id', 'MONDAY', '11:30', '12:30')
            ).rejects.toBeInstanceOf(BadRequestException);
        });
    });

    describe('validateTimeConflicts', () => {
        const date = new Date('2099-01-05T00:00:00.000Z');

        beforeEach(() => {
            prisma.appointment.findMany.mockResolvedValue([
                buildAppointment({ startTime: '10:00', endTime: '11:00' }),
            ]);
        });

        it('keeps a one hour interval around existing appointments', async () => {
            await expect(
                validator.validateTimeConflicts('nurse-id', date, '11:30', '12:30')
            ).rejects.toBeInstanceOf(ConflictException);
            await expect(
                validator.validateTimeConflicts('nurse-id', date, '08:00', '09:30')
            ).rejects.toBeInstanceOf(ConflictException);
        });

        it('accepts appointments outside the blocked interval', async () => {
            await expect(
                validator.validateTimeConflicts('nurse-id', date, '12:00', '13:00')
            ).resolves.toBeUndefined();
        });

        it('ignores the appointment being edited', async () => {
            await validator.validateTimeConflicts(
                'nurse-id',
                date,
                '12:00',
                '13:00',
                'appointment-id'
            );

            expect(prisma.appointment.findMany).toHaveBeenCalledWith({
                where: expect.objectContaining({ id: { not: 'appointment-id' } }) as object,
            });
        });
    });

    describe('validateUpdatePermission', () => {
        const appointment = buildAppointment();

        it('identifies the patient, the nurse and the admin', () => {
            expect(
                validator.validateUpdatePermission(appointment, 'patient-id', 'PATIENT')
            ).toEqual({ isPatient: true, isNurse: false, isAdmin: false });
            expect(validator.validateUpdatePermission(appointment, 'nurse-id', 'NURSE')).toEqual({
                isPatient: false,
                isNurse: true,
                isAdmin: false,
            });
            expect(validator.validateUpdatePermission(appointment, 'admin-id', 'ADMIN')).toEqual({
                isPatient: false,
                isNurse: false,
                isAdmin: true,
            });
        });

        it('rejects users unrelated to the appointment', () => {
            expect(() =>
                validator.validateUpdatePermission(appointment, 'other-id', 'PATIENT')
            ).toThrow(ForbiddenException);
        });
    });

    describe('validateEditableStatus', () => {
        it.each(['CANCELLED', 'COMPLETED'] as const)('rejects %s appointments', (status) => {
            expect(() =>
                validator.validateEditableStatus(buildAppointment({ status }), true, true)
            ).toThrow(BadRequestException);
        });

        it('allows only nurses and admins to edit confirmed appointments', () => {
            const appointment = buildAppointment({ status: 'CONFIRMED' });

            expect(() => validator.validateEditableStatus(appointment)).toThrow(
                BadRequestException
            );
            expect(() => validator.validateEditableStatus(appointment, true)).not.toThrow();
            expect(() => validator.validateEditableStatus(appointment, false, true)).not.toThrow();
        });
    });

    describe('validateAllowedFieldsByRole', () => {
        it('allows nurses to change only date and time', () => {
            expect(() =>
                validator.validateAllowedFieldsByRole(
                    { date: '2099-01-05', startTime: '09:00' },
                    false,
                    true,
                    false
                )
            ).not.toThrow();
            expect(() =>
                validator.validateAllowedFieldsByRole(
                    { serviceId: 'service-id' },
                    false,
                    true,
                    false
                )
            ).toThrow(ForbiddenException);
        });

        it('prevents patients from changing the nurse or the patient', () => {
            expect(() =>
                validator.validateAllowedFieldsByRole({ nurseId: 'other' }, true, false, false)
            ).toThrow(ForbiddenException);
            expect(() =>
                validator.validateAllowedFieldsByRole({ patientId: 'other' }, true, false, false)
            ).toThrow(ForbiddenException);
        });

        it('allows admins to change any field', () => {
            expect(() =>
                validator.validateAllowedFieldsByRole(
                    { nurseId: 'other', patientId: 'other', serviceId: 'other' },
                    false,
                    false,
                    true
                )
            ).not.toThrow();
        });
    });

    describe('getServiceDuration', () => {
        it('uses the duration of a new service', async () => {
            prisma.service.findUnique.mockResolvedValue(buildService({ id: 'new', duration: 90 }));

            await expect(
                validator.getServiceDuration({ serviceId: 'new' }, 'service-id')
            ).resolves.toEqual({ duration: 90, serviceId: 'new' });
        });

        it('keeps the duration of the current service', async () => {
            prisma.service.findUnique.mockResolvedValue(buildService({ duration: 45 }));

            await expect(validator.getServiceDuration({}, 'service-id')).resolves.toEqual({
                duration: 45,
            });
        });

        it('throws when the current service no longer exists', async () => {
            prisma.service.findUnique.mockResolvedValue(null);

            await expect(validator.getServiceDuration({}, 'service-id')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });
    });

    describe('validateConfirmation', () => {
        it('allows the patient to confirm a future scheduled appointment', () => {
            expect(() =>
                validator.validateConfirmation(buildAppointment(), 'patient-id')
            ).not.toThrow();
        });

        it('rejects confirmations from other users', () => {
            expect(() => validator.validateConfirmation(buildAppointment(), 'nurse-id')).toThrow(
                ForbiddenException
            );
        });

        it('rejects appointments that are not scheduled', () => {
            expect(() =>
                validator.validateConfirmation(
                    buildAppointment({ status: 'CONFIRMED' }),
                    'patient-id'
                )
            ).toThrow(BadRequestException);
        });

        it('rejects appointments that already started', () => {
            expect(() =>
                validator.validateConfirmation(
                    buildAppointment({ date: new Date('2020-01-06T00:00:00.000Z') }),
                    'patient-id'
                )
            ).toThrow(BadRequestException);
        });
    });

    describe('validateFollowUpEligibility', () => {
        it('accepts a recently completed appointment without follow-up', async () => {
            const origin = {
                ...buildAppointment({ status: 'COMPLETED' }),
                followUpAppointment: null,
            };
            origin.date = new Date();
            prisma.appointment.findUnique.mockResolvedValue(origin);

            await expect(validator.validateFollowUpEligibility(origin.id)).resolves.toBe(origin);
        });

        it('throws when the origin appointment does not exist', async () => {
            prisma.appointment.findUnique.mockResolvedValue(null);

            await expect(validator.validateFollowUpEligibility('missing')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });

        it('rejects appointments that are not completed', async () => {
            prisma.appointment.findUnique.mockResolvedValue({
                ...buildAppointment(),
                followUpAppointment: null,
            });

            await expect(
                validator.validateFollowUpEligibility('appointment-id')
            ).rejects.toBeInstanceOf(BadRequestException);
        });

        it('rejects appointments that already have a follow-up', async () => {
            prisma.appointment.findUnique.mockResolvedValue({
                ...buildAppointment({ status: 'COMPLETED', date: new Date() }),
                followUpAppointment: buildAppointment({ id: 'follow-up-id' }),
            });

            await expect(
                validator.validateFollowUpEligibility('appointment-id')
            ).rejects.toBeInstanceOf(BadRequestException);
        });

        it('rejects appointments completed more than 30 days ago', async () => {
            const date = new Date();
            date.setHours(0, 0, 0, 0);
            date.setDate(date.getDate() - 31);
            prisma.appointment.findUnique.mockResolvedValue({
                ...buildAppointment({ status: 'COMPLETED', date }),
                followUpAppointment: null,
            });

            await expect(
                validator.validateFollowUpEligibility('appointment-id')
            ).rejects.toBeInstanceOf(BadRequestException);
        });
    });

    describe('validateFollowUpPermission', () => {
        it('allows participants and admins', () => {
            const appointment = buildAppointment();

            expect(validator.validateFollowUpPermission(appointment, 'patient-id', 'PATIENT')).toBe(
                true
            );
            expect(validator.validateFollowUpPermission(appointment, 'admin-id', 'ADMIN')).toBe(
                true
            );
        });

        it('rejects users unrelated to the appointment', () => {
            expect(() =>
                validator.validateFollowUpPermission(buildAppointment(), 'other-id', 'NURSE')
            ).toThrow(BadRequestException);
        });
    });
});
