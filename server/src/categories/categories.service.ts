import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
    constructor(private readonly prismaService: PrismaService) {}

    async create(createCategoryDto: CreateCategoryDto) {
        // Verificar se já existe uma categoria com o mesmo título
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
            throw new Error('Erro ao criar categoria: ' + error.message);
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
            throw new Error('Erro ao buscar categorias: ' + error.message);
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
            throw new Error('Erro ao buscar categoria: ' + error.message);
        }
    }

    async update(id: string, updateCategoryDto: UpdateCategoryDto) {
        // Verificar se a categoria existe
        await this.findOne(id);

        // Se está atualizando o nome, verificar se não há conflito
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
            throw new Error('Erro ao atualizar categoria: ' + error.message);
        }
    }

    async remove(id: string) {
        // Verificar se a categoria existe
        await this.findOne(id);

        try {
            await this.prismaService.category.delete({
                where: { id },
            });
        } catch (error) {
            throw new Error('Erro ao excluir categoria: ' + error.message);
        }
    }

    // Método adicional para buscar categorias com serviços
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
            throw new Error('Erro ao buscar categorias com serviços: ' + error.message);
        }
    }

    // Método para buscar serviços de uma categoria específica
    async getServicesByCategory(categoryId: string) {
        // Verificar se a categoria existe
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

            // Retornar apenas os dados dos serviços
            return categoryServices.map((cs) => cs.service);
        } catch (error) {
            throw new Error('Erro ao buscar serviços da categoria: ' + error.message);
        }
    }
}
