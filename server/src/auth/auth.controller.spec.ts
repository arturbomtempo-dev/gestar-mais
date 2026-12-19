import { Test } from '@nestjs/testing';
import { allowGuard } from 'src/testing/execution-context';
import { buildUser } from 'src/testing/fixtures';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import type { AuthenticatedRequest } from './interfaces/authenticated-request.interface';

describe('AuthController', () => {
    let controller: AuthController;
    let authService: { login: jest.Mock; forgotPassword: jest.Mock; resetPassword: jest.Mock };

    beforeEach(async () => {
        authService = {
            login: jest.fn(),
            forgotPassword: jest.fn(),
            resetPassword: jest.fn(),
        };

        const moduleRef = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [{ provide: AuthService, useValue: authService }],
        })
            .overrideGuard(AuthGuard)
            .useValue(allowGuard)
            .compile();

        controller = moduleRef.get(AuthController);
    });

    it('delegates the login to the service', async () => {
        const response = { access_token: 'token' };
        authService.login.mockResolvedValue(response);

        await expect(
            controller.login({ email: 'maria@example.com', password: 'secret' })
        ).resolves.toBe(response);
        expect(authService.login).toHaveBeenCalledWith({
            email: 'maria@example.com',
            password: 'secret',
        });
    });

    it('confirms the logout', () => {
        expect(controller.logout()).toEqual({ message: 'Logout successful' });
    });

    it('returns the authenticated user without sensitive data', () => {
        const user = buildUser({ id: 'user-id', role: 'NURSE' });

        expect(controller.me({ user } as AuthenticatedRequest)).toEqual({
            name: user.name,
            email: user.email,
            role: 'NURSE',
            sub: 'user-id',
        });
    });

    it('delegates the password recovery flow to the service', async () => {
        await controller.forgotPassword({ email: 'maria@example.com' });
        await controller.resetPassword({ token: 'token', newPassword: 'new-password' });

        expect(authService.forgotPassword).toHaveBeenCalledWith({ email: 'maria@example.com' });
        expect(authService.resetPassword).toHaveBeenCalledWith({
            token: 'token',
            newPassword: 'new-password',
        });
    });
});
