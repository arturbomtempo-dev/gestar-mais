import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
    constructor(
        private prismaService: PrismaService,
        private mailService: MailService
    ) {}

    async create(createUserDto: CreateUserDto & { imageUrl?: string }) {
        if ((createUserDto as any).bio !== undefined && createUserDto.role !== 'NURSE') {
            throw new ForbiddenException('Only users with role NURSE can have a bio');
        }

        if (createUserDto.role === 'PATIENT' && createUserDto.birthDate) {
            const birthDate = new Date(createUserDto.birthDate);

            if (isNaN(birthDate.getTime())) {
                throw new BadRequestException('birthDate must be a valid date');
            }

            const minBirthDate = new Date();
            minBirthDate.setFullYear(minBirthDate.getFullYear() - 10);

            if (birthDate > minBirthDate) {
                throw new BadRequestException('Patient must be at least 10 years old');
            }
        }

        const status = createUserDto.role === 'NURSE' ? 'PENDING' : 'APPROVED';

        const newUser = await this.prismaService.user.create({
            data: {
                ...createUserDto,
                password: bcrypt.hashSync(createUserDto.password, 10),
                imageUrl: createUserDto.imageUrl,
                birthDate: createUserDto.birthDate ? new Date(createUserDto.birthDate) : undefined,
                status,
            },
        });

        try {
            await this.mailService.sendWelcomeEmail({
                email: newUser.email,
                name: newUser.name,
                role: newUser.role,
                userEmail: newUser.email,
            });
        } catch (error) {
            console.error('Erro ao enviar e-mail de boas-vindas:', error);
        }

        return newUser;
    }

    findAll() {
        return this.prismaService.user.findMany();
    }

    findOne(id: string) {
        return this.prismaService.user.findUnique({
            where: { id },
        });
    }

    findAllNurses() {
        return this.prismaService.user
            .findMany({
                where: {
                    role: 'NURSE',
                    status: { not: 'DEACTIVATED' },
                },
                include: {
                    nurseServices: {
                        include: {
                            service: {
                                select: {
                                    id: true,
                                    title: true,
                                    description: true,
                                    value: true,
                                    imageUrl: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            })
            .then((nurses) =>
                nurses.map((n) => ({
                    id: n.id,
                    name: n.name,
                    email: n.email,
                    cpf: n.cpf,
                    phone: n.phone,
                    cep: n.cep,
                    street: n.street,
                    number: n.number,
                    complement: n.complement,
                    neighborhood: n.neighborhood,
                    city: n.city,
                    role: n.role,
                    status: n.status,
                    coren: n.coren,
                    birthDate: n.birthDate,
                    imageUrl: n.imageUrl,
                    bio: n.bio,
                    services: n.nurseServices?.map((ns) => ns.service) || [],
                    createdAt: n.createdAt,
                    updatedAt: n.updatedAt,
                }))
            );
    }

    async update(id: string, updateUserDto: UpdateUserDto & { imageUrl?: string }): Promise<any> {
        const existingUser = await this.prismaService.user.findUnique({
            where: { id },
        });

        if (!existingUser) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        const updateData = { ...updateUserDto };

        if (updateUserDto.imageUrl) {
            (updateData as any).imageUrl = updateUserDto.imageUrl;
        }

        if (updateData.email && updateData.email !== existingUser.email) {
            const emailExists = await this.prismaService.user.findUnique({
                where: { email: updateData.email },
            });
            if (emailExists) {
                throw new ConflictException('Email already in use');
            }
        }

        if (updateData.cpf && updateData.cpf !== existingUser.cpf) {
            const cpfExists = await this.prismaService.user.findUnique({
                where: { cpf: updateData.cpf },
            });
            if (cpfExists) {
                throw new ConflictException('CPF already in use');
            }
        }

        if (
            this.isNurse(existingUser) &&
            updateData.coren &&
            updateData.coren !== existingUser.coren
        ) {
            const corenExists = await this.prismaService.user.findFirst({
                where: {
                    coren: updateData.coren,
                    NOT: { id },
                },
            });
            if (corenExists) {
                throw new ConflictException('COREN already in use');
            }
        }

        if (this.isPatient(existingUser) && updateData.birthDate) {
            const birthDate = new Date(updateData.birthDate);
            const minBirthDate = new Date();
            minBirthDate.setFullYear(minBirthDate.getFullYear() - 10);

            if (birthDate > minBirthDate) {
                throw new BadRequestException('Patient must be at least 10 years old');
            }

            (updateData as any).birthDate = birthDate;
        }

        if (this.isPatient(existingUser) && updateData.coren) {
            throw new ForbiddenException('Patients cannot edit COREN');
        }

        if (this.isNurse(existingUser) && updateData.birthDate) {
            throw new ForbiddenException('Nurses cannot edit birth date');
        }

        if (!this.isNurse(existingUser) && updateData.bio) {
            throw new ForbiddenException('Only nurses can have bio');
        }

        if (updateData.password) {
            (updateData as any).password = bcrypt.hashSync(updateData.password, 10);
        }

        try {
            const updatedUser = await this.prismaService.user.update({
                where: { id },
                data: {
                    ...updateData,
                    updatedAt: new Date(),
                },
            });

            const { password: _, ...userWithoutPassword } = updatedUser;
            return userWithoutPassword;
        } catch (error) {
            throw error;
        }
    }

    async remove(id: string): Promise<void> {
        const existingUser = await this.prismaService.user.findUnique({
            where: { id },
        });

        if (!existingUser) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        await this.prismaService.user.delete({
            where: { id },
        });
    }

    private isPatient(user: any): boolean {
        return user?.role === 'PATIENT';
    }

    private isNurse(user: any): boolean {
        return user?.role === 'NURSE';
    }

    async getAllNurses() {
        return this.prismaService.user.findMany({
            where: { role: 'NURSE' },
            select: {
                id: true,
                name: true,
                email: true,
                cpf: true,
                phone: true,
                cep: true,
                street: true,
                number: true,
                complement: true,
                neighborhood: true,
                city: true,
                role: true,
                coren: true,
                birthDate: true,
                imageUrl: true,
                bio: true,
                status: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async approveNurse(id: string) {
        const nurse = await this.prismaService.user.findUnique({
            where: { id },
        });

        if (!nurse) {
            throw new NotFoundException(`Nurse with ID ${id} not found.`);
        }

        if (nurse.role !== 'NURSE') {
            throw new BadRequestException('User is not a nurse.');
        }

        const updatedNurse = await this.prismaService.user.update({
            where: { id },
            data: { status: 'APPROVED' },
        });

        try {
            await this.mailService.sendNurseApprovalEmail({
                email: updatedNurse.email,
                name: updatedNurse.name,
            });
        } catch (error) {
            console.error('Erro ao enviar e-mail de aprovação:', error);
        }

        const { password: _, ...nurseWithoutPassword } = updatedNurse;
        return nurseWithoutPassword;
    }

    async rejectNurse(id: string) {
        const nurse = await this.prismaService.user.findUnique({
            where: { id },
        });

        if (!nurse) {
            throw new NotFoundException(`Nurse with ID ${id} not found`);
        }

        if (nurse.role !== 'NURSE') {
            throw new BadRequestException('User is not a nurse');
        }

        const updatedNurse = await this.prismaService.user.update({
            where: { id },
            data: { status: 'REJECTED' },
        });

        try {
            await this.mailService.sendNurseRejectionEmail({
                email: updatedNurse.email,
                name: updatedNurse.name,
            });
        } catch (error) {
            console.error('Erro ao enviar e-mail de rejeição:', error);
        }

        const { password: _, ...nurseWithoutPassword } = updatedNurse;
        return nurseWithoutPassword;
    }

    async deactivateNurse(id: string) {
        const nurse = await this.prismaService.user.findUnique({
            where: { id },
        });

        if (!nurse) {
            throw new NotFoundException(`Nurse with ID ${id} not found`);
        }

        if (nurse.role !== 'NURSE') {
            throw new BadRequestException('User is not a nurse');
        }

        if (nurse.status === 'DEACTIVATED') {
            throw new BadRequestException('Nurse is already deactivated');
        }

        const updatedNurse = await this.prismaService.user.update({
            where: { id },
            data: { status: 'DEACTIVATED' },
        });

        try {
            await this.mailService.sendNurseDeactivationEmail({
                email: updatedNurse.email,
                name: updatedNurse.name,
            });
        } catch (error) {
            console.error('Erro ao enviar e-mail de desassociação:', error);
        }

        const { password: _, ...nurseWithoutPassword } = updatedNurse;
        return nurseWithoutPassword;
    }
}
