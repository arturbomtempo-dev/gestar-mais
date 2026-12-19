import { ApiPropertyOptional } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import {
    IsDateString,
    IsEmail,
    IsEnum,
    IsOptional,
    IsString,
    Length,
    Matches,
    MinLength,
    ValidateIf,
} from 'class-validator';

export class CreateUserByNurseDto {
    @IsString()
    @MinLength(3, { message: 'Name must be at least 3 characters long' })
    name: string;

    @IsString()
    @Length(11, 11, { message: 'CPF must have exactly 11 characters' })
    cpf: string;

    @IsEmail({}, { message: 'Email must be valid' })
    email: string;

    @IsString()
    @Length(11, 11, { message: 'Phone must have exactly 11 digits' })
    phone: string;

    @IsString()
    @Length(8, 8, { message: 'CEP must have exactly 8 digits' })
    cep: string;

    @IsString()
    @MinLength(5, { message: 'Street must be at least 5 characters long' })
    street: string;

    @IsString()
    @MinLength(1, { message: 'Number must be at least 1 character' })
    number: string;

    @IsOptional()
    @IsString()
    complement?: string;

    @IsString()
    @MinLength(3, { message: 'Neighborhood must be at least 3 characters long' })
    neighborhood: string;

    @IsString()
    @MinLength(3, { message: 'City must be at least 3 characters long' })
    city: string;

    @IsOptional()
    @IsString()
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @Matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{8,}$/, {
        message: 'Password must contain at least 1 letter, 1 number, and 1 special character',
    })
    password?: string;

    @ValidateIf((obj: { role?: Roles }) => obj.role === 'NURSE')
    @Matches(/^COREN-[A-Z]{2}-\d{4,6}$/, {
        message: 'Invalid COREN format. Expected: COREN-UF-XXXXX',
    })
    coren?: string;

    @ValidateIf((obj: { role?: Roles }) => obj.role === 'PATIENT')
    @IsDateString({}, { message: 'birthDate must be a valid date' })
    birthDate?: string;

    @IsOptional()
    @IsEnum(Roles, { message: 'Role must be NURSE, PATIENT, or ADMIN' })
    role?: Roles;

    @IsOptional()
    @ApiPropertyOptional({ description: 'Imagem de perfil (multipart/form-data)' })
    image?: any;
}
