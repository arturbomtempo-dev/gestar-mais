import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { UploadModule } from './upload/upload.module';
import { AuthModule } from './auth/auth.module';
import { SchedulesModule } from './schedules/schedules.module';
import { ServicesModule } from './services/services.module';
import { CategoriesModule } from './categories/categories.module';
import { EducationalContentsModule } from './educational-contents/educational-contents.module';
import { AppointmentsModule } from './appointments/appointments.module';

@Module({
    imports: [
        PrismaModule,
        UsersModule,
        UploadModule,
        AuthModule,
        SchedulesModule,
        ServicesModule,
        CategoriesModule,
        EducationalContentsModule,
        AppointmentsModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
