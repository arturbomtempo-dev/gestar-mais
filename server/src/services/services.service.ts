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
                    active: createServiceDto.active ?? true,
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
        await this.findOne(id);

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
        await this.findOne(id);

        try {
            return await this.prismaService.service.delete({
                where: { id },
            });
        } catch (error) {
            throw new BadRequestException('Erro ao remover serviço');
        }
    }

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

    async assignNurseToService(nurseId: string, serviceId: string) {
        await this.findOne(serviceId);

        const nurse = await this.prismaService.user.findUnique({
            where: { id: nurseId },
        });

        if (!nurse || nurse.role !== 'NURSE') {
            throw new BadRequestException('Usuário não encontrado ou não é enfermeira');
        }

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

    async getNursesByService(serviceId: string) {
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

        return nursesServices.map((ns) => ({
            id: ns.nurse.id,
            name: ns.nurse.name,
            imageUrl: ns.nurse.imageUrl,
            coren: ns.nurse.coren,
            email: ns.nurse.email,
        }));
    }

    async getServicesByNurse(nurseId: string) {
        const nurse = await this.prismaService.user.findUnique({ where: { id: nurseId } });

        if (!nurse || nurse.role !== 'NURSE') {
            throw new NotFoundException('Nurse not found');
        }

        const nurseServices = await this.prismaService.nurseService.findMany({
            where: { nurseId },
            include: {
                service: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        value: true,
                        imageUrl: true,
                    },
                },
            },
        });

        return nurseServices.map((ns) => ({
            id: ns.service.id,
            title: ns.service.title,
            description: ns.service.description,
            value: ns.service.value,
            imageUrl: ns.service.imageUrl,
        }));
    }

    async assignCategoryToService(serviceId: string, categoryId: string) {
        await this.findOne(serviceId);

        const category = await this.prismaService.category.findUnique({
            where: { id: categoryId },
        });

        if (!category) {
            throw new NotFoundException('Categoria não encontrada');
        }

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

    async getCategoriesByService(serviceId: string) {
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

        return categoriesServices.map((cs) => ({
            id: cs.category.id,
            title: cs.category.title,
            createdAt: cs.category.createdAt,
            updatedAt: cs.category.updatedAt,
        }));
    }
}
