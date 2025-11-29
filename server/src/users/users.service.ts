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
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
    constructor(
        private prismaService: PrismaService,
        private mailService: MailService
    ) {}

    async create(
        createUserDto: CreateUserDto & { imageUrl?: string },
        options?: { createdBy?: 'nurse'; creatorName?: string }
    ) {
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

        // If created by a nurse and no password provided, generate a secure random password
        let generatedPassword: string | undefined = undefined;
        if (options?.createdBy === 'nurse' && !createUserDto.password) {
            generatedPassword = this.generateRandomPassword(12);
        }

        const passwordToHash = generatedPassword ?? (createUserDto.password as string | undefined);
        if (!passwordToHash) {
            throw new BadRequestException('Password is required');
        }

        const newUser = await this.prismaService.user.create({
            data: {
                ...createUserDto,
                password: bcrypt.hashSync(passwordToHash, 10),
                imageUrl: createUserDto.imageUrl,
                birthDate: createUserDto.birthDate ? new Date(createUserDto.birthDate) : undefined,
                status,
            },
        });

        try {
            if (options?.createdBy === 'nurse') {
                // Send a special email informing the patient that a nurse created the account and providing credentials
                await this.mailService.sendPatientCreatedByNurseEmail({
                    email: newUser.email,
                    patientName: newUser.name,
                    nurseName: options.creatorName || 'Enfermeira',
                    password: generatedPassword || createUserDto.password || '',
                });
            } else {
                await this.mailService.sendWelcomeEmail({
                    email: newUser.email,
                    name: newUser.name,
                    role: newUser.role,
                    userEmail: newUser.email,
                });
            }
        } catch (error) {
            console.error('Erro ao enviar e-mail de boas-vindas:', error);
        }

        return newUser;
    }

    private generateRandomPassword(length = 12): string {
        const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        const specials = '!@#$%^&*()-_=+[]{};:,.<>?';
        const all = letters + numbers + specials;

        // ensure at least one of each
        let password = '';
        password += letters[Math.floor(Math.random() * letters.length)];
        password += numbers[Math.floor(Math.random() * numbers.length)];
        password += specials[Math.floor(Math.random() * specials.length)];

        for (let i = password.length; i < length; i++) {
            password += all[Math.floor(Math.random() * all.length)];
        }

        // shuffle
        return password
            .split('')
            .sort(() => 0.5 - Math.random())
            .join('');
    }

    findAll() {
        return this.prismaService.user.findMany();
    }

    async findOne(id: string) {
        const user = await this.prismaService.user.findUnique({
            where: { id },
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
        });

        if (!user) return null;

        // Se for enfermeira, mapeia os serviços
        if (user.role === 'NURSE') {
            return {
                ...user,
                services: user.nurseServices?.map((ns) => ns.service) || [],
            };
        }

        return user;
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

    async update(user: User, updateUserDto: UpdateUserDto & { imageUrl?: string }): Promise<any> {
       
        const userEntity = Object.assign(new User(), user) as User;
        
        const id = userEntity.id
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
            userEntity.isNurse() &&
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

        if (userEntity.isPatient() && updateData.birthDate) {
            const birthDate = new Date(updateData.birthDate);
            const minBirthDate = new Date();
            minBirthDate.setFullYear(minBirthDate.getFullYear() - 10);

            if (birthDate > minBirthDate) {
                throw new BadRequestException('Patient must be at least 10 years old');
            }

            (updateData as any).birthDate = birthDate;
        }

        if (userEntity.isPatient() && updateData.coren) {
            throw new ForbiddenException('Patients cannot edit COREN');
        }

        if (userEntity.isNurse() && updateData.birthDate) {
            throw new ForbiddenException('Nurses cannot edit birth date');
        }

        if (!userEntity.isNurse() && updateData.bio) {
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
