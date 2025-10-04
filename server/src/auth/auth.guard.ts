import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Roles } from '@prisma/client';
import type { Request } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private jwtService: JwtService,
        private prismaService: PrismaService
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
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

            request.user = user;

            return true;
        } catch (error) {
            console.error(error);
            throw new UnauthorizedException('Invalid token', { cause: error });
        }

        return true;
    }
}
