import { Test } from '@nestjs/testing';
import { AuthGuard } from 'src/auth/auth.guard';
import type { AuthenticatedRequest } from 'src/auth/interfaces/authenticated-request.interface';
import { RoleGuard } from 'src/auth/role/role.guard';
import { allowGuard } from 'src/testing/execution-context';
import { buildUser } from 'src/testing/fixtures';
import { CreateEducationalContentDto } from './dto/create-educational-content.dto';
import { EducationalContentsController } from './educational-contents.controller';
import { EducationalContentsService } from './educational-contents.service';

describe('EducationalContentsController', () => {
    let controller: EducationalContentsController;
    let educationalContentsService: Record<
        'create' | 'findAll' | 'findByCategory' | 'findOne' | 'update' | 'remove',
        jest.Mock
    >;

    const user = buildUser({ id: 'nurse-id', role: 'NURSE' });
    const request = { user } as AuthenticatedRequest;
    const image = { originalname: 'cover.png', buffer: Buffer.from('') } as Express.Multer.File;

    beforeEach(async () => {
        educationalContentsService = {
            create: jest.fn(),
            findAll: jest.fn(),
            findByCategory: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
        };

        const moduleRef = await Test.createTestingModule({
            controllers: [EducationalContentsController],
            providers: [
                { provide: EducationalContentsService, useValue: educationalContentsService },
            ],
        })
            .overrideGuard(AuthGuard)
            .useValue(allowGuard)
            .overrideGuard(RoleGuard)
            .useValue(allowGuard)
            .compile();

        controller = moduleRef.get(EducationalContentsController);
    });

    it('creates the content on behalf of the authenticated user', async () => {
        const createDto: CreateEducationalContentDto = {
            title: 'Amamentação',
            description: 'Primeiros dias',
            content: 'Conteúdo completo',
            categoryIds: ['category-id'],
        };

        await controller.create(request, createDto, image);

        expect(educationalContentsService.create).toHaveBeenCalledWith(
            createDto,
            'nurse-id',
            image
        );
    });

    it('passes the authenticated user to update and remove', async () => {
        await controller.update(request, 'content-id', { title: 'Novo título' });
        await controller.remove(request, 'content-id');

        expect(educationalContentsService.update).toHaveBeenCalledWith(
            'content-id',
            { title: 'Novo título' },
            user,
            undefined
        );
        expect(educationalContentsService.remove).toHaveBeenCalledWith('content-id', user);
    });

    it('delegates the public queries to the service', async () => {
        await controller.findAll();
        await controller.findByCategory('category-id');
        await controller.findOne('content-id');

        expect(educationalContentsService.findAll).toHaveBeenCalled();
        expect(educationalContentsService.findByCategory).toHaveBeenCalledWith('category-id');
        expect(educationalContentsService.findOne).toHaveBeenCalledWith('content-id');
    });
});
