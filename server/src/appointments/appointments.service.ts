import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { User } from 'src/users/entities/user.entity';
import { MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma/prisma.service';
import { ChatbotAppointmentDto } from './dto/chatbot-Chatbot-appointment.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import {
    calculateEndTime,
    formatDateBR,
    getDayOfWeekEnum,
    isAtLeastDaysAway,
} from './utils/time.utils';
import { AppointmentsValidator } from './validators/appointments.validator';

@Injectable()
export class AppointmentsService {
    constructor(
        private prisma: PrismaService,
        private validator: AppointmentsValidator,
        private mailService: MailService
    ) {}

    async create(createAppointmentDto: CreateAppointmentDto) {
        const { nurseId, patientId, serviceId, date, startTime, observation } =
            createAppointmentDto;

        await this.validator.validateNurse(nurseId);

        await this.validator.validatePatient(patientId);

        const service = await this.validator.validateService(serviceId);

        await this.validator.validateNurseServiceAssociation(nurseId, serviceId);

        this.validator.validateDateRange(date);

        const [year, month, day] = date.split('-').map(Number);
        const appointmentDate = new Date(year, month - 1, day);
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
                const [year, month, day] = startDate.split('-').map(Number);
                where.date.gte = new Date(year, month - 1, day);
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
                const [year, month, day] = startDate.split('-').map(Number);
                where.date.gte = new Date(year, month - 1, day);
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
            include: {
                originAppointment: {
                    select: {
                        id: true,
                        date: true,
                        startTime: true,
                        endTime: true,
                        status: true,
                    },
                },
            },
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

        this.validator.validateEditableStatus(appointment, isNurse, isAdmin);

        this.validator.validateAllowedFieldsByRole(
            updateAppointmentDto,
            isPatient,
            isNurse,
            isAdmin
        );

        const dataToUpdate: any = {};

        const currentAppointment = await this.prisma.appointment.findUnique({
            where: { id },
            include: {
                nurse: { select: { name: true, email: true } },
                patient: { select: { name: true, email: true } },
                service: { select: { title: true } },
            },
        });

        if (!currentAppointment) {
            throw new NotFoundException('Appointment not found.');
        }

        const changes: any = {};
        let hasChanges = false;

        const { duration: serviceDuration, serviceId: newServiceId } =
            await this.validator.getServiceDuration(updateAppointmentDto, appointment.serviceId);

        if (newServiceId) {
            await this.validator.validateNurseServiceAssociation(appointment.nurseId, newServiceId);
            dataToUpdate.serviceId = newServiceId;

            const newService = await this.prisma.service.findUnique({
                where: { id: newServiceId },
                select: { title: true },
            });

            if (newService) {
                changes.service = {
                    old: currentAppointment.service.title,
                    new: newService.title,
                };
                hasChanges = true;
            }
        }

        const isChangingDateTime = updateAppointmentDto.date || updateAppointmentDto.startTime;

        if (isChangingDateTime) {
            let newDate: Date;
            if (updateAppointmentDto.date) {
                const [year, month, day] = updateAppointmentDto.date.split('-').map(Number);
                newDate = new Date(year, month - 1, day);
            } else {
                newDate = appointment.date;
            }
            const newStartTime = updateAppointmentDto.startTime || appointment.startTime;

            this.validator.validateDateRange(
                updateAppointmentDto.date || appointment.date.toISOString().split('T')[0],
                isNurse || isAdmin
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

            if (updateAppointmentDto.date) {
                const oldDateFormatted = formatDateBR(appointment.date);
                const newDateFormatted = formatDateBR(newDate);

                if (oldDateFormatted !== newDateFormatted) {
                    changes.date = {
                        old: oldDateFormatted,
                        new: newDateFormatted,
                    };
                    hasChanges = true;
                }
            }

            if (
                updateAppointmentDto.startTime &&
                updateAppointmentDto.startTime !== appointment.startTime
            ) {
                changes.time = {
                    old: appointment.startTime,
                    new: newStartTime,
                };
                hasChanges = true;
            }

            dataToUpdate.date = newDate;
            dataToUpdate.startTime = newStartTime;
            dataToUpdate.endTime = newEndTime;

            if (appointment.status === 'CONFIRMED') {
                dataToUpdate.status = 'SCHEDULED';
            }

            dataToUpdate.reminderEmailSent = false;
        }

        if (isPatient && updateAppointmentDto.observation !== undefined) {
            if (updateAppointmentDto.observation !== appointment.observation) {
                changes.observation = {
                    old: appointment.observation || '',
                    new: updateAppointmentDto.observation || '',
                };
                hasChanges = true;
            }
            dataToUpdate.observation = updateAppointmentDto.observation;
        }

        dataToUpdate.updatedAt = new Date();

        const updatedAppointment = await this.prisma.appointment.update({
            where: { id },
            data: dataToUpdate,
        });

        if (hasChanges) {
            const updatedBy = isPatient ? 'patient' : isNurse ? 'nurse' : 'admin';

            let finalServiceName = currentAppointment.service.title;
            if (newServiceId) {
                const updatedService = await this.prisma.service.findUnique({
                    where: { id: newServiceId },
                    select: { title: true },
                });
                if (updatedService) {
                    finalServiceName = updatedService.title;
                }
            }

            const emailDate = formatDateBR(
                updateAppointmentDto.date
                    ? new Date(updateAppointmentDto.date.split('-').map(Number).join('-'))
                    : appointment.date
            );
            const emailTime = updateAppointmentDto.startTime || appointment.startTime;

            try {
                await this.mailService.sendAppointmentUpdateToPatient({
                    email: currentAppointment.patient.email,
                    patientName: currentAppointment.patient.name,
                    nurseName: currentAppointment.nurse.name,
                    serviceName: finalServiceName,
                    date: emailDate,
                    time: emailTime,
                    changes,
                    updatedBy,
                });
            } catch (error) {
                console.error('Error sending update email to patient:', error);
            }

            try {
                await this.mailService.sendAppointmentUpdateToNurse({
                    email: currentAppointment.nurse.email,
                    patientName: currentAppointment.patient.name,
                    nurseName: currentAppointment.nurse.name,
                    serviceName: finalServiceName,
                    date: emailDate,
                    time: emailTime,
                    changes,
                    updatedBy,
                });
            } catch (error) {
                console.error('Error sending update email to nurse:', error);
            }
        }

        return updatedAppointment;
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

    async markPaymentConfirmed(user: User, id: string) {
        const userEntity = Object.assign(new User(), user) as User;

        const appointment = await this.findOne(id);

        if (!appointment) {
            throw new NotFoundException('Appointment not found.');
        }

        if (userEntity.isNurse()) {
            if (appointment.nurseId !== userEntity.id) {
                throw new ForbiddenException(
                    'You are not allowed to confirm payment for this appointment.'
                );
            }
        } else if (!userEntity.isAdmin()) {
            throw new ForbiddenException('Only nurses or admins can confirm payments.');
        }

        if (appointment.status === 'CANCELLED' || appointment.status === 'SCHEDULED') {
            throw new BadRequestException(
                'Payment can only be confirmed for appointments with status CONFIRMED or COMPLETED.'
            );
        }

        if (appointment.status === 'CONFIRMED' || appointment.status === 'COMPLETED') {
            const updated = await this.prisma.appointment.update({
                where: { id },
                data: {
                    paymentConfirmed: true,
                    updatedAt: new Date(),
                },
            });

            return {
                message: 'Payment confirmed successfully.',
                appointment: updated,
            };
        }
    }

    async confirmPublic(id: string) {
        const appointment = await this.findOne(id);

        if (appointment.status === 'CONFIRMED') {
            throw new BadRequestException('This appointment is already confirmed.');
        }

        if (appointment.status === 'CANCELLED') {
            throw new BadRequestException('Cannot confirm a cancelled appointment.');
        }

        if (appointment.status === 'COMPLETED') {
            throw new BadRequestException('Cannot confirm a completed appointment.');
        }

        const appointmentDate = new Date(appointment.date);
        const localDate = new Date(
            appointmentDate.getTime() + appointmentDate.getTimezoneOffset() * 60000
        );

        const [hours, minutes] = appointment.startTime.split(':').map(Number);
        const appointmentDateTime = new Date(localDate);
        appointmentDateTime.setHours(hours, minutes, 0, 0);

        const now = new Date();

        if (appointmentDateTime < now) {
            throw new BadRequestException('Cannot confirm an appointment that has already passed.');
        }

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

    async markPastAppointmentsAsCompleted() {
        try {
            const appointments = await this.prisma.appointment.findMany({
                where: {
                    status: {
                        in: ['SCHEDULED', 'CONFIRMED'],
                    },
                },
                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                    nurse: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    service: {
                        select: {
                            title: true,
                        },
                    },
                },
                orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
            });

            let updatedCount = 0;

            const now = new Date();
            const nowBrazil = new Date(now.getTime() - 3 * 60 * 60 * 1000);

            for (const appointment of appointments) {
                const appointmentDate = new Date(appointment.date);
                const localDate = new Date(
                    appointmentDate.getTime() + appointmentDate.getTimezoneOffset() * 60000
                );

                const [hours, minutes] = appointment.endTime.split(':').map(Number);
                const appointmentEndDateTime = new Date(localDate);
                appointmentEndDateTime.setHours(hours, minutes, 0, 0);

                if (appointmentEndDateTime < nowBrazil) {
                    await this.prisma.appointment.update({
                        where: { id: appointment.id },
                        data: {
                            status: 'COMPLETED',
                            updatedAt: new Date(),
                        },
                    });
                    updatedCount++;

                    try {
                        const formattedDate = formatDateBR(appointment.date);
                        const formattedTime = `${appointment.startTime} - ${appointment.endTime}`;

                        await this.mailService.sendAppointmentRatingRequest({
                            email: appointment.patient.email,
                            patientName: appointment.patient.name,
                            nurseName: appointment.nurse.name,
                            serviceName: appointment.service.title,
                            date: formattedDate,
                            time: formattedTime,
                            appointmentId: appointment.id,
                        });
                    } catch (emailError) {
                        console.error(
                            `Erro ao enviar e-mail de avaliação para consulta ${appointment.id}:`,
                            emailError
                        );
                    }
                }
            }

            return {
                message: `${updatedCount} appointment(s) marked as completed`,
                count: updatedCount,
            };
        } catch (error) {
            console.error('Error marking past appointments as completed:', error);
            throw error;
        }
    }

    async verifyPatientAndGetAppointments(chatbotVerifyDto: ChatbotAppointmentDto) {
        const { email, cpf } = chatbotVerifyDto;

        const normalizedInputCpf = cpf.replace(/\D/g, '');

        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials.');
        }

        if (user.role !== 'PATIENT') {
            throw new ForbiddenException('This feature is only available to patients.');
        }

        const storedCpf = (user.cpf || '').toString().replace(/\D/g, '');

        if (storedCpf !== normalizedInputCpf) {
            throw new UnauthorizedException('Invalid credentials.');
        }

        const appointments = await this.prisma.appointment.findMany({
            where: {
                patientId: user.id,
            },
            include: {
                service: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        value: true,
                        imageUrl: true,
                    },
                },
                nurse: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        imageUrl: true,
                        coren: true,
                        bio: true,
                    },
                },
            },
            orderBy: {
                date: 'desc',
            },
        });

        const formattedAppointments = appointments.map((appointment) => {
            const { nurseId, patientId, serviceId, ...appointmentData } = appointment;
            return appointmentData;
        });

        return {
            patient: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
            },
            appointments: formattedAppointments.length > 0 ? formattedAppointments : [],
            message:
                formattedAppointments.length === 0
                    ? 'No appointments found for this patient.'
                    : `${formattedAppointments.length} appointment(s) found.`,
        };
    }

    async createFollowUp(
        originAppointmentId: string,
        date: string,
        startTime: string,
        observation: string | undefined,
        userId: string,
        userRole: string
    ) {
        console.log('🚀 Iniciando createFollowUp no service:', {
            originAppointmentId,
            date,
            startTime,
            observation,
            userId,
            userRole,
        });

        const originAppointment =
            await this.validator.validateFollowUpEligibility(originAppointmentId);
        console.log('✅ Consulta original encontrada:', {
            id: originAppointment.id,
            patientId: originAppointment.patientId,
            nurseId: originAppointment.nurseId,
            status: originAppointment.status,
            date: originAppointment.date,
        });

        console.log('⏳ Validando permissão...');
        await this.validator.validateFollowUpPermission(originAppointment, userId, userRole);

        const isNurseOrAdmin = userRole === 'NURSE' || userRole === 'ADMIN';
        this.validator.validateDateRange(date, isNurseOrAdmin);

        const nurseId = originAppointment.nurseId;
        const patientId = originAppointment.patientId;
        const serviceId = originAppointment.serviceId;

        const [year, month, day] = date.split('-').map(Number);
        const appointmentDate = new Date(year, month - 1, day);
        const dayOfWeek = getDayOfWeekEnum(appointmentDate);

        await this.validator.validateNurseSchedule(nurseId, dayOfWeek, startTime);

        const service = await this.validator.validateService(serviceId);
        const endTime = calculateEndTime(startTime, service.duration);

        await this.validator.validateAppointmentFitsInSchedule(
            nurseId,
            dayOfWeek,
            startTime,
            endTime
        );

        await this.validator.validateTimeConflicts(nurseId, appointmentDate, startTime, endTime);

        const followUp = await this.prisma.appointment.create({
            data: {
                nurseId,
                patientId,
                serviceId,
                date: appointmentDate,
                startTime,
                endTime,
                observation,
                status: 'SCHEDULED',
                isFollowUp: true,
                originAppointmentId,
            },
            include: {
                nurse: { select: { name: true, email: true } },
                patient: { select: { name: true, email: true } },
                service: { select: { title: true } },
                originAppointment: {
                    select: {
                        id: true,
                        date: true,
                        startTime: true,
                        status: true,
                    },
                },
            },
        });

        return followUp;
    }

    async canScheduleFollowUp(appointmentId: string): Promise<{
        canSchedule: boolean;
        reason?: string;
        daysRemaining?: number;
    }> {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: { followUpAppointment: true },
        });

        if (!appointment) {
            return { canSchedule: false, reason: 'Consulta não encontrada' };
        }

        if (appointment.status !== 'COMPLETED') {
            return { canSchedule: false, reason: 'Consulta ainda não foi realizada' };
        }

        if (appointment.followUpAppointment) {
            return { canSchedule: false, reason: 'Consulta já possui um retorno agendado' };
        }

        const appointmentDate = new Date(appointment.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const daysSinceAppointment = Math.floor(
            (today.getTime() - appointmentDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        const daysRemaining = 30 - daysSinceAppointment;

        if (daysSinceAppointment > 30) {
            return {
                canSchedule: false,
                reason: 'Prazo de 30 dias expirado para agendar retorno',
                daysRemaining: 0,
            };
        }

        return { canSchedule: true, daysRemaining };
    }

    async getFollowUpChain(appointmentId: string) {
        const chain: any[] = [];
        let currentAppointment = await this.prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: {
                followUpAppointment: true,
                nurse: { select: { id: true, name: true, email: true } },
                patient: { select: { id: true, name: true, email: true } },
                service: { select: { id: true, title: true } },
            },
        });

        while (currentAppointment) {
            chain.push(currentAppointment);
            currentAppointment = currentAppointment.followUpAppointment
                ? await this.prisma.appointment.findUnique({
                      where: { id: currentAppointment.followUpAppointment.id },
                      include: {
                          followUpAppointment: true,
                          nurse: { select: { id: true, name: true, email: true } },
                          patient: { select: { id: true, name: true, email: true } },
                          service: { select: { id: true, title: true } },
                      },
                  })
                : null;
        }

        return chain;
    }

    async getMonthlyReport(nurseId: string, month: number, year: number) {
        await this.validator.validateNurse(nurseId);

        if (month < 1 || month > 12) {
            throw new BadRequestException('Mês deve estar entre 1 e 12');
        }

        if (year < 2000 || year > 2100) {
            throw new BadRequestException('Ano inválido');
        }

        const nurse = await this.prisma.user.findUnique({
            where: { id: nurseId },
            select: { name: true, coren: true },
        });

        const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
        const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

        const appointments = await this.prisma.appointment.findMany({
            where: {
                nurseId,
                date: {
                    gte: startDate,
                    lte: endDate,
                },
                status: 'COMPLETED',
            },
            include: {
                nurse: {
                    select: {
                        name: true,
                        coren: true,
                    },
                },
                patient: {
                    select: {
                        name: true,
                    },
                },
                service: {
                    select: {
                        title: true,
                        value: true,
                    },
                },
            },
            orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
        });

        const totalValue = appointments.reduce(
            (sum, appointment) => sum + Number(appointment.service.value),
            0
        );

        return {
            nurseName: nurse?.name || '',
            coren: nurse?.coren || '',
            month,
            year,
            total: appointments.length,
            totalValue,
            appointments: appointments.map((appointment) => ({
                id: appointment.id,
                patientName: appointment.patient.name,
                serviceName: appointment.service.title,
                serviceValue: appointment.service.value,
                date: appointment.date,
                startTime: appointment.startTime,
                endTime: appointment.endTime,
                observation: appointment.observation,
            })),
        };
    }
}
