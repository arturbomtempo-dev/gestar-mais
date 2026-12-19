import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { buildUser } from 'src/testing/fixtures';
import { createPrismaMock, PrismaMock, providePrismaMock } from 'src/testing/prisma.mock';
import { UploadService } from 'src/upload/upload.service';
import { CreateEducationalContentDto } from './dto/create-educational-content.dto';
import { EducationalContentsService } from './educational-contents.service';

describe('EducationalContentsService', () => {
    let service: EducationalContentsService;
    let prisma: PrismaMock;
    let uploadService: { uploadImage: jest.Mock };

    const author = buildUser({ id: 'nurse-id', role: 'NURSE' });
    const existingContent = { id: 'content-id', userId: 'nurse-id', imageUrl: null };
    const image = { originalname: 'cover.png', buffer: Buffer.from('') } as Express.Multer.File;
    const createDto: CreateEducationalContentDto = {
        title: 'Amamentação',
        description: 'Primeiros dias',
        content: 'Conteúdo completo',
        categoryIds: ['category-id'],
        links: ['https://example.com'],
    };

    beforeEach(async () => {
        prisma = createPrismaMock();
        uploadService = { uploadImage: jest.fn().mockResolvedValue('https://cdn/cover.png') };

        const moduleRef = await Test.createTestingModule({
            providers: [
                EducationalContentsService,
                providePrismaMock(prisma),
                { provide: UploadService, useValue: uploadService },
            ],
        }).compile();

        service = moduleRef.get(EducationalContentsService);
    });

    describe('create', () => {
        it('creates the content with categories, links and image', async () => {
            prisma.category.findMany.mockResolvedValue([{ id: 'category-id' }]);

            await service.create(createDto, 'nurse-id', image);

            expect(prisma.educationalContent.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: {
                        title: 'Amamentação',
                        description: 'Primeiros dias',
                        content: 'Conteúdo completo',
                        imageUrl: 'https://cdn/cover.png',
                        userId: 'nurse-id',
                        categoryEducationalContents: { create: [{ categoryId: 'category-id' }] },
                        links: { create: [{ url: 'https://example.com' }] },
                    },
                })
            );
        });

        it('rejects unknown categories', async () => {
            prisma.category.findMany.mockResolvedValue([]);

            await expect(service.create(createDto, 'nurse-id')).rejects.toBeInstanceOf(
                BadRequestException
            );
        });

        it('reports a failed image upload', async () => {
            prisma.category.findMany.mockResolvedValue([{ id: 'category-id' }]);
            uploadService.uploadImage.mockRejectedValue(new Error('upload failed'));

            await expect(service.create(createDto, 'nurse-id', image)).rejects.toBeInstanceOf(
                BadRequestException
            );
            expect(prisma.educationalContent.create).not.toHaveBeenCalled();
        });
    });

    describe('findOne and findByCategory', () => {
        it('throws when the content does not exist', async () => {
            prisma.educationalContent.findUnique.mockResolvedValue(null);

            await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
        });

        it('throws when the category does not exist', async () => {
            prisma.category.findUnique.mockResolvedValue(null);

            await expect(service.findByCategory('missing')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });
    });

    describe('update', () => {
        beforeEach(() => {
            prisma.educationalContent.findUnique.mockResolvedValue(existingContent);
        });

        it('allows the author to update the content', async () => {
            await service.update('content-id', { title: 'Novo título' }, author);

            expect(prisma.educationalContent.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 'content-id' },
                    data: { title: 'Novo título', imageUrl: undefined },
                })
            );
        });

        it('allows admins to update any content', async () => {
            await service.update(
                'content-id',
                { title: 'Novo título' },
                buildUser({ role: 'ADMIN' })
            );

            expect(prisma.educationalContent.update).toHaveBeenCalled();
        });

        it('forbids other nurses from updating the content', async () => {
            const otherNurse = buildUser({ id: 'other-nurse', role: 'NURSE' });

            await expect(
                service.update('content-id', { title: 'Novo título' }, otherNurse)
            ).rejects.toBeInstanceOf(ForbiddenException);
        });

        it('replaces links and categories', async () => {
            prisma.category.findMany.mockResolvedValue([{ id: 'new-category' }]);

            await service.update(
                'content-id',
                { links: ['https://new.example.com'], categoryIds: ['new-category'] },
                author
            );

            expect(prisma.educationalContentLink.deleteMany).toHaveBeenCalledWith({
                where: { educationalContentId: 'content-id' },
            });
            expect(prisma.educationalContentLink.createMany).toHaveBeenCalledWith({
                data: [{ educationalContentId: 'content-id', url: 'https://new.example.com' }],
            });
            expect(prisma.categoryEducationalContent.createMany).toHaveBeenCalledWith({
                data: [{ educationalContentId: 'content-id', categoryId: 'new-category' }],
            });
        });
    });

    describe('remove', () => {
        it('allows the author to delete the content', async () => {
            prisma.educationalContent.findUnique.mockResolvedValue(existingContent);

            await expect(service.remove('content-id', author)).resolves.toEqual({
                message: 'Educational content deleted successfully',
            });
        });

        it('forbids patients from deleting the content', async () => {
            prisma.educationalContent.findUnique.mockResolvedValue(existingContent);

            await expect(service.remove('content-id', buildUser())).rejects.toBeInstanceOf(
                ForbiddenException
            );
            expect(prisma.educationalContent.delete).not.toHaveBeenCalled();
        });
    });
});
