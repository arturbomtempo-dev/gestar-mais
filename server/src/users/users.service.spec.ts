import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import bcrypt from 'bcrypt';
import { MailService } from 'src/mail/mail.service';
import { buildUser } from 'src/testing/fixtures';
import { createPrismaMock, PrismaMock, providePrismaMock } from 'src/testing/prisma.mock';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';

type CreatedUserData = { data: { password: string; status: string; birthDate?: Date } };
type UpdatedUserData = { where: { id: string }; data: Record<string, unknown> };

describe('UsersService', () => {
    let service: UsersService;
    let prisma: PrismaMock;
    let mailService: Record<
        | 'sendWelcomeEmail'
        | 'sendPatientCreatedByNurseEmail'
        | 'sendNurseApprovalEmail'
        | 'sendNurseRejectionEmail'
        | 'sendNurseDeactivationEmail',
        jest.Mock
    >;

    const createUserDto: CreateUserDto = {
        name: 'Maria Silva',
        cpf: '12345678900',
        email: 'maria@example.com',
        phone: '31999999999',
        cep: '30140000',
        street: 'Rua das Flores',
        number: '100',
        neighborhood: 'Centro',
        city: 'Belo Horizonte',
        password: 'secret123',
        birthDate: '1995-05-10',
        role: 'PATIENT',
    };

    function lastCreateCall(): CreatedUserData {
        const [[args]] = prisma.user.create.mock.calls as [[CreatedUserData]];
        return args;
    }

    function lastUpdateCall(): UpdatedUserData {
        const [[args]] = prisma.user.update.mock.calls as [[UpdatedUserData]];
        return args;
    }

    beforeEach(async () => {
        prisma = createPrismaMock();
        mailService = {
            sendWelcomeEmail: jest.fn().mockResolvedValue(undefined),
            sendPatientCreatedByNurseEmail: jest.fn().mockResolvedValue(undefined),
            sendNurseApprovalEmail: jest.fn().mockResolvedValue(undefined),
            sendNurseRejectionEmail: jest.fn().mockResolvedValue(undefined),
            sendNurseDeactivationEmail: jest.fn().mockResolvedValue(undefined),
        };

        const moduleRef = await Test.createTestingModule({
            providers: [
                UsersService,
                providePrismaMock(prisma),
                { provide: MailService, useValue: mailService },
            ],
        }).compile();

        service = moduleRef.get(UsersService);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('create', () => {
        beforeEach(() => {
            prisma.user.create.mockResolvedValue(buildUser());
        });

        it('creates an approved patient with a hashed password', async () => {
            const result = await service.create(createUserDto);

            expect(result).not.toHaveProperty('password');

            const { data } = lastCreateCall();
            expect(data.status).toBe('APPROVED');
            expect(data.password).not.toBe(createUserDto.password);
            expect(bcrypt.compareSync(createUserDto.password, data.password)).toBe(true);
            expect(data.birthDate).toEqual(new Date('1995-05-10'));
            expect(mailService.sendWelcomeEmail).toHaveBeenCalled();
        });

        it('creates nurses pending approval', async () => {
            await service.create({
                ...createUserDto,
                role: 'NURSE',
                birthDate: undefined,
                coren: '123456',
            });

            expect(lastCreateCall().data.status).toBe('PENDING');
        });

        it('generates a password and emails it when a nurse registers a patient', async () => {
            const { password: _, ...dtoWithoutPassword } = createUserDto;

            await service.create(dtoWithoutPassword, {
                createdBy: 'nurse',
                creatorName: 'Milena',
            });

            const [[email]] = mailService.sendPatientCreatedByNurseEmail.mock.calls as [
                [{ password: string; nurseName: string }],
            ];
            expect(email.nurseName).toBe('Milena');
            expect(email.password).toHaveLength(12);
            expect(bcrypt.compareSync(email.password, lastCreateCall().data.password)).toBe(true);
            expect(mailService.sendWelcomeEmail).not.toHaveBeenCalled();
        });

        it('requires a password for self registration', async () => {
            const { password: _, ...dtoWithoutPassword } = createUserDto;

            await expect(service.create(dtoWithoutPassword)).rejects.toBeInstanceOf(
                BadRequestException
            );
        });

        it('rejects a bio for users that are not nurses', async () => {
            await expect(
                service.create({ ...createUserDto, bio: 'Sobre mim' })
            ).rejects.toBeInstanceOf(ForbiddenException);
        });

        it('rejects patients younger than ten years', async () => {
            const birthDate = new Date();
            birthDate.setFullYear(birthDate.getFullYear() - 5);

            await expect(
                service.create({ ...createUserDto, birthDate: birthDate.toISOString() })
            ).rejects.toBeInstanceOf(BadRequestException);
        });

        it('still creates the user when the welcome email fails', async () => {
            jest.spyOn(console, 'error').mockImplementation(() => undefined);
            mailService.sendWelcomeEmail.mockRejectedValue(new Error('SMTP down'));

            await expect(service.create(createUserDto)).resolves.toBeDefined();
        });
    });

    describe('update', () => {
        const patient = buildUser({ id: 'patient-id', role: 'PATIENT' });
        const nurse = buildUser({ id: 'nurse-id', role: 'NURSE', coren: '111111' });

        beforeEach(() => {
            prisma.user.update.mockImplementation(({ where }: UpdatedUserData) =>
                Promise.resolve(where.id === nurse.id ? nurse : patient)
            );
        });

        it('updates the user identified by the id', async () => {
            prisma.user.findUnique.mockResolvedValue(patient);

            await service.update('patient-id', { name: 'Maria Souza' });

            expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 'patient-id' } });
            expect(lastUpdateCall().where).toEqual({ id: 'patient-id' });
            expect(lastUpdateCall().data).toMatchObject({ name: 'Maria Souza' });
        });

        it('applies the rules of the target user role', async () => {
            prisma.user.findUnique.mockResolvedValue(nurse);
            prisma.user.findFirst.mockResolvedValue(null);

            await service.update('nurse-id', { coren: '222222', bio: 'Enfermeira obstétrica' });

            expect(lastUpdateCall().data).toMatchObject({
                coren: '222222',
                bio: 'Enfermeira obstétrica',
            });
        });

        it('never returns the password', async () => {
            prisma.user.findUnique.mockResolvedValue(patient);

            const result = await service.update('patient-id', { name: 'Maria Souza' });

            expect(result).not.toHaveProperty('password');
        });

        it('hashes a new password', async () => {
            prisma.user.findUnique.mockResolvedValue(patient);

            await service.update('patient-id', { password: 'new-secret' });

            const password = lastUpdateCall().data.password as string;
            expect(bcrypt.compareSync('new-secret', password)).toBe(true);
        });

        it('throws when the user does not exist', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(service.update('missing', { name: 'Maria' })).rejects.toBeInstanceOf(
                NotFoundException
            );
        });

        it('rejects an email already used by another user', async () => {
            prisma.user.findUnique
                .mockResolvedValueOnce(patient)
                .mockResolvedValueOnce(buildUser({ id: 'other-id' }));

            await expect(
                service.update('patient-id', { email: 'other@example.com' })
            ).rejects.toBeInstanceOf(ConflictException);
            expect(prisma.user.update).not.toHaveBeenCalled();
        });

        it('rejects a CPF already used by another user', async () => {
            prisma.user.findUnique
                .mockResolvedValueOnce(patient)
                .mockResolvedValueOnce(buildUser({ id: 'other-id' }));

            await expect(
                service.update('patient-id', { cpf: '99999999999' })
            ).rejects.toBeInstanceOf(ConflictException);
        });

        it('rejects a COREN already used by another nurse', async () => {
            prisma.user.findUnique.mockResolvedValue(nurse);
            prisma.user.findFirst.mockResolvedValue(buildUser({ id: 'other-nurse' }));

            await expect(service.update('nurse-id', { coren: '222222' })).rejects.toBeInstanceOf(
                ConflictException
            );
        });

        it.each([
            ['a COREN for patients', patient, { coren: '123456' }],
            ['a birth date for nurses', nurse, { birthDate: '1990-01-01' }],
            ['a bio for patients', patient, { bio: 'Sobre mim' }],
        ])('forbids %s', async (_, user, dto) => {
            prisma.user.findUnique.mockResolvedValue(user);
            prisma.user.findFirst.mockResolvedValue(null);

            await expect(service.update(user.id, dto)).rejects.toBeInstanceOf(ForbiddenException);
        });

        it('rejects patients younger than ten years', async () => {
            prisma.user.findUnique.mockResolvedValue(patient);
            const birthDate = new Date();
            birthDate.setFullYear(birthDate.getFullYear() - 5);

            await expect(
                service.update('patient-id', { birthDate: birthDate.toISOString() })
            ).rejects.toBeInstanceOf(BadRequestException);
        });
    });

    describe('findAll and findOne', () => {
        it('never selects the password', async () => {
            prisma.user.findMany.mockResolvedValue([]);
            prisma.user.findUnique.mockResolvedValue(null);

            await service.findAll();
            await service.findOne('user-id');

            expect(prisma.user.findMany).toHaveBeenCalledWith({ omit: { password: true } });
            expect(prisma.user.findUnique).toHaveBeenCalledWith(
                expect.objectContaining({ omit: { password: true } })
            );
        });

        it('exposes the services of a nurse', async () => {
            const offeredService = { id: 'service-id', title: 'Consulta pré-natal' };
            prisma.user.findUnique.mockResolvedValue({
                ...buildUser({ role: 'NURSE' }),
                nurseServices: [{ service: offeredService }],
            });

            await expect(service.findOne('nurse-id')).resolves.toMatchObject({
                services: [offeredService],
            });
        });
    });

    describe('remove', () => {
        it('deletes an existing user', async () => {
            prisma.user.findUnique.mockResolvedValue(buildUser());

            await service.remove('user-id');

            expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 'user-id' } });
        });

        it('throws when the user does not exist', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(service.remove('missing')).rejects.toBeInstanceOf(NotFoundException);
        });
    });

    describe('nurse moderation', () => {
        const nurse = buildUser({ id: 'nurse-id', role: 'NURSE', status: 'PENDING' });

        it.each([
            ['approveNurse', 'APPROVED', 'sendNurseApprovalEmail'],
            ['rejectNurse', 'REJECTED', 'sendNurseRejectionEmail'],
            ['deactivateNurse', 'DEACTIVATED', 'sendNurseDeactivationEmail'],
        ] as const)(
            '%s sets the %s status and notifies the nurse',
            async (method, status, mail) => {
                prisma.user.findUnique.mockResolvedValue(nurse);
                prisma.user.update.mockResolvedValue({ ...nurse, status });

                const result = await service[method]('nurse-id');

                expect(prisma.user.update).toHaveBeenCalledWith({
                    where: { id: 'nurse-id' },
                    data: { status },
                });
                expect(mailService[mail]).toHaveBeenCalledWith({
                    email: nurse.email,
                    name: nurse.name,
                });
                expect(result).not.toHaveProperty('password');
            }
        );

        it.each(['approveNurse', 'rejectNurse', 'deactivateNurse'] as const)(
            '%s rejects users that are not nurses',
            async (method) => {
                prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'PATIENT' }));

                await expect(service[method]('patient-id')).rejects.toBeInstanceOf(
                    BadRequestException
                );
            }
        );

        it('does not deactivate a nurse twice', async () => {
            prisma.user.findUnique.mockResolvedValue({ ...nurse, status: 'DEACTIVATED' });

            await expect(service.deactivateNurse('nurse-id')).rejects.toBeInstanceOf(
                BadRequestException
            );
        });
    });
});
