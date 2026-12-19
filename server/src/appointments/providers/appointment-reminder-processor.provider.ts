import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { MailService } from '../../mail/mail.service';
import { PrismaService } from '../../prisma/prisma.service';
import { formatDateBR } from '../utils/time.utils';

type AppointmentWithRelations = Prisma.AppointmentGetPayload<{
    include: { patient: true; nurse: true; service: true };
}>;

@Injectable()
export class AppointmentReminderProcessorProvider {
    private readonly logger = new Logger(AppointmentReminderProcessorProvider.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly mailService: MailService
    ) {}

    async processReminders(appointments: AppointmentWithRelations[]): Promise<{
        successCount: number;
        errorCount: number;
    }> {
        if (appointments.length === 0) {
            this.logger.log('Nenhuma consulta encontrada para processar');
            return { successCount: 0, errorCount: 0 };
        }

        let successCount = 0;
        let errorCount = 0;

        for (const appointment of appointments) {
            try {
                await this.sendReminderForAppointment(appointment);
                successCount++;
            } catch (error) {
                errorCount++;
                this.logger.error(
                    `Erro ao processar consulta ${appointment.id}:`,
                    (error as Error).message
                );
            }
        }

        this.logger.log(`Resumo: ${successCount} enviado(s) com sucesso, ${errorCount} erro(s)`);

        return { successCount, errorCount };
    }

    private async sendReminderForAppointment(appointment: AppointmentWithRelations): Promise<void> {
        const appointmentDate = formatDateBR(appointment.date);
        const appointmentTime = appointment.startTime;

        await this.mailService.sendAppointmentReminder({
            email: appointment.patient.email,
            patientName: appointment.patient.name,
            nurseName: appointment.nurse.name,
            serviceName: appointment.service.title,
            appointmentDate,
            appointmentTime,
            appointmentId: appointment.id,
        });

        await this.prisma.appointment.update({
            where: { id: appointment.id },
            data: { reminderEmailSent: true },
        });

        this.logger.log(
            `Lembrete enviado para ${appointment.patient.email} (ID: ${appointment.id})`
        );
    }
}
