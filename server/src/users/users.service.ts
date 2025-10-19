import {
    BadRequestException,
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UsersService {
    constructor(private prismaService: PrismaService) {}

    create(createUserDto: CreateUserDto & { imageUrl?: string }) {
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

        return this.prismaService.user.create({
            data: {
                ...createUserDto,
                password: bcrypt.hashSync(createUserDto.password, 10),
                imageUrl: createUserDto.imageUrl,
                birthDate: createUserDto.birthDate ? new Date(createUserDto.birthDate) : undefined,
            },
        });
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
        return this.prismaService.user.findMany({
            where: { role: 'NURSE' },
        });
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
            throw new BadRequestException('Patients cannot edit COREN');
        }

        if (this.isNurse(existingUser) && updateData.birthDate) {
            throw new BadRequestException('Nurses cannot edit birth date');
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
}
