import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class OwnershipGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const ownershipParam = this.reflector.get<string>('ownership', context.getHandler());

        if (!ownershipParam) {
            return true;
        }

        const request: Request = context.switchToHttp().getRequest();
        const authUser = request.user;

        if (authUser?.role === 'ADMIN') {
            return true;
        }

        const body = request.body as Record<string, string | undefined> | undefined;
        const resourceOwnerId = request.params[ownershipParam] || body?.[ownershipParam];

        if (!resourceOwnerId) {
            throw new ForbiddenException('Resource owner ID not found.');
        }

        if (authUser?.id !== resourceOwnerId) {
            throw new ForbiddenException('You can only modify your own resources.');
        }

        return true;
    }
}
