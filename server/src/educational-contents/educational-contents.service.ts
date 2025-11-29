import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ForbiddenException,
} from '@nestjs/common';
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
        userId: string,
        image?: Express.Multer.File
    ) {
        // Validate all categories exist
        const categories = await this.prisma.category.findMany({
            where: { id: { in: createEducationalContentDto.categoryIds } },
        });

        if (categories.length !== createEducationalContentDto.categoryIds.length) {
            throw new BadRequestException('One or more categories not found');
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
                imageUrl,
                description: createEducationalContentDto.description,
                content: createEducationalContentDto.content,
                userId,
                categoryEducationalContents: {
                    create: createEducationalContentDto.categoryIds.map((categoryId) => ({
                        categoryId,
                    })),
                },
                links: createEducationalContentDto.links
                    ? {
                          create: createEducationalContentDto.links.map((url) => ({ url })),
                      }
                    : undefined,
            },
            include: {
                categoryEducationalContents: {
                    include: {
                        category: true,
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
                categoryEducationalContents: {
                    include: {
                        category: true,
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
                categoryEducationalContents: {
                    include: {
                        category: true,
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
            where: {
                categoryEducationalContents: {
                    some: {
                        categoryId,
                    },
                },
            },
            include: {
                categoryEducationalContents: {
                    include: {
                        category: true,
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
        user: any,
        image?: Express.Multer.File
    ) {
        const existingContent = await this.prisma.educationalContent.findUnique({
            where: { id },
        });

        if (!existingContent) {
            throw new NotFoundException('Educational content not found');
        }

        if (user.role !== 'ADMIN' && existingContent.userId !== user.id) {
            throw new ForbiddenException('You are not allowed to update this educational content');
        }

        if (updateEducationalContentDto.categoryIds) {
            const categories = await this.prisma.category.findMany({
                where: { id: { in: updateEducationalContentDto.categoryIds } },
            });

            if (categories.length !== updateEducationalContentDto.categoryIds.length) {
                throw new BadRequestException('One or more categories not found');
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
            if (updateEducationalContentDto.links.length > 0) {
                await this.prisma.educationalContentLink.createMany({
                    data: updateEducationalContentDto.links.map((url) => ({
                        educationalContentId: id,
                        url,
                    })),
                });
            }
        }

        if (updateEducationalContentDto.categoryIds !== undefined) {
            await this.prisma.categoryEducationalContent.deleteMany({
                where: { educationalContentId: id },
            });
            if (updateEducationalContentDto.categoryIds.length > 0) {
                await this.prisma.categoryEducationalContent.createMany({
                    data: updateEducationalContentDto.categoryIds.map((categoryId) => ({
                        educationalContentId: id,
                        categoryId,
                    })),
                });
            }
        }

        const dataToUpdate: any = {};
        if (updateEducationalContentDto.title !== undefined)
            dataToUpdate.title = updateEducationalContentDto.title;
        if (updateEducationalContentDto.description !== undefined)
            dataToUpdate.description = updateEducationalContentDto.description;
        if (updateEducationalContentDto.content !== undefined)
            dataToUpdate.content = updateEducationalContentDto.content;
        dataToUpdate.imageUrl = imageUrl;

        const educationalContent = await this.prisma.educationalContent.update({
            where: { id },
            data: dataToUpdate,
            include: {
                categoryEducationalContents: {
                    include: {
                        category: true,
                    },
                },
                links: true,
            },
        });

        return educationalContent;
    }

    async remove(id: string, user: any) {
        const existingContent = await this.prisma.educationalContent.findUnique({
            where: { id },
        });

        if (!existingContent) {
            throw new NotFoundException('Educational content not found');
        }

        if (user.role !== 'ADMIN' && existingContent.userId !== user.id) {
            throw new ForbiddenException('You are not allowed to delete this educational content');
        }

        await this.prisma.educationalContent.delete({
            where: { id },
        });

        return { message: 'Educational content deleted successfully' };
    }
}
