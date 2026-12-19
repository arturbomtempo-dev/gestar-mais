import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RatingPeriodQueryDto } from './dto/rating-period-query.dto';
import {
    ActivityMetricsResponse,
    AppointmentsByService,
    DailyHours,
} from './interfaces/activity-metrics.interface';
import {
    DailyRatings,
    RatingDetail,
    RatingMetricsResponse,
} from './interfaces/rating-metrics.interface';

@Injectable()
export class MetricsService {
    constructor(private readonly prisma: PrismaService) {}

    private getLocalDateKey(date: Date): string {
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const day = String(date.getUTCDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

    async getNurseRatingMetrics(
        nurseId: string,
        query: RatingPeriodQueryDto,
        requestingUserId: string
    ): Promise<RatingMetricsResponse> {
        if (nurseId !== requestingUserId) {
            throw new ForbiddenException('You can only access your own rating metrics');
        }

        const nurse = await this.prisma.user.findUnique({
            where: { id: nurseId },
            select: { id: true, role: true, name: true },
        });

        if (!nurse) {
            throw new NotFoundException('Nurse not found');
        }

        if (nurse.role !== 'NURSE') {
            throw new BadRequestException('User is not a nurse');
        }

        const whereClause: Prisma.RatingWhereInput = {
            nurseId: nurseId,
        };

        if (query.startDate && query.endDate) {
            whereClause.createdAt = {
                gte: query.startDate,
                lte: query.endDate,
            };
        }

        const ratings = await this.prisma.rating.findMany({
            where: whereClause,
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        if (ratings.length === 0) {
            return {
                period: {
                    startDate: query.startDate || null,
                    endDate: query.endDate || null,
                },
                summary: {
                    totalRatings: 0,
                    averageScore: 0,
                    maxScore: 0,
                    minScore: 0,
                },
                dailyBreakdown: [],
            };
        }

        const scores = ratings.map((r) => r.score);
        const totalRatings = ratings.length;
        const averageScore = scores.reduce((sum, score) => sum + score, 0) / totalRatings;
        const maxScore = Math.max(...scores);
        const minScore = Math.min(...scores);

        const ratingsByDay = new Map<string, RatingDetail[]>();

        ratings.forEach((rating) => {
            const dateKey = this.getLocalDateKey(rating.createdAt);

            if (!ratingsByDay.has(dateKey)) {
                ratingsByDay.set(dateKey, []);
            }

            ratingsByDay.get(dateKey)!.push({
                id: rating.id,
                score: rating.score,
                comment: rating.comment,
                createdAt: rating.createdAt,
                patientName: rating.patient.name,
                patientId: rating.patient.id,
            });
        });

        const dailyBreakdown: DailyRatings[] = Array.from(ratingsByDay.entries())
            .map(([date, dayRatings]) => ({
                date,
                count: dayRatings.length,
                averageScore: dayRatings.reduce((sum, r) => sum + r.score, 0) / dayRatings.length,
                ratings: dayRatings,
            }))
            .sort((a, b) => a.date.localeCompare(b.date));

        return {
            period: {
                startDate: query.startDate || null,
                endDate: query.endDate || null,
            },
            summary: {
                totalRatings,
                averageScore: Math.round(averageScore * 100) / 100,
                maxScore,
                minScore,
            },
            dailyBreakdown,
        };
    }

    async getNurseActivityMetrics(
        nurseId: string,
        query: RatingPeriodQueryDto,
        requestingUserId: string
    ): Promise<ActivityMetricsResponse> {
        if (nurseId !== requestingUserId) {
            throw new ForbiddenException('You can only access your own activity metrics');
        }

        const nurse = await this.prisma.user.findUnique({
            where: { id: nurseId },
            select: { id: true, role: true },
        });

        if (!nurse) {
            throw new NotFoundException('Nurse not found');
        }

        if (nurse.role !== 'NURSE') {
            throw new BadRequestException('User is not a nurse');
        }

        const appointmentWhereClause: Prisma.AppointmentWhereInput = {
            nurseId: nurseId,
            status: 'COMPLETED',
        };

        if (query.startDate && query.endDate) {
            appointmentWhereClause.date = {
                gte: query.startDate,
                lte: query.endDate,
            };
        }

        const appointments = await this.prisma.appointment.findMany({
            where: appointmentWhereClause,
            include: {
                service: true,
            },
            orderBy: { date: 'asc' },
        });

        if (appointments.length === 0) {
            return {
                period: { startDate: query.startDate || null, endDate: query.endDate || null },
                totalMinutes: 0,
                totalAppointments: 0,
                appointmentsByService: [],
                dailyBreakdown: [],
            };
        }

        let totalMinutes = 0;
        const serviceCounts = new Map<string, { title: string; count: number }>();
        const minutesByDay = new Map<string, { totalMinutes: number; count: number }>();

        appointments.forEach((appt) => {
            const minutes = appt.service?.duration ?? 0;
            totalMinutes += minutes;

            const svc = appt.service;
            if (svc) {
                const prev = serviceCounts.get(svc.id) || { title: svc.title, count: 0 };
                prev.count += 1;
                serviceCounts.set(svc.id, prev);
            }

            const dateKey = this.getLocalDateKey(appt.date);
            const prevDay = minutesByDay.get(dateKey) || { totalMinutes: 0, count: 0 };
            prevDay.totalMinutes += minutes;
            prevDay.count += 1;
            minutesByDay.set(dateKey, prevDay);
        });

        const appointmentsByService: AppointmentsByService[] = Array.from(
            serviceCounts.entries()
        ).map(([serviceId, data]) => ({ serviceId, serviceTitle: data.title, count: data.count }));

        const dailyBreakdown: DailyHours[] = Array.from(minutesByDay.entries())
            .map(([date, d]) => ({
                date,
                totalMinutes: d.totalMinutes,
                appointmentsCount: d.count,
            }))
            .sort((a, b) => a.date.localeCompare(b.date));

        return {
            period: { startDate: query.startDate || null, endDate: query.endDate || null },
            totalMinutes,
            totalAppointments: appointments.length,
            appointmentsByService,
            dailyBreakdown,
        };
    }
}
