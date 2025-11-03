import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { AppointmentReminderProcessorProvider } from './providers/appointment-reminder-processor.provider';

@Injectable()
export class AppointmentReminderService {
    private readonly logger = new Logger(AppointmentReminderService.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly reminderProcessor: AppointmentReminderProcessorProvider
    ) {}

    @Cron(CronExpression.EVERY_HOUR)
    async sendAppointmentReminders() {
        this.logger.log('Iniciando verificação automática de lembretes...');

        try {
            const now = new Date();
            const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

            this.logger.debug(
                `Buscando consultas entre AGORA e ${in48Hours.toISOString()} (próximas 48h)`
            );

            const appointments = await this.prisma.appointment.findMany({
                where: {
                    status: 'SCHEDULED',
                    reminderEmailSent: false,
                    date: {
                        gte: now,
                        lte: in48Hours,
                    },
                },
                include: {
                    patient: true,
                    nurse: true,
                    service: true,
                },
            });

            this.logger.log(`Encontradas ${appointments.length} consulta(s) para enviar lembrete`);

            await this.reminderProcessor.processReminders(appointments);
        } catch (error) {
            this.logger.error('Erro ao verificar lembretes de consultas:', error);
        }
    }

    async sendAllPendingReminders() {
        this.logger.log('Iniciando envio manual de TODOS os lembretes pendentes...');

        try {
            const now = new Date();

            const appointments = await this.prisma.appointment.findMany({
                where: {
                    status: 'SCHEDULED',
                    reminderEmailSent: false,
                    date: {
                        gte: now,
                    },
                },
                include: {
                    patient: true,
                    nurse: true,
                    service: true,
                },
                orderBy: {
                    date: 'asc',
                },
            });

            this.logger.log(
                `Encontradas ${appointments.length} consulta(s) pendente(s) de envio (qualquer data futura)`
            );

            const { successCount } = await this.reminderProcessor.processReminders(appointments);

            return {
                message: `${successCount} lembrete(s) enviado(s) com sucesso`,
                count: successCount,
            };
        } catch (error) {
            this.logger.error('Erro ao enviar lembretes manualmente:', error);
            throw error;
        }
    }

    @Cron('*/30 * * * *')
    async markCompletedAppointments() {
        this.logger.log(
            'Iniciando verificação de consultas passadas para marcar como concluídas...'
        );

        try {
            const appointments = await this.prisma.appointment.findMany({
                where: {
                    status: {
                        in: ['SCHEDULED', 'CONFIRMED'],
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
                }
            }

            if (updatedCount > 0) {
                this.logger.log(`${updatedCount} consulta(s) marcada(s) como COMPLETED`);
            } else {
                this.logger.debug('Nenhuma consulta passada encontrada para atualizar');
            }
        } catch (error) {
            this.logger.error('Erro ao marcar consultas como concluídas:', error);
        }
    }
}
