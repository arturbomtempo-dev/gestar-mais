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
    Request,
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
import { UploadService } from '../upload/upload.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServicesService } from './services.service';

@ApiTags('Serviços')
@Controller('services')
export class ServicesController {
    constructor(
        private readonly servicesService: ServicesService,
        private readonly uploadService: UploadService
    ) {}

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Post()
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Criar novo serviço (Admin apenas)',
        description:
            'Cria um novo serviço de saúde com imagem opcional. Apenas administradores podem criar serviços.',
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Dados do serviço com imagem opcional',
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', example: 'Consulta Pré-Natal' },
                description: {
                    type: 'string',
                    example:
                        'Acompanhamento completo de gestantes com orientações sobre saúde e bem-estar',
                },
                value: { type: 'number', example: 150.0 },
                modality: {
                    type: 'string',
                    enum: ['PRESENCIAL', 'HIBRIDO', 'ONLINE'],
                    example: 'PRESENCIAL',
                },
                duration: { type: 'number', example: 60 },
                active: { type: 'boolean', example: true },
                prerequisite: { type: 'string', example: 'Trazer exames anteriores' },
                image: { type: 'string', format: 'binary' },
            },
            required: ['title', 'description', 'value', 'modality', 'duration'],
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Serviço criado com sucesso',
        schema: {
            example: {
                id: '123e4567-e89b-12d3-a456-426614174000',
                title: 'Consulta Pré-Natal',
                description: 'Acompanhamento completo de gestantes',
                value: 150.0,
                modality: 'PRESENCIAL',
                duration: 60,
                active: true,
                imageUrl: 'https://example.com/image.jpg',
                createdAt: '2025-10-19T12:00:00.000Z',
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Dados inválidos' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem criar serviços' })
    @UseInterceptors(FileInterceptor('image', multerConfig))
    async create(
        @Body() createServiceDto: CreateServiceDto,
        @UploadedFile() file?: Express.Multer.File
    ) {
        let imageUrl: string | undefined;

        if (file) {
            imageUrl = await this.uploadService.uploadImage(file);
        }

        return this.servicesService.create({
            ...createServiceDto,
            imageUrl,
        });
    }

    @Public()
    @Get()
    @ApiOperation({
        summary: 'Listar todos os serviços',
        description: 'Retorna todos os serviços cadastrados no sistema (ativos e inativos).',
    })
    @ApiResponse({ status: 200, description: 'Lista de serviços' })
    findAll() {
        return this.servicesService.findAll();
    }

    @Public()
    @Get('active')
    @ApiOperation({
        summary: 'Listar serviços ativos',
        description: 'Retorna apenas os serviços ativos (disponíveis para agendamento).',
    })
    @ApiResponse({ status: 200, description: 'Lista de serviços ativos' })
    findAllActive() {
        return this.servicesService.findAllActive();
    }

    @Public()
    @Get(':id')
    @ApiOperation({
        summary: 'Buscar serviço por ID',
        description: 'Retorna os detalhes de um serviço específico.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Dados do serviço' })
    @ApiResponse({ status: 404, description: 'Serviço não encontrado' })
    findOne(@Param('id') id: string) {
        return this.servicesService.findOne(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Patch(':id')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Atualizar serviço (Admin apenas)',
        description:
            'Atualiza os dados de um serviço existente. Apenas administradores podem atualizar serviços.',
    })
    @ApiConsumes('multipart/form-data')
    @ApiParam({
        name: 'id',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiBody({
        description: 'Campos a serem atualizados (todos opcionais)',
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', example: 'Consulta Pré-Natal Completa' },
                description: { type: 'string', example: 'Acompanhamento completo de gestantes' },
                value: { type: 'number', example: 200.0 },
                modality: {
                    type: 'string',
                    enum: ['PRESENCIAL', 'HIBRIDO', 'ONLINE'],
                    example: 'HIBRIDO',
                },
                duration: { type: 'number', example: 90 },
                active: { type: 'boolean', example: true },
                prerequisite: { type: 'string', example: 'Trazer ultrassom recente' },
                image: { type: 'string', format: 'binary' },
            },
        },
    })
    @ApiResponse({ status: 200, description: 'Serviço atualizado com sucesso' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem atualizar serviços' })
    @ApiResponse({ status: 404, description: 'Serviço não encontrado' })
    @UseInterceptors(FileInterceptor('image', multerConfig))
    async update(
        @Param('id') id: string,
        @Body() updateServiceDto: UpdateServiceDto,
        @UploadedFile() file?: Express.Multer.File
    ) {
        let imageUrl: string | undefined;
        if (file) {
            imageUrl = await this.uploadService.uploadImage(file);
        }

        const updateData = imageUrl ? { ...updateServiceDto, imageUrl } : updateServiceDto;
        return this.servicesService.update(id, updateData);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Delete(':id')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Deletar serviço (Admin apenas)',
        description: 'Remove um serviço do sistema. Apenas administradores podem deletar serviços.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 204, description: 'Serviço deletado com sucesso' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem deletar serviços' })
    @ApiResponse({ status: 404, description: 'Serviço não encontrado' })
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: string) {
        return this.servicesService.remove(id);
    }

    @Public()
    @Get(':serviceId/nurses')
    @ApiOperation({
        summary: 'Listar enfermeiras que prestam um serviço',
        description: 'Retorna todas as enfermeiras associadas a um serviço específico.',
    })
    @ApiParam({
        name: 'serviceId',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de enfermeiras',
        schema: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                    name: { type: 'string', example: 'Joana Santos' },
                    email: { type: 'string', example: 'joana@example.com' },
                },
            },
        },
    })
    @ApiResponse({ status: 404, description: 'Serviço não encontrado' })
    getNursesByService(@Param('serviceId') serviceId: string) {
        return this.servicesService.getNursesByService(serviceId);
    }

    @Public()
    @Get(':serviceId/categories')
    @ApiOperation({
        summary: 'Listar categorias de um serviço',
        description: 'Retorna todas as categorias associadas a um serviço específico.',
    })
    @ApiParam({
        name: 'serviceId',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Lista de categorias' })
    @ApiResponse({ status: 404, description: 'Serviço não encontrado' })
    getCategoriesByService(@Param('serviceId') serviceId: string) {
        return this.servicesService.getCategoriesByService(serviceId);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN, Roles.NURSE)
    @Post(':serviceId/nurses/:nurseId')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Associar enfermeira a serviço',
        description:
            'Cria uma associação entre uma enfermeira e um serviço. Enfermeiras podem se associar a serviços e admins podem associar qualquer enfermeira.',
    })
    @ApiParam({
        name: 'serviceId',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiParam({
        name: 'nurseId',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174001',
    })
    @ApiResponse({ status: 201, description: 'Associação criada com sucesso' })
    @ApiResponse({ status: 400, description: 'Enfermeira já associada ao serviço' })
    @ApiResponse({ status: 404, description: 'Serviço ou enfermeira não encontrada' })
    assignNurseToService(@Param('serviceId') serviceId: string, @Param('nurseId') nurseId: string) {
        return this.servicesService.assignNurseToService(nurseId, serviceId);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN, Roles.NURSE)
    @Delete(':serviceId/nurses/:nurseId')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Remover associação enfermeira-serviço',
        description: 'Remove a associação entre uma enfermeira e um serviço.',
    })
    @ApiParam({
        name: 'serviceId',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiParam({
        name: 'nurseId',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174001',
    })
    @ApiResponse({ status: 204, description: 'Associação removida com sucesso' })
    @ApiResponse({ status: 404, description: 'Associação não encontrada' })
    @HttpCode(HttpStatus.NO_CONTENT)
    removeNurseFromService(
        @Param('serviceId') serviceId: string,
        @Param('nurseId') nurseId: string
    ) {
        return this.servicesService.removeNurseFromService(nurseId, serviceId);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Post(':serviceId/categories/:categoryId')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Associar categoria a serviço (Admin apenas)',
        description:
            'Cria uma associação entre um serviço e uma categoria. Apenas administradores podem criar associações.',
    })
    @ApiParam({
        name: 'serviceId',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiParam({
        name: 'categoryId',
        description: 'ID da categoria',
        example: '123e4567-e89b-12d3-a456-426614174002',
    })
    @ApiResponse({ status: 201, description: 'Associação criada com sucesso' })
    @ApiResponse({ status: 400, description: 'Categoria já associada ao serviço' })
    @ApiResponse({ status: 404, description: 'Serviço ou categoria não encontrada' })
    assignCategoryToService(
        @Param('serviceId') serviceId: string,
        @Param('categoryId') categoryId: string
    ) {
        return this.servicesService.assignCategoryToService(serviceId, categoryId);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Delete(':serviceId/categories/:categoryId')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Remover associação categoria-serviço (Admin apenas)',
        description: 'Remove a associação entre um serviço e uma categoria.',
    })
    @ApiParam({
        name: 'serviceId',
        description: 'ID do serviço',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiParam({
        name: 'categoryId',
        description: 'ID da categoria',
        example: '123e4567-e89b-12d3-a456-426614174002',
    })
    @ApiResponse({ status: 204, description: 'Associação removida com sucesso' })
    @ApiResponse({ status: 404, description: 'Associação não encontrada' })
    @HttpCode(HttpStatus.NO_CONTENT)
    removeCategoryFromService(
        @Param('serviceId') serviceId: string,
        @Param('categoryId') categoryId: string
    ) {
        return this.servicesService.removeCategoryFromService(serviceId, categoryId);
    }
}
