import { Body, Controller, Post, Res, HttpStatus, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from './auth.guard';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    @ApiOperation({
        summary: 'Realizar login no sistema',
        description:
            'Autentica um usuário (paciente, enfermeira ou admin) usando email e senha. ' +
            'Retorna um token JWT armazenado em cookie HttpOnly para segurança.',
    })
    @ApiBody({
        type: LoginDto,
        examples: {
            paciente: {
                summary: 'Login como Paciente',
                value: {
                    email: 'paciente@example.com',
                    password: 'senha123',
                },
            },
            enfermeira: {
                summary: 'Login como Enfermeira',
                value: {
                    email: 'enfermeira@example.com',
                    password: 'senha123',
                },
            },
            admin: {
                summary: 'Login como Admin',
                value: {
                    email: 'admin@example.com',
                    password: 'senha123',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Login realizado com sucesso. Token JWT armazenado em cookie.',
        schema: {
            example: {
                message: 'Login successful',
            },
        },
    })
    @ApiResponse({
        status: 401,
        description: 'Credenciais inválidas (email ou senha incorretos).',
    })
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
    @ApiOperation({
        summary: 'Realizar logout do sistema',
        description: 'Remove o token JWT do cookie, encerrando a sessão do usuário.',
    })
    @ApiResponse({
        status: 200,
        description: 'Logout realizado com sucesso.',
        schema: {
            example: {
                message: 'Logout successful',
            },
        },
    })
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
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Obter dados do usuário autenticado',
        description:
            'Retorna informações do usuário logado baseado no token JWT. ' +
            'Útil para verificar se o usuário está autenticado e obter seus dados básicos.',
    })
    @ApiResponse({
        status: 200,
        description: 'Dados do usuário autenticado.',
        schema: {
            example: {
                name: 'Maria Silva',
                email: 'maria@example.com',
                role: 'PATIENT',
                sub: '123e4567-e89b-12d3-a456-426614174000',
            },
        },
    })
    @ApiResponse({
        status: 401,
        description: 'Não autenticado (token inválido ou ausente).',
    })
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
