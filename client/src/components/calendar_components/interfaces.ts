import type { TEventColor } from './types';

export interface IUser {
    id: string;
    name: string;
    picturePath: string | null;
}

export interface IEvent {
    id: string | number;
    startDate: string;
    endDate: string;
    title: string;
    nurse: string;
    service: string;
    color: TEventColor;
    observation: string;
    user: IUser;
    status?: string;
    paymentConfirmed?: boolean;
    isFollowUp?: boolean;
    originAppointmentId?: string;
}

export interface ICalendarCell {
    day: number;
    currentMonth: boolean;
    date: Date;
}
