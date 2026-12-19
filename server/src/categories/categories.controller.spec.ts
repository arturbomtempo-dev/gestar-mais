import { Test } from '@nestjs/testing';
import { AuthGuard } from 'src/auth/auth.guard';
import { RoleGuard } from 'src/auth/role/role.guard';
import { allowGuard } from 'src/testing/execution-context';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

describe('CategoriesController', () => {
    let controller: CategoriesController;
    let categoriesService: Record<
        | 'create'
        | 'findAll'
        | 'findAllWithServices'
        | 'findOne'
        | 'getServicesByCategory'
        | 'update'
        | 'remove',
        jest.Mock
    >;

    beforeEach(async () => {
        categoriesService = {
            create: jest.fn(),
            findAll: jest.fn(),
            findAllWithServices: jest.fn(),
            findOne: jest.fn(),
            getServicesByCategory: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
        };

        const moduleRef = await Test.createTestingModule({
            controllers: [CategoriesController],
            providers: [{ provide: CategoriesService, useValue: categoriesService }],
        })
            .overrideGuard(AuthGuard)
            .useValue(allowGuard)
            .overrideGuard(RoleGuard)
            .useValue(allowGuard)
            .compile();

        controller = moduleRef.get(CategoriesController);
    });

    it('delegates every operation to the service', async () => {
        await controller.create({ name: 'Gestação' });
        await controller.findAll();
        await controller.findAllWithServices();
        await controller.findOne('category-id');
        await controller.getServicesByCategory('category-id');
        await controller.update('category-id', { name: 'Parto' });
        await controller.remove('category-id');

        expect(categoriesService.create).toHaveBeenCalledWith({ name: 'Gestação' });
        expect(categoriesService.findAll).toHaveBeenCalled();
        expect(categoriesService.findAllWithServices).toHaveBeenCalled();
        expect(categoriesService.findOne).toHaveBeenCalledWith('category-id');
        expect(categoriesService.getServicesByCategory).toHaveBeenCalledWith('category-id');
        expect(categoriesService.update).toHaveBeenCalledWith('category-id', { name: 'Parto' });
        expect(categoriesService.remove).toHaveBeenCalledWith('category-id');
    });
});
