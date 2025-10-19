import {
    Injectable,
    NotFoundException,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ServicesService {
    constructor(private prismaService: PrismaService) {}

    async create(createServiceDto: CreateServiceDto & { imageUrl?: string }) {
        try {
            // Verificar se já existe um serviço com o mesmo título
            const existingService = await this.prismaService.service.findFirst({
                where: {
                    title: createServiceDto.title,
                },
            });

            if (existingService) {
                throw new ConflictException('Já existe um serviço com este título');
            }

            return await this.prismaService.service.create({
                data: {
                    ...createServiceDto,
                    active: createServiceDto.active ?? true, // Default para true se não especificado
                },
            });
        } catch (error) {
            if (error instanceof ConflictException) {
                throw error;
            }
            throw new BadRequestException('Erro ao criar serviço');
        }
    }

    async findAll() {
        return await this.prismaService.service.findMany({
            include: {
                categoryServices: {
                    include: {
                        category: {
                            select: {
                                id: true,
                                title: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findOne(id: string) {
        const service = await this.prismaService.service.findUnique({
            where: { id },
        });

        if (!service) {
            throw new NotFoundException('Serviço não encontrado');
        }

        return service;
    }

    async update(id: string, updateServiceDto: UpdateServiceDto & { imageUrl?: string }) {
        // Verificar se o serviço existe
        await this.findOne(id);

        // Se está atualizando o título, verificar se não há conflito
        if (updateServiceDto.title) {
            const existingService = await this.prismaService.service.findFirst({
                where: {
                    title: updateServiceDto.title,
                    NOT: { id },
                },
            });

            if (existingService) {
                throw new ConflictException('Já existe um serviço com este título');
            }
        }

        try {
            return await this.prismaService.service.update({
                where: { id },
                data: updateServiceDto,
            });
        } catch (error) {
            throw new BadRequestException('Erro ao atualizar serviço');
        }
    }

    async remove(id: string) {
        // Verificar se o serviço existe
        await this.findOne(id);

        try {
            return await this.prismaService.service.delete({
                where: { id },
            });
        } catch (error) {
            throw new BadRequestException('Erro ao remover serviço');
        }
    }

    // Método adicional para buscar serviços ativos
    async findAllActive() {
        return await this.prismaService.service.findMany({
            where: { active: true },
            include: {
                categoryServices: {
                    include: {
                        category: {
                            select: {
                                id: true,
                                title: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    // Método para associar enfermeira a serviço
    async assignNurseToService(nurseId: string, serviceId: string) {
        // Verificar se o serviço existe
        await this.findOne(serviceId);

        // Verificar se a enfermeira existe e tem role NURSE
        const nurse = await this.prismaService.user.findUnique({
            where: { id: nurseId },
        });

        if (!nurse || nurse.role !== 'NURSE') {
            throw new BadRequestException('Usuário não encontrado ou não é enfermeira');
        }

        // Verificar se já existe a associação
        const existingAssociation = await this.prismaService.nurseService.findUnique({
            where: {
                nurseId_serviceId: {
                    nurseId,
                    serviceId,
                },
            },
        });

        if (existingAssociation) {
            throw new ConflictException('Enfermeira já está associada a este serviço');
        }

        return await this.prismaService.nurseService.create({
            data: {
                nurseId,
                serviceId,
            },
        });
    }

    // Método para remover associação enfermeira-serviço
    async removeNurseFromService(nurseId: string, serviceId: string) {
        const association = await this.prismaService.nurseService.findUnique({
            where: {
                nurseId_serviceId: {
                    nurseId,
                    serviceId,
                },
            },
        });

        if (!association) {
            throw new NotFoundException('Associação não encontrada');
        }

        return await this.prismaService.nurseService.delete({
            where: {
                nurseId_serviceId: {
                    nurseId,
                    serviceId,
                },
            },
        });
    }

    // Método para buscar enfermeiras associadas a um serviço
    async getNursesByService(serviceId: string) {
        // Verificar se o serviço existe
        await this.findOne(serviceId);

        const nursesServices = await this.prismaService.nurseService.findMany({
            where: { serviceId },
            include: {
                nurse: {
                    select: {
                        id: true,
                        name: true,
                        imageUrl: true,
                        coren: true,
                        email: true,
                    },
                },
            },
        });

        // Retornar apenas os dados das enfermeiras
        return nursesServices.map((ns) => ({
            id: ns.nurse.id,
            name: ns.nurse.name,
            imageUrl: ns.nurse.imageUrl,
            coren: ns.nurse.coren,
            email: ns.nurse.email,
        }));
    }

    async assignCategoryToService(serviceId: string, categoryId: string) {
        // Verificar se o serviço existe
        await this.findOne(serviceId);

        // Verificar se a categoria existe
        const category = await this.prismaService.category.findUnique({
            where: { id: categoryId },
        });

        if (!category) {
            throw new NotFoundException('Categoria não encontrada');
        }

        // Verificar se já existe a associação
        const existingAssociation = await this.prismaService.categoryService.findUnique({
            where: {
                categoryId_serviceId: {
                    categoryId,
                    serviceId,
                },
            },
        });

        if (existingAssociation) {
            throw new ConflictException('Categoria já está associada a este serviço');
        }

        return await this.prismaService.categoryService.create({
            data: {
                categoryId,
                serviceId,
            },
        });
    }

    async removeCategoryFromService(serviceId: string, categoryId: string) {
        const association = await this.prismaService.categoryService.findUnique({
            where: {
                categoryId_serviceId: {
                    categoryId,
                    serviceId,
                },
            },
        });

        if (!association) {
            throw new NotFoundException('Associação não encontrada');
        }

        return await this.prismaService.categoryService.delete({
            where: {
                categoryId_serviceId: {
                    categoryId,
                    serviceId,
                },
            },
        });
    }

    // Método para buscar categorias associadas a um serviço
    async getCategoriesByService(serviceId: string) {
        // Verificar se o serviço existe
        await this.findOne(serviceId);

        const categoriesServices = await this.prismaService.categoryService.findMany({
            where: { serviceId },
            include: {
                category: {
                    select: {
                        id: true,
                        title: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                },
            },
        });

        // Retornar apenas os dados das categorias
        return categoriesServices.map((cs) => ({
            id: cs.category.id,
            title: cs.category.title,
            createdAt: cs.category.createdAt,
            updatedAt: cs.category.updatedAt,
        }));
    }
}
