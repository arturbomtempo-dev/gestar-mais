export interface AppointmentData {
    id: string;
    patientName: string;
    serviceName: string;
    serviceValue: number;
    date: string;
    startTime: string;
    endTime: string;
    observation: string | null;
}

export interface MonthlyReportData {
    nurseName: string;
    coren: string;
    month: number;
    year: number;
    total: number;
    totalValue: number;
    appointments: AppointmentData[];
}

export const MONTHS = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
];
