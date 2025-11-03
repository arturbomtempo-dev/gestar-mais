import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Roles } from '@prisma/client';
import type { Request } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private jwtService: JwtService,
        private prismaService: PrismaService,
        private reflector: Reflector
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (isPublic) {
            return true;
        }

        const request: Request = context.switchToHttp().getRequest();

        let token = request.cookies?.access_token;

        if (!token) {
            token = request.headers['authorization']?.split(' ')[1];
        }

        if (!token) {
            throw new UnauthorizedException('No token provided.');
        }

        try {
            const payload = this.jwtService.verify<{
                name: string;
                email: string;
                role: Roles;
                sub: string;
            }>(token, {
                algorithms: ['HS256'],
            });

            const user = await this.prismaService.user.findUnique({
                where: { id: payload.sub },
            });

            if (!user) {
                throw new UnauthorizedException('User not found.');
            }

            if (user.role === 'NURSE' && user.status === 'DEACTIVATED') {
                throw new UnauthorizedException(
                    'Your account has been deactivated. Please contact support to reactivate your account.'
                );
            }

            if (user.role === 'NURSE' && user.status !== 'APPROVED') {
                throw new UnauthorizedException(
                    'Your account is pending approval. Please wait for an administrator to approve your registration.'
                );
            }

            request.user = user;

            return true;
        } catch (error) {
            console.error(error);
            throw new UnauthorizedException('Invalid token', { cause: error });
        }

        return true;
    }
}
