import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Req,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
    ApiBearerAuth,
    ApiBody,
    ApiConsumes,
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { Public } from '../auth/public.decorator';
import { RequiredRoles } from '../auth/required-roles.decorator';
import { RoleGuard } from '../auth/role/role.guard';
import { multerConfig } from '../upload/multer.config';
import { CreateEducationalContentDto } from './dto/create-educational-content.dto';
import { UpdateEducationalContentDto } from './dto/update-educational-content.dto';
import { EducationalContentsService } from './educational-contents.service';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@ApiTags('Conteúdos Educacionais')
@Controller('educational-contents')
export class EducationalContentsController {
    constructor(private readonly educationalContentsService: EducationalContentsService) {}

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Post()
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Criar conteúdo educacional (Enfermeiras e Admins)',
        description:
            'Cria um novo conteúdo educacional com imagem opcional. Enfermeiras e administradores podem criar conteúdos.',
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Dados do conteúdo educacional com imagem opcional',
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', example: 'Alimentação na Gestação' },
                content: {
                    type: 'string',
                    example: 'Dicas de alimentação saudável durante a gestação...',
                },
                categoryIds: {
                    type: 'array',
                    items: { type: 'string' },
                    example: [
                        '123e4567-e89b-12d3-a456-426614174000',
                        '223e4567-e89b-12d3-a456-426614174001',
                    ],
                },
                image: { type: 'string', format: 'binary' },
            },
            required: ['title', 'content', 'categoryIds'],
        },
    })
    @ApiResponse({ status: 201, description: 'Conteúdo criado com sucesso' })
    @ApiResponse({ status: 403, description: 'Apenas enfermeiras e admins podem criar conteúdos' })
    @UseInterceptors(FileInterceptor('image', multerConfig))
    create(
        @Req() req: AuthenticatedRequest,
        @Body() createEducationalContentDto: CreateEducationalContentDto,
        @UploadedFile() image?: Express.Multer.File
    ) {
        const userId = req.user.id;
        return this.educationalContentsService.create(createEducationalContentDto, userId, image);
    }

    @Public()
    @Get()
    @ApiOperation({
        summary: 'Listar todos os conteúdos educacionais',
        description: 'Retorna todos os conteúdos educacionais cadastrados no sistema.',
    })
    @ApiResponse({ status: 200, description: 'Lista de conteúdos educacionais' })
    findAll() {
        return this.educationalContentsService.findAll();
    }

    @Public()
    @Get('category/:categoryId')
    @ApiOperation({
        summary: 'Listar conteúdos por categoria',
        description: 'Retorna todos os conteúdos educacionais de uma categoria específica.',
    })
    @ApiParam({
        name: 'categoryId',
        description: 'ID da categoria',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Lista de conteúdos da categoria' })
    @ApiResponse({ status: 404, description: 'Categoria não encontrada' })
    findByCategory(@Param('categoryId', ParseUUIDPipe) categoryId: string) {
        return this.educationalContentsService.findByCategory(categoryId);
    }

    @Public()
    @Get(':id')
    @ApiOperation({
        summary: 'Buscar conteúdo por ID',
        description: 'Retorna os detalhes de um conteúdo educacional específico.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do conteúdo',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Dados do conteúdo educacional' })
    @ApiResponse({ status: 404, description: 'Conteúdo não encontrado' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.educationalContentsService.findOne(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Patch(':id')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Atualizar conteúdo educacional',
        description:
            'Atualiza um conteúdo educacional. Enfermeiras só podem editar seus próprios conteúdos. Admins podem editar qualquer conteúdo.',
    })
    @ApiConsumes('multipart/form-data')
    @ApiParam({
        name: 'id',
        description: 'ID do conteúdo',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiBody({
        description: 'Campos a serem atualizados (todos opcionais)',
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', example: 'Alimentação na Gestação - Atualizado' },
                content: { type: 'string', example: 'Dicas atualizadas sobre alimentação...' },
                categoryIds: {
                    type: 'array',
                    items: { type: 'string' },
                    example: [
                        '123e4567-e89b-12d3-a456-426614174000',
                        '223e4567-e89b-12d3-a456-426614174001',
                    ],
                },
                image: { type: 'string', format: 'binary' },
            },
        },
    })
    @ApiResponse({ status: 200, description: 'Conteúdo atualizado com sucesso' })
    @ApiResponse({
        status: 403,
        description: 'Você só pode editar seus próprios conteúdos (ou ser admin)',
    })
    @ApiResponse({ status: 404, description: 'Conteúdo não encontrado' })
    @UseInterceptors(FileInterceptor('image', multerConfig))
    update(
        @Req() req: AuthenticatedRequest,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateEducationalContentDto: UpdateEducationalContentDto,
        @UploadedFile() image?: Express.Multer.File
    ) {
        const user = req.user;
        return this.educationalContentsService.update(id, updateEducationalContentDto, user, image);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Delete(':id')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Deletar conteúdo educacional',
        description:
            'Remove um conteúdo educacional. Enfermeiras só podem deletar seus próprios conteúdos. Admins podem deletar qualquer conteúdo.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do conteúdo',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Conteúdo deletado com sucesso' })
    @ApiResponse({
        status: 403,
        description: 'Você só pode deletar seus próprios conteúdos (ou ser admin)',
    })
    @ApiResponse({ status: 404, description: 'Conteúdo não encontrado' })
    remove(@Req() req: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string) {
        const user = req.user;
        return this.educationalContentsService.remove(id, user);
    }
}
