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

/**
 * DTO used when a nurse creates a patient. Password is optional here because
 * the backend will generate a secure password if none is provided.
 */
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

    // Password is optional for nurse-created accounts; service will generate one if missing
    @IsOptional()
    @IsString()
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @Matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{8,}$/, {
        message: 'Password must contain at least 1 letter, 1 number, and 1 special character',
    })
    password?: string;

    @ValidateIf((obj) => obj.role === 'NURSE')
    @Matches(/^COREN-[A-Z]{2}-\d{4,6}$/, {
        message: 'Invalid COREN format. Expected: COREN-UF-XXXXX',
    })
    coren?: string;

    @ValidateIf((obj) => obj.role === 'PATIENT')
    @IsDateString({}, { message: 'birthDate must be a valid date' })
    birthDate?: string;

    @IsOptional()
    @IsEnum(Roles, { message: 'Role must be NURSE, PATIENT, or ADMIN' })
    role?: Roles;

    @IsOptional()
    @ApiPropertyOptional({ description: 'Imagem de perfil (multipart/form-data)' })
    image?: any;
}
