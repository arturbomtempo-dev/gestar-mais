import {
    addDays,
    addMonths,
    format,
    isAfter,
    isBefore,
    isValid,
    parse,
    startOfDay,
} from 'date-fns';

const SCHEDULING_PATH = '/calendario/agendar';
const SCHEDULING_WINDOW_MONTHS = 6;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

type SchedulingParams = {
    serviceId?: string;
    nurseId?: string;
    date?: Date;
    time?: string;
};

export function isDateSchedulable(date: Date, role?: string): boolean {
    const today = startOfDay(new Date());
    const canScheduleToday = role === 'NURSE' || role === 'ADMIN';
    const earliestDate = canScheduleToday ? today : addDays(today, 1);

    if (isBefore(startOfDay(date), earliestDate)) {
        return false;
    }

    return !isAfter(date, addMonths(new Date(), SCHEDULING_WINDOW_MONTHS));
}

export function buildSchedulingUrl({ serviceId, nurseId, date, time }: SchedulingParams): string {
    const params = new URLSearchParams();

    if (serviceId) params.set('serviceId', serviceId);
    if (nurseId) params.set('nurseId', nurseId);
    if (date) params.set('date', format(date, 'yyyy-MM-dd'));
    if (time) params.set('time', time);

    const query = params.toString();
    return query ? `${SCHEDULING_PATH}?${query}` : SCHEDULING_PATH;
}

export function parseDateParam(value: string | null): Date | undefined {
    if (!value) return undefined;

    const date = parse(value, 'yyyy-MM-dd', new Date());
    return isValid(date) ? date : undefined;
}

export function parseTimeParam(value: string | null): string | undefined {
    return value && TIME_PATTERN.test(value) ? value : undefined;
}
