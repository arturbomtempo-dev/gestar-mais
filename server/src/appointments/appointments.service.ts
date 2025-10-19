import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { calculateEndTime, getDayOfWeekEnum, isAtLeastDaysAway } from './utils/time.utils';
import { AppointmentsValidator } from './validators/appointments.validator';

@Injectable()
export class AppointmentsService {
    constructor(
        private prisma: PrismaService,
        private validator: AppointmentsValidator
    ) {}

    async create(createAppointmentDto: CreateAppointmentDto) {
        const { nurseId, patientId, serviceId, date, startTime, observation } =
            createAppointmentDto;

        await this.validator.validateNurse(nurseId);

        await this.validator.validatePatient(patientId);

        const service = await this.validator.validateService(serviceId);

        this.validator.validateDateRange(date);

        const appointmentDate = new Date(date);
        const dayOfWeek = getDayOfWeekEnum(appointmentDate);

        await this.validator.validateNurseSchedule(nurseId, dayOfWeek, startTime);

        const endTime = calculateEndTime(startTime, service.duration);

        await this.validator.validateAppointmentFitsInSchedule(
            nurseId,
            dayOfWeek,
            startTime,
            endTime
        );

        await this.validator.validateTimeConflicts(nurseId, appointmentDate, startTime, endTime);

        return await this.prisma.appointment.create({
            data: {
                nurseId,
                patientId,
                serviceId,
                date: appointmentDate,
                startTime,
                endTime,
                observation,
                status: 'SCHEDULED',
            },
        });
    }

    async findAll() {
        return await this.prisma.appointment.findMany({
            orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
        });
    }

    async findByNurse(nurseId: string, status?: string, startDate?: string) {
        await this.validator.validateNurse(nurseId);

        const where: any = {
            nurseId,
        };

        if (status) {
            where.status = status;
        }

        if (startDate) {
            where.date = {};

            if (startDate) {
                where.date.gte = new Date(startDate);
            }
        }

        const appointments = await this.prisma.appointment.findMany({
            where,
            orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
        });

        return {
            total: appointments.length,
            appointments,
        };
    }

    async findByPatient(patientId: string, status?: string, startDate?: string) {
        await this.validator.validatePatient(patientId);

        const where: any = {
            patientId,
        };

        if (status) {
            where.status = status;
        }

        if (startDate) {
            where.date = {};

            if (startDate) {
                where.date.gte = new Date(startDate);
            }
        }

        const appointments = await this.prisma.appointment.findMany({
            where,
            orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
        });

        return {
            total: appointments.length,
            appointments,
        };
    }

    async findOne(id: string) {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id },
        });

        if (!appointment) {
            throw new NotFoundException('Appointment not found.');
        }

        return appointment;
    }

    async update(
        id: string,
        updateAppointmentDto: UpdateAppointmentDto,
        userId: string,
        userRole: string
    ) {
        const appointment = await this.findOne(id);

        const { isPatient, isNurse, isAdmin } = this.validator.validateUpdatePermission(
            appointment,
            userId,
            userRole
        );

        this.validator.validateEditableStatus(appointment);

        this.validator.validateAllowedFieldsByRole(
            updateAppointmentDto,
            isPatient,
            isNurse,
            isAdmin
        );

        const dataToUpdate: any = {};

        const { duration: serviceDuration, serviceId: newServiceId } =
            await this.validator.getServiceDuration(updateAppointmentDto, appointment.serviceId);

        if (newServiceId) {
            dataToUpdate.serviceId = newServiceId;
        }

        const isChangingDateTime = updateAppointmentDto.date || updateAppointmentDto.startTime;

        if (isChangingDateTime) {
            const newDate = updateAppointmentDto.date
                ? new Date(updateAppointmentDto.date)
                : appointment.date;
            const newStartTime = updateAppointmentDto.startTime || appointment.startTime;

            this.validator.validateDateRange(
                updateAppointmentDto.date || appointment.date.toISOString().split('T')[0]
            );

            const dayOfWeek = getDayOfWeekEnum(newDate);

            await this.validator.validateNurseSchedule(
                appointment.nurseId,
                dayOfWeek,
                newStartTime
            );

            const newEndTime = calculateEndTime(newStartTime, serviceDuration);

            await this.validator.validateAppointmentFitsInSchedule(
                appointment.nurseId,
                dayOfWeek,
                newStartTime,
                newEndTime
            );

            await this.validator.validateTimeConflicts(
                appointment.nurseId,
                newDate,
                newStartTime,
                newEndTime,
                id
            );

            dataToUpdate.date = newDate;
            dataToUpdate.startTime = newStartTime;
            dataToUpdate.endTime = newEndTime;
        }

        if (isPatient && updateAppointmentDto.observation !== undefined) {
            dataToUpdate.observation = updateAppointmentDto.observation;
        }

        dataToUpdate.updatedAt = new Date();

        return await this.prisma.appointment.update({
            where: { id },
            data: dataToUpdate,
        });
    }

    async cancel(id: string, userId: string, userRole: string, cancellationReason?: string) {
        const appointment = await this.findOne(id);

        const isPatient = appointment.patientId === userId;
        const isNurse = appointment.nurseId === userId;
        const isAdmin = userRole === 'ADMIN';

        if (!isPatient && !isNurse && !isAdmin) {
            throw new ForbiddenException('You do not have permission to cancel this appointment.');
        }

        if (appointment.status === 'CANCELLED') {
            throw new BadRequestException('This appointment is already cancelled.');
        }

        if (appointment.status === 'COMPLETED') {
            throw new BadRequestException('Cannot cancel a completed appointment.');
        }

        if (isPatient && !isNurse && !isAdmin) {
            const hasMinimumNotice = isAtLeastDaysAway(appointment.date, 2);

            if (!hasMinimumNotice) {
                throw new BadRequestException(
                    'Patients can only cancel appointments at least 2 days in advance.'
                );
            }
        }

        const cancelledAppointment = await this.prisma.appointment.update({
            where: { id },
            data: {
                status: 'CANCELLED',
                cancellationReason: cancellationReason || null,
                updatedAt: new Date(),
            },
        });

        return {
            message: 'Appointment cancelled successfully.',
            appointment: cancelledAppointment,
        };
    }

    async confirm(id: string, userId: string, userRole: string) {
        const appointment = await this.findOne(id);

        this.validator.validateConfirmation(appointment, userId);

        const confirmedAppointment = await this.prisma.appointment.update({
            where: { id },
            data: {
                status: 'CONFIRMED',
                updatedAt: new Date(),
            },
        });

        return {
            message: 'Appointment confirmed successfully.',
            appointment: confirmedAppointment,
        };
    }
}
