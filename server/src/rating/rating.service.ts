import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

@Injectable()
export class RatingService {
    constructor(private prisma: PrismaService) {}

    async create(createRatingDto: CreateRatingDto) {
        const appointment = await this.prisma.appointment.findUnique({
            where: {
                id: createRatingDto.appointmentId,
            },
            select: { status: true },
        });

        const existingRating = await this.prisma.rating.findUnique({
            where: { appointmentId: createRatingDto.appointmentId },
        });

        if (!appointment) {
            throw new NotFoundException('Appointment not found');
        }

        if (appointment.status !== 'COMPLETED') {
            throw new BadRequestException('Only completed appointments can be rated');
        }

        if (existingRating) {
            throw new ConflictException('This appointment has already been rated');
        }

        const newRate = await this.prisma.rating.create({
            data: {
                ...createRatingDto,
            },
        });

        return newRate;
    }

    async findByNurse(nurseId: string) {
        return this.prisma.rating.findMany({
            where: {
                nurseId: nurseId,
            },
        });
    }

    async findByPatient(patientId: string) {
        return this.prisma.rating.findMany({
            where: {
                patientId: patientId,
            },
        });
    }

    async findByAppointment(appointmentId: string) {
        const rating = await this.prisma.rating.findUnique({
            where: {
                appointmentId: appointmentId,
            },
        });

        if (!rating) {
            throw new NotFoundException('Rating not found for this appointment');
        }

        return rating;
    }

    async findOne(id: string) {
        const existingRating = await this.prisma.rating.findUnique({
            where: {
                id: id,
            },
        });

        if (!existingRating) {
            throw new NotFoundException('Rating not found');
        }

        return existingRating;
    }

    findAll() {
        return this.prisma.rating.findMany();
    }

    async update(id: string, updateRatingDto: UpdateRatingDto) {
        const existingRating = await this.prisma.rating.findUnique({
            where: { id },
        });

        if (!existingRating) {
            throw new NotFoundException('Rating not found');
        }

        const updatedRating = await this.prisma.rating.update({
            where: { id },
            data: updateRatingDto,
            include: {
                nurse: {
                    select: { id: true, name: true, imageUrl: true },
                },
                patient: {
                    select: { id: true, name: true, imageUrl: true },
                },
            },
        });

        return {
            message: 'Rating updated successfully',
            rating: updatedRating,
        };
    }

    async remove(id: string) {
        const existingRating = await this.prisma.rating.findUnique({
            where: { id },
        });

        if (!existingRating) {
            throw new NotFoundException('Rating not found');
        }

        await this.prisma.rating.delete({
            where: { id },
        });
    }
}
