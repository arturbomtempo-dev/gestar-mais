import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    Query,
    Req,
    Request,
    UseGuards,
    ValidationPipe,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { RequiredRoles } from '../auth/required-roles.decorator';
import { RoleGuard } from '../auth/role/role.guard';
import { AppointmentReminderService } from './appointment-reminder.service';
import { AppointmentsService } from './appointments.service';
import { CancelAppointmentDto } from './dto/cancel-appointment.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { CreateFollowUpDto } from './dto/create-follow-up.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@ApiTags('Consultas')
@ApiBearerAuth('JWT-auth')
@Controller('appointments')
@UseGuards(AuthGuard, RoleGuard)
export class AppointmentsController {
    constructor(
        private readonly appointmentsService: AppointmentsService,
        private readonly appointmentReminderService: AppointmentReminderService
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Criar nova consulta',
        description:
            'Agenda uma nova consulta entre paciente e enfermeira. Valida disponibilidade de horário, conflitos e todas as regras de negócio. Regras importantes: (1) Data deve estar entre hoje e 6 meses no futuro; (2) Enfermeira deve ter horário configurado para o dia da semana; (3) Horário deve estar dentro do expediente da enfermeira; (4) Não pode ter conflito com outras consultas, respeitando intervalo de 1h entre consultas; (5) Serviço deve estar ativo.',
    })
    @ApiResponse({
        status: 201,
        description: 'Consulta criada com sucesso.',
        schema: {
            example: {
                id: '123e4567-e89b-12d3-a456-426614174000',
                nurseId: '123e4567-e89b-12d3-a456-426614174001',
                patientId: '123e4567-e89b-12d3-a456-426614174002',
                serviceId: '123e4567-e89b-12d3-a456-426614174003',
                date: '2025-10-25T00:00:00.000Z',
                startTime: '14:00',
                endTime: '15:00',
                status: 'SCHEDULED',
                observation: 'Primeira consulta de pré-natal',
                createdAt: '2025-10-19T12:00:00.000Z',
                updatedAt: '2025-10-19T12:00:00.000Z',
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Dados inválidos ou regra de negócio violada.' })
    @ApiResponse({
        status: 404,
        description: 'Enfermeira, paciente ou serviço não encontrado.',
    })
    @ApiResponse({ status: 409, description: 'Conflito de horário com outra consulta.' })
    create(@Body(ValidationPipe) createAppointmentDto: CreateAppointmentDto) {
        return this.appointmentsService.create(createAppointmentDto);
    }

    @RequiredRoles(Roles.ADMIN)
    @Get()
    @ApiOperation({
        summary: '[ADMIN] Listar todas as consultas',
        description:
            'Retorna todas as consultas do sistema. **Apenas administradores** têm acesso a esta rota.',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de todas as consultas.',
    })
    @ApiResponse({ status: 403, description: 'Acesso negado. Apenas administradores.' })
    findAll() {
        return this.appointmentsService.findAll();
    }

    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Get('nurse/:nurseId')
    @ApiOperation({
        summary: '[ENFERMEIRA/ADMIN] Listar consultas da enfermeira',
        description:
            'Retorna consultas de uma enfermeira específica. Enfermeiras podem ver apenas suas próprias consultas. Admins podem ver consultas de qualquer enfermeira. Suporta filtros por status (SCHEDULED, CONFIRMED, CANCELLED, COMPLETED) e data inicial.',
    })
    @ApiParam({
        name: 'nurseId',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174001',
    })
    @ApiQuery({
        name: 'status',
        required: false,
        description: 'Filtrar por status',
        enum: ['SCHEDULED', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
        example: 'SCHEDULED',
    })
    @ApiQuery({
        name: 'startDate',
        required: false,
        description: 'Filtrar consultas a partir desta data (YYYY-MM-DD)',
        example: '2025-10-25',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de consultas da enfermeira.',
        schema: {
            example: {
                total: 5,
                appointments: [
                    {
                        id: '123e4567-e89b-12d3-a456-426614174000',
                        patientId: '123e4567-e89b-12d3-a456-426614174002',
                        serviceId: '123e4567-e89b-12d3-a456-426614174003',
                        date: '2025-10-25T00:00:00.000Z',
                        startTime: '14:00',
                        endTime: '15:00',
                        status: 'SCHEDULED',
                    },
                ],
            },
        },
    })
    findByNurse(
        @Param('nurseId') nurseId: string,
        @Query('status') status?: string,
        @Query('startDate') startDate?: string
    ) {
        return this.appointmentsService.findByNurse(nurseId, status, startDate);
    }

    @RequiredRoles(Roles.PATIENT, Roles.ADMIN)
    @Get('patient/:patientId')
    @ApiOperation({
        summary: '[PACIENTE/ADMIN] Listar consultas da paciente',
        description:
            'Retorna consultas de uma paciente específica. Pacientes podem ver apenas suas próprias consultas. Admins podem ver consultas de qualquer paciente. Suporta filtros por status (SCHEDULED, CONFIRMED, CANCELLED, COMPLETED) e data inicial.',
    })
    @ApiParam({
        name: 'patientId',
        description: 'ID da paciente',
        example: '123e4567-e89b-12d3-a456-426614174002',
    })
    @ApiQuery({
        name: 'status',
        required: false,
        description: 'Filtrar por status',
        enum: ['SCHEDULED', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
    })
    @ApiQuery({
        name: 'startDate',
        required: false,
        description: 'Filtrar consultas a partir desta data (YYYY-MM-DD)',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de consultas da paciente.',
    })
    @ApiResponse({
        status: 403,
        description: 'Paciente tentando acessar consultas de outra paciente.',
    })
    findByPatient(
        @Param('patientId') patientId: string,
        @Query('status') status?: string,
        @Query('startDate') startDate?: string
    ) {
        return this.appointmentsService.findByPatient(patientId, status, startDate);
    }

    @RequiredRoles(Roles.ADMIN)
    @Get('send-reminders')
    @ApiOperation({
        summary: 'Enviar lembretes para TODAS as consultas pendentes',
        description:
            'Endpoint manual para enviar lembretes de TODAS as consultas futuras com status SCHEDULED e reminderEmailSent=false, **independente da data**. Útil para testes e envio em massa. O CRON automático continua respeitando a janela de 48h. **Apenas administradores.**',
    })
    @ApiResponse({
        status: 200,
        description: 'Lembretes enviados com sucesso.',
        schema: {
            example: {
                message: 'Reminders sent successfully.',
            },
        },
    })
    async sendReminders() {
        return await this.appointmentReminderService.sendAllPendingReminders();
    }

    @RequiredRoles(Roles.ADMIN)
    @Patch('mark-completed')
    @ApiOperation({
        summary: 'Marcar consultas passadas como COMPLETED',
        description:
            'Endpoint manual para forçar a marcação de consultas passadas (baseado no endTime) como COMPLETED. O sistema já faz isso automaticamente a cada 30 minutos via CRON. Útil para testes ou forçar atualização imediata. **Apenas administradores.**',
    })
    @ApiResponse({
        status: 200,
        description: 'Consultas marcadas como concluídas.',
        schema: {
            example: {
                message: '5 appointment(s) marked as completed',
                count: 5,
            },
        },
    })
    async markCompleted() {
        return await this.appointmentsService.markPastAppointmentsAsCompleted();
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Buscar consulta por ID',
        description: 'Retorna detalhes de uma consulta específica.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da consulta',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({ status: 200, description: 'Detalhes da consulta.' })
    @ApiResponse({ status: 404, description: 'Consulta não encontrada.' })
    findOne(@Param('id') id: string) {
        return this.appointmentsService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({
        summary: 'Editar/Remarcar consulta',
        description:
            'Permite editar uma consulta existente com regras específicas por tipo de usuário. PACIENTE pode editar: serviço (serviceId), data e hora (date, startTime) e observação (observation), mas NÃO pode mudar a enfermeira. ENFERMEIRA pode editar: apenas data e hora (date, startTime), NÃO pode mudar serviço, paciente ou observação. ADMIN pode editar: apenas data e hora. Regras gerais: não pode editar consultas com status CANCELADAS ou COMPLETED; o horário antigo é automaticamente liberado; mesmas validações da criação se aplicam (conflitos, disponibilidade, expediente da enfermeira, etc).',
    })
    @ApiParam({ name: 'id', description: 'ID da consulta' })
    @ApiResponse({
        status: 200,
        description: 'Consulta atualizada com sucesso.',
    })
    @ApiResponse({
        status: 400,
        description: 'Dados inválidos ou tentativa de editar consulta cancelada/completa.',
    })
    @ApiResponse({
        status: 403,
        description: 'Usuário sem permissão ou tentando editar campo não permitido.',
    })
    update(
        @Param('id') id: string,
        @Body(ValidationPipe) updateAppointmentDto: UpdateAppointmentDto,
        @Request() req: any
    ) {
        const user = req.user;
        return this.appointmentsService.update(id, updateAppointmentDto, user.id, user.role);
    }

    @Patch(':id/confirmPayment')
    @ApiOperation({
        summary: 'Confirmar que pagamento foi feito',
        description: 'Permite a enfermeira confirmar que a paciente ja realizou o pagamento da consulta por métodos externos.'
    })
    @ApiParam({ name: 'id', description: 'ID da consulta' })
    @ApiResponse({
        status: 200,
        description: 'Confirmação concluida.',
    })
    @ApiResponse({
        status: 400,
        description: 'Dados inválidos ou tentativa de concluir pagamento cancelada/completa..',
    })
    @ApiResponse({
        status: 403,
        description: 'Usuário sem permissão.',
    })
    markPaymentConfirmed(
        @Param('id') id: string,
        @Request() req: any
    ) {
        return this.appointmentsService.markPaymentConfirmed(req.user, id);
    }

    @RequiredRoles(Roles.PATIENT)
    @Patch(':id/confirm')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: '[PACIENTE] Confirmar consulta',
        description:
            'Permite que a paciente confirme uma consulta agendada. Regras: (1) Apenas a PACIENTE dona da consulta pode confirmar; (2) Status deve ser SCHEDULED; (3) Consulta não pode já ter iniciado; (4) Pode confirmar a qualquer momento antes do início da consulta. Cenário de uso típico: Paciente recebe email de lembrete e confirma presença através do sistema.',
    })
    @ApiParam({ name: 'id', description: 'ID da consulta' })
    @ApiResponse({
        status: 200,
        description: 'Consulta confirmada com sucesso. Status alterado para CONFIRMED.',
        schema: {
            example: {
                message: 'Appointment confirmed successfully.',
                appointment: {
                    id: '123e4567-e89b-12d3-a456-426614174000',
                    status: 'CONFIRMED',
                    updatedAt: '2025-10-19T12:00:00.000Z',
                },
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Consulta já confirmada, cancelada ou já passou.',
    })
    @ApiResponse({
        status: 403,
        description: 'Apenas a paciente dona da consulta pode confirmá-la.',
    })
    confirm(@Param('id') id: string, @Request() req: any) {
        const user = req.user;
        return this.appointmentsService.confirm(id, user.id, user.role);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Cancelar consulta',
        description:
            'Cancela uma consulta (soft delete - apenas muda status para CANCELLED). Quem pode cancelar: (1) Paciente dona da consulta, (2) Enfermeira responsável pela consulta, (3) Administradores. Regras: PACIENTE deve cancelar com pelo menos 2 dias de antecedência; ENFERMEIRA e ADMIN podem cancelar a qualquer momento; pode informar motivo do cancelamento (campo opcional para todos); não pode cancelar consultas já CANCELADAS ou COMPLETED.',
    })
    @ApiParam({ name: 'id', description: 'ID da consulta' })
    @ApiBody({
        type: CancelAppointmentDto,
        required: false,
        examples: {
            comMotivo: {
                summary: 'Cancelamento com justificativa',
                value: {
                    cancellationReason: 'Paciente solicitou remarcação por motivos pessoais',
                },
            },
            semMotivo: {
                summary: 'Cancelamento sem justificativa',
                value: {},
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Consulta cancelada com sucesso. Status alterado para CANCELLED.',
        schema: {
            example: {
                message: 'Appointment cancelled successfully.',
                appointment: {
                    id: '123e4567-e89b-12d3-a456-426614174000',
                    status: 'CANCELLED',
                    cancellationReason: 'Motivo informado (se houver)',
                    updatedAt: '2025-10-19T12:00:00.000Z',
                },
            },
        },
    })
    @ApiResponse({
        status: 400,
        description:
            'Consulta já cancelada/completa ou paciente tentando cancelar com menos de 2 dias.',
    })
    @ApiResponse({
        status: 403,
        description: 'Usuário sem permissão para cancelar esta consulta.',
    })
    cancel(
        @Param('id') id: string,
        @Body(ValidationPipe) cancelDto: CancelAppointmentDto,
        @Request() req: any
    ) {
        const user = req.user;
        return this.appointmentsService.cancel(
            id,
            user.id,
            user.role,
            cancelDto.cancellationReason
        );
    }

    @Post('follow-up')
    @RequiredRoles('PATIENT', 'NURSE', 'ADMIN')
    @UseGuards(AuthGuard, RoleGuard)
    @ApiOperation({
        summary: 'Agendar um retorno para uma consulta',
        description:
            'Cria uma consulta de retorno baseada em uma consulta já realizada. ' +
            'A consulta original deve estar COMPLETED e ter sido realizada nos últimos 30 dias. ' +
            'Cada consulta pode ter apenas um retorno (relação 1:1).',
    })
    @ApiResponse({
        status: 201,
        description: 'Retorno agendado com sucesso',
    })
    @ApiResponse({
        status: 400,
        description:
            'Consulta original não elegível (não está COMPLETED, fora do prazo de 30 dias, ou já tem retorno)',
    })
    @ApiResponse({ status: 401, description: 'Não autenticado' })
    @ApiResponse({ status: 403, description: 'Sem permissão para agendar retorno desta consulta' })
    async createFollowUp(
        @Body(ValidationPipe) createFollowUpDto: CreateFollowUpDto,
        @Req() req: any
    ) {
        const { originAppointmentId, date, startTime, observation } = createFollowUpDto;
        const user = req.user;
        const userId = user.id;
        const userRole = user.role;

        console.log('📥 Recebendo requisição de retorno:', {
            originAppointmentId,
            date,
            startTime,
            observation,
            userId,
            userRole,
            fullUser: user,
        });

        return await this.appointmentsService.createFollowUp(
            originAppointmentId,
            date,
            startTime,
            observation,
            userId,
            userRole
        );
    }

    @Get(':id/can-schedule-follow-up')
    @RequiredRoles('PATIENT', 'NURSE', 'ADMIN')
    @UseGuards(AuthGuard, RoleGuard)
    @ApiOperation({
        summary: 'Verificar se uma consulta pode ter um retorno agendado',
        description:
            'Retorna se a consulta está elegível para ter um retorno agendado, ' +
            'incluindo o motivo se não estiver elegível e quantos dias restam do prazo de 30 dias.',
    })
    @ApiResponse({
        status: 200,
        description: 'Informações sobre elegibilidade para retorno',
        schema: {
            type: 'object',
            properties: {
                canSchedule: { type: 'boolean', example: true },
                reason: { type: 'string', example: 'Consulta ainda não foi realizada' },
                daysRemaining: { type: 'number', example: 15 },
            },
        },
    })
    @ApiResponse({ status: 401, description: 'Não autenticado' })
    async canScheduleFollowUp(@Param('id') id: string) {
        return await this.appointmentsService.canScheduleFollowUp(id);
    }

    @Get(':id/follow-up-chain')
    @RequiredRoles('PATIENT', 'NURSE', 'ADMIN')
    @UseGuards(AuthGuard, RoleGuard)
    @ApiOperation({
        summary: 'Obter cadeia completa de retornos',
        description:
            'Retorna a cadeia completa de retornos a partir de uma consulta. ' +
            'Inclui a consulta original e todos os retornos subsequentes.',
    })
    @ApiResponse({
        status: 200,
        description: 'Cadeia de retornos retornada com sucesso',
    })
    @ApiResponse({ status: 401, description: 'Não autenticado' })
    @ApiResponse({ status: 404, description: 'Consulta não encontrada' })
    async getFollowUpChain(@Param('id') id: string) {
        return await this.appointmentsService.getFollowUpChain(id);
    }

    @Get('nurse/:nurseId/monthly-report')
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @ApiOperation({
        summary: '[ENFERMEIRA/ADMIN] Relatório mensal de consultas',
        description:
            'Retorna relatório das consultas COMPLETADAS de uma enfermeira em um mês específico. ' +
            'Inclui nome da paciente, serviço prestado, data, horário, valor e observações. ' +
            'Enfermeiras podem ver apenas seus próprios relatórios. Admins podem ver de qualquer enfermeira.',
    })
    @ApiParam({
        name: 'nurseId',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174001',
    })
    @ApiQuery({
        name: 'month',
        required: true,
        description: 'Mês do relatório (1-12)',
        example: 10,
    })
    @ApiQuery({
        name: 'year',
        required: true,
        description: 'Ano do relatório',
        example: 2025,
    })
    @ApiResponse({
        status: 200,
        description: 'Relatório mensal gerado com sucesso',
        schema: {
            example: {
                nurseName: 'Ana Paula Santos',
                coren: '123456-SP',
                month: 10,
                year: 2025,
                total: 15,
                totalValue: 1500.0,
                appointments: [
                    {
                        id: '123e4567-e89b-12d3-a456-426614174000',
                        patientName: 'Maria Silva',
                        serviceName: 'Consulta de Pré-natal',
                        serviceValue: 100.0,
                        date: '2025-10-15T00:00:00.000Z',
                        startTime: '14:00',
                        endTime: '15:00',
                        observation: 'Primeira consulta',
                    },
                ],
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Parâmetros inválidos (mês ou ano)' })
    @ApiResponse({ status: 403, description: 'Enfermeira tentando acessar relatório de outra' })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    async getMonthlyReport(
        @Param('nurseId') nurseId: string,
        @Query('month') month: string,
        @Query('year') year: string,
        @Request() req: any
    ) {
        const userId = req.user.id;
        const userRole = req.user.role;

        if (userRole === 'NURSE' && userId !== nurseId) {
            throw new ForbiddenException('Você só pode visualizar seus próprios relatórios');
        }

        const monthNumber = parseInt(month);
        const yearNumber = parseInt(year);

        if (isNaN(monthNumber) || isNaN(yearNumber)) {
            throw new BadRequestException('Mês e ano devem ser números válidos');
        }

        return await this.appointmentsService.getMonthlyReport(nurseId, monthNumber, yearNumber);
    }
}
