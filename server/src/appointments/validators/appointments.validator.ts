import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateAppointmentDto } from '../dto/update-appointment.dto';
import {
    calculateEndTime,
    canConfirmAppointment,
    getDayOfWeekEnum,
    minutesToTime,
    timeToMinutes,
    translateDayOfWeek,
} from '../utils/time.utils';

@Injectable()
export class AppointmentsValidator {
    constructor(private prisma: PrismaService) {}

    public getDayOfWeekEnum = getDayOfWeekEnum;
    public calculateEndTime = calculateEndTime;
    public timeToMinutes = timeToMinutes;
    public minutesToTime = minutesToTime;
    public translateDayOfWeek = translateDayOfWeek;

    async validateNurse(nurseId: string) {
        const nurse = await this.prisma.user.findUnique({ where: { id: nurseId } });
        if (!nurse) {
            throw new NotFoundException('Nurse not found.');
        }
        if (nurse.role !== 'NURSE' && nurse.role !== 'ADMIN') {
            throw new BadRequestException('The specified user does not have the nurse role.');
        }
        return nurse;
    }

    async validatePatient(patientId: string) {
        const patient = await this.prisma.user.findUnique({ where: { id: patientId } });

        if (!patient) {
            throw new NotFoundException('Patient not found.');
        }
        if (patient.role !== 'PATIENT') {
            throw new BadRequestException('The specified user does not have the patient role.');
        }

        return patient;
    }

    async validateService(serviceId: string) {
        const service = await this.prisma.service.findUnique({ where: { id: serviceId } });

        if (!service) {
            throw new NotFoundException('Service not found.');
        }

        if (!service.active) {
            throw new BadRequestException('This service is no longer available.');
        }
        return service;
    }

    validateDateRange(dateString: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const appointmentDate = new Date(dateString);
        appointmentDate.setHours(0, 0, 0, 0);

        if (appointmentDate < today) {
            throw new BadRequestException('Appointment date cannot be earlier than today.');
        }

        const sixMonthsLater = new Date(today);

        sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);

