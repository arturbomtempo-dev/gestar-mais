import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
    constructor(private readonly prismaService: PrismaService) {}

    async create(createCategoryDto: CreateCategoryDto) {
        const existingCategory = await this.prismaService.category.findFirst({
            where: {
                title: createCategoryDto.name,
            },
        });

        if (existingCategory) {
            throw new ConflictException('Já existe uma categoria com este nome');
        }

        try {
            return await this.prismaService.category.create({
                data: {
                    title: createCategoryDto.name,
                },
            });
        } catch (error) {
            throw new Error('Erro ao criar categoria: ' + (error as Error).message);
        }
    }

    async findAll() {
        try {
            return await this.prismaService.category.findMany({
                orderBy: {
                    title: 'asc',
                },
                include: {
                    _count: {
                        select: {
                            categoryServices: true,
                        },
                    },
                },
            });
        } catch (error) {
            throw new Error('Erro ao buscar categorias: ' + (error as Error).message);
        }
    }

    async findOne(id: string) {
        try {
            const category = await this.prismaService.category.findUnique({
                where: { id },
                include: {
                    categoryServices: {
                        include: {
                            service: {
                                select: {
                                    id: true,
                                    title: true,
                                    description: true,
                                    active: true,
                                },
                            },
                        },
                    },
                    _count: {
                        select: {
                            categoryServices: true,
                        },
                    },
                },
            });

            if (!category) {
                throw new NotFoundException('Categoria não encontrada');
            }

            return category;
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new Error('Erro ao buscar categoria: ' + (error as Error).message);
        }
    }

    async update(id: string, updateCategoryDto: UpdateCategoryDto) {
        await this.findOne(id);

        if (updateCategoryDto.name) {
            const existingCategory = await this.prismaService.category.findFirst({
                where: {
                    title: updateCategoryDto.name,
                    NOT: { id },
                },
            });

            if (existingCategory) {
                throw new ConflictException('Já existe uma categoria com este nome');
            }
        }

        try {
            return await this.prismaService.category.update({
                where: { id },
                data: {
                    title: updateCategoryDto.name,
                },
            });
        } catch (error) {
            throw new Error('Erro ao atualizar categoria: ' + (error as Error).message);
        }
    }

    async remove(id: string) {
        await this.findOne(id);

        try {
            await this.prismaService.category.delete({
                where: { id },
            });
        } catch (error) {
            throw new Error('Erro ao excluir categoria: ' + (error as Error).message);
        }
    }

    async findAllWithServices() {
        try {
            return await this.prismaService.category.findMany({
                include: {
                    categoryServices: {
                        include: {
                            service: {
                                select: {
                                    id: true,
                                    title: true,
                                    description: true,
                                    value: true,
                                    active: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    title: 'asc',
                },
            });
        } catch (error) {
            throw new Error('Erro ao buscar categorias com serviços: ' + (error as Error).message);
        }
    }

    async getServicesByCategory(categoryId: string) {
        await this.findOne(categoryId);

        try {
            const categoryServices = await this.prismaService.categoryService.findMany({
                where: { categoryId },
                include: {
                    service: {
                        select: {
                            id: true,
                            title: true,
                            description: true,
                            value: true,
                            modality: true,
                            duration: true,
                            active: true,
                            prerequisite: true,
                            imageUrl: true,
                            createdAt: true,
                            updatedAt: true,
                        },
                    },
                },
            });

            return categoryServices.map((cs) => cs.service);
        } catch (error) {
            throw new Error('Erro ao buscar serviços da categoria: ' + (error as Error).message);
        }
    }
}
