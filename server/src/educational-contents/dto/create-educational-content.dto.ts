import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
    IsArray,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    IsUUID,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateEducationalContentDto {
    @ApiProperty({
        description: 'Título do conteúdo educacional',
        example: 'Alimentação Saudável Durante a Gestação',
        minLength: 5,
        maxLength: 200,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(5)
    @MaxLength(200)
    title: string;

    @ApiProperty({
        description: 'IDs das categorias às quais o conteúdo pertence',
        example: ['123e4567-e89b-12d3-a456-426614174000', '223e4567-e89b-12d3-a456-426614174001'],
        type: [String],
        isArray: true,
    })
    @Transform(({ value }: { value: unknown }): unknown => {
        if (typeof value === 'string') {
            try {
                return JSON.parse(value) as unknown;
            } catch {
                return [value];
            }
        }
        return value;
    })
    @IsArray()
    @IsUUID('4', { each: true })
    @IsNotEmpty()
    categoryIds: string[];

    @ApiProperty({
        description: 'Descrição resumida do conteúdo educacional',
        example: 'Dicas essenciais sobre nutrição e alimentação balanceada para gestantes',
        minLength: 5,
        maxLength: 150,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(5)
    @MaxLength(150)
    description: string;

    @ApiProperty({
        description: 'Conteúdo completo do material educacional',
        example: 'Durante a gestação é fundamental manter uma alimentação equilibrada...',
        minLength: 150,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(150)
    content: string;

    @ApiPropertyOptional({
        description:
            'Links externos relevantes para complementar o conteúdo (vídeos, artigos, etc)',
        example: ['https://example.com/video-nutricao', 'https://example.com/artigo-saude'],
        type: [String],
        isArray: true,
    })
    @IsOptional()
    @Transform(({ value }: { value: unknown }): unknown => {
        if (typeof value === 'string') {
            try {
                return JSON.parse(value) as unknown;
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
