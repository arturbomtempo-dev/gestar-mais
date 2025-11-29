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
    ValidationPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { RatingService } from './rating.service';

@ApiTags('Avaliações')
@ApiBearerAuth('JWT-auth')
@Controller('rating')
export class RatingController {
    constructor(private readonly ratingService: RatingService) {}

    @Post()
    @ApiOperation({
        summary: 'Criar nova avaliação',
        description: 'Permite que um paciente avalie uma consulta concluída',
    })
    @ApiResponse({ status: 201, description: 'Avaliação criada com sucesso' })
    @ApiResponse({ status: 400, description: 'Dados inválidos ou consulta já avaliada' })
    @ApiResponse({ status: 404, description: 'Consulta não encontrada' })
    create(@Body(ValidationPipe) createRatingDto: CreateRatingDto) {
        return this.ratingService.create(createRatingDto);
    }

    @Public()
    @Get()
    @ApiOperation({
        summary: 'Listar todas as avaliações',
        description: 'Retorna todas as avaliações do sistema (uso administrativo)',
    })
    @ApiResponse({ status: 200, description: 'Lista de avaliações retornada com sucesso' })
    findAll() {
        return this.ratingService.findAll();
    }

    @Public()
    @Get('/nurse/:nurseId')
    @ApiOperation({
        summary: 'Listar avaliações de uma enfermeira',
        description: 'Retorna todas as avaliações recebidas por uma enfermeira específica',
    })
    @ApiParam({ name: 'nurseId', description: 'ID da enfermeira' })
    @ApiResponse({ status: 200, description: 'Lista de avaliações da enfermeira' })
    @ApiResponse({ status: 404, description: 'Enfermeira não encontrada' })
    findAllByNurse(@Param('nurseId') nurseId: string) {
        return this.ratingService.findByNurse(nurseId);
    }

    @Get('/appointment/:appointmentId')
    @ApiOperation({
        summary: 'Buscar avaliação de uma consulta',
        description: 'Retorna a avaliação de uma consulta específica',
    })
    @ApiParam({ name: 'appointmentId', description: 'ID da consulta' })
    @ApiResponse({ status: 200, description: 'Avaliação encontrada' })
    @ApiResponse({ status: 404, description: 'Avaliação não encontrada' })
    findByAppointment(@Param('appointmentId') appointmentId: string) {
        return this.ratingService.findByAppointment(appointmentId);
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Buscar avaliação por ID',
        description: 'Retorna uma avaliação específica pelo seu ID',
    })
    @ApiParam({ name: 'id', description: 'ID da avaliação' })
    @ApiResponse({ status: 200, description: 'Avaliação encontrada' })
    @ApiResponse({ status: 404, description: 'Avaliação não encontrada' })
    findOne(@Param('id') id: string) {
        return this.ratingService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({
        summary: 'Atualizar avaliação',
        description: 'Permite atualizar uma avaliação existente (apenas quem criou)',
    })
    @ApiParam({ name: 'id', description: 'ID da avaliação' })
    @ApiResponse({ status: 200, description: 'Avaliação atualizada com sucesso' })
    @ApiResponse({ status: 404, description: 'Avaliação não encontrada' })
    @ApiResponse({ status: 403, description: 'Sem permissão para atualizar esta avaliação' })
    update(@Param('id') id: string, @Body(ValidationPipe) updateRatingDto: UpdateRatingDto) {
        return this.ratingService.update(id, updateRatingDto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: 'Remover avaliação',
        description: 'Remove uma avaliação do sistema (apenas quem criou ou admin)',
    })
    @ApiParam({ name: 'id', description: 'ID da avaliação' })
    @ApiResponse({ status: 204, description: 'Avaliação removida com sucesso' })
    @ApiResponse({ status: 404, description: 'Avaliação não encontrada' })
    @ApiResponse({ status: 403, description: 'Sem permissão para remover esta avaliação' })
    remove(@Param('id') id: string) {
        return this.ratingService.remove(id);
    }
}
