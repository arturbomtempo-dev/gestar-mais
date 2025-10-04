import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Request,
    HttpCode,
    HttpStatus,
    UseInterceptors,
    UploadedFile,
} from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RoleGuard } from '../auth/role/role.guard';
import { RequiredRoles } from '../auth/required-roles.decorator';
import { Roles } from '@prisma/client';
import { UploadService } from '../upload/upload.service';
import { multerConfig } from '../upload/multer.config';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('services')
export class ServicesController {
    constructor(
        private readonly servicesService: ServicesService,
        private readonly uploadService: UploadService
    ) {}

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Post()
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

    @Get()
    findAll() {
        return this.servicesService.findAll();
    }

    @Get('active')
    findAllActive() {
        return this.servicesService.findAllActive();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.servicesService.findOne(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Patch(':id')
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
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: string) {
        return this.servicesService.remove(id);
    }

    // Rota para buscar enfermeiras associadas a um serviço
    @Get(':serviceId/nurses')
    getNursesByService(@Param('serviceId') serviceId: string) {
        return this.servicesService.getNursesByService(serviceId);
    }

    // Rota para buscar categorias associadas a um serviço
    @Get(':serviceId/categories')
    getCategoriesByService(@Param('serviceId') serviceId: string) {
        return this.servicesService.getCategoriesByService(serviceId);
    }

    // Rota para associar enfermeira a serviço
    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Post(':serviceId/nurses/:nurseId')
    assignNurseToService(@Param('serviceId') serviceId: string, @Param('nurseId') nurseId: string) {
        return this.servicesService.assignNurseToService(nurseId, serviceId);
    }

    // Rota para remover associação enfermeira-serviço
    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Delete(':serviceId/nurses/:nurseId')
    @HttpCode(HttpStatus.NO_CONTENT)
    removeNurseFromService(
        @Param('serviceId') serviceId: string,
        @Param('nurseId') nurseId: string
    ) {
        return this.servicesService.removeNurseFromService(nurseId, serviceId);
    }

    // Rota para associar categorias a um serviço
    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Post(':serviceId/categories/:categoryId')
    assignCategoryToService(
        @Param('serviceId') serviceId: string,
        @Param('categoryId') categoryId: string
    ) {
        return this.servicesService.assignCategoryToService(serviceId, categoryId);
    }

    // Rota para remover associação categoria-serviço
    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.ADMIN)
    @Delete(':serviceId/categories/:categoryId')
    @HttpCode(HttpStatus.NO_CONTENT)
    removeCategoryFromService(
        @Param('serviceId') serviceId: string,
        @Param('categoryId') categoryId: string
    ) {
        return this.servicesService.removeCategoryFromService(serviceId, categoryId);
    }
}
