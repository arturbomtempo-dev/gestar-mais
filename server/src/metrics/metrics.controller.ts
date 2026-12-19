import { Controller, Get, Param, ParseUUIDPipe, Query, Req, UseGuards } from '@nestjs/common';
import {
    ApiBearerAuth,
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
import { RatingPeriodQueryDto } from './dto/rating-period-query.dto';
import { MetricsService } from './metrics.service';

import { RatingPeriodQueryDto as PeriodDto } from './dto/rating-period-query.dto';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@ApiTags('Métricas da Enfermeira')
@Controller('metrics')
@UseGuards(AuthGuard, RoleGuard)
export class MetricsController {
    constructor(private readonly metricsService: MetricsService) {}

    @Get('rating/nurse/:nurseId')
    @RequiredRoles(Roles.NURSE)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Obter métricas de avaliações da enfermeira (Apenas Enfermeiras)',
        description:
            'Retorna métricas detalhadas das avaliações de uma enfermeira em um período específico. ' +
            'Inclui média geral, total de avaliações, notas máxima/mínima e breakdown diário. ' +
            'Cada enfermeira só pode acessar suas próprias métricas.',
    })
    @ApiParam({
        name: 'nurseId',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiQuery({
        name: 'startDate',
        description: 'Data de início do período (ISO 8601)',
        example: '2025-11-01T00:00:00.000Z',
        type: String,
    })
    @ApiQuery({
        name: 'endDate',
        description: 'Data de fim do período (ISO 8601)',
        example: '2025-11-30T23:59:59.999Z',
        type: String,
    })
    @ApiResponse({
        status: 200,
        description: 'Métricas de avaliações retornadas com sucesso',
        schema: {
            example: {
                period: {
                    startDate: '2025-11-01T00:00:00.000Z',
                    endDate: '2025-11-30T23:59:59.999Z',
                },
                summary: {
                    totalRatings: 8,
                    averageScore: 4.63,
                    maxScore: 5,
                    minScore: 4,
                },
                dailyBreakdown: [
                    {
                        date: '2025-11-20',
                        count: 5,
                        averageScore: 4.6,
                        ratings: [
                            {
                                id: 'rating-id-1',
                                score: 5,
                                comment: 'Excelente atendimento!',
                                createdAt: '2025-11-20T10:30:00.000Z',
                                patientName: 'Maria Silva',
                                patientId: 'patient-id-1',
                            },
                            {
                                id: 'rating-id-2',
                                score: 4,
                                comment: 'Muito bom',
                                createdAt: '2025-11-20T14:15:00.000Z',
                                patientName: 'Ana Costa',
                                patientId: 'patient-id-2',
                            },
                        ],
                    },
                    {
                        date: '2025-11-22',
                        count: 3,
                        averageScore: 4.67,
                        ratings: [
                            {
                                id: 'rating-id-3',
                                score: 5,
                                comment: 'Ótima profissional',
                                createdAt: '2025-11-22T09:00:00.000Z',
                                patientName: 'Paula Santos',
                                patientId: 'patient-id-3',
                            },
                        ],
                    },
                ],
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Parâmetros inválidos ou usuário não é enfermeira' })
    @ApiResponse({ status: 403, description: 'Enfermeira só pode acessar suas próprias métricas' })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    getNurseRatingMetrics(
        @Param('nurseId', ParseUUIDPipe) nurseId: string,
        @Query() query: RatingPeriodQueryDto,
        @Req() req: AuthenticatedRequest
    ) {
        return this.metricsService.getNurseRatingMetrics(nurseId, query, req.user.id);
    }

    @Get('activities/nurse/:nurseId')
    @RequiredRoles(Roles.NURSE)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Obter métricas de atividades da enfermeira (horas e consultas por serviço)',
        description:
            'Retorna métricas de trabalho de uma enfermeira em um período específico: total de horas trabalhadas, total de consultas, breakdown por serviço e evolução diária.',
    })
    @ApiParam({
        name: 'nurseId',
        description: 'ID da enfermeira',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiQuery({
        name: 'startDate',
        description: 'Data de início do período (ISO 8601)',
        example: '2025-11-01T00:00:00.000Z',
        type: String,
    })
    @ApiQuery({
        name: 'endDate',
        description: 'Data de fim do período (ISO 8601)',
        example: '2025-11-30T23:59:59.999Z',
        type: String,
    })
    @ApiResponse({ status: 200, description: 'Métricas de atividades retornadas com sucesso' })
    @ApiResponse({ status: 400, description: 'Parâmetros inválidos ou usuário não é enfermeira' })
    @ApiResponse({ status: 403, description: 'Enfermeira só pode acessar suas próprias métricas' })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    getNurseActivityMetrics(
        @Param('nurseId', ParseUUIDPipe) nurseId: string,
        @Query() query: PeriodDto,
        @Req() req: AuthenticatedRequest
    ) {
        return this.metricsService.getNurseActivityMetrics(nurseId, query, req.user.id);
    }
}
