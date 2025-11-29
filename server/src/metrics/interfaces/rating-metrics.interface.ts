export interface RatingDetail {
    id: string;
    score: number;
    comment: string | null;
    createdAt: Date;
    patientName: string;
    patientId: string;
}

export interface DailyRatings {
    date: string;
    count: number;
    averageScore: number;
    ratings: RatingDetail[];
}

export interface RatingMetricsResponse {
    period: {
        startDate: Date | null;
        endDate: Date | null;
    };
    summary: {
        totalRatings: number;
        averageScore: number;
        maxScore: number;
        minScore: number;
    };
    dailyBreakdown: DailyRatings[];
}
