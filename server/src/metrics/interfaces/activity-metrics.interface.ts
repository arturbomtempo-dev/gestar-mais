export interface AppointmentsByService {
    serviceId: string;
    serviceTitle: string;
    count: number;
}

export interface DailyHours {
    date: string;
    totalMinutes: number;
    appointmentsCount: number;
}

export interface ActivityMetricsResponse {
    period: {
        startDate: Date | null;
        endDate: Date | null;
    };
    totalMinutes: number;
    totalAppointments: number;
    appointmentsByService: AppointmentsByService[];
    dailyBreakdown: DailyHours[];
}
