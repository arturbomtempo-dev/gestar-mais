import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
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
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@ApiTags('Categorias')
@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Post()
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Criar categoria (Admin apenas)',
        description:
            'Cria uma nova categoria para organizar serviços de saúde. Apenas administradores podem criar categorias.',
    })
    @ApiBody({
        type: CreateCategoryDto,
        examples: {
            prenatal: {
                summary: 'Categoria Pré-Natal',
                value: {
                    name: 'Pré-Natal',
                },
            },
            postnatal: {
                summary: 'Categoria Pós-Natal',
                value: {
                    name: 'Pós-Natal',
                },
            },
            pediatria: {
                summary: 'Categoria Pediatria',
                value: {
                    name: 'Pediatria',
                },
            },
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Categoria criada com sucesso',
        schema: {
            example: {
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'Pré-Natal',
                createdAt: '2025-10-19T12:00:00.000Z',
                updatedAt: '2025-10-19T12:00:00.000Z',
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Dados inválidos' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem criar categorias' })
    create(@Body() createCategoryDto: CreateCategoryDto) {
        return this.categoriesService.create(createCategoryDto);
    }

    @Public()
    @Get()
    @ApiOperation({
        summary: 'Listar todas as categorias',
        description: 'Retorna todas as categorias cadastradas no sistema.',
    })
    @ApiResponse({ status: 200, description: 'Lista de categorias' })
    findAll() {
        return this.categoriesService.findAll();
    }

    @Public()
    @Get('with-services')
    @ApiOperation({
        summary: 'Listar categorias com serviços',
        description: 'Retorna todas as categorias com seus respectivos serviços associados.',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de categorias com serviços',
        schema: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                    name: { type: 'string', example: 'Pré-Natal' },
                    description: { type: 'string', example: 'Serviços relacionados ao pré-natal' },
                    services: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                id: { type: 'string' },
                                name: { type: 'string' },
                                description: { type: 'string' },
                            },
                        },
                    },
                },
            },
        },
    })
    findAllWithServices() {
        return this.categoriesService.findAllWithServices();
    }

    @Public()
    @Get(':id')
    @ApiOperation({
        summary: 'Buscar categoria por ID',
        description: 'Retorna os detalhes de uma categoria específica.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da categoria',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Dados da categoria' })
    @ApiResponse({ status: 404, description: 'Categoria não encontrada' })
    findOne(@Param('id') id: string) {
        return this.categoriesService.findOne(id);
    }

    @Public()
    @Get(':id/services')
    @ApiOperation({
        summary: 'Listar serviços de uma categoria',
        description: 'Retorna todos os serviços associados a uma categoria específica.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da categoria',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Lista de serviços da categoria' })
    @ApiResponse({ status: 404, description: 'Categoria não encontrada' })
    getServicesByCategory(@Param('id') id: string) {
        return this.categoriesService.getServicesByCategory(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Patch(':id')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Atualizar categoria (Admin apenas)',
        description:
            'Atualiza os dados de uma categoria existente. Apenas administradores podem atualizar categorias.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da categoria',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiBody({
        type: UpdateCategoryDto,
        examples: {
            atualizarNome: {
                summary: 'Atualizar nome da categoria',
                value: {
                    name: 'Pré-Natal e Gestação',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Categoria atualizada com sucesso',
        schema: {
            example: {
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'Pré-Natal e Gestação',
                updatedAt: '2025-10-19T13:00:00.000Z',
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Dados inválidos' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem atualizar categorias' })
    @ApiResponse({ status: 404, description: 'Categoria não encontrada' })
    update(@Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
        return this.categoriesService.update(id, updateCategoryDto);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Delete(':id')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Deletar categoria (Admin apenas)',
        description:
            'Remove uma categoria do sistema. Apenas administradores podem deletar categorias.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da categoria',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 204, description: 'Categoria deletada com sucesso' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem deletar categorias' })
    @ApiResponse({ status: 404, description: 'Categoria não encontrada' })
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: string) {
        return this.categoriesService.remove(id);
    }
}
