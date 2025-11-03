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
            throw new NotFoundException('Enfermeira não encontrada.');
        }
        if (nurse.role !== 'NURSE' && nurse.role !== 'ADMIN') {
            throw new BadRequestException(
                'O usuário especificado não possui o perfil de enfermeira.'
            );
        }
        if (nurse.role === 'NURSE' && nurse.status === 'DEACTIVATED') {
            throw new BadRequestException(
                'Esta enfermeira não está mais disponível para agendamentos.'
            );
        }
        if (nurse.role === 'NURSE' && nurse.status !== 'APPROVED') {
            throw new BadRequestException(
                'Esta enfermeira ainda não foi aprovada para atendimentos.'
            );
        }
        return nurse;
    }

    async validatePatient(patientId: string) {
        const patient = await this.prisma.user.findUnique({ where: { id: patientId } });

        if (!patient) {
            throw new NotFoundException('Paciente não encontrada.');
        }
        if (patient.role !== 'PATIENT') {
            throw new BadRequestException(
                'O usuário especificado não possui o perfil de paciente.'
            );
        }

        return patient;
    }

    async validateService(serviceId: string) {
        const service = await this.prisma.service.findUnique({ where: { id: serviceId } });

        if (!service) {
            throw new NotFoundException('Serviço não encontrado.');
        }

        if (!service.active) {
            throw new BadRequestException('Este serviço não está mais disponível.');
        }
        return service;
    }

    async validateNurseServiceAssociation(nurseId: string, serviceId: string) {
        const association = await this.prisma.nurseService.findUnique({
            where: {
                nurseId_serviceId: {
                    nurseId,
                    serviceId,
                },
            },
        });

        if (!association) {
            throw new BadRequestException(
                'A enfermeira selecionada não está autorizada a prestar este serviço. Por favor, escolha outra enfermeira ou serviço.'
            );
        }

        return association;
    }

    validateDateRange(dateString: string, isNurseOrAdmin = false) {
        const [year, month, day] = dateString.split('-').map(Number);
        const appointmentDate = new Date(year, month - 1, day);
        appointmentDate.setHours(0, 0, 0, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (isNurseOrAdmin) {
            if (appointmentDate < today) {
                throw new BadRequestException('A data da consulta não pode ser anterior a hoje.');
            }
        } else {
            if (appointmentDate <= today) {
                throw new BadRequestException('A data da consulta deve ser futura.');
            }
        }

        const sixMonthsLater = new Date(today);

        sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);

        if (appointmentDate > sixMonthsLater) {
            throw new BadRequestException(
                'A data da consulta não pode ser superior a 6 meses a partir de hoje.'
            );
        }
    }

    async validateNurseSchedule(nurseId: string, dayOfWeek: string, startTime: string) {
        const schedules = await this.prisma.schedule.findMany({
            where: { nurseId, dayOfWeek: dayOfWeek as any, isAvailable: true },
        });

        if (schedules.length === 0) {
            throw new BadRequestException(
                `A enfermeira não atende no dia selecionado (${translateDayOfWeek(dayOfWeek)}).`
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
                .map((s) => `${s.startTime} às ${s.endTime}`)
                .join(', ');

            throw new BadRequestException(
                `O horário selecionado não está disponível. Horários disponíveis: ${availableTimes}.`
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
                .map((s) => `${s.startTime} às ${s.endTime}`)
                .join(', ');
            throw new BadRequestException(
                `A consulta (${startTime} às ${endTime}) ultrapassa o horário de trabalho da enfermeira. Horários disponíveis: ${availableTimes}.`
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

        const normalizedDate = new Date(date);
        normalizedDate.setHours(0, 0, 0, 0);

        const where: any = {
            nurseId,
            date: normalizedDate,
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
                throw new ConflictException(
                    'A enfermeira não está disponível no horário selecionado.'
                );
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

    validateEditableStatus(
        appointment: any,
        isNurse: boolean = false,
        isAdmin: boolean = false
    ): void {
        if (appointment.status === 'CANCELLED') {
            throw new BadRequestException('Cannot edit a cancelled appointment.');
        }

        if (appointment.status === 'COMPLETED') {
            throw new BadRequestException('Cannot edit a completed appointment.');
        }

        if (appointment.status === 'CONFIRMED' && !isNurse && !isAdmin) {
            throw new BadRequestException('Patients cannot edit a confirmed appointment.');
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

    // Validações para retornos
    async validateFollowUpEligibility(originAppointmentId: string) {
        const originAppointment = await this.prisma.appointment.findUnique({
            where: { id: originAppointmentId },
            include: { followUpAppointment: true },
        });

        if (!originAppointment) {
            throw new NotFoundException('Consulta original não encontrada.');
        }

        // Verificar se a consulta original foi completada
        if (originAppointment.status !== 'COMPLETED') {
            throw new BadRequestException(
                'Apenas consultas finalizadas (COMPLETED) podem ter retornos agendados.'
            );
        }

        // Verificar se já existe um retorno para esta consulta
        if (originAppointment.followUpAppointment) {
            throw new BadRequestException('Esta consulta já possui um retorno agendado.');
        }

        // Verificar se a consulta foi realizada dentro dos últimos 30 dias
        const appointmentDate = new Date(originAppointment.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const daysDifference = Math.floor(
            (today.getTime() - appointmentDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (daysDifference > 30) {
            throw new BadRequestException(
                'Retornos só podem ser agendados para consultas realizadas nos últimos 30 dias.'
            );
        }

        return originAppointment;
    }

    async validateFollowUpPermission(
        originAppointment: any,
        userId: string,
        userRole: string
    ): Promise<boolean> {
        console.log('🔍 Validando permissão para retorno:', {
            originAppointmentId: originAppointment.id,
            patientId: originAppointment.patientId,
            nurseId: originAppointment.nurseId,
            userId: userId,
            userRole: userRole,
        });

        const isPatient = originAppointment.patientId === userId;
        const isNurse = originAppointment.nurseId === userId;
        const isAdmin = userRole === 'ADMIN';

        console.log('🔍 Resultados da validação:', {
            isPatient,
            isNurse,
            isAdmin,
        });

        if (!isPatient && !isNurse && !isAdmin) {
            console.error('❌ Permissão negada para retorno');
            throw new BadRequestException(
                'Você não tem permissão para criar um retorno para esta consulta.'
            );
        }

        console.log('✅ Permissão concedida para retorno');
        return true;
    }
}
