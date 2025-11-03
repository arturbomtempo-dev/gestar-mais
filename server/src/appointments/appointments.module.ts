import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module';
import { PrismaService } from '../prisma/prisma.service';
import { AppointmentReminderService } from './appointment-reminder.service';
import { AppointmentsPublicController } from './appointments-public.controller';
import { AppointmentsController } from './appointments.controller';
import { AppointmentsService } from './appointments.service';
import { AppointmentReminderProcessorProvider } from './providers/appointment-reminder-processor.provider';
import { AppointmentsValidator } from './validators/appointments.validator';

@Module({
    imports: [MailModule],
    controllers: [AppointmentsController, AppointmentsPublicController],
    providers: [
        AppointmentsService,
        PrismaService,
        AppointmentsValidator,
        AppointmentReminderService,
        AppointmentReminderProcessorProvider,
    ],
    exports: [AppointmentsService],
})
export class AppointmentsModule {}
