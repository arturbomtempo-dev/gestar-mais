import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UploadModule } from 'src/upload/upload.module';
import { SchedulesModule } from '../schedules/schedules.module';

@Module({
    imports: [UploadModule, SchedulesModule],
    controllers: [UsersController],
    providers: [UsersService],
})
export class UsersModule {}
