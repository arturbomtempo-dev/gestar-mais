import { Test, TestingModule } from '@nestjs/testing';
import { EducationalContentsController } from './educational-contents.controller';
import { EducationalContentsService } from './educational-contents.service';

describe('EducationalContentsController', () => {
    let controller: EducationalContentsController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [EducationalContentsController],
            providers: [
                {
                    provide: EducationalContentsService,
                    useValue: {},
                },
            ],
        }).compile();

        controller = module.get<EducationalContentsController>(EducationalContentsController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
