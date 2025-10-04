import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEducationalContentDto } from './dto/create-educational-content.dto';
import { UpdateEducationalContentDto } from './dto/update-educational-content.dto';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class EducationalContentsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly uploadService: UploadService
    ) {}

    async create(
        createEducationalContentDto: CreateEducationalContentDto,
        image?: Express.Multer.File
    ) {
        const categoryExists = await this.prisma.category.findUnique({
            where: { id: createEducationalContentDto.categoryId },
        });

        if (!categoryExists) {
            throw new BadRequestException('Category not found');
        }

        let imageUrl: string | undefined;

        if (image) {
            try {
                imageUrl = await this.uploadService.uploadImage(image);
            } catch (error) {
                throw new BadRequestException('Failed to upload image');
            }
        }

        const educationalContent = await this.prisma.educationalContent.create({
            data: {
                title: createEducationalContentDto.title,
                categoryId: createEducationalContentDto.categoryId,
                imageUrl,
                description: createEducationalContentDto.description,
                content: createEducationalContentDto.content,
                links: createEducationalContentDto.links
                    ? {
                          create: createEducationalContentDto.links.map((url) => ({
                              url,
                          })),
                      }
                    : undefined,
            },
            include: {
                category: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                links: true,
            },
        });

        return educationalContent;
    }

    async findAll() {
        return this.prisma.educationalContent.findMany({
            include: {
                category: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                links: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findOne(id: string) {
        const educationalContent = await this.prisma.educationalContent.findUnique({
            where: { id },
            include: {
                category: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                links: true,
            },
        });

        if (!educationalContent) {
            throw new NotFoundException('Educational content not found');
        }

        return educationalContent;
    }

    async findByCategory(categoryId: string) {
        const categoryExists = await this.prisma.category.findUnique({
            where: { id: categoryId },
        });

        if (!categoryExists) {
            throw new NotFoundException('Category not found');
        }

        return this.prisma.educationalContent.findMany({
            where: { categoryId },
            include: {
                category: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                links: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async update(
        id: string,
        updateEducationalContentDto: UpdateEducationalContentDto,
        image?: Express.Multer.File
    ) {
        const existingContent = await this.prisma.educationalContent.findUnique({
            where: { id },
            include: { links: true },
        });

        if (!existingContent) {
            throw new NotFoundException('Educational content not found');
        }

        if (updateEducationalContentDto.categoryId) {
            const categoryExists = await this.prisma.category.findUnique({
                where: { id: updateEducationalContentDto.categoryId },
            });

            if (!categoryExists) {
                throw new BadRequestException('Category not found');
            }
        }

        let imageUrl: string | undefined = existingContent.imageUrl ?? undefined;

        if (image) {
            try {
                imageUrl = await this.uploadService.uploadImage(image);
            } catch (error) {
                throw new BadRequestException('Failed to upload image');
            }
        }

        const updateData = {
            ...updateEducationalContentDto,
            imageUrl,
        };

        if (updateEducationalContentDto.links !== undefined) {
            await this.prisma.educationalContentLink.deleteMany({
                where: { educationalContentId: id },
            });
        }

        const educationalContent = await this.prisma.educationalContent.update({
            where: { id },
            data: {
                ...updateData,
                links: updateEducationalContentDto.links
                    ? {
                          create: updateEducationalContentDto.links.map((url) => ({
                              url,
                          })),
                      }
                    : undefined,
            },
            include: {
                category: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                links: true,
            },
        });

        return educationalContent;
    }

    async remove(id: string) {
        const existingContent = await this.prisma.educationalContent.findUnique({
            where: { id },
        });

        if (!existingContent) {
            throw new NotFoundException('Educational content not found');
        }

        await this.prisma.educationalContent.delete({
            where: { id },
        });

        return { message: 'Educational content deleted successfully' };
    }
}
