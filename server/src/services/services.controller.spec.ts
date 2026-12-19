import { Test } from '@nestjs/testing';
import { AuthGuard } from 'src/auth/auth.guard';
import { RoleGuard } from 'src/auth/role/role.guard';
import { allowGuard } from 'src/testing/execution-context';
import { UploadService } from 'src/upload/upload.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { ServicesController } from './services.controller';
import { ServicesService } from './services.service';

describe('ServicesController', () => {
    let controller: ServicesController;
    let servicesService: Record<
        | 'create'
        | 'update'
        | 'findAllActive'
        | 'assignNurseToService'
        | 'removeNurseFromService'
        | 'assignCategoryToService',
        jest.Mock
    >;
    let uploadService: { uploadImage: jest.Mock };

    const image = { originalname: 'cover.png', buffer: Buffer.from('') } as Express.Multer.File;
    const createServiceDto: CreateServiceDto = {
        title: 'Consulta pré-natal',
        description: 'Acompanhamento da gestação',
        value: 150,
        modality: 'IN_PERSON',
        duration: 60,
    };

    beforeEach(async () => {
        servicesService = {
            create: jest.fn(),
            update: jest.fn(),
            findAllActive: jest.fn(),
            assignNurseToService: jest.fn(),
            removeNurseFromService: jest.fn(),
            assignCategoryToService: jest.fn(),
        };
        uploadService = { uploadImage: jest.fn().mockResolvedValue('https://cdn/cover.png') };

        const moduleRef = await Test.createTestingModule({
            controllers: [ServicesController],
            providers: [
                { provide: ServicesService, useValue: servicesService },
                { provide: UploadService, useValue: uploadService },
            ],
        })
            .overrideGuard(AuthGuard)
            .useValue(allowGuard)
            .overrideGuard(RoleGuard)
            .useValue(allowGuard)
            .compile();

        controller = moduleRef.get(ServicesController);
    });

    it('uploads the image before creating the service', async () => {
        await controller.create(createServiceDto, image);

        expect(uploadService.uploadImage).toHaveBeenCalledWith(image);
        expect(servicesService.create).toHaveBeenCalledWith({
            ...createServiceDto,
            imageUrl: 'https://cdn/cover.png',
        });
    });

    it('creates a service without image', async () => {
        await controller.create(createServiceDto);

        expect(uploadService.uploadImage).not.toHaveBeenCalled();
        expect(servicesService.create).toHaveBeenCalledWith({
            ...createServiceDto,
            imageUrl: undefined,
        });
    });

    it('keeps the current image when updating without a file', async () => {
        await controller.update('service-id', { duration: 90 });

        expect(servicesService.update).toHaveBeenCalledWith('service-id', { duration: 90 });
    });

    it('passes the route parameters in the order expected by the service', async () => {
        await controller.findAllActive();
        await controller.assignNurseToService('service-id', 'nurse-id');
        await controller.removeNurseFromService('service-id', 'nurse-id');
        await controller.assignCategoryToService('service-id', 'category-id');

        expect(servicesService.findAllActive).toHaveBeenCalled();
        expect(servicesService.assignNurseToService).toHaveBeenCalledWith('nurse-id', 'service-id');
        expect(servicesService.removeNurseFromService).toHaveBeenCalledWith(
            'nurse-id',
            'service-id'
        );
        expect(servicesService.assignCategoryToService).toHaveBeenCalledWith(
            'service-id',
            'category-id'
        );
    });
});
