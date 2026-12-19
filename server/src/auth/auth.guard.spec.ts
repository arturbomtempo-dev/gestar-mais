import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
    it('should be defined', () => {
        expect(new AuthGuard({} as JwtService, {} as PrismaService, new Reflector())).toBeDefined();
    });
});
