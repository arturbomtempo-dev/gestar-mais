import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';
import { EducationalContentsService } from './educational-contents.service';

describe('EducationalContentsService', () => {
    let service: EducationalContentsService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                EducationalContentsService,
                {
                    provide: PrismaService,
                    useValue: {},
                },
                {
                    provide: UploadService,
                    useValue: {},
                },
            ],
        }).compile();

        service = module.get<EducationalContentsService>(EducationalContentsService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
