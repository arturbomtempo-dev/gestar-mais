import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class ResetPasswordDto {
    @IsString()
    @IsNotEmpty({ message: 'Token is required.' })
    token: string;

    @IsString()
    @MinLength(8, { message: 'Password must be at least 8 characters long.' })
    @Matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{8,}$/, {
        message: 'Password must contain at least 1 letter, 1 number, and 1 special character.',
    })
    newPassword: string;
}
