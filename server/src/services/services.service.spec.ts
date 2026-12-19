import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { buildService, buildUser } from 'src/testing/fixtures';
import { createPrismaMock, PrismaMock, providePrismaMock } from 'src/testing/prisma.mock';
import { CreateServiceDto } from './dto/create-service.dto';
import { ServicesService } from './services.service';

describe('ServicesService', () => {
    let service: ServicesService;
    let prisma: PrismaMock;

    const createServiceDto: CreateServiceDto = {
        title: 'Consulta pré-natal',
        description: 'Acompanhamento da gestação',
        value: 150,
        modality: 'IN_PERSON',
        duration: 60,
    };

    beforeEach(async () => {
        prisma = createPrismaMock();

        const moduleRef = await Test.createTestingModule({
            providers: [ServicesService, providePrismaMock(prisma)],
        }).compile();

        service = moduleRef.get(ServicesService);
    });

    describe('create', () => {
        it('creates an active service by default', async () => {
            prisma.service.findFirst.mockResolvedValue(null);
            prisma.service.create.mockResolvedValue(buildService());

            await service.create(createServiceDto);

            expect(prisma.service.create).toHaveBeenCalledWith({
                data: { ...createServiceDto, active: true },
            });
        });

        it('rejects a duplicated title', async () => {
            prisma.service.findFirst.mockResolvedValue(buildService());

            await expect(service.create(createServiceDto)).rejects.toBeInstanceOf(
                ConflictException
            );
        });

        it('hides database errors', async () => {
            prisma.service.findFirst.mockResolvedValue(null);
            prisma.service.create.mockRejectedValue(new Error('connection lost'));

            await expect(service.create(createServiceDto)).rejects.toBeInstanceOf(
                BadRequestException
            );
        });
    });

    describe('findOne', () => {
        it('throws when the service does not exist', async () => {
            prisma.service.findUnique.mockResolvedValue(null);

            await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
        });
    });

    describe('update', () => {
        it('rejects a title used by another service', async () => {
            prisma.service.findUnique.mockResolvedValue(buildService());
            prisma.service.findFirst.mockResolvedValue(buildService({ id: 'other-id' }));

            await expect(
                service.update('service-id', { title: 'Outro serviço' })
            ).rejects.toBeInstanceOf(ConflictException);
            expect(prisma.service.findFirst).toHaveBeenCalledWith({
                where: { title: 'Outro serviço', NOT: { id: 'service-id' } },
            });
        });

        it('updates an existing service', async () => {
            prisma.service.findUnique.mockResolvedValue(buildService());

            await service.update('service-id', { duration: 90 });

            expect(prisma.service.update).toHaveBeenCalledWith({
                where: { id: 'service-id' },
                data: { duration: 90 },
            });
        });
    });

    describe('assignNurseToService', () => {
        beforeEach(() => {
            prisma.service.findUnique.mockResolvedValue(buildService());
        });

        it('associates a nurse with the service', async () => {
            prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'NURSE' }));
            prisma.nurseService.findUnique.mockResolvedValue(null);

            await service.assignNurseToService('nurse-id', 'service-id');

            expect(prisma.nurseService.create).toHaveBeenCalledWith({
                data: { nurseId: 'nurse-id', serviceId: 'service-id' },
            });
        });

        it('rejects users that are not nurses', async () => {
            prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'PATIENT' }));

            await expect(
                service.assignNurseToService('patient-id', 'service-id')
            ).rejects.toBeInstanceOf(BadRequestException);
        });

        it('rejects duplicated associations', async () => {
            prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'NURSE' }));
            prisma.nurseService.findUnique.mockResolvedValue({ nurseId: 'nurse-id' });

            await expect(
                service.assignNurseToService('nurse-id', 'service-id')
            ).rejects.toBeInstanceOf(ConflictException);
        });
    });

    describe('removeNurseFromService', () => {
        it('throws when the association does not exist', async () => {
            prisma.nurseService.findUnique.mockResolvedValue(null);

            await expect(
                service.removeNurseFromService('nurse-id', 'service-id')
            ).rejects.toBeInstanceOf(NotFoundException);
        });
    });

    describe('getNursesByService', () => {
        it('returns the public data of the nurses', async () => {
            const nurse = {
                id: 'nurse-id',
                name: 'Milena',
                imageUrl: null,
                coren: '123456',
                email: 'milena@example.com',
            };
            prisma.service.findUnique.mockResolvedValue(buildService());
            prisma.nurseService.findMany.mockResolvedValue([{ nurse }]);

            await expect(service.getNursesByService('service-id')).resolves.toEqual([nurse]);
        });
    });

    describe('getServicesByNurse', () => {
        it('throws when the user is not a nurse', async () => {
            prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'PATIENT' }));

            await expect(service.getServicesByNurse('patient-id')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });
    });

    describe('assignCategoryToService', () => {
        beforeEach(() => {
            prisma.service.findUnique.mockResolvedValue(buildService());
        });

        it('throws when the category does not exist', async () => {
            prisma.category.findUnique.mockResolvedValue(null);

            await expect(
                service.assignCategoryToService('service-id', 'missing')
            ).rejects.toBeInstanceOf(NotFoundException);
        });

        it('rejects duplicated associations', async () => {
            prisma.category.findUnique.mockResolvedValue({ id: 'category-id' });
            prisma.categoryService.findUnique.mockResolvedValue({ categoryId: 'category-id' });

            await expect(
                service.assignCategoryToService('service-id', 'category-id')
            ).rejects.toBeInstanceOf(ConflictException);
        });
    });
});
