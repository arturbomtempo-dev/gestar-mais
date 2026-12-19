import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { createPrismaMock, PrismaMock, providePrismaMock } from 'src/testing/prisma.mock';
import { CategoriesService } from './categories.service';

describe('CategoriesService', () => {
    let service: CategoriesService;
    let prisma: PrismaMock;

    const category = { id: 'category-id', title: 'Gestação' };

    beforeEach(async () => {
        prisma = createPrismaMock();

        const moduleRef = await Test.createTestingModule({
            providers: [CategoriesService, providePrismaMock(prisma)],
        }).compile();

        service = moduleRef.get(CategoriesService);
    });

    describe('create', () => {
        it('stores the name as the category title', async () => {
            prisma.category.findFirst.mockResolvedValue(null);
            prisma.category.create.mockResolvedValue(category);

            await expect(service.create({ name: 'Gestação' })).resolves.toBe(category);
            expect(prisma.category.create).toHaveBeenCalledWith({ data: { title: 'Gestação' } });
        });

        it('rejects a duplicated name', async () => {
            prisma.category.findFirst.mockResolvedValue(category);

            await expect(service.create({ name: 'Gestação' })).rejects.toBeInstanceOf(
                ConflictException
            );
        });
    });

    describe('findOne', () => {
        it('throws when the category does not exist', async () => {
            prisma.category.findUnique.mockResolvedValue(null);

            await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
        });
    });

    describe('update', () => {
        it('rejects a name used by another category', async () => {
            prisma.category.findUnique.mockResolvedValue(category);
            prisma.category.findFirst.mockResolvedValue({ id: 'other-id', title: 'Parto' });

            await expect(service.update('category-id', { name: 'Parto' })).rejects.toBeInstanceOf(
                ConflictException
            );
        });
    });

    describe('remove', () => {
        it('deletes an existing category', async () => {
            prisma.category.findUnique.mockResolvedValue(category);

            await service.remove('category-id');

            expect(prisma.category.delete).toHaveBeenCalledWith({ where: { id: 'category-id' } });
        });
    });

    describe('getServicesByCategory', () => {
        it('returns only the services', async () => {
            const offeredService = { id: 'service-id', title: 'Consulta pré-natal' };
            prisma.category.findUnique.mockResolvedValue(category);
            prisma.categoryService.findMany.mockResolvedValue([{ service: offeredService }]);

            await expect(service.getServicesByCategory('category-id')).resolves.toEqual([
                offeredService,
            ]);
        });
    });
});
