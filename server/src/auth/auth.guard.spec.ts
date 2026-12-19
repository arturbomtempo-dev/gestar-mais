import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { createHandler, createHttpContext } from 'src/testing/execution-context';
import { buildUser } from 'src/testing/fixtures';
import { createPrismaMock, PrismaMock } from 'src/testing/prisma.mock';
import { AuthGuard } from './auth.guard';
import { Public } from './public.decorator';

describe('AuthGuard', () => {
    let guard: AuthGuard;
    let prisma: PrismaMock;
    let jwtService: { verify: jest.Mock };

    function authorizedRequest(): Record<string, unknown> {
        return { headers: { authorization: 'Bearer valid-token' } };
    }

    beforeEach(() => {
        prisma = createPrismaMock();
        jwtService = { verify: jest.fn().mockReturnValue({ sub: 'user-id' }) };
        guard = new AuthGuard(
            jwtService as unknown as JwtService,
            prisma as unknown as PrismaService,
            new Reflector()
        );
    });

    it('allows public routes without a token', async () => {
        const handler = createHandler();
        Public()(handler);

        await expect(guard.canActivate(createHttpContext({ headers: {} }, handler))).resolves.toBe(
            true
        );
        expect(jwtService.verify).not.toHaveBeenCalled();
    });

    it('rejects requests without a token', async () => {
        await expect(guard.canActivate(createHttpContext({ headers: {} }))).rejects.toBeInstanceOf(
            UnauthorizedException
        );
    });

    it('rejects invalid tokens', async () => {
        jwtService.verify.mockImplementation(() => {
            throw new Error('jwt malformed');
        });

        await expect(guard.canActivate(createHttpContext(authorizedRequest()))).rejects.toThrow(
            'Invalid token'
        );
    });

    it('attaches the authenticated user to the request', async () => {
        const user = buildUser({ id: 'user-id' });
        const request = authorizedRequest();
        prisma.user.findUnique.mockResolvedValue(user);

        await expect(guard.canActivate(createHttpContext(request))).resolves.toBe(true);
        expect(jwtService.verify).toHaveBeenCalledWith('valid-token', { algorithms: ['HS256'] });
        expect(request.user).toBe(user);
    });

    it('rejects tokens of deleted users', async () => {
        prisma.user.findUnique.mockResolvedValue(null);

        await expect(guard.canActivate(createHttpContext(authorizedRequest()))).rejects.toThrow(
            'User not found.'
        );
    });

    it.each([
        [UserStatus.DEACTIVATED, 'deactivated'],
        [UserStatus.PENDING, 'pending approval'],
    ])('rejects nurses with %s status', async (status, message) => {
        prisma.user.findUnique.mockResolvedValue(buildUser({ role: 'NURSE', status }));

        await expect(guard.canActivate(createHttpContext(authorizedRequest()))).rejects.toThrow(
            message
        );
    });
});
