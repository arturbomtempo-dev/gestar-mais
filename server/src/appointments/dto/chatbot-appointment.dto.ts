import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class ChatbotAppointmentDto {
    @ApiProperty({
        description: 'E-mail da paciente',
        example: 'paciente@example.com',
    })
    @IsEmail({}, { message: 'Invalid email' })
    @IsNotEmpty({ message: 'Email is required' })
    email: string;

    @ApiProperty({
        description: 'CPF da paciente (apenas números, 11 dígitos)',
        example: '12345678900',
        minLength: 11,
        maxLength: 11,
    })
    @IsString({ message: 'CPF must be a string' })
    @IsNotEmpty({ message: 'CPF is required' })
    @Length(11, 11, { message: 'CPF must have exactly 11 digits' })
    @Matches(/^[0-9]{11}$/, { message: 'CPF must contain only digits' })
    cpf: string;
}
