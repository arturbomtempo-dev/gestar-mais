import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseInterceptors,
    UploadedFile,
    UseGuards,
    Request,
    ForbiddenException,
    NotFoundException,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UploadService } from 'src/upload/upload.service';
import { SchedulesService } from '../schedules/schedules.service';
import { multerConfig } from 'src/upload/multer.config';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from 'src/auth/auth.guard';
import { RoleGuard } from 'src/auth/role/role.guard';

@Controller('users')
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
        private readonly uploadService: UploadService,
        private readonly schedulesService: SchedulesService
    ) {}

    @Post()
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
    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @UseGuards(AuthGuard)
    @Get(':id')
    findOne(@Param('id') id: string, @Request() req: any) {
        if (req.user.role !== 'ADMIN' && req.user.id !== id) {
            throw new ForbiddenException('You can only access your own profile');
        }

        return this.usersService.findOne(id);
    }

    @UseGuards(AuthGuard)
    @Patch(':id')
    @UseInterceptors(FileInterceptor('image', multerConfig))
    async update(
        @Param('id') id: string,
        @Body() updateUserDto: UpdateUserDto,
        @Request() req: any,
        @UploadedFile() file?: Express.Multer.File
    ) {
        if (req.user.role !== 'ADMIN' && req.user.id !== id) {
            throw new ForbiddenException('You can only edit your own profile');
        }

        let imageUrl: string | undefined;
        if (file) {
            imageUrl = await this.uploadService.uploadImage(file);
        }

        const updateData = imageUrl ? { ...updateUserDto, imageUrl } : updateUserDto;
        return this.usersService.update(id, updateData);
    }

    @UseGuards(AuthGuard, RoleGuard)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string): Promise<void> {
        await this.usersService.remove(id);
    }

    @UseGuards(AuthGuard)
    @Get(':id/schedules')
    async getUserSchedules(@Param('id') id: string, @Request() req: any) {
        if (req.user.role !== 'ADMIN' && req.user.id !== id) {
            throw new ForbiddenException('You can only access your own schedules');
        }

        const user = await this.usersService.findOne(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.role !== 'NURSE' && user.role !== 'ADMIN') {
            throw new ForbiddenException('Only nurses and admins can have schedules');
        }

        return this.schedulesService.findByNurse(id);
    }
}
