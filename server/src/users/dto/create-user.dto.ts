import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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

export class CreateUserDto {
    @ApiProperty({
        description: 'Nome completo do usuário',
        example: 'Maria Silva Santos',
        minLength: 3,
    })
    @IsString()
    @MinLength(3, { message: 'Name must be at least 3 characters long' })
    name: string;

    @ApiProperty({
        description: 'CPF do usuário (apenas números)',
        example: '12345678900',
        minLength: 11,
        maxLength: 11,
    })
    @IsString()
    @Length(11, 11, { message: 'CPF must have exactly 11 characters' })
    cpf: string;

    @ApiProperty({
        description: 'Email do usuário para login e comunicação',
        example: 'maria.silva@example.com',
        format: 'email',
    })
    @IsEmail({}, { message: 'Email must be valid' })
    email: string;

    @ApiProperty({
        description: 'Telefone celular com DDD (apenas números)',
        example: '31999998888',
        minLength: 11,
        maxLength: 11,
    })
    @IsString()
    @Length(11, 11, { message: 'Phone must have exactly 11 digits' })
    phone: string;

    @ApiProperty({
        description: 'CEP do endereço (apenas números)',
        example: '30140071',
        minLength: 8,
        maxLength: 8,
    })
    @IsString()
    @Length(8, 8, { message: 'CEP must have exactly 8 digits' })
    cep: string;

    @ApiProperty({
        description: 'Nome da rua/avenida',
        example: 'Avenida Afonso Pena',
        minLength: 5,
    })
    @IsString()
    @MinLength(5, { message: 'Street must be at least 5 characters long' })
    street: string;

    @ApiProperty({
        description: 'Número do endereço',
        example: '1234',
        minLength: 1,
    })
    @ApiProperty({
        description: 'Bio da enfermeira',
    })
    @ValidateIf((obj: { role?: Roles }) => obj.role === 'NURSE')
    @IsOptional()
    @IsString()
    bio?: string;

    @IsString()
    @MinLength(1, { message: 'Number must be at least 1 character' })
    number: string;

    @ApiPropertyOptional({
        description: 'Complemento do endereço (apartamento, bloco, etc)',
        example: 'Apartamento 501',
    })
    @IsOptional()
    @IsString()
    complement?: string;

    @ApiProperty({
        description: 'Bairro do endereço',
        example: 'Centro',
        minLength: 3,
    })
    @IsString()
    @MinLength(3, { message: 'Neighborhood must be at least 3 characters long' })
    neighborhood: string;

    @ApiProperty({
        description: 'Cidade',
        example: 'Belo Horizonte',
        minLength: 3,
    })
    @IsString()
    @MinLength(3, { message: 'City must be at least 3 characters long' })
    city: string;

    @ApiProperty({
        description:
            'Senha com no mínimo 8 caracteres, contendo letras, números e caracteres especiais',
        example: 'Senha@123',
        minLength: 8,
        format: 'password',
    })
    @IsString()
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @Matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{8,}$/, {
        message: 'Password must contain at least 1 letter, 1 number, and 1 special character',
    })
    password: string;

    @ApiPropertyOptional({
        description:
            'Número do COREN (obrigatório apenas para enfermeiras). Formato: COREN-UF-XXXXX',
        example: 'COREN-MG-12345',
        pattern: '^COREN-[A-Z]{2}-\\d{4,6}$',
    })
    @ValidateIf((obj: { role?: Roles }) => obj.role === 'NURSE')
    @Matches(/^COREN-[A-Z]{2}-\d{4,6}$/, {
        message: 'Invalid COREN format. Expected: COREN-UF-XXXXX',
    })
    coren?: string;

    @ApiPropertyOptional({
        description: 'Data de nascimento (obrigatório apenas para pacientes). Formato: YYYY-MM-DD',
        example: '1990-05-15',
        format: 'date',
    })
    @ValidateIf((obj: { role?: Roles }) => obj.role === 'PATIENT')
    @IsDateString({}, { message: 'birthDate must be a valid date' })
    birthDate?: string;

    @ApiProperty({
        description: 'Tipo de perfil do usuário no sistema',
        enum: Roles,
        example: Roles.PATIENT,
    })
    @IsEnum(Roles, { message: 'Role must be NURSE, PATIENT, or ADMIN' })
    role: Roles;
}
