import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { RequiredRoles } from '../auth/required-roles.decorator';
import { RoleGuard } from '../auth/role/role.guard';
import { multerConfig } from '../upload/multer.config';
import { CreateEducationalContentDto } from './dto/create-educational-content.dto';
import { UpdateEducationalContentDto } from './dto/update-educational-content.dto';
import { EducationalContentsService } from './educational-contents.service';

@Controller('educational-contents')
export class EducationalContentsController {
    constructor(private readonly educationalContentsService: EducationalContentsService) {}

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Post()
    @UseInterceptors(FileInterceptor('image', multerConfig))
    create(
        @Body() createEducationalContentDto: CreateEducationalContentDto,
        @UploadedFile() image?: Express.Multer.File
    ) {
        return this.educationalContentsService.create(createEducationalContentDto, image);
    }

    @Get()
    findAll() {
        return this.educationalContentsService.findAll();
    }

    @Get('category/:categoryId')
    findByCategory(@Param('categoryId', ParseUUIDPipe) categoryId: string) {
        return this.educationalContentsService.findByCategory(categoryId);
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.educationalContentsService.findOne(id);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Patch(':id')
    @UseInterceptors(FileInterceptor('image', multerConfig))
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateEducationalContentDto: UpdateEducationalContentDto,
        @UploadedFile() image?: Express.Multer.File
    ) {
        return this.educationalContentsService.update(id, updateEducationalContentDto, image);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @RequiredRoles(Roles.NURSE, Roles.ADMIN)
    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.educationalContentsService.remove(id);
    }
}
