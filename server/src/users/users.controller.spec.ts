import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { User } from '@prisma/client';
import { AuthGuard } from 'src/auth/auth.guard';
import type { AuthenticatedRequest } from 'src/auth/interfaces/authenticated-request.interface';
import { RoleGuard } from 'src/auth/role/role.guard';
import { SchedulesService } from 'src/schedules/schedules.service';
import { ServicesService } from 'src/services/services.service';
import { allowGuard } from 'src/testing/execution-context';
import { buildUser } from 'src/testing/fixtures';
import { UploadService } from 'src/upload/upload.service';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
    let controller: UsersController;
    let usersService: Record<
        'create' | 'update' | 'findOne' | 'approveNurse' | 'deactivateNurse',
        jest.Mock
    >;
    let uploadService: { uploadImage: jest.Mock };
    let schedulesService: { findByNurse: jest.Mock };
    let servicesService: { getServicesByNurse: jest.Mock };

    const image = { originalname: 'photo.png', buffer: Buffer.from('') } as Express.Multer.File;

    function requestFrom(user: User): AuthenticatedRequest {
        return { user } as AuthenticatedRequest;
    }

    beforeEach(async () => {
        usersService = {
            create: jest.fn(),
            update: jest.fn(),
            findOne: jest.fn(),
            approveNurse: jest.fn(),
            deactivateNurse: jest.fn(),
        };
        uploadService = { uploadImage: jest.fn().mockResolvedValue('https://cdn/photo.png') };
        schedulesService = { findByNurse: jest.fn() };
        servicesService = { getServicesByNurse: jest.fn() };

        const moduleRef = await Test.createTestingModule({
            controllers: [UsersController],
            providers: [
                { provide: UsersService, useValue: usersService },
                { provide: UploadService, useValue: uploadService },
                { provide: SchedulesService, useValue: schedulesService },
                { provide: ServicesService, useValue: servicesService },
            ],
        })
            .overrideGuard(AuthGuard)
            .useValue(allowGuard)
            .overrideGuard(RoleGuard)
            .useValue(allowGuard)
            .compile();

        controller = moduleRef.get(UsersController);
    });

    describe('update', () => {
        const patient = buildUser({ id: 'patient-id', role: 'PATIENT' });
        const admin = buildUser({ id: 'admin-id', role: 'ADMIN' });

        it('lets users edit their own profile', async () => {
            await controller.update('patient-id', { name: 'Maria' }, requestFrom(patient));

            expect(usersService.update).toHaveBeenCalledWith('patient-id', { name: 'Maria' });
        });

        it('lets admins edit the profile identified in the route', async () => {
            await controller.update('nurse-id', { name: 'Milena' }, requestFrom(admin));

            expect(usersService.update).toHaveBeenCalledWith('nurse-id', { name: 'Milena' });
        });

        it('forbids editing another user profile', async () => {
            await expect(
                controller.update('nurse-id', { name: 'Milena' }, requestFrom(patient))
            ).rejects.toBeInstanceOf(ForbiddenException);
            expect(usersService.update).not.toHaveBeenCalled();
        });

        it('forbids patients from setting a bio', async () => {
            await expect(
                controller.update('patient-id', { bio: 'Sobre mim' }, requestFrom(patient))
            ).rejects.toBeInstanceOf(ForbiddenException);
        });

        it('uploads the new profile image', async () => {
            await controller.update('patient-id', {}, requestFrom(patient), image);

            expect(uploadService.uploadImage).toHaveBeenCalledWith(image);
            expect(usersService.update).toHaveBeenCalledWith('patient-id', {
                imageUrl: 'https://cdn/photo.png',
            });
        });
    });

    describe('nurse moderation', () => {
        it('allows only admins to approve nurses', async () => {
            await expect(
                controller.approveNurse('nurse-id', requestFrom(buildUser({ role: 'NURSE' })))
            ).rejects.toBeInstanceOf(ForbiddenException);

            await controller.approveNurse('nurse-id', requestFrom(buildUser({ role: 'ADMIN' })));
            expect(usersService.approveNurse).toHaveBeenCalledWith('nurse-id');
        });

        it('allows nurses to deactivate only their own account', async () => {
            const nurse = buildUser({ id: 'nurse-id', role: 'NURSE' });

            await expect(
                controller.deactivateNurse('other-nurse', requestFrom(nurse))
            ).rejects.toBeInstanceOf(ForbiddenException);

            await controller.deactivateNurse('nurse-id', requestFrom(nurse));
            expect(usersService.deactivateNurse).toHaveBeenCalledWith('nurse-id');
        });
    });

    describe('getUserSchedules', () => {
        it('returns the schedules of a nurse', async () => {
            usersService.findOne.mockResolvedValue(buildUser({ role: 'NURSE' }));

            await controller.getUserSchedules('nurse-id');

            expect(schedulesService.findByNurse).toHaveBeenCalledWith('nurse-id');
        });

        it('throws when the user does not exist', async () => {
            usersService.findOne.mockResolvedValue(null);

            await expect(controller.getUserSchedules('missing')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });

        it('rejects patients', async () => {
            usersService.findOne.mockResolvedValue(buildUser({ role: 'PATIENT' }));

            await expect(controller.getUserSchedules('patient-id')).rejects.toBeInstanceOf(
                ForbiddenException
            );
        });
    });

    describe('getUserServices', () => {
        it('returns the services of a nurse', async () => {
            usersService.findOne.mockResolvedValue(buildUser({ role: 'NURSE' }));

            await controller.getUserServices('nurse-id');

            expect(servicesService.getServicesByNurse).toHaveBeenCalledWith('nurse-id');
        });

        it('rejects users that are not nurses', async () => {
            usersService.findOne.mockResolvedValue(buildUser({ role: 'ADMIN' }));

            await expect(controller.getUserServices('admin-id')).rejects.toBeInstanceOf(
                NotFoundException
            );
        });
    });
});
