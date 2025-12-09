import { Body, Controller, Get, HttpStatus, Post, Request, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Public } from './public.decorator';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Public()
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
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 24 * 60 * 60 * 1000,
            path: '/',
        });

        return res.status(HttpStatus.OK).json({
            message: 'Login successful',
        });
    }

    @Public()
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
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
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

    @Public()
    @Post('forgot-password')
    @ApiOperation({
        summary: 'Solicitar redefinição de senha',
        description:
            'Envia um e-mail com link para redefinição de senha. ' +
            'O link contém um token único que expira em 15 minutos e só pode ser usado uma vez. ' +
            'Por segurança, sempre retorna sucesso mesmo se o e-mail não estiver cadastrado, ' +
            'evitando que atacantes identifiquem e-mails válidos no sistema.',
    })
    @ApiBody({
        type: ForgotPasswordDto,
        examples: {
            paciente: {
                summary: 'Paciente esqueceu a senha',
                value: {
                    email: 'paciente@example.com',
                },
            },
            enfermeira: {
                summary: 'Enfermeira esqueceu a senha',
                value: {
                    email: 'enfermeira@example.com',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Solicitação processada com sucesso. E-mail enviado se o endereço existir.',
        schema: {
            example: {
                message:
                    'If the email exists, you will receive instructions to reset your password.',
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'E-mail inválido ou erro ao enviar e-mail.',
    })
    async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
        return this.authService.forgotPassword(forgotPasswordDto);
    }

    @Public()
    @Post('reset-password')
    @ApiOperation({
        summary: 'Redefinir senha com token',
        description:
            'Redefine a senha do usuário usando o token recebido por e-mail. ' +
            'O token é validado para garantir que não expirou (15 minutos) e não foi usado anteriormente. ' +
            'Após a redefinição bem-sucedida, a senha é atualizada com hash bcrypt e o token é marcado como usado.',
    })
    @ApiBody({
        type: ResetPasswordDto,
        examples: {
            exemplo: {
                summary: 'Redefinir senha',
                value: {
                    token: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6',
                    newPassword: 'minhaNovaSenh@123',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Senha redefinida com sucesso.',
        schema: {
            example: {
                message: 'Password reset successfully! You can now log in.',
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Token inválido, expirado ou já utilizado.',
    })
    async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
        return this.authService.resetPassword(resetPasswordDto);
    }
}
