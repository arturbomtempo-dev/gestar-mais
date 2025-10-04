import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { UploadModule } from '../upload/upload.module';
import { EducationalContentsController } from './educational-contents.controller';
import { EducationalContentsService } from './educational-contents.service';

@Module({
    imports: [PrismaModule, UploadModule],
    controllers: [EducationalContentsController],
    providers: [EducationalContentsService],
    exports: [EducationalContentsService],
})
export class EducationalContentsModule {}
