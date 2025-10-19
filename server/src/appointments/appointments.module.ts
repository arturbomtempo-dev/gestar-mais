import { Module } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { AppointmentsController } from './appointments.controller';
import { PrismaService } from '../prisma/prisma.service';
import { AppointmentsValidator } from './validators/appointments.validator';

@Module({
    controllers: [AppointmentsController],
    providers: [AppointmentsService, PrismaService, AppointmentsValidator],
    exports: [AppointmentsService],
})
export class AppointmentsModule {}
