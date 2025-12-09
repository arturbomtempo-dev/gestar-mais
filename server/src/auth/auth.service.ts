import {
    BadRequestException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
    constructor(
        private jwtService: JwtService,
        private prismaService: PrismaService,
        private mailService: MailService
    ) {}

    async login(loginDto: LoginDto) {
        const user = await this.prismaService.user.findUnique({
            where: { email: loginDto.email },
        });

        if (!user) {
            throw new Error('Invalid Credentials.');
        }

        const isPasswordValid = bcrypt.compareSync(loginDto.password, user.password);

        if (!isPasswordValid) {
            throw new Error('Invalid Credentials.');
        }

        if (user.role === 'NURSE' && user.status !== 'APPROVED') {
            if (user.status === 'DEACTIVATED') {
                throw new UnauthorizedException(
                    'Your account has been deactivated. Please contact support at contato.gestarmais@gmail.com to reactivate your account.'
                );
            } else if (user.status === 'PENDING') {
                throw new UnauthorizedException(
                    'Your account is pending approval. Please wait for an administrator to approve your registration.'
                );
            } else if (user.status === 'REJECTED') {
                throw new UnauthorizedException(
                    'Your account has been rejected. Please contact support for more information.'
                );
            }
        }

        const token = this.jwtService.sign({
            name: user.name,
            email: user.email,
            role: user.role,
            sub: user.id,
        });

        return {
            access_token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        };
    }

    async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{ message: string }> {
        const { email } = forgotPasswordDto;

        const user = await this.prismaService.user.findUnique({
            where: { email },
        });

        if (!user) {
            return {
                message:
                    'If the email exists, you will receive instructions to reset your password.',
            };
        }

        await this.prismaService.passwordReset.updateMany({
            where: {
                userId: user.id,
                used: false,
            },
            data: {
                used: true,
            },
        });

        const resetToken = randomBytes(64).toString('hex');

        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 15);

        await this.prismaService.passwordReset.create({
            data: {
                userId: user.id,
                token: resetToken,
                expiresAt,
            },
        });

        try {
            await this.mailService.sendPasswordResetEmail({
                email: user.email,
                name: user.name,
                token: resetToken,
            });
        } catch (error) {
            console.error('Error sending password reset email:', error);
            throw new BadRequestException('Error sending password reset email. Please try again.');
        }

        return {
            message: 'If the email exists, you will receive instructions to reset your password.',
        };
    }

    async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{ message: string }> {
        const { token, newPassword } = resetPasswordDto;

        const passwordReset = await this.prismaService.passwordReset.findUnique({
            where: { token },
            include: { user: true },
        });

        if (!passwordReset) {
            throw new BadRequestException('Invalid or expired token.');
        }

        if (passwordReset.used) {
            throw new BadRequestException(
                'This link has already been used. Please request a new password reset link.'
            );
        }

        if (new Date() > passwordReset.expiresAt) {
            throw new BadRequestException(
                'This link has expired. Please request a new password reset link.'
            );
        }

        const hashedPassword = bcrypt.hashSync(newPassword, 10);

        await this.prismaService.user.update({
            where: { id: passwordReset.userId },
            data: { password: hashedPassword },
        });

        await this.prismaService.passwordReset.update({
            where: { id: passwordReset.id },
            data: { used: true },
        });

        await this.prismaService.passwordReset.updateMany({
            where: {
                userId: passwordReset.userId,
                used: false,
            },
            data: { used: true },
        });

        return { message: 'Password reset successfully! You can now log in.' };
    }
}
