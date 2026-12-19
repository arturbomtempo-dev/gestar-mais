import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { UserStatus } from '@prisma/client';
import bcrypt from 'bcrypt';
import { MailService } from 'src/mail/mail.service';
import { buildUser } from 'src/testing/fixtures';
import { createPrismaMock, PrismaMock, providePrismaMock } from 'src/testing/prisma.mock';
import { AuthService } from './auth.service';

describe('AuthService', () => {
    const password = 'correct-password';
    const hashedPassword = bcrypt.hashSync(password, 4);

    let service: AuthService;
    let prisma: PrismaMock;
    let jwtService: { sign: jest.Mock };
    let mailService: { sendPasswordResetEmail: jest.Mock };

    beforeEach(async () => {
        prisma = createPrismaMock();
        jwtService = { sign: jest.fn().mockReturnValue('signed-token') };
        mailService = { sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined) };

        const moduleRef = await Test.createTestingModule({
            providers: [
                AuthService,
                providePrismaMock(prisma),
                { provide: JwtService, useValue: jwtService },
                { provide: MailService, useValue: mailService },
            ],
        }).compile();

        service = moduleRef.get(AuthService);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('login', () => {
        it('returns a token and the public user data', async () => {
            const user = buildUser({ password: hashedPassword });
            prisma.user.findUnique.mockResolvedValue(user);

            const result = await service.login({ email: user.email, password });

            expect(jwtService.sign).toHaveBeenCalledWith({
                name: user.name,
                email: user.email,
                role: user.role,
                sub: user.id,
            });
            expect(result).toEqual({
                access_token: 'signed-token',
                user: { id: user.id, name: user.name, email: user.email, role: user.role },
            });
        });

        it('rejects an unknown email', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(
                service.login({ email: 'unknown@example.com', password })
            ).rejects.toBeInstanceOf(UnauthorizedException);
        });

        it('rejects a wrong password', async () => {
            prisma.user.findUnique.mockResolvedValue(buildUser({ password: hashedPassword }));

            await expect(
                service.login({ email: 'maria@example.com', password: 'wrong-password' })
            ).rejects.toBeInstanceOf(UnauthorizedException);
        });

        it.each([
            [UserStatus.PENDING, 'pending approval'],
            [UserStatus.DEACTIVATED, 'deactivated'],
            [UserStatus.REJECTED, 'rejected'],
        ])('blocks nurses with %s status', async (status, message) => {
            prisma.user.findUnique.mockResolvedValue(
                buildUser({ role: 'NURSE', status, password: hashedPassword })
            );

            const login = service.login({ email: 'nurse@example.com', password });

            await expect(login).rejects.toBeInstanceOf(UnauthorizedException);
            await expect(login).rejects.toThrow(message);
            expect(jwtService.sign).not.toHaveBeenCalled();
        });
    });

    describe('forgotPassword', () => {
        it('answers with a generic message when the email is unknown', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            const result = await service.forgotPassword({ email: 'unknown@example.com' });

            expect(result.message).toContain('If the email exists');
            expect(prisma.passwordReset.create).not.toHaveBeenCalled();
            expect(mailService.sendPasswordResetEmail).not.toHaveBeenCalled();
        });

        it('invalidates previous tokens and sends a new one', async () => {
            const user = buildUser();
            prisma.user.findUnique.mockResolvedValue(user);

            await service.forgotPassword({ email: user.email });

            expect(prisma.passwordReset.updateMany).toHaveBeenCalledWith({
                where: { userId: user.id, used: false },
                data: { used: true },
            });

            const [[createArgs]] = prisma.passwordReset.create.mock.calls as [
                [{ data: { userId: string; token: string; expiresAt: Date } }],
            ];
            expect(createArgs.data.userId).toBe(user.id);
            expect(createArgs.data.token).toMatch(/^[0-9a-f]{128}$/);
            expect(createArgs.data.expiresAt.getTime()).toBeGreaterThan(Date.now());
            expect(mailService.sendPasswordResetEmail).toHaveBeenCalledWith({
                email: user.email,
                name: user.name,
                token: createArgs.data.token,
            });
        });

        it('reports a failure to send the email', async () => {
            jest.spyOn(console, 'error').mockImplementation(() => undefined);
            prisma.user.findUnique.mockResolvedValue(buildUser());
            mailService.sendPasswordResetEmail.mockRejectedValue(new Error('SMTP down'));

            await expect(
                service.forgotPassword({ email: 'maria@example.com' })
            ).rejects.toBeInstanceOf(BadRequestException);
        });
    });

    describe('resetPassword', () => {
        const futureDate = () => new Date(Date.now() + 60_000);

        it('updates the password and invalidates the token', async () => {
            prisma.passwordReset.findUnique.mockResolvedValue({
                id: 'reset-id',
                userId: 'user-id',
                used: false,
                expiresAt: futureDate(),
            });

            await service.resetPassword({ token: 'token', newPassword: 'new-password' });

            const [[updateArgs]] = prisma.user.update.mock.calls as [
                [{ where: { id: string }; data: { password: string } }],
            ];
            expect(updateArgs.where).toEqual({ id: 'user-id' });
            expect(bcrypt.compareSync('new-password', updateArgs.data.password)).toBe(true);
            expect(prisma.passwordReset.update).toHaveBeenCalledWith({
                where: { id: 'reset-id' },
                data: { used: true },
            });
        });

        it.each([
            ['an unknown token', null],
            [
                'a used token',
                { id: 'reset-id', userId: 'user-id', used: true, expiresAt: futureDate() },
            ],
            [
                'an expired token',
                {
                    id: 'reset-id',
                    userId: 'user-id',
                    used: false,
                    expiresAt: new Date(Date.now() - 60_000),
                },
            ],
        ])('rejects %s', async (_, passwordReset) => {
            prisma.passwordReset.findUnique.mockResolvedValue(passwordReset);

            await expect(
                service.resetPassword({ token: 'token', newPassword: 'new-password' })
            ).rejects.toBeInstanceOf(BadRequestException);
            expect(prisma.user.update).not.toHaveBeenCalled();
        });
    });
});
