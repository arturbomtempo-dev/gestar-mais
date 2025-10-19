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
                userId,
                links: createEducationalContentDto.links
                    ? {
                          create: createEducationalContentDto.links.map((url) => ({ url })),
                      }
                    : undefined,
            },
            include: {
                links: true,
            },
        });

        return educationalContent;
    }

    async findAll() {
        return this.prisma.educationalContent.findMany({
            include: { links: true },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findOne(id: string) {
        const educationalContent = await this.prisma.educationalContent.findUnique({
            where: { id },
            include: { links: true },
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
            include: { links: true },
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
            if (updateEducationalContentDto.links.length > 0) {
                await this.prisma.educationalContentLink.createMany({
                    data: updateEducationalContentDto.links.map((url) => ({
                        educationalContentId: id,
                        url,
                    })),
                });
            }
        }

        const dataToUpdate: any = {};
        if (updateEducationalContentDto.title !== undefined)
            dataToUpdate.title = updateEducationalContentDto.title;
        if (updateEducationalContentDto.categoryId !== undefined)
            dataToUpdate.categoryId = updateEducationalContentDto.categoryId;
        if (updateEducationalContentDto.description !== undefined)
            dataToUpdate.description = updateEducationalContentDto.description;
        if (updateEducationalContentDto.content !== undefined)
            dataToUpdate.content = updateEducationalContentDto.content;
        dataToUpdate.imageUrl = imageUrl;

        const educationalContent = await this.prisma.educationalContent.update({
            where: { id },
            data: dataToUpdate,
            include: { links: true },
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

        // Authorization: only creator or admin can delete
        if (user.role !== 'ADMIN' && existingContent.userId !== user.id) {
            throw new ForbiddenException('You are not allowed to delete this educational content');
        }

        await this.prisma.educationalContent.delete({
            where: { id },
        });

        return { message: 'Educational content deleted successfully' };
    }
}
