import { Reflector } from '@nestjs/core';
import { Roles } from '@prisma/client';
import { createHandler, createHttpContext } from 'src/testing/execution-context';
import { buildUser } from 'src/testing/fixtures';
import { RequiredRoles } from '../required-roles.decorator';
import { RoleGuard } from './role.guard';

describe('RoleGuard', () => {
    const guard = new RoleGuard(new Reflector());

    function createNurseOnlyHandler() {
        const handler = createHandler();
        RequiredRoles(Roles.NURSE)(handler);
        return handler;
    }

    it('allows routes without required roles', () => {
        const context = createHttpContext({ user: buildUser() });

        expect(guard.canActivate(context)).toBe(true);
    });

    it('allows users with a required role', () => {
        const context = createHttpContext(
            { user: buildUser({ role: Roles.NURSE }) },
            createNurseOnlyHandler()
        );

        expect(guard.canActivate(context)).toBe(true);
    });

    it('denies users without a required role', () => {
        const context = createHttpContext(
            { user: buildUser({ role: Roles.PATIENT }) },
            createNurseOnlyHandler()
        );

        expect(guard.canActivate(context)).toBe(false);
    });

    it('always allows admins', () => {
        const context = createHttpContext(
            { user: buildUser({ role: Roles.ADMIN }) },
            createNurseOnlyHandler()
        );

        expect(guard.canActivate(context)).toBe(true);
    });
});
