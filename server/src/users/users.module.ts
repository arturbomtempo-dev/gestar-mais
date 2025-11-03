import { Module } from '@nestjs/common';
import { UploadModule } from 'src/upload/upload.module';
import { MailModule } from '../mail/mail.module';
import { SchedulesModule } from '../schedules/schedules.module';
import { ServicesModule } from '../services/services.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
    imports: [UploadModule, SchedulesModule, MailModule, ServicesModule],
    controllers: [UsersController],
    providers: [UsersService],
})
export class UsersModule {}
