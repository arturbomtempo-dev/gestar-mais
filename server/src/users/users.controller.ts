import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    HttpCode,
    HttpStatus,
    NotFoundException,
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
import { AuthGuard } from 'src/auth/auth.guard';
import { Public } from 'src/auth/public.decorator';
import { RequiredRoles } from 'src/auth/required-roles.decorator';
import { RoleGuard } from 'src/auth/role/role.guard';
import { ServicesService } from 'src/services/services.service';
import { multerConfig } from 'src/upload/multer.config';
import { UploadService } from 'src/upload/upload.service';
import { SchedulesService } from '../schedules/schedules.service';
import { CreateUserByNurseDto } from './dto/create-user-by-nurse.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@ApiTags('Usuários')
@Controller('users')
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
        private readonly uploadService: UploadService,
        private readonly schedulesService: SchedulesService,
        private readonly servicesService: ServicesService
    ) {}

    @Public()
    @Post()
    @ApiOperation({
        summary: 'Criar novo usuário',
        description:
            'Cria um novo usuário (paciente, enfermeira ou admin) com upload opcional de imagem de perfil. O tipo de usuário é definido pelo campo role. Campos obrigatórios variam por tipo: PATIENT requer birthDate; NURSE requer coren (número de registro profissional).',
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Dados do usuário com imagem opcional',
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string', example: 'Maria Silva Santos' },
                cpf: { type: 'string', example: '12345678900' },
                email: { type: 'string', example: 'maria@example.com' },
                phone: { type: 'string', example: '31999998888' },
                cep: { type: 'string', example: '30140071' },
                street: { type: 'string', example: 'Avenida Afonso Pena' },
                number: { type: 'string', example: '1234' },
                complement: { type: 'string', example: 'Apartamento 501' },
                neighborhood: { type: 'string', example: 'Centro' },
                city: { type: 'string', example: 'Belo Horizonte' },
                password: { type: 'string', example: 'Senha@123' },
                role: { type: 'string', enum: ['PATIENT', 'NURSE', 'ADMIN'], example: 'PATIENT' },
                coren: {
                    type: 'string',
                    example: 'COREN-MG-12345',
                    description: 'Obrigatório para NURSE',
                },
                birthDate: {
                    type: 'string',
                    example: '1990-05-15',
                    description: 'Obrigatório para PATIENT',
                },
                image: { type: 'string', format: 'binary' },
            },
            required: [
                'name',
                'cpf',
                'email',
                'phone',
                'cep',
                'street',
                'number',
                'neighborhood',
                'city',
                'password',
                'role',
            ],
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Usuário criado com sucesso',
        schema: {
            example: {
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'Maria Silva Santos',
                email: 'maria@example.com',
                role: 'PATIENT',
                cpf: '12345678900',
                phone: '31999998888',
                imageUrl: 'https://example.com/image.jpg',
                createdAt: '2025-10-19T12:00:00.000Z',
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Dados inválidos ou email/CPF já cadastrado' })
    @UseInterceptors(FileInterceptor('image', multerConfig))
    async create(@Body() createUserDto: CreateUserDto, @UploadedFile() file?: Express.Multer.File) {
        let imageUrl: string | undefined;

        if (file) {
            imageUrl = await this.uploadService.uploadImage(file);
        }

        return this.usersService.create({
            ...createUserDto,
            imageUrl,
        });
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles('NURSE')
    @Post('nurses/patients')
    @UseInterceptors(FileInterceptor('image', multerConfig))
    @ApiBearerAuth('JWT-auth')
    @ApiConsumes('multipart/form-data')
    @ApiOperation({
        summary: 'Criar paciente (Enfermeira)',
        description:
            'Rota protegida onde uma enfermeira autenticada pode criar um paciente. Se a senha não for informada, o backend irá gerar uma senha aleatória e enviar por email para a paciente.',
    })
    @ApiBody({
        description: 'Dados do paciente com imagem opcional (enfermeira criando)',
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string' },
                cpf: { type: 'string' },
                email: { type: 'string' },
                phone: { type: 'string' },
                cep: { type: 'string' },
                street: { type: 'string' },
                number: { type: 'string' },
                neighborhood: { type: 'string' },
                city: { type: 'string' },
                password: { type: 'string' },
                birthDate: { type: 'string' },
                image: { type: 'string', format: 'binary' },
            },
        },
    })
    async createByNurse(
        @Body() createUserDto: CreateUserByNurseDto,
        @UploadedFile() file: Express.Multer.File | undefined,
        @Request() req: AuthenticatedRequest
    ) {
        let imageUrl: string | undefined;

        if (file) {
            imageUrl = await this.uploadService.uploadImage(file);
        }

        const creatorName = req?.user?.name || 'Enfermeira';

        const payload: Omit<CreateUserDto, 'password'> & {
            password?: string;
            imageUrl?: string;
        } = {
            name: createUserDto.name,
            cpf: createUserDto.cpf,
            email: createUserDto.email,
            phone: createUserDto.phone,
            cep: createUserDto.cep,
            street: createUserDto.street,
            number: createUserDto.number,
            complement: createUserDto.complement,
            neighborhood: createUserDto.neighborhood,
            city: createUserDto.city,
            password: createUserDto.password,
            coren: createUserDto.coren,
            birthDate: createUserDto.birthDate,
            role: createUserDto.role ?? Roles.PATIENT,
            imageUrl,
        };

        return this.usersService.create(payload, { createdBy: 'nurse', creatorName });
    }

    @Public()
    @Get('nurses')
    @ApiOperation({
        summary: 'Listar todas as enfermeiras',
        description:
            'Retorna uma lista de todos os usuários com perfil de enfermeira. Útil para pacientes visualizarem enfermeiras disponíveis.',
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
                    role: { type: 'string', example: 'NURSE' },
                    imageUrl: { type: 'string', example: 'https://example.com/image.jpg' },
                },
            },
        },
    })
    findAllNurses() {
        return this.usersService.findAllNurses();
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Get()
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Listar todos os usuários (Admin apenas)',
        description: 'Retorna todos os usuários do sistema (pacientes, enfermeiras e admins).',
    })
    @ApiResponse({ status: 200, description: 'Lista de usuários' })
    findAll() {
        return this.usersService.findAll();
    }

    @Public()
    @Get(':id')
    @ApiOperation({
        summary: 'Buscar usuário por ID',
        description: 'Retorna os dados de um usuário específico.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do usuário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Dados do usuário' })
    @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
    findOne(@Param('id') id: string) {
        return this.usersService.findOne(id);
    }

    @UseGuards(AuthGuard)
    @Patch(':id')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Atualizar dados do usuário',
        description:
            'Atualiza os dados de um usuário. Usuários comuns só podem editar seu próprio perfil. Admins podem editar qualquer perfil.',
    })
    @ApiConsumes('multipart/form-data')
    @ApiParam({
        name: 'id',
        description: 'ID do usuário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiBody({
        description: 'Campos a serem atualizados (todos opcionais)',
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string', example: 'Maria Silva Santos' },
                email: { type: 'string', example: 'maria.nova@example.com' },
                password: { type: 'string', example: 'novaSenha123' },
                bio: {
                    type: 'string',
                    example:
                        'Meu nome é Maria, sou enfermeira obstétrica com 10 anos de experiência',
                },
                phone: { type: 'string', example: '31988887777' },
                image: { type: 'string', format: 'binary' },
            },
        },
    })
    @ApiResponse({ status: 200, description: 'Usuário atualizado com sucesso' })
    @ApiResponse({ status: 403, description: 'Você só pode editar seu próprio perfil' })
    @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
    @UseInterceptors(FileInterceptor('image', multerConfig))
    async update(
        @Param('id') id: string,
        @Body() updateUserDto: UpdateUserDto,
        @Request() req: AuthenticatedRequest,
        @UploadedFile() file?: Express.Multer.File
    ) {
        if (req.user.role !== 'ADMIN' && req.user.id !== id) {
            throw new ForbiddenException('You can only edit your own profile');
        }

        if (updateUserDto?.bio !== undefined) {
            if (req.user.role !== 'NURSE' && req.user.role !== 'ADMIN') {
                throw new ForbiddenException('Only nurses or admins can set or edit the bio');
            }
        }

        let imageUrl: string | undefined;
        if (file) {
            imageUrl = await this.uploadService.uploadImage(file);
        }

        const updateData = imageUrl ? { ...updateUserDto, imageUrl } : updateUserDto;
        return this.usersService.update(id, updateData);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @Get('admin/nurses')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Listar todas as enfermeiras (Admin apenas)',
        description:
            'Retorna a lista completa de todas as enfermeiras cadastradas, incluindo seus status de aprovação e enfermeiras desassociadas. Apenas administradores podem acessar esta rota.',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de enfermeiras retornada com sucesso',
        schema: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                    name: { type: 'string', example: 'Maria Silva' },
                    email: { type: 'string', example: 'maria@example.com' },
                    status: {
                        type: 'string',
                        enum: ['APPROVED', 'PENDING', 'REJECTED', 'DEACTIVATED'],
                        example: 'PENDING',
                    },
                    coren: { type: 'string', example: 'COREN-MG-12345' },
                    createdAt: { type: 'string', example: '2024-01-15T10:30:00Z' },
                },
            },
        },
    })
    @ApiResponse({ status: 403, description: 'Apenas admins podem acessar esta rota' })
    async getAllNurses(@Request() req: AuthenticatedRequest) {
        if (req.user.role !== 'ADMIN') {
            throw new ForbiddenException('Only admins can access this route');
        }
        return this.usersService.getAllNurses();
    }

    @UseGuards(AuthGuard, RoleGuard)
    @Patch('nurses/:id/approve')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Aprovar enfermeira (Admin apenas)',
        description:
            'Aprova o cadastro de uma enfermeira, permitindo que ela acesse a plataforma. Apenas administradores podem aprovar enfermeiras.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'Enfermeira aprovada com sucesso',
        schema: {
            type: 'object',
            properties: {
                id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                name: { type: 'string', example: 'Maria Silva' },
                status: { type: 'string', example: 'APPROVED' },
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Usuário não é uma enfermeira' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem aprovar enfermeiras' })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    async approveNurse(@Param('id') id: string, @Request() req: AuthenticatedRequest) {
        if (req.user.role !== 'ADMIN') {
            throw new ForbiddenException('Only admins can approve nurses');
        }
        return this.usersService.approveNurse(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @Patch('nurses/:id/reject')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Rejeitar enfermeira (Admin apenas)',
        description:
            'Rejeita o cadastro de uma enfermeira, impedindo que ela acesse a plataforma. Apenas administradores podem rejeitar enfermeiras.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'Enfermeira rejeitada com sucesso',
        schema: {
            type: 'object',
            properties: {
                id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                name: { type: 'string', example: 'Maria Silva' },
                status: { type: 'string', example: 'REJECTED' },
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Usuário não é uma enfermeira' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem rejeitar enfermeiras' })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    async rejectNurse(@Param('id') id: string, @Request() req: AuthenticatedRequest) {
        if (req.user.role !== 'ADMIN') {
            throw new ForbiddenException('Only admins can reject nurses');
        }
        return this.usersService.rejectNurse(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @Patch('nurses/:id/deactivate')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Desassociar enfermeira da plataforma (Enfermeira apenas)',
        description:
            'Desassocia a enfermeira da plataforma, impedindo que ela acesse o sistema. A conta não é excluída, mas desativada para preservar histórico de consultas. Para reativar, a enfermeira deve entrar em contato com o suporte.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'Enfermeira desassociada com sucesso',
        schema: {
            type: 'object',
            properties: {
                id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                name: { type: 'string', example: 'Maria Silva' },
                status: { type: 'string', example: 'DEACTIVATED' },
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Usuário não é uma enfermeira ou já está desassociada',
    })
    @ApiResponse({ status: 403, description: 'Apenas a própria enfermeira pode se desassociar' })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    async deactivateNurse(@Param('id') id: string, @Request() req: AuthenticatedRequest) {
        if (req.user.role !== 'NURSE' || req.user.id !== id) {
            throw new ForbiddenException('You can only deactivate your own account');
        }
        return this.usersService.deactivateNurse(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Delete(':id')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Deletar usuário (Admin apenas)',
        description:
            'Remove permanentemente um usuário do sistema. Apenas administradores podem deletar usuários.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do usuário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 204, description: 'Usuário deletado com sucesso' })
    @ApiResponse({ status: 403, description: 'Apenas admins podem deletar usuários' })
    @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string): Promise<void> {
        await this.usersService.remove(id);
    }

    @UseGuards(AuthGuard)
    @Get(':id/schedules')
    @ApiOperation({
        summary: 'Buscar horários de atendimento de uma enfermeira',
        description: 'Retorna os horários de atendimento configurados pela enfermeira.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de horários',
        schema: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                    dayOfWeek: { type: 'number', example: 1 },
                    startTime: { type: 'string', example: '08:00' },
                    endTime: { type: 'string', example: '12:00' },
                },
            },
        },
    })
    @ApiResponse({
        status: 403,
        description:
            'Você só pode acessar seus próprios horários ou apenas enfermeiras têm horários',
    })
    @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
    async getUserSchedules(@Param('id') id: string) {
        const user = await this.usersService.findOne(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.role !== 'NURSE' && user.role !== 'ADMIN') {
            throw new ForbiddenException('Only nurses and admins can have schedules');
        }

        return this.schedulesService.findByNurse(id);
    }

    @Public()
    @Get(':id/services')
    @ApiOperation({
        summary: 'Listar serviços de uma enfermeira',
        description: 'Retorna a lista de serviços associados a uma enfermeira específica.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174001',
    })
    async getUserServices(@Param('id') id: string) {
        const user = await this.usersService.findOne(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.role !== 'NURSE') {
            throw new NotFoundException('User is not a nurse');
        }

        return this.servicesService.getServicesByNurse(id);
    }
}
