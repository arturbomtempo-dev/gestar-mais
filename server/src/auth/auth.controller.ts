import { Body, Controller, Post, Res, HttpStatus, Get, UseGuards, Request } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    async login(@Body() loginDto: LoginDto, @Res() res: Response) {
        const result = await this.authService.login(loginDto);

        res.cookie('access_token', result.access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000,
            path: '/',
        });

        return res.status(HttpStatus.OK).json({
            message: 'Login successful',
        });
    }

    @Post('logout')
    logout(@Res() res: Response) {
        res.clearCookie('access_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/',
        });

        return res.status(HttpStatus.OK).json({
            message: 'Logout successful',
        });
    }

    @Get('me')
    @UseGuards(AuthGuard)
    me(@Request() req: any) {
        const user = req.user;

        if (!user) {
            return {
                authenticated: false,
            };
        }

        return {
            name: user.name,
            email: user.email,
            role: user.role,
            sub: user.id,
        };
    }
}
