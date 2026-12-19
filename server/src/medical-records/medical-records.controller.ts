import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { RequiredRoles } from '../auth/required-roles.decorator';
import { RoleGuard } from '../auth/role/role.guard';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical-record.dto';
import { MedicalRecordsService } from './medical-records.service';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@ApiTags('Prontuários Médicos')
@Controller('medical-records')
@UseGuards(AuthGuard, RoleGuard)
export class MedicalRecordsController {
    constructor(private readonly medicalRecordsService: MedicalRecordsService) {}

    @Post()
    @RequiredRoles(Roles.NURSE)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Criar prontuário médico (Apenas Enfermeiras)',
        description:
            'Cria um novo prontuário médico para uma paciente. Cada paciente pode ter apenas um prontuário. Apenas enfermeiras podem criar prontuários.',
    })
    @ApiResponse({ status: 201, description: 'Prontuário criado com sucesso' })
    @ApiResponse({ status: 400, description: 'Paciente já possui prontuário ou dados inválidos' })
    @ApiResponse({ status: 403, description: 'Apenas enfermeiras podem criar prontuários' })
    @ApiResponse({ status: 404, description: 'Paciente ou enfermeira não encontrado' })
    create(
        @Body() createMedicalRecordDto: CreateMedicalRecordDto,
        @Req() req: AuthenticatedRequest
    ) {
        return this.medicalRecordsService.create(createMedicalRecordDto, req.user.id);
    }

    @Get()
    @RequiredRoles(Roles.NURSE, Roles.PATIENT)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Listar prontuários médicos',
        description:
            'Enfermeiras podem ver todos os prontuários. Pacientes só podem ver o próprio prontuário.',
    })
    @ApiResponse({ status: 200, description: 'Lista de prontuários retornada com sucesso' })
    @ApiResponse({ status: 403, description: 'Acesso negado' })
    findAll(@Req() req: AuthenticatedRequest) {
        return this.medicalRecordsService.findAll(req.user.id, req.user.role);
    }

    @Get(':id')
    @RequiredRoles(Roles.NURSE, Roles.PATIENT)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Buscar prontuário por ID',
        description:
            'Busca um prontuário específico. Enfermeiras podem ver qualquer prontuário. Pacientes só podem ver o próprio.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do prontuário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Prontuário encontrado com sucesso' })
    @ApiResponse({ status: 403, description: 'Acesso negado ao prontuário' })
    @ApiResponse({ status: 404, description: 'Prontuário não encontrado' })
    findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
        return this.medicalRecordsService.findOne(id, req.user.id, req.user.role);
    }

    @Get('patient/:patientId')
    @RequiredRoles(Roles.NURSE, Roles.PATIENT)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Buscar prontuário por ID da paciente',
        description:
            'Busca o prontuário de uma paciente específica. Enfermeiras podem buscar qualquer prontuário. Pacientes só podem buscar o próprio.',
    })
    @ApiParam({
        name: 'patientId',
        description: 'ID da paciente',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Prontuário encontrado com sucesso' })
    @ApiResponse({ status: 403, description: 'Acesso negado ao prontuário' })
    @ApiResponse({ status: 404, description: 'Prontuário não encontrado para esta paciente' })
    findByPatientId(
        @Param('patientId', ParseUUIDPipe) patientId: string,
        @Req() req: AuthenticatedRequest
    ) {
        return this.medicalRecordsService.findByPatientId(patientId, req.user.id, req.user.role);
    }

    @Get('nurse/:nurseId')
    @RequiredRoles(Roles.NURSE)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Buscar prontuários por ID da enfermeira (Apenas Enfermeiras)',
        description:
            'Busca todos os prontuários que foram criados ou editados por uma enfermeira específica. Apenas enfermeiras podem acessar esta rota.',
    })
    @ApiParam({
        name: 'nurseId',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Lista de prontuários retornada com sucesso' })
    @ApiResponse({ status: 400, description: 'Usuário não é uma enfermeira' })
    @ApiResponse({ status: 403, description: 'Apenas enfermeiras podem acessar esta rota' })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    findByNurseId(@Param('nurseId', ParseUUIDPipe) nurseId: string) {
        return this.medicalRecordsService.findByNurseId(nurseId);
    }

    @Patch(':id')
    @RequiredRoles(Roles.NURSE)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Atualizar prontuário médico (Apenas Enfermeiras)',
        description:
            'Atualiza um prontuário existente. Apenas enfermeiras podem editar prontuários. Cada edição é registrada com data/hora e nome da enfermeira.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do prontuário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Prontuário atualizado com sucesso' })
    @ApiResponse({ status: 403, description: 'Apenas enfermeiras podem editar prontuários' })
    @ApiResponse({ status: 404, description: 'Prontuário não encontrado' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateMedicalRecordDto: UpdateMedicalRecordDto,
        @Req() req: AuthenticatedRequest
    ) {
        return this.medicalRecordsService.update(id, updateMedicalRecordDto, req.user.id);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Deletar prontuário médico (Enfermeiras e Admins)',
        description:
            'Deleta um prontuário médico. Apenas enfermeiras e administradores podem deletar prontuários.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do prontuário',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 204, description: 'Prontuário deletado com sucesso' })
    @ApiResponse({
        status: 403,
        description: 'Apenas enfermeiras e admins podem deletar prontuários',
    })
    @ApiResponse({ status: 404, description: 'Prontuário não encontrado' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.medicalRecordsService.remove(id);
    }
}
