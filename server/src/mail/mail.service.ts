import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    AppointmentCancellationMailOptions,
    AppointmentMailOptions,
    AppointmentRatingRequestMailOptions,
    AppointmentUpdateMailOptions,
    PasswordResetMailOptions,
    WelcomeMailOptions,
} from './interfaces/mail-options.interface';

@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);

    constructor(
        private readonly mailerService: MailerService,
        private readonly configService: ConfigService
    ) {}

    async sendPasswordResetEmail(options: PasswordResetMailOptions): Promise<void> {
        const { email, name, token } = options;
        const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
        const resetUrl = `${frontendUrl}/redefinir-senha?token=${token}`;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Redefinição de Senha - Gestar+',
                template: 'reset-password',
                context: {
                    name,
                    resetUrl,
                    expiresIn: '1 hora',
                },
            });

            this.logger.log(`E-mail de redefinição de senha enviado para: ${email}`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail para ${email}:`, error);
            throw new Error(
                `Falha ao enviar e-mail de redefinição de senha: ${(error as Error).message}`
            );
        }
    }

    async sendWelcomeEmail(options: WelcomeMailOptions): Promise<void> {
        const { email, name, role, userEmail } = options;
        const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
        const loginUrl = `${frontendUrl}/login`;

        const roleTranslation: Record<string, string> = {
            PATIENT: 'Paciente',
            NURSE: 'Enfermeira',
            ADMIN: 'Administrador',
        };

        const template = role === 'NURSE' ? 'welcome-nurse' : 'welcome-patient';
        const subject =
            role === 'NURSE'
                ? 'Bem-vinda ao Gestar+ - Perfil em Análise 🎉'
                : 'Bem-vinda ao Gestar+ 🎉';

        try {
            await this.mailerService.sendMail({
                to: email,
                subject,
                template,
                context: {
                    name,
                    email: userEmail,
                    role: roleTranslation[role] || role,
                    loginUrl,
                },
            });

            this.logger.log(`E-mail de boas-vindas enviado para: ${email} (template: ${template})`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de boas-vindas: ${(error as Error).message}`);
        }
    }

    async sendAppointmentConfirmation(options: AppointmentMailOptions): Promise<void> {
        const { email, patientName, nurseName, serviceName, date, time } = options;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Consulta Confirmada - Gestar+',
                template: 'appointment-confirmation',
                context: {
                    patientName,
                    nurseName,
                    serviceName,
                    date,
                    time,
                },
            });

            this.logger.log(`E-mail de confirmação de consulta enviado para: ${email}`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de confirmação: ${(error as Error).message}`);
        }
    }

    async sendAppointmentCancellation(options: AppointmentCancellationMailOptions): Promise<void> {
        const { email, patientName, nurseName, serviceName, date, time, reason } = options;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Consulta Cancelada - Gestar+',
                template: 'appointment-cancellation',
                context: {
                    patientName,
                    nurseName,
                    serviceName,
                    date,
                    time,
                    reason: reason || 'Não informado',
                },
            });

            this.logger.log(`E-mail de cancelamento de consulta enviado para: ${email}`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de cancelamento: ${(error as Error).message}`);
        }
    }

    async sendAppointmentReminder(options: {
        email: string;
        patientName: string;
        nurseName: string;
        serviceName: string;
        appointmentDate: string;
        appointmentTime: string;
        appointmentId: string;
    }): Promise<void> {
        const {
            email,
            patientName,
            nurseName,
            serviceName,
            appointmentDate,
            appointmentTime,
            appointmentId,
        } = options;
        const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:5173');
        const confirmationUrl = `${frontendUrl}/confirmacao-consulta?id=${appointmentId}`;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Lembrete: Confirme sua Consulta - Gestar+',
                template: 'appointment-reminder',
                context: {
                    patientName,
                    nurseName,
                    serviceName,
                    appointmentDate,
                    appointmentTime,
                    confirmationUrl,
                },
            });

            this.logger.log(
                `E-mail de lembrete de consulta enviado para: ${email} (ID: ${appointmentId})`
            );
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail de lembrete para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de lembrete: ${(error as Error).message}`);
        }
    }

    async sendAppointmentUpdateToPatient(options: AppointmentUpdateMailOptions): Promise<void> {
        const { email, patientName, nurseName, serviceName, date, time, changes, updatedBy } =
            options;

        const changesList: Array<{ field: string; oldValue: string; newValue: string }> = [];
        if (changes.date) {
            changesList.push({
                field: 'Data',
                oldValue: changes.date.old,
                newValue: changes.date.new,
            });
        }
        if (changes.time) {
            changesList.push({
                field: 'Horário',
                oldValue: changes.time.old,
                newValue: changes.time.new,
            });
        }
        if (changes.service) {
            changesList.push({
                field: 'Serviço',
                oldValue: changes.service.old,
                newValue: changes.service.new,
            });
        }
        if (changes.observation) {
            changesList.push({
                field: 'Observação',
                oldValue: changes.observation.old || 'Sem observação',
                newValue: changes.observation.new || 'Sem observação',
            });
        }

        const updatedByText =
            updatedBy === 'nurse'
                ? `pela enfermeira ${nurseName}`
                : updatedBy === 'patient'
                  ? 'por você'
                  : 'pelo administrador';

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Consulta Atualizada - Gestar+',
                template: 'appointment-update-patient',
                context: {
                    patientName,
                    nurseName,
                    serviceName,
                    date,
                    time,
                    changesList,
                    updatedByText,
                    updatedBy,
                },
            });

            this.logger.log(`E-mail de atualização de consulta enviado para paciente: ${email}`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de atualização: ${(error as Error).message}`);
        }
    }

    async sendAppointmentUpdateToNurse(options: AppointmentUpdateMailOptions): Promise<void> {
        const { email, patientName, nurseName, serviceName, date, time, changes, updatedBy } =
            options;
        const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:5173');

        const changesList: Array<{ field: string; oldValue: string; newValue: string }> = [];
        if (changes.date) {
            changesList.push({
                field: 'Data',
                oldValue: changes.date.old,
                newValue: changes.date.new,
            });
        }
        if (changes.time) {
            changesList.push({
                field: 'Horário',
                oldValue: changes.time.old,
                newValue: changes.time.new,
            });
        }
        if (changes.service) {
            changesList.push({
                field: 'Serviço',
                oldValue: changes.service.old,
                newValue: changes.service.new,
            });
        }
        if (changes.observation) {
            changesList.push({
                field: 'Observação',
                oldValue: changes.observation.old || 'Sem observação',
                newValue: changes.observation.new || 'Sem observação',
            });
        }

        const updatedByText =
            updatedBy === 'patient'
                ? `pela paciente ${patientName}`
                : updatedBy === 'nurse'
                  ? 'por você'
                  : 'pelo administrador';

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Consulta Atualizada - Gestar+',
                template: 'appointment-update-nurse',
                context: {
                    nurseName,
                    patientName,
                    serviceName,
                    date,
                    time,
                    changesList,
                    updatedByText,
                    updatedBy,
                    dashboardUrl: `${frontendUrl}/calendario`,
                },
            });

            this.logger.log(`E-mail de atualização de consulta enviado para enfermeira: ${email}`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de atualização: ${(error as Error).message}`);
        }
    }

    async sendEmail(
        to: string,
        subject: string,
        template: string,
        context: Record<string, unknown>
    ): Promise<void> {
        try {
            await this.mailerService.sendMail({
                to,
                subject,
                template,
                context,
            });

            this.logger.log(`E-mail customizado enviado para: ${to} (template: ${template})`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail para ${to}:`, error);
            throw new Error(`Falha ao enviar e-mail: ${(error as Error).message}`);
        }
    }

    async sendNurseApprovalEmail(options: { email: string; name: string }): Promise<void> {
        const { email, name } = options;
        const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:5173');
        const loginUrl = `${frontendUrl}/login`;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Cadastro Aprovado - Gestar+ 🎉',
                template: 'nurse-approved',
                context: {
                    name,
                    loginUrl,
                },
            });

            this.logger.log(`E-mail de aprovação de enfermeira enviado para: ${email}`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail de aprovação para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de aprovação: ${(error as Error).message}`);
        }
    }

    async sendNurseRejectionEmail(options: { email: string; name: string }): Promise<void> {
        const { email, name } = options;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Atualização sobre seu Cadastro - Gestar+',
                template: 'nurse-rejected',
                context: {
                    name,
                },
            });

            this.logger.log(`E-mail de rejeição de enfermeira enviado para: ${email}`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail de rejeição para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de rejeição: ${(error as Error).message}`);
        }
    }

    async sendNurseDeactivationEmail(options: { email: string; name: string }): Promise<void> {
        const { email, name } = options;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Conta Desassociada - Gestar+',
                template: 'nurse-deactivated',
                context: {
                    name,
                },
            });

            this.logger.log(`E-mail de desassociação de enfermeira enviado para: ${email}`);
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail de desassociação para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de desassociação: ${(error as Error).message}`);
        }
    }

    async sendPatientCreatedByNurseEmail(options: {
        email: string;
        patientName: string;
        nurseName: string;
        password: string;
    }): Promise<void> {
        const { email, patientName, nurseName, password } = options;
        const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
        const loginUrl = `${frontendUrl}/login`;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Conta criada por enfermeira - Gestar+',
                template: 'patient-created-by-nurse',
                context: {
                    patientName,
                    nurseName,
                    email,
                    password,
                    loginUrl,
                },
            });

            this.logger.log(
                `E-mail de criação de paciente enviado para: ${email} (criado por ${nurseName})`
            );
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail para ${email}:`, error);
            throw new Error(
                `Falha ao enviar e-mail de criação de paciente: ${(error as Error).message}`
            );
        }
    }

    async sendAppointmentRatingRequest(
        options: AppointmentRatingRequestMailOptions
    ): Promise<void> {
        const { email, patientName, nurseName, serviceName, date, time, appointmentId } = options;
        const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
        const ratingUrl = `${frontendUrl}/avaliar-consulta?appointmentId=${appointmentId}`;

        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Avalie sua Consulta - Gestar+',
                template: 'appointment-rating-request',
                context: {
                    patientName,
                    nurseName,
                    serviceName,
                    date,
                    time,
                    ratingUrl,
                },
            });

            this.logger.log(
                `E-mail de solicitação de avaliação enviado para: ${email} (Consulta ID: ${appointmentId})`
            );
        } catch (error) {
            this.logger.error(`Erro ao enviar e-mail de avaliação para ${email}:`, error);
            throw new Error(`Falha ao enviar e-mail de avaliação: ${(error as Error).message}`);
        }
    }
}
