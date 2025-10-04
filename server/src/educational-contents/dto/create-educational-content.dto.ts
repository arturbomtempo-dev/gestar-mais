import { Transform, Type } from 'class-transformer';
import {
    IsArray,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    IsUUID,
    MaxLength,
    MinLength,
    ValidateNested,
} from 'class-validator';

export class CreateEducationalContentDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(5)
    @MaxLength(200)
    title: string;

    @IsString()
    @IsNotEmpty()
    @IsUUID()
    categoryId: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(5)
    @MaxLength(150)
    description: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(150)
    content: string;

    @IsOptional()
    @Transform(({ value }) => {
        if (typeof value === 'string') {
            try {
                return JSON.parse(value);
            } catch {
                return undefined;
            }
        }
        return value;
    })
    @IsArray()
    @IsString({ each: true })
    @IsUrl(undefined, { each: true })
    links?: string[];
}