        if (appointmentDate > sixMonthsLater) {
            throw new BadRequestException(
                'Appointment date cannot be more than 6 months from today.'
            );
        }
    }

    async validateNurseSchedule(nurseId: string, dayOfWeek: string, startTime: string) {
        const schedules = await this.prisma.schedule.findMany({
            where: { nurseId, dayOfWeek: dayOfWeek as any, isAvailable: true },
        });

        if (schedules.length === 0) {
            throw new BadRequestException(
                `The nurse is not scheduled to work on the selected day (${translateDayOfWeek(dayOfWeek)}).`
            );
        }

        const timeInMinutes = timeToMinutes(startTime);
        let isTimeValid = false;

        for (const schedule of schedules) {
            const scheduleStart = timeToMinutes(schedule.startTime);
            const scheduleEnd = timeToMinutes(schedule.endTime);

            if (timeInMinutes >= scheduleStart && timeInMinutes < scheduleEnd) {
                isTimeValid = true;
                break;
            }
        }

        if (!isTimeValid) {
            const availableTimes = schedules
                .map((s) => `${s.startTime} to ${s.endTime}`)
                .join(', ');

            throw new BadRequestException(
                `The selected time is not available. Available time ranges: ${availableTimes}.`
            );
        }

        return schedules;
    }

    async validateAppointmentFitsInSchedule(
        nurseId: string,
        dayOfWeek: string,
        startTime: string,
        endTime: string
    ) {
        const schedules = await this.prisma.schedule.findMany({
            where: { nurseId, dayOfWeek: dayOfWeek as any, isAvailable: true },
        });

        const startMinutes = timeToMinutes(startTime);
        const endMinutes = timeToMinutes(endTime);

        let fitsInSchedule = false;

        for (const schedule of schedules) {
            const scheduleStart = timeToMinutes(schedule.startTime);
            const scheduleEnd = timeToMinutes(schedule.endTime);

            if (startMinutes >= scheduleStart && endMinutes <= scheduleEnd) {
                fitsInSchedule = true;
                break;
            }
        }

        if (!fitsInSchedule) {
            const availableTimes = schedules
                .map((s) => `${s.startTime} to ${s.endTime}`)
                .join(', ');
            throw new BadRequestException(
                `The appointment (${startTime} to ${endTime}) extends beyond the nurse's working hours. Available time ranges: ${availableTimes}.`
            );
        }
    }

    async validateTimeConflicts(
        nurseId: string,
        date: Date,
        startTime: string,
        endTime: string,
        excludeAppointmentId?: string
    ) {
        const startMinutes = timeToMinutes(startTime);
        const endMinutes = timeToMinutes(endTime);

        const where: any = {
            nurseId,
            date,
            status: { in: ['SCHEDULED', 'CONFIRMED'] },
        };

        if (excludeAppointmentId) {
            where.id = { not: excludeAppointmentId };
        }

        const existingAppointments = await this.prisma.appointment.findMany({
            where,
        });

        for (const existing of existingAppointments) {
            const existingStart = timeToMinutes(existing.startTime);
            const existingEnd = timeToMinutes(existing.endTime);
            const existingBlockStart = existingStart - 60;
            const existingBlockEnd = existingEnd + 60;

            if (
                (startMinutes >= existingBlockStart && startMinutes < existingBlockEnd) ||
                (endMinutes > existingBlockStart && endMinutes <= existingBlockEnd) ||
                (startMinutes <= existingBlockStart && endMinutes >= existingBlockEnd)
            ) {
                throw new ConflictException('The nurse is not available at the selected time.');
            }
        }
    }

    validateUpdatePermission(
        appointment: any,
        userId: string,
        userRole: string
    ): {
        isPatient: boolean;
        isNurse: boolean;
        isAdmin: boolean;
    } {
        const isPatient = appointment.patientId === userId;
        const isNurse = appointment.nurseId === userId;
        const isAdmin = userRole === 'ADMIN';

        if (!isPatient && !isNurse && !isAdmin) {
            throw new ForbiddenException('You do not have permission to edit this appointment.');
        }

        return { isPatient, isNurse, isAdmin };
    }

    validateEditableStatus(appointment: any): void {
        if (appointment.status === 'CANCELLED') {
            throw new BadRequestException('Cannot edit a cancelled appointment.');
        }

        if (appointment.status === 'COMPLETED') {
            throw new BadRequestException('Cannot edit a completed appointment.');
        }
    }

    validateAllowedFieldsByRole(
        updateDto: UpdateAppointmentDto,
        isPatient: boolean,
        isNurse: boolean,
        isAdmin: boolean
    ): void {
        if (isNurse && !isAdmin) {
            if (
                updateDto.serviceId ||
                updateDto.observation !== undefined ||
                updateDto.nurseId ||
                updateDto.patientId
            ) {
                throw new ForbiddenException('Nurses can only edit the appointment date and time.');
            }
        }

        if (isPatient && !isAdmin) {
            if (updateDto.nurseId) {
                throw new ForbiddenException('Patients cannot change the nurse of an appointment.');
            }

            if (updateDto.patientId) {
                throw new ForbiddenException(
                    'Patients cannot change the patient of an appointment.'
                );
            }
        }
    }

    async getServiceDuration(
        updateDto: UpdateAppointmentDto,
        currentServiceId: string
    ): Promise<{ duration: number; serviceId?: string }> {
        if (updateDto.serviceId && updateDto.serviceId !== currentServiceId) {
            const newService = await this.validateService(updateDto.serviceId);
            return {
                duration: newService.duration,
                serviceId: updateDto.serviceId,
            };
        }

        const currentService = await this.prisma.service.findUnique({
            where: { id: currentServiceId },
        });

        if (!currentService) {
            throw new NotFoundException('Current service not found.');
        }

        return { duration: currentService.duration };
    }

    validateConfirmation(appointment: any, userId: string): void {
        if (appointment.patientId !== userId) {
            throw new ForbiddenException('Only the patient of this appointment can confirm it.');
        }

        if (appointment.status !== 'SCHEDULED') {
            throw new BadRequestException(
                'Only appointments with SCHEDULED status can be confirmed.'
            );
        }

        if (!canConfirmAppointment(appointment.date, appointment.startTime)) {
            throw new BadRequestException(
                'Appointments can only be confirmed before the appointment starts.'
            );
        }
    }
}
