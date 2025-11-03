import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    ValidationPipe,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from 'src/auth';
import { AppointmentsService } from './appointments.service';
import { ChatbotAppointmentDto } from './dto/chatbot-Chatbot-appointment.dto';

@ApiTags('Consultas - Público')
@Controller('appointments/public')
export class AppointmentsPublicController {
    constructor(private readonly appointmentsService: AppointmentsService) {}

    @Get(':id')
    @ApiOperation({
        summary: '[PÚBLICO] Buscar dados da consulta para confirmação',
        description:
            'Retorna dados detalhados de uma consulta SEM autenticação. Usado quando a paciente clica no link do email.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da consulta',
        example: '2dca35bd-5567-4f72-9f75-6dbb466abadb',
    })
    @ApiResponse({
        status: 200,
        description: 'Dados da consulta com relacionamentos.',
    })
    @ApiResponse({ status: 404, description: 'Consulta não encontrada.' })
    async findOnePublic(@Param('id') id: string) {
        return this.appointmentsService.findOne(id);
    }

    @Patch(':id/confirm')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: '[PÚBLICO] Confirmar consulta via link do email',
        description:
            'Confirma consulta SEM autenticação. Assume que quem tem o link é a paciente dona da consulta.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da consulta',
        example: '2dca35bd-5567-4f72-9f75-6dbb466abadb',
    })
    @ApiResponse({
        status: 200,
        description: 'Consulta confirmada com sucesso.',
    })
    @ApiResponse({
        status: 400,
        description: 'Consulta já confirmada, cancelada ou já passou.',
    })
    async confirmPublic(@Param('id') id: string) {
        return this.appointmentsService.confirmPublic(id);
    }

    @Public()
    @Post('chatbot')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Verificar paciente e retornar consultas (Chatbot)',
        description:
            'Rota específica para integração com chatbot. Autentica a paciente através de e-mail e CPF, ' +
            'valida que é uma conta de paciente e retorna todas as suas consultas agendadas. ' +
            'Não requer autenticação prévia via JWT.',
    })
    @ApiBody({
        type: ChatbotAppointmentDto,
        description: 'Credenciais da paciente (e-mail e CPF)',
        examples: {
            'Exemplo válido': {
                value: {
                    email: 'paciente@example.com',
                    cpf: '12345678900',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Autenticação bem-sucedida. Retorna dados da paciente e suas consultas.',
        schema: {
            type: 'object',
            properties: {
                patient: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            example: '123e4567-e89b-12d3-a456-426614174000',
                        },
                        name: { type: 'string', example: 'Maria Silva' },
                        email: { type: 'string', example: 'maria@example.com' },
                        phone: { type: 'string', example: '31988888888' },
                    },
                },
                appointments: {
                    type: 'array',
                    description: 'Lista de consultas da paciente (vazio se não houver consultas)',
                    items: {
                        type: 'object',
                        properties: {
                            id: { type: 'string' },
                            date: { type: 'string', format: 'date' },
                            startTime: { type: 'string', example: '14:00' },
                            endTime: { type: 'string', example: '15:00' },
                            status: {
                                type: 'string',
                                enum: ['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'],
                            },
                            observation: { type: 'string', nullable: true },
                            cancellationReason: { type: 'string', nullable: true },
                            reminderEmailSent: { type: 'boolean' },
                            createdAt: { type: 'string', format: 'date-time' },
                            updatedAt: { type: 'string', format: 'date-time' },
                            service: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    title: { type: 'string' },
                                    description: { type: 'string' },
                                    value: { type: 'string' },
                                    imageUrl: { type: 'string', nullable: true },
                                },
                            },
                            nurse: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    name: { type: 'string' },
                                    email: { type: 'string' },
                                    phone: { type: 'string' },
                                    imageUrl: { type: 'string', nullable: true },
                                    coren: { type: 'string' },
                                    bio: { type: 'string', nullable: true },
                                },
                            },
                        },
                        description:
                            'Nota: nurseId, patientId e serviceId foram removidos para evitar duplicação, já que os dados completos estão em nurse e service.',
                    },
                },
                message: {
                    type: 'string',
                    example: '3 consulta(s) encontrada(s).',
                },
            },
        },
    })
    @ApiResponse({
        status: 401,
        description: 'Credenciais inválidas (e-mail ou CPF não existem).',
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: 401 },
                message: { type: 'string', example: 'Credenciais inválidas.' },
            },
        },
    })
    @ApiResponse({
        status: 403,
        description: 'Usuário não é uma paciente (conta é de enfermeira ou admin).',
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: 403 },
                message: {
                    type: 'string',
                    example: 'Esta funcionalidade é exclusiva para pacientes.',
                },
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Dados de entrada inválidos (e-mail mal formatado, CPF fora do padrão, etc).',
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: 400 },
                message: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['E-mail inválido', 'CPF deve conter exatamente 11 dígitos'],
                },
            },
        },
    })
    verifyPatientAndGetAppointments(@Body(ValidationPipe) chatbotVerifyDto: ChatbotAppointmentDto) {
        return this.appointmentsService.verifyPatientAndGetAppointments(chatbotVerifyDto);
    }
}
